/**
 * ALC — Express Server & API Router
 * Serves public pages, /admin portal, and modular REST API routes
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { db, hashPassword, verifyPassword } = require('./db');
const {
  createSessionToken,
  verifyToken,
  authMiddleware,
  requireRole,
  preventViewerMutations
} = require('./auth');

const app = express();
const ROOT_DIR = path.resolve(__dirname, '..');

// Middlewares
// Vercel Serverless compatibility: if runtime already parsed body, avoid hung streams in express.json
app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req._body = true;
  }
  next();
});
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ----------------------------------------------------
// 1. PUBLIC API ROUTES
// ----------------------------------------------------

// GET /api/public-data — Hydrates public site with live dynamic content & settings
app.get(['/api/public-data', '/public-data'], (req, res) => {
  const settings = db.memoryData.settings;
  const navigation = db.get('navigation').filter(n => n.is_visible);
  const hero = db.get('content_items').find(c => c.section === 'hero' && c.status === 'published');
  const announcement = db.get('content_items').find(c => c.section === 'announcement' && c.status === 'published');
  const opportunities = db.get('opportunities').filter(o => o.status === 'published');
  const events = db.get('events').filter(e => e.status !== 'draft');
  const resources = db.get('resources').filter(r => r.status === 'published');

  const auth_config = {
    google_client_id: settings.google_client_id || process.env.GOOGLE_CLIENT_ID || '',
    whatsapp_helpline: settings.whatsapp_helpline || settings.contact_phone || '+918448446004',
    meta_whatsapp_enabled: Boolean(settings.meta_whatsapp_token || process.env.META_WHATSAPP_TOKEN)
  };

  res.json({
    settings: {
      site_name: settings.site_name,
      tagline: settings.tagline,
      contact_email: settings.contact_email,
      contact_phone: settings.contact_phone,
      whatsapp_helpline: settings.whatsapp_helpline,
      office_address: settings.office_address,
      maintenance_mode: settings.maintenance_mode,
      maintenance_message: settings.maintenance_message
    },
    auth_config,
    navigation,
    hero,
    announcement,
    opportunities,
    events,
    resources
  });
});

// GET /api/search — Public content search across events, opportunities, resources, and articles
app.get(['/api/search', '/search'], (req, res) => {
  const q = (req.query.q || '').trim().toLowerCase();
  if (!q) {
    return res.json({ query: '', count: 0, results: [] });
  }

  const terms = q.split(/\s+/).filter(Boolean);
  const results = [];

  // 1. Search events
  const events = db.get('events') || [];
  events.forEach(e => {
    if (e.status !== 'draft') {
      const text = `${e.title || ''} ${e.description || ''} ${e.location || ''} ${e.category || ''}`.toLowerCase();
      if (terms.some(t => text.includes(t))) {
        results.push({
          type: 'event',
          category: 'Events & Slides',
          title: e.title,
          description: e.description || '',
          url: e.registration_url || 'events.html',
          date: e.date
        });
      }
    }
  });

  // 2. Search opportunities
  const opportunities = db.get('opportunities') || [];
  opportunities.forEach(o => {
    if (o.status === 'published') {
      const text = `${o.title || ''} ${o.organisation || ''} ${o.description || ''} ${o.category || ''}`.toLowerCase();
      if (terms.some(t => text.includes(t))) {
        results.push({
          type: 'opportunity',
          category: 'Careers & Mentorship',
          title: o.title,
          description: `${o.organisation ? o.organisation + ': ' : ''}${o.description || o.eligibility || ''}`,
          url: o.apply_url || 'career.html',
          deadline: o.deadline
        });
      }
    }
  });

  // 3. Search resources
  const resources = db.get('resources') || [];
  resources.forEach(r => {
    if (r.status === 'published') {
      const text = `${r.title || ''} ${r.description || ''} ${r.category || ''}`.toLowerCase();
      if (terms.some(t => text.includes(t))) {
        results.push({
          type: 'resource',
          category: 'Legal Aid & Resources',
          title: r.title,
          description: r.description || 'Public constitutional resource and briefing material.',
          url: r.file_url || 'about.html'
        });
      }
    }
  });

  // 4. Static core topics
  const staticTopics = [
    {
      title: 'Seek Pro Bono Legal Aid — Defense Panel',
      description: 'How to contact ALC about a legal aid referral.',
      url: 'seek-legal-aid.html',
      category: 'Legal Aid',
      text: 'legal aid pro bono advocate lawyer caste discrimination bail defense wrongful prosecution'
    },
    {
      title: 'Apply to Join ALC — Membership Enquiries',
      description: 'Contact ALC for membership application instructions.',
      url: 'join-alc.html',
      category: 'Membership',
      text: 'join apply membership form advocate enrollment student associate collective'
    },
    {
      title: 'Chamber Mentorship & Supreme Court Clerkships',
      description: 'Information on ALC’s mentorship initiative and legal career opportunities.',
      url: 'career.html',
      category: 'Careers & Mentorship',
      text: 'chamber mentorship clerkship supreme court high court internship fellowship scholarship'
    },
    {
      title: 'Constitution Day: Dr. B.R. Ambedkar Commemorative Symposium',
      description: 'Constitution Day commemorative slide from ALC and GASA.',
      url: 'index.html#alc-events-showcase',
      category: 'Events & Slides',
      text: 'constitution day 26 november ambedkar gasa transformative vision equality code slide gallery'
    },
    {
      title: 'Contact Coordination Desk & Official WhatsApp Helpline',
      description: 'Communications desk for institutional collaborations, pro bono inquiries, and direct WhatsApp helpline (+91 84484 46004).',
      url: 'contact.html',
      category: 'Contact',
      text: 'contact desk phone email whatsapp helpline 8448446004 connectwithalc@gmail.com'
    },
    {
      title: 'Judicial Representation Audit & Diversity Benchmarks',
      description: 'ALC’s initiative for collecting and publishing sourced representation data.',
      url: 'representation-audit.html',
      category: 'Research',
      text: 'representation audit diversity collegium high court supreme court research statistics'
    },
    {
      title: 'The ALC Dispatch — Substack Newsletter & Legal Articles',
      description: 'ALC’s newsletter on Substack.',
      url: 'newsletter.html',
      category: 'Newsletter',
      text: 'newsletter substack dispatch articles ambedkaritelawyers subscribe publications email'
    }
  ];

  staticTopics.forEach(topic => {
    const full = `${topic.title} ${topic.description} ${topic.text}`.toLowerCase();
    if (terms.some(t => full.includes(t))) {
      results.push({
        type: 'page',
        category: topic.category,
        title: topic.title,
        description: topic.description,
        url: topic.url
      });
    }
  });

  res.json({
    query: req.query.q,
    count: results.length,
    results
  });
});

// POST /api/messages — Public form ingest (Contact, Legal Aid, Membership)
app.post(['/api/messages', '/messages'], (req, res) => {
  const { form_type, name, email, phone, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  const newMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    form_type: form_type || 'contact',
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    phone: phone ? String(phone).trim() : '',
    subject: subject ? String(subject).trim() : 'Website Submission',
    message: String(message).trim(),
    status: 'new',
    internal_notes: '',
    is_read: false,
    created_at: new Date().toISOString()
  };

  db.get('messages').unshift(newMessage);
  db.save();

  // Log incoming submission
  db.logAction('public', 'SUBMIT_FORM', 'message', newMessage.id, {
    form_type: newMessage.form_type,
    from: newMessage.email
  });

  res.status(201).json({
    success: true,
    message: 'Your message has been received securely. An ALC coordinator will review it shortly.',
    id: newMessage.id
  });
});

// ----------------------------------------------------
// 2b. MEMBERSHIP APPLICATIONS (CSV & PERSISTENCE)
// ----------------------------------------------------
const CSV_APPLICATIONS_FILE = path.join(__dirname, 'data', 'membership_applications.csv');
const TMP_CSV_APPLICATIONS_FILE = path.join(os.tmpdir(), 'membership_applications.csv');

const CSV_HEADERS = [
  'Application ID',
  'Submission Date (IST)',
  'Full Name',
  'Email',
  'Phone / WhatsApp',
  'Membership Category',
  'Institution / Organization',
  'Court / Bar Details',
  'Experience / Year of Study',
  'Specialization / Practice Areas',
  'City & State',
  'LinkedIn / Profile URL',
  'Contribution Areas',
  'Statement / Notes'
];

function escapeCsvField(val) {
  if (val === null || val === undefined) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
}

function formatAppToCsvRow(app) {
  const row = [
    app.id || '',
    app.ist_time || '',
    app.name || '',
    app.email || '',
    app.phone || '',
    app.category || 'General Member',
    app.institution || '',
    app.court_bar || '',
    app.experience || '',
    Array.isArray(app.specialization) ? app.specialization.join('; ') : (app.specialization || ''),
    app.city_state || '',
    app.linkedin || '',
    Array.isArray(app.contribution) ? app.contribution.join('; ') : (app.contribution || ''),
    app.statement || ''
  ];
  return row.map(escapeCsvField).join(',') + '\r\n';
}

function generateApplicationsCsv() {
  const apps = (db.memoryData && db.memoryData.applications) ? db.memoryData.applications : [];
  let csv = '\uFEFF' + CSV_HEADERS.map(escapeCsvField).join(',') + '\r\n';
  apps.forEach(app => {
    csv += formatAppToCsvRow(app);
  });
  return csv;
}

function trySaveCsvToDisk(csvRow) {
  // 1. Try local data dir (works on standard server)
  try {
    if (!fs.existsSync(CSV_APPLICATIONS_FILE)) {
      const bom = '\uFEFF';
      fs.writeFileSync(CSV_APPLICATIONS_FILE, bom + CSV_HEADERS.map(escapeCsvField).join(',') + '\r\n', 'utf8');
    }
    fs.appendFileSync(CSV_APPLICATIONS_FILE, csvRow, 'utf8');
  } catch (err) {
    // 2. Expected on serverless / Vercel read-only filesystems — write to /tmp
    try {
      if (!fs.existsSync(TMP_CSV_APPLICATIONS_FILE)) {
        const bom = '\uFEFF';
        fs.writeFileSync(TMP_CSV_APPLICATIONS_FILE, bom + CSV_HEADERS.map(escapeCsvField).join(',') + '\r\n', 'utf8');
      }
      fs.appendFileSync(TMP_CSV_APPLICATIONS_FILE, csvRow, 'utf8');
    } catch (tmpErr) {
      // Memory persistence in db.memoryData guarantees zero data loss
    }
  }
}

// POST /api/applications — Public application submission
app.post(['/api/applications', '/applications'], (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      category,
      institution,
      court_bar,
      experience,
      specialization,
      city_state,
      linkedin,
      contribution,
      statement
    } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'Name, email, and phone number are required.' });
    }

    const appId = `ALC-APP-${Date.now().toString().slice(-6)}`;
    const istTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

    const newApp = {
      id: appId,
      created_at: new Date().toISOString(),
      ist_time: istTime,
      name: String(name).trim(),
      email: String(email).trim(),
      phone: String(phone).trim(),
      category: category ? String(category).trim() : 'General Member',
      institution: institution ? String(institution).trim() : '',
      court_bar: court_bar ? String(court_bar).trim() : '',
      experience: experience ? String(experience).trim() : '',
      specialization: specialization || [],
      city_state: city_state ? String(city_state).trim() : '',
      linkedin: linkedin ? String(linkedin).trim() : '',
      contribution: contribution || [],
      statement: statement ? String(statement).trim() : ''
    };

    // 1. Always persist to DB
    if (!db.memoryData.applications) {
      db.memoryData.applications = [];
    }
    db.memoryData.applications.unshift(newApp);
    db.save();

    // 2. Append to CSV file (handles local vs serverless gracefully)
    const csvRow = formatAppToCsvRow(newApp);
    trySaveCsvToDisk(csvRow);

    // 3. Return success
    return res.status(201).json({
      success: true,
      message: 'Your application has been received and saved successfully.',
      application_id: appId
    });
  } catch (err) {
    console.error('Error saving application:', err);
    return res.status(500).json({ error: 'Internal server error saving application: ' + err.message });
  }
});

// GET /api/applications/export — Download CSV directly
app.get(['/api/applications/export', '/applications/export'], (req, res) => {
  try {
    const csvData = generateApplicationsCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="alc_membership_applications.csv"');
    return res.send(csvData);
  } catch (err) {
    res.status(500).send('Error generating CSV: ' + err.message);
  }
});

// Alias for convenience: /api/applications.csv
app.get(['/api/applications.csv', '/applications.csv'], (req, res) => {
  try {
    const csvData = generateApplicationsCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="alc_membership_applications.csv"');
    return res.send(csvData);
  } catch (err) {
    res.status(500).send('Error generating CSV: ' + err.message);
  }
});

// ----------------------------------------------------
// 3. ADMIN DASHBOARD OVERVIEW
// ----------------------------------------------------

// GET /api/admin/stats
app.get('/api/admin/stats', authMiddleware, (req, res) => {
  const messages = db.get('messages');
  const unreadMessages = messages.filter(m => !m.is_read).length;
  const publishedOpps = db.get('opportunities').filter(o => o.status === 'published').length;
  const publishedEvents = db.get('events').filter(e => e.status !== 'draft').length;
  const totalContent = db.get('content_items').length + publishedOpps + publishedEvents;
  const activeMembers = db.get('community_members').filter(member => member.status === 'active').length;

  res.json({
    kpis: {
      totalViews: null,
      unreadInquiries: unreadMessages,
      publishedContent: totalContent,
      activeMembers
    },
    trends: [],
    recentActivity: db.get('audit_logs').slice(0, 10),
    recentMessages: messages.slice(0, 5)
  });
});

// ----------------------------------------------------
// 4. CMS CONTENT ROUTES
// ----------------------------------------------------

// Content Items (Hero, Announcements, About, etc.)
app.get('/api/admin/content', authMiddleware, (req, res) => {
  res.json(db.get('content_items'));
});

app.post('/api/admin/content', authMiddleware, preventViewerMutations, (req, res) => {
  const { section, title, subtitle, content, meta, status } = req.body;
  if (!section || !title) {
    return res.status(400).json({ error: 'Section and Title are required.' });
  }

  const item = {
    id: `cnt_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    section,
    title,
    subtitle: subtitle || '',
    content: content || '',
    meta: meta || {},
    status: status || 'published',
    order_index: db.get('content_items').length + 1,
    updated_by: req.user.email,
    updated_at: new Date().toISOString()
  };

  db.get('content_items').push(item);
  db.save();
  db.logAction(req.user.email, 'CREATE', 'content', item.id, `Created content item: ${item.title}`);
  res.status(201).json(item);
});

app.put('/api/admin/content/:id', authMiddleware, preventViewerMutations, (req, res) => {
  const items = db.get('content_items');
  const idx = items.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Content item not found.' });

  const current = items[idx];
  const updated = {
    ...current,
    ...req.body,
    updated_by: req.user.email,
    updated_at: new Date().toISOString()
  };

  items[idx] = updated;
  db.save();
  db.logAction(req.user.email, 'UPDATE', 'content', updated.id, `Updated content item: ${updated.title}`);
  res.json(updated);
});

app.delete('/api/admin/content/:id', authMiddleware, preventViewerMutations, (req, res) => {
  let items = db.get('content_items');
  const idx = items.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Content item not found.' });

  const deleted = items.splice(idx, 1)[0];
  db.save();
  db.logAction(req.user.email, 'DELETE', 'content', deleted.id, `Deleted content item: ${deleted.title}`);
  res.json({ success: true, id: deleted.id });
});

// Opportunities CRUD
app.get('/api/admin/opportunities', authMiddleware, (req, res) => {
  res.json(db.get('opportunities'));
});

app.post('/api/admin/opportunities', authMiddleware, preventViewerMutations, (req, res) => {
  const { title, organisation, category, type, source, eligibility, deadline, apply_url, description, status, featured } = req.body;
  if (!title || !organisation || !category) {
    return res.status(400).json({ error: 'Title, Organisation, and Category are required.' });
  }

  const opp = {
    id: `opp_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    title,
    organisation,
    category: category || 'clerkship',
    type: type || 'government',
    source: source || '',
    eligibility: eligibility || '',
    deadline: deadline || 'Rolling',
    apply_url: apply_url || '#',
    description: description || '',
    status: status || 'published',
    featured: Boolean(featured),
    created_at: new Date().toISOString()
  };

  db.get('opportunities').unshift(opp);
  db.save();
  db.logAction(req.user.email, 'CREATE', 'opportunity', opp.id, `Added opportunity: ${opp.title}`);
  res.status(201).json(opp);
});

app.put('/api/admin/opportunities/:id', authMiddleware, preventViewerMutations, (req, res) => {
  const opps = db.get('opportunities');
  const idx = opps.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Opportunity not found.' });

  opps[idx] = { ...opps[idx], ...req.body, updated_at: new Date().toISOString() };
  db.save();
  db.logAction(req.user.email, 'UPDATE', 'opportunity', req.params.id, `Updated opportunity: ${opps[idx].title}`);
  res.json(opps[idx]);
});

app.delete('/api/admin/opportunities/:id', authMiddleware, preventViewerMutations, (req, res) => {
  const opps = db.get('opportunities');
  const idx = opps.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Opportunity not found.' });

  const deleted = opps.splice(idx, 1)[0];
  db.save();
  db.logAction(req.user.email, 'DELETE', 'opportunity', deleted.id, `Deleted opportunity: ${deleted.title}`);
  res.json({ success: true, id: deleted.id });
});

// Events CRUD
app.get('/api/admin/events', authMiddleware, (req, res) => {
  res.json(db.get('events'));
});

app.post('/api/admin/events', authMiddleware, preventViewerMutations, (req, res) => {
  const { title, date, time, category, location, description, registration_url, status } = req.body;
  if (!title || !date || !location) {
    return res.status(400).json({ error: 'Title, Date, and Location are required.' });
  }

  const event = {
    id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    title,
    date,
    time: time || '18:00 IST',
    category: category || 'workshop',
    location,
    description: description || '',
    registration_url: registration_url || '#',
    status: status || 'upcoming',
    created_at: new Date().toISOString()
  };

  db.get('events').unshift(event);
  db.save();
  db.logAction(req.user.email, 'CREATE', 'event', event.id, `Added event: ${event.title}`);
  res.status(201).json(event);
});

app.put('/api/admin/events/:id', authMiddleware, preventViewerMutations, (req, res) => {
  const events = db.get('events');
  const idx = events.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Event not found.' });

  events[idx] = { ...events[idx], ...req.body, updated_at: new Date().toISOString() };
  db.save();
  db.logAction(req.user.email, 'UPDATE', 'event', req.params.id, `Updated event: ${events[idx].title}`);
  res.json(events[idx]);
});

app.delete('/api/admin/events/:id', authMiddleware, preventViewerMutations, (req, res) => {
  const events = db.get('events');
  const idx = events.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Event not found.' });

  const deleted = events.splice(idx, 1)[0];
  db.save();
  db.logAction(req.user.email, 'DELETE', 'event', deleted.id, `Deleted event: ${deleted.title}`);
  res.json({ success: true, id: deleted.id });
});

// Resources CRUD
app.get('/api/admin/resources', authMiddleware, (req, res) => {
  res.json(db.get('resources'));
});

app.post('/api/admin/resources', authMiddleware, preventViewerMutations, (req, res) => {
  const { title, type, source, description, language, download_url, status } = req.body;
  if (!title || !type) return res.status(400).json({ error: 'Title and Type are required.' });

  const resItem = {
    id: `res_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    title,
    type,
    source: source || 'ALC',
    description: description || '',
    language: language || 'en',
    download_url: download_url || '#',
    status: status || 'published',
    created_at: new Date().toISOString()
  };

  db.get('resources').unshift(resItem);
  db.save();
  db.logAction(req.user.email, 'CREATE', 'resource', resItem.id, `Added legal resource: ${resItem.title}`);
  res.status(201).json(resItem);
});

app.delete('/api/admin/resources/:id', authMiddleware, preventViewerMutations, (req, res) => {
  const resources = db.get('resources');
  const idx = resources.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Resource not found.' });

  const deleted = resources.splice(idx, 1)[0];
  db.save();
  db.logAction(req.user.email, 'DELETE', 'resource', deleted.id, `Deleted resource: ${deleted.title}`);
  res.json({ success: true, id: deleted.id });
});

// Chapters CRUD
app.get('/api/admin/chapters', authMiddleware, (req, res) => {
  res.json(db.get('chapters'));
});

app.post('/api/admin/chapters', authMiddleware, preventViewerMutations, (req, res) => {
  const { name, type, region, status, contact_info } = req.body;
  if (!name) return res.status(400).json({ error: 'Chapter name is required.' });

  const chapter = {
    id: `ch_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    name,
    type: type || 'state',
    region: region || 'National',
    status: status || 'forming',
    contact_info: contact_info || '',
    created_at: new Date().toISOString()
  };

  db.get('chapters').push(chapter);
  db.save();
  db.logAction(req.user.email, 'CREATE', 'chapter', chapter.id, `Added chapter: ${chapter.name}`);
  res.status(201).json(chapter);
});

app.put('/api/admin/chapters/:id', authMiddleware, preventViewerMutations, (req, res) => {
  const chapters = db.get('chapters');
  const idx = chapters.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Chapter not found.' });

  chapters[idx] = {
    ...chapters[idx],
    ...req.body,
    updated_at: new Date().toISOString()
  };
  db.save();
  db.logAction(req.user.email, 'UPDATE', 'chapter', req.params.id, `Updated chapter: ${chapters[idx].name}`);
  res.json(chapters[idx]);
});

app.delete('/api/admin/chapters/:id', authMiddleware, preventViewerMutations, (req, res) => {
  const chapters = db.get('chapters');
  const idx = chapters.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Chapter not found.' });

  const deleted = chapters.splice(idx, 1)[0];
  db.save();
  db.logAction(req.user.email, 'DELETE', 'chapter', deleted.id, `Deleted chapter: ${deleted.name}`);
  res.json({ success: true, id: deleted.id });
});

// ----------------------------------------------------
// 5. MEDIA LIBRARY ROUTES
// ----------------------------------------------------

app.get('/api/admin/media', authMiddleware, (req, res) => {
  res.json(db.get('media'));
});

// Direct file metadata / Base64 upload
app.post('/api/admin/media', authMiddleware, preventViewerMutations, (req, res) => {
  const { filename, url, mime_type, size_bytes, alt_text, base64_data } = req.body;
  if (!filename) return res.status(400).json({ error: 'Filename is required.' });

  let fileUrl = url;

  // If base64 provided, save to disk under assets/img/uploads/
  if (base64_data) {
    try {
      const uploadDir = path.join(ROOT_DIR, 'assets', 'img', 'uploads');
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      const safeFilename = `${Date.now()}_${filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const filePath = path.join(uploadDir, safeFilename);
      const buffer = Buffer.from(base64_data.replace(/^data:image\/\w+;base64,/, ''), 'base64');
      fs.writeFileSync(filePath, buffer);
      fileUrl = `assets/img/uploads/${safeFilename}`;
    } catch (err) {
      console.warn('Upload file write warning:', err.message);
      fileUrl = url || 'assets/img/ambedkar.jpg';
    }
  }

  const mediaItem = {
    id: `med_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    filename,
    url: fileUrl || `assets/img/${filename}`,
    mime_type: mime_type || (filename.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
    size_bytes: size_bytes || 120000,
    alt_text: alt_text || filename,
    uploaded_by: req.user.email,
    created_at: new Date().toISOString()
  };

  db.get('media').unshift(mediaItem);
  db.save();
  db.logAction(req.user.email, 'UPLOAD_MEDIA', 'media', mediaItem.id, `Uploaded: ${mediaItem.filename}`);
  res.status(201).json(mediaItem);
});

app.delete('/api/admin/media/:id', authMiddleware, preventViewerMutations, (req, res) => {
  const media = db.get('media');
  const idx = media.findIndex(m => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Media not found.' });

  const deleted = media.splice(idx, 1)[0];
  db.save();
  db.logAction(req.user.email, 'DELETE', 'media', deleted.id, `Deleted media: ${deleted.filename}`);
  res.json({ success: true, id: deleted.id });
});

// ----------------------------------------------------
// 6. MESSAGES & INQUIRIES INBOX
// ----------------------------------------------------

app.get('/api/admin/messages', authMiddleware, (req, res) => {
  const { status, form_type, search } = req.query;
  let list = db.get('messages');

  if (status && status !== 'all') {
    list = list.filter(m => m.status === status);
  }
  if (form_type && form_type !== 'all') {
    list = list.filter(m => m.form_type === form_type);
  }
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(m =>
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
    );
  }

  res.json(list);
});

app.put('/api/admin/messages/:id', authMiddleware, preventViewerMutations, (req, res) => {
  const messages = db.get('messages');
  const idx = messages.findIndex(m => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Message not found.' });

  const current = messages[idx];
  const { status, internal_notes, is_read } = req.body;

  if (status !== undefined) current.status = status;
  if (internal_notes !== undefined) current.internal_notes = internal_notes;
  if (is_read !== undefined) current.is_read = Boolean(is_read);

  db.save();
  db.logAction(req.user.email, 'UPDATE_MESSAGE', 'message', current.id, `Updated status to ${current.status}`);
  res.json(current);
});

app.delete('/api/admin/messages/:id', authMiddleware, preventViewerMutations, (req, res) => {
  const messages = db.get('messages');
  const idx = messages.findIndex(m => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Message not found.' });

  const deleted = messages.splice(idx, 1)[0];
  db.save();
  db.logAction(req.user.email, 'DELETE', 'message', deleted.id, `Deleted message from ${deleted.email}`);
  res.json({ success: true, id: deleted.id });
});

// CSV Export for Messages
app.get('/api/admin/messages/export', authMiddleware, (req, res) => {
  const messages = db.get('messages');
  const headers = ['ID', 'Form Type', 'Name', 'Email', 'Phone', 'Subject', 'Message', 'Status', 'Notes', 'Read', 'Date'];
  const rows = messages.map(m => [
    m.id,
    m.form_type,
    `"${(m.name || '').replace(/"/g, '""')}"`,
    m.email,
    m.phone || '',
    `"${(m.subject || '').replace(/"/g, '""')}"`,
    `"${(m.message || '').replace(/"/g, '""')}"`,
    m.status,
    `"${(m.internal_notes || '').replace(/"/g, '""')}"`,
    m.is_read ? 'Yes' : 'No',
    m.created_at
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=alc_inquiries_${Date.now()}.csv`);
  db.logAction(req.user.email, 'EXPORT_DATA', 'messages', 'all', 'Exported messages to CSV');
  res.send(csv);
});

// ----------------------------------------------------
// 7. USER & RBAC MANAGEMENT
// ----------------------------------------------------

app.get('/api/admin/users', authMiddleware, requireRole('super_admin', 'editor', 'viewer'), (req, res) => {
  // Strip password hash for safety
  const safeUsers = db.get('users').map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    last_login: u.last_login,
    created_at: u.created_at
  }));
  res.json(safeUsers);
});

app.post('/api/admin/users', authMiddleware, requireRole('super_admin'), (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  const existing = db.get('users').find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'A user with this email already exists.' });
  }

  const newUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    password_hash: hashPassword(password),
    role: ['super_admin', 'editor', 'viewer'].includes(role) ? role : 'editor',
    status: 'active',
    last_login: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  db.get('users').push(newUser);
  db.save();
  db.logAction(req.user.email, 'CREATE_USER', 'user', newUser.id, `Created account for ${newUser.email} with role ${newUser.role}`);

  res.status(201).json({
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    status: newUser.status
  });
});

app.put('/api/admin/users/:id', authMiddleware, requireRole('super_admin'), (req, res) => {
  const users = db.get('users');
  const user = users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  const { name, role, status, password } = req.body;

  // Safeguard: Prevent demoting the last active Super Admin
  if (role && role !== 'super_admin' && user.role === 'super_admin') {
    const activeSuperAdmins = users.filter(u => u.role === 'super_admin' && u.status === 'active');
    if (activeSuperAdmins.length <= 1) {
      return res.status(400).json({ error: 'Safety restriction: Cannot demote the last remaining active Super Admin.' });
    }
  }

  // Safeguard: Prevent suspending the last active Super Admin
  if (status === 'suspended' && user.role === 'super_admin') {
    const activeSuperAdmins = users.filter(u => u.role === 'super_admin' && u.status === 'active');
    if (activeSuperAdmins.length <= 1) {
      return res.status(400).json({ error: 'Safety restriction: Cannot suspend the last remaining active Super Admin.' });
    }
  }

  if (name) user.name = name;
  if (role && ['super_admin', 'editor', 'viewer'].includes(role)) user.role = role;
  if (status && ['active', 'suspended'].includes(status)) user.status = status;
  if (password) user.password_hash = hashPassword(password);
  user.updated_at = new Date().toISOString();

  db.save();
  db.logAction(req.user.email, 'UPDATE_USER', 'user', user.id, `Updated details for ${user.email}`);

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status
  });
});

app.delete('/api/admin/users/:id', authMiddleware, requireRole('super_admin'), (req, res) => {
  const users = db.get('users');
  const idx = users.findIndex(u => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found.' });

  const target = users[idx];

  // Safeguard: Prevent deleting yourself
  if (target.id === req.user.id) {
    return res.status(400).json({ error: 'Safety restriction: You cannot delete your own active session account.' });
  }

  // Safeguard: Prevent deleting the last Super Admin
  if (target.role === 'super_admin') {
    const superAdmins = users.filter(u => u.role === 'super_admin');
    if (superAdmins.length <= 1) {
      return res.status(400).json({ error: 'Safety restriction: Cannot delete the last remaining Super Admin.' });
    }
  }

  users.splice(idx, 1);
  db.save();
  db.logAction(req.user.email, 'DELETE_USER', 'user', target.id, `Deleted account ${target.email}`);
  res.json({ success: true, id: target.id });
});

// ----------------------------------------------------
// 8. NAVIGATION & FOOTER MANAGER
// ----------------------------------------------------

app.get('/api/admin/navigation', authMiddleware, (req, res) => {
  res.json(db.get('navigation'));
});

app.put('/api/admin/navigation', authMiddleware, requireRole('super_admin', 'editor'), (req, res) => {
  const { navigation } = req.body;
  if (!Array.isArray(navigation)) {
    return res.status(400).json({ error: 'Navigation payload must be an array.' });
  }

  db.memoryData.navigation = navigation;
  db.save();
  db.logAction(req.user.email, 'UPDATE_NAVIGATION', 'navigation', 'global', 'Updated header/footer navigation tree');
  res.json(db.memoryData.navigation);
});

// ----------------------------------------------------
// 9. SITE SETTINGS & SEO
// ----------------------------------------------------

app.get('/api/admin/settings', authMiddleware, (req, res) => {
  res.json(db.memoryData.settings);
});

app.put('/api/admin/settings', authMiddleware, requireRole('super_admin'), (req, res) => {
  db.memoryData.settings = {
    ...db.memoryData.settings,
    ...req.body
  };
  db.save();
  db.logAction(req.user.email, 'UPDATE_SETTINGS', 'settings', 'global', 'Updated global site settings and maintenance toggles');
  res.json(db.memoryData.settings);
});

// ----------------------------------------------------
// 10. AUDIT LOGS & SYSTEM EXPORTS
// ----------------------------------------------------

app.get('/api/admin/logs', authMiddleware, requireRole('super_admin', 'editor'), (req, res) => {
  const { action, limit } = req.query;
  let logs = db.get('audit_logs');
  if (action && action !== 'all') {
    logs = logs.filter(l => l.action === action);
  }
  const max = parseInt(limit, 10) || 100;
  res.json(logs.slice(0, max));
});

app.get('/api/admin/logs/export', authMiddleware, requireRole('super_admin'), (req, res) => {
  const format = req.query.format || 'csv';
  const logs = db.get('audit_logs');

  if (format === 'json') {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=alc_audit_logs_${Date.now()}.json`);
    return res.json(logs);
  }

  const headers = ['ID', 'User', 'Action', 'Entity Type', 'Entity ID', 'Details', 'Timestamp'];
  const rows = logs.map(l => [
    l.id,
    l.user_email,
    l.action,
    l.entity_type,
    l.entity_id,
    `"${(l.details || '').replace(/"/g, '""')}"`,
    l.created_at
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=alc_audit_logs_${Date.now()}.csv`);
  res.send(csv);
});

// Full Data Export (JSON)
app.get('/api/admin/export/all', authMiddleware, requireRole('super_admin'), (req, res) => {
  const dump = { ...db.memoryData };
  // Strip password hashes
  if (dump.users) {
    dump.users = dump.users.map(({ password_hash, ...rest }) => rest);
  }
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename=alc_backup_full_${Date.now()}.json`);
  db.logAction(req.user.email, 'BACKUP_FULL', 'database', 'all', 'Exported full JSON snapshot');
  res.json(dump);
});

// ----------------------------------------------------
// 11. STATIC FILE SERVING & ROUTE REWRITES
// ----------------------------------------------------

// Keep backend source and stored records outside public static routes.
app.use((req, res, next) => {
  let requestPath;
  try {
    requestPath = decodeURIComponent(req.path);
  } catch {
    return res.sendStatus(400);
  }
  if (path.posix.normalize(requestPath.replace(/\\/g, '/')).split('/')[1]?.toLowerCase() === 'server') {
    return res.sendStatus(404);
  }
  next();
});

// Local fallback visitor counter when running local Express dev server
let localTotalVisitors = 0;
app.post('/api/cms/presence', (req, res) => {
  const rawCookie = req.get('cookie') || '';
  const visitorMatch = rawCookie.match(/(?:^|; *)alc_visitor=([a-zA-Z0-9-]+)(?:;|$)/);
  if (!visitorMatch) {
    localTotalVisitors += 1;
    res.cookie('alc_visitor', 'local-' + Date.now(), { httpOnly: true, sameSite: 'strict', path: '/api/cms/presence', maxAge: 24 * 60 * 60 * 1000 });
  } else if (localTotalVisitors === 0) {
    localTotalVisitors = 1;
  }
  res.json({ total: localTotalVisitors, online: 1 });
});

// Serve public static assets and pages
app.use(express.static(ROOT_DIR));

// Public & Catch-all Fallback
app.use((req, res) => {
  const p = req.path.toLowerCase();
  if (
    p.startsWith('/admin') ||
    p.startsWith('/api/auth') ||
    p.startsWith('/community') ||
    p.startsWith('/network') ||
    p.startsWith('/chapters') ||
    p.startsWith('/login') ||
    p.startsWith('/disclaimer')
  ) {
    return res.status(404).send('Not Found');
  }
  const cleanPath = req.path.replace(/^\//, '');
  if (cleanPath) {
    const publicFile = path.join(ROOT_DIR, `${cleanPath}.html`);
    if (fs.existsSync(publicFile)) {
      return res.sendFile(publicFile);
    }
  }
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

// Start Server if run directly
const PORT = process.env.PORT || 8080;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(` ALC Server running at: http://localhost:${PORT}`);
    console.log(` API Health:          http://localhost:${PORT}/api/public-data`);
    console.log(`===============================================`);
  });
}

module.exports = app;
