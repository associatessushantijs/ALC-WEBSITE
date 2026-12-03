const express = require('express');
const crypto = require('node:crypto');
const { Pool } = require('pg');
const { put } = require('@vercel/blob');

const app = express();
const SESSION_MS = 8 * 60 * 60 * 1000;
const COOKIE = 'alc_cms_session';
const allowedKinds = new Set(['events', 'opportunities']);
const allowedRoles = new Set(['owner', 'editor']);
let pool;
let schemaPromise;

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});

function database() {
  if (!process.env.DATABASE_URL) throw new Error('CMS database is not configured');
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  return pool;
}

function passwordHash(password, salt = crypto.randomBytes(16).toString('hex')) {
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString('hex')}`;
}

function validPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hex] = stored.split(':');
  if (!/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hex)) return false;
  const actual = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(actual, Buffer.from(hex, 'hex'));
}

async function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const db = database();
      await db.query(`CREATE TABLE IF NOT EXISTS live_visitors (id UUID PRIMARY KEY, seen_at TIMESTAMPTZ NOT NULL)`);
      await db.query(`CREATE TABLE IF NOT EXISTS site_stats (key TEXT PRIMARY KEY, value BIGINT NOT NULL DEFAULT 0)`);
      await db.query(`INSERT INTO site_stats (key, value) VALUES ('total_visitors', 0) ON CONFLICT (key) DO NOTHING`);
      await db.query(`CREATE TABLE IF NOT EXISTS cms_users (
        id UUID PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
        password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('owner','editor')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await db.query(`CREATE TABLE IF NOT EXISTS cms_sessions (
        token_hash TEXT PRIMARY KEY, user_id UUID NOT NULL REFERENCES cms_users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL)`);
      await db.query(`CREATE TABLE IF NOT EXISTS cms_items (
        id UUID PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('events','opportunities')),
        status TEXT NOT NULL CHECK (status IN ('draft','published')),
        data JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await db.query(`CREATE INDEX IF NOT EXISTS cms_items_kind_status_idx ON cms_items(kind,status,updated_at DESC)`);
      await db.query(`CREATE TABLE IF NOT EXISTS cms_audit (
        id BIGSERIAL PRIMARY KEY, user_id UUID REFERENCES cms_users(id) ON DELETE SET NULL,
        action TEXT NOT NULL, item_kind TEXT, item_id UUID, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      await db.query(`CREATE TABLE IF NOT EXISTS cms_login_attempts (
        key TEXT PRIMARY KEY, attempts INTEGER NOT NULL DEFAULT 0,
        locked_until TIMESTAMPTZ, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
      const email = process.env.ALC_CMS_OWNER_EMAIL?.trim().toLowerCase();
      const hash = process.env.ALC_CMS_OWNER_PASSWORD_HASH;
      if (email && hash) {
        const count = (await db.query('SELECT count(*)::integer AS total FROM cms_users')).rows[0].total;
        if (count === 0) {
          await db.query(`INSERT INTO cms_users(id,email,name,password_hash,role)
            VALUES ($1,$2,'ALC Owner',$3,'owner') ON CONFLICT (email) DO NOTHING`,
            [crypto.randomUUID(), email, hash]);
        }
      }
    })().catch(error => { schemaPromise = null; throw error; });
  }
  return schemaPromise;
}

function cookieValue(req) {
  const part = (req.headers.cookie || '').split(';').map(value => value.trim()).find(value => value.startsWith(COOKIE + '='));
  return part?.slice(COOKIE.length + 1) || '';
}

function secureCookie(req) {
  return req.secure || req.get('x-forwarded-proto') === 'https' ? '; Secure' : '';
}

function sameOrigin(req, res, next) {
  const origin = req.get('origin');
  try {
    if (origin && new URL(origin).host === req.get('host')) return next();
  } catch { /* reject malformed origins */ }
  res.status(403).json({ error: 'Request origin is not allowed.' });
}

async function authenticate(req, res, next) {
  try {
    await ensureSchema();
    const token = cookieValue(req);
    if (!/^[a-f0-9]{64}$/.test(token)) return res.status(401).json({ error: 'Please sign in.' });
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const { rows } = await database().query(`SELECT u.id,u.email,u.name,u.role FROM cms_sessions s
      JOIN cms_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now()`, [hash]);
    if (!rows[0]) return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    req.cmsUser = rows[0];
    next();
  } catch (error) { next(error); }
}

function ownerOnly(req, res, next) {
  if (req.cmsUser.role !== 'owner') return res.status(403).json({ error: 'Owner access required.' });
  next();
}

function text(value, max = 2000) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function httpsUrl(value) {
  if (!value) return '';
  try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; }
  catch { return ''; }
}

function blobUrl(value) {
  const url = httpsUrl(value);
  try { return new URL(url).hostname.endsWith('.public.blob.vercel-storage.com') ? url : ''; }
  catch { return ''; }
}

function date(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return '';
  const parsed = new Date(value + 'T12:00:00Z');
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value ? '' : value;
}

function cleanItem(kind, input) {
  const status = input.status === 'published' ? 'published' : 'draft';
  const title = text(input.title, 160);
  if (!title) throw new Error('A title is required.');
  if (kind === 'events') {
    const eventDate = date(input.date);
    if (!eventDate) throw new Error('A valid event date is required.');
    const photos = Array.isArray(input.photos) ? input.photos.slice(0, 12).map(blobUrl).filter(Boolean) : [];
    if (input.registration_url && !httpsUrl(input.registration_url)) throw new Error('Registration link must use HTTPS.');
    return { status, data: { title, date: eventDate, time: text(input.time, 80), category: text(input.category, 60) || 'event', location: text(input.location, 160), description: text(input.description, 6000), registration_url: httpsUrl(input.registration_url), photos } };
  }
  const organizer = text(input.organizer, 160);
  const url = httpsUrl(input.url);
  if (!organizer || !url) throw new Error('Organisation and an HTTPS official link are required.');
  if (input.deadline && !date(input.deadline)) throw new Error('Deadline must be a valid date.');
  if (input.image && !blobUrl(input.image)) throw new Error('Image must come from the panel upload.');
  return { status, data: { title, organizer, url, category: text(input.category, 60) || 'Opportunity', deadline: date(input.deadline), body: text(input.body, 12000), summary: text(input.summary, 3000), image: blobUrl(input.image) } };
}

async function audit(userId, action, kind, id) {
  await database().query('INSERT INTO cms_audit(user_id,action,item_kind,item_id) VALUES($1,$2,$3,$4)', [userId, action, kind, id]);
}

app.get('/api/cms/health', async (req, res) => {
  if (!process.env.DATABASE_URL) return res.status(503).json({ ready: false });
  try { await ensureSchema(); res.json({ ready: true }); }
  catch { res.status(503).json({ ready: false }); }
});

app.use(express.json({ limit: '256kb' }));
app.post('/api/cms/presence', sameOrigin, async (req, res, next) => {
  try {
    await ensureSchema();
    const rawCookie = req.get('cookie') || '';
    const liveMatch = rawCookie.match(/(?:^|; *)alc_live=([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:;|$)/);
    const visitorMatch = rawCookie.match(/(?:^|; *)alc_visitor=([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:;|$)/);
    const liveId = liveMatch ? liveMatch[1] : crypto.randomUUID();
    const isNewVisitor = !visitorMatch;
    const visitorId = visitorMatch ? visitorMatch[1] : crypto.randomUUID();
    const isSecure = Boolean(req.secure || req.get('x-forwarded-proto') === 'https');
    const db = database();
    await db.query('INSERT INTO live_visitors VALUES ($1, now()) ON CONFLICT (id) DO UPDATE SET seen_at = now()', [liveId]);
    const { rows: liveRows } = await db.query(`WITH expired AS (
      DELETE FROM live_visitors WHERE seen_at < now() - interval '90 seconds'
    ) SELECT count(*)::integer AS online FROM live_visitors WHERE seen_at >= now() - interval '90 seconds'`);
    const totalRes = isNewVisitor
      ? await db.query(`INSERT INTO site_stats (key, value) VALUES ('total_visitors', 1)
          ON CONFLICT (key) DO UPDATE SET value = site_stats.value + 1
          RETURNING value::bigint AS total`)
      : await db.query(`SELECT value::bigint AS total FROM site_stats WHERE key = 'total_visitors'`);
    const total = Number(totalRes.rows[0]?.total || 0);
    res.cookie('alc_live', liveId, { httpOnly: true, secure: isSecure, sameSite: 'strict', path: '/api/cms/presence', maxAge: 90000 });
    res.cookie('alc_visitor', visitorId, { httpOnly: true, secure: isSecure, sameSite: 'strict', path: '/api/cms/presence', maxAge: 24 * 60 * 60 * 1000 });
    res.json({ total, online: liveRows[0]?.online || 0 });
  } catch (error) { next(error); }
});

app.post('/api/cms/login', sameOrigin, async (req, res, next) => {
  try {
    await ensureSchema();
    const input = req.body || {};
    const email = text(input.email, 200).toLowerCase();
    const password = typeof input.password === 'string' ? input.password : '';
    const key = crypto.createHash('sha256').update(`${req.ip}:${email}`).digest('hex');
    const db = database();
    const attempt = (await db.query('SELECT attempts,locked_until,updated_at FROM cms_login_attempts WHERE key=$1', [key])).rows[0];
    if (attempt?.locked_until && new Date(attempt.locked_until) > new Date()) return res.status(429).json({ error: 'Too many attempts. Try again later.' });
    const user = (await db.query('SELECT * FROM cms_users WHERE email=$1', [email])).rows[0];
    if (!user || !validPassword(password, user.password_hash)) {
      await db.query(`INSERT INTO cms_login_attempts(key,attempts,locked_until,updated_at)
        VALUES($1,1,NULL,now()) ON CONFLICT(key) DO UPDATE SET
        attempts=CASE WHEN cms_login_attempts.updated_at < now()-interval '15 minutes' THEN 1 ELSE cms_login_attempts.attempts+1 END,
        locked_until=CASE WHEN cms_login_attempts.attempts>=4 AND cms_login_attempts.updated_at >= now()-interval '15 minutes' THEN now()+interval '15 minutes' ELSE NULL END,
        updated_at=now()`, [key]);
      return res.status(401).json({ error: 'Invalid credentials.' });
    }
    await db.query('DELETE FROM cms_login_attempts WHERE key=$1', [key]);
    const token = crypto.randomBytes(32).toString('hex');
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    await db.query('INSERT INTO cms_sessions(token_hash,user_id,expires_at) VALUES($1,$2,$3)', [hash, user.id, new Date(Date.now() + SESSION_MS)]);
    res.set('Set-Cookie', `${COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/api/cms; Max-Age=${SESSION_MS / 1000}${secureCookie(req)}`);
    res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (error) { next(error); }
});

app.get('/api/cms/session', authenticate, (req, res) => res.json({ user: req.cmsUser }));
app.post('/api/cms/logout', sameOrigin, authenticate, async (req, res, next) => {
  try {
    await database().query('DELETE FROM cms_sessions WHERE token_hash=$1', [crypto.createHash('sha256').update(cookieValue(req)).digest('hex')]);
    res.set('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/api/cms; Max-Age=0${secureCookie(req)}`);
    res.json({ ok: true });
  } catch (error) { next(error); }
});

app.post('/api/cms/password', sameOrigin, authenticate, async (req, res, next) => {
  try {
    const current = typeof req.body.current === 'string' ? req.body.current : '';
    const nextPassword = typeof req.body.next === 'string' ? req.body.next : '';
    const { rows } = await database().query('SELECT password_hash FROM cms_users WHERE id=$1', [req.cmsUser.id]);
    if (!validPassword(current, rows[0]?.password_hash)) return res.status(400).json({ error: 'Current password is incorrect.' });
    if (nextPassword.length < 14 || nextPassword.length > 200) return res.status(400).json({ error: 'New password must be between 14 and 200 characters.' });
    await database().query('UPDATE cms_users SET password_hash=$1 WHERE id=$2', [passwordHash(nextPassword), req.cmsUser.id]);
    await database().query('DELETE FROM cms_sessions WHERE user_id=$1 AND token_hash<>$2', [req.cmsUser.id, crypto.createHash('sha256').update(cookieValue(req)).digest('hex')]);
    await audit(req.cmsUser.id, 'change_password', null, null);
    res.json({ ok: true });
  } catch (error) { next(error); }
});

for (const kind of allowedKinds) {
  app.get(`/api/cms/${kind}`, async (req, res, next) => {
    try {
      await ensureSchema();
      const { rows } = await database().query(`SELECT id,kind,status,data,created_at,updated_at FROM cms_items
        WHERE kind=$1 AND status='published' ORDER BY updated_at DESC LIMIT 200`, [kind]);
      res.json(rows.map(row => ({ id: row.id, ...row.data, status: row.status, updated_at: row.updated_at })));
    } catch (error) { next(error); }
  });
  app.get(`/api/cms/manage/${kind}`, authenticate, async (req, res, next) => {
    try {
      const { rows } = await database().query('SELECT id,kind,status,data,created_at,updated_at FROM cms_items WHERE kind=$1 ORDER BY updated_at DESC LIMIT 500', [kind]);
      res.json(rows.map(row => ({ id: row.id, ...row.data, status: row.status, created_at: row.created_at, updated_at: row.updated_at })));
    } catch (error) { next(error); }
  });
  app.post(`/api/cms/manage/${kind}`, sameOrigin, authenticate, async (req, res, next) => {
    try {
      const item = cleanItem(kind, req.body);
      const id = crypto.randomUUID();
      await database().query('INSERT INTO cms_items(id,kind,status,data) VALUES($1,$2,$3,$4)', [id, kind, item.status, item.data]);
      await audit(req.cmsUser.id, 'create', kind, id);
      res.status(201).json({ id, ...item.data, status: item.status });
    } catch (error) { if (error.message.includes('required') || error.message.includes('valid') || error.message.includes('HTTPS')) res.status(400).json({ error: error.message }); else next(error); }
  });
  app.put(`/api/cms/manage/${kind}/:id`, sameOrigin, authenticate, async (req, res, next) => {
    try {
      const item = cleanItem(kind, req.body);
      const { rows } = await database().query('UPDATE cms_items SET status=$1,data=$2,updated_at=now() WHERE id=$3 AND kind=$4 RETURNING id', [item.status, item.data, req.params.id, kind]);
      if (!rows[0]) return res.status(404).json({ error: 'Item not found.' });
      await audit(req.cmsUser.id, 'update', kind, req.params.id);
      res.json({ id: req.params.id, ...item.data, status: item.status });
    } catch (error) { if (error.message.includes('required') || error.message.includes('valid') || error.message.includes('HTTPS')) res.status(400).json({ error: error.message }); else next(error); }
  });
  app.delete(`/api/cms/manage/${kind}/:id`, sameOrigin, authenticate, async (req, res, next) => {
    try {
      const { rows } = await database().query('DELETE FROM cms_items WHERE id=$1 AND kind=$2 RETURNING id', [req.params.id, kind]);
      if (!rows[0]) return res.status(404).json({ error: 'Item not found.' });
      await audit(req.cmsUser.id, 'delete', kind, req.params.id);
      res.json({ ok: true });
    } catch (error) { next(error); }
  });
}

app.post('/api/cms/photos', sameOrigin, authenticate, express.raw({ type: ['image/jpeg','image/png','image/webp'], limit: '4mb' }), async (req, res, next) => {
  try {
    const body = req.body;
    if (!Buffer.isBuffer(body) || !body.length || body.length > 4 * 1024 * 1024) return res.status(400).json({ error: 'Select a photo smaller than 4 MB.' });
    const mime = req.get('content-type');
    const valid = (mime === 'image/jpeg' && body[0] === 0xff && body[1] === 0xd8) ||
      (mime === 'image/png' && body.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a','hex'))) ||
      (mime === 'image/webp' && body.toString('ascii', 0, 4) === 'RIFF' && body.toString('ascii', 8, 12) === 'WEBP');
    if (!valid) return res.status(400).json({ error: 'Only valid JPEG, PNG or WebP photos are accepted.' });
    const ext = mime === 'image/jpeg' ? 'jpg' : mime === 'image/png' ? 'png' : 'webp';
    const kind = req.query.kind === 'opportunities' ? 'opportunities' : 'events';
    const blob = await put(`${kind}/${crypto.randomUUID()}.${ext}`, body, { access: 'public', contentType: mime, addRandomSuffix: true });
    await audit(req.cmsUser.id, 'upload_photo', kind, null);
    res.status(201).json({ url: blob.url });
  } catch (error) { next(error); }
});

app.get('/api/cms/users', authenticate, ownerOnly, async (req, res, next) => {
  try { const { rows } = await database().query('SELECT id,email,name,role,created_at FROM cms_users ORDER BY created_at'); res.json(rows); }
  catch (error) { next(error); }
});
app.post('/api/cms/users', sameOrigin, authenticate, ownerOnly, async (req, res, next) => {
  try {
    const email = text(req.body.email, 200).toLowerCase();
    const name = text(req.body.name, 100);
    const password = req.body.password;
    const role = req.body.role === 'owner' ? 'owner' : 'editor';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !name || typeof password !== 'string' || password.length < 14) return res.status(400).json({ error: 'Name, valid email and a password of at least 14 characters are required.' });
    const id = crypto.randomUUID();
    await database().query('INSERT INTO cms_users(id,email,name,password_hash,role) VALUES($1,$2,$3,$4,$5)', [id,email,name,passwordHash(password),role]);
    await audit(req.cmsUser.id, 'create_user', null, id);
    res.status(201).json({ id,email,name,role });
  } catch (error) { if (error.code === '23505') res.status(409).json({ error: 'This email already has access.' }); else next(error); }
});
app.delete('/api/cms/users/:id', sameOrigin, authenticate, ownerOnly, async (req, res, next) => {
  try {
    if (req.params.id === req.cmsUser.id) return res.status(400).json({ error: 'You cannot remove your own account.' });
    const { rows } = await database().query('DELETE FROM cms_users WHERE id=$1 RETURNING id', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'User not found.' });
    await audit(req.cmsUser.id, 'remove_user', null, null);
    res.json({ ok: true });
  } catch (error) { next(error); }
});

app.get('/api/cms/audit', authenticate, ownerOnly, async (req, res, next) => {
  try { const { rows } = await database().query(`SELECT a.action,a.item_kind,a.item_id,a.created_at,u.email
    FROM cms_audit a LEFT JOIN cms_users u ON u.id=a.user_id ORDER BY a.created_at DESC LIMIT 50`); res.json(rows); }
  catch (error) { next(error); }
});

app.use((error, req, res, next) => {
  console.error('CMS request failed:', error);
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Upload is too large.' });
  res.status(error.message === 'CMS database is not configured' ? 503 : 500).json({ error: 'The panel is temporarily unavailable.' });
});

if (require.main === module) app.listen(process.env.PORT || 3001, () => console.log('CMS API ready'));
module.exports = app;
module.exports.passwordHash = passwordHash;
