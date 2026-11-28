/**
 * ALC — Database & Persistence Engine
 * Supports local file storage (server/data/launch-db.json) with ACID atomic writes
 * and fallback to in-memory/temp storage for serverless environments.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'launch-db.json');
const os = require('os');
const TMP_DB_FILE = path.join(os.tmpdir(), 'alc_launch_db.json');

// Helper to hash password with salt
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, originalHash] = storedHash.split(':');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return hash === originalHash;
}

// Start with public contact details and empty collections.
function getInitialSeed() {
  const adminEmail = process.env.ALC_ADMIN_EMAIL;
  const adminPassword = process.env.ALC_ADMIN_PASSWORD;
  const now = new Date().toISOString();
  return {
    users: adminEmail && adminPassword ? [{
      id: 'usr_configured_admin',
      name: 'ALC Administrator',
      email: adminEmail.trim().toLowerCase(),
      password_hash: hashPassword(adminPassword),
      role: 'super_admin',
      status: 'active',
      last_login: null,
      created_at: now,
      updated_at: now
    }] : [],
    content_items: [],
    opportunities: [],
    events: [],
    resources: [],
    chapters: [],
    messages: [],
    media: [],
    navigation: [],
    settings: {
      site_name: 'Ambedkarite Lawyers Collective',
      tagline: 'Justice Through Law',
      contact_email: 'connectwithalc@gmail.com',
      contact_phone: '+91 84484 46004',
      whatsapp_helpline: '+91 84484 46004',
      office_address: '',
      social_links: { substack: 'https://ambedkaritelawyers.substack.com' },
      seo: {},
      maintenance_mode: false,
      maintenance_message: ''
    },
    audit_logs: [],
    applications: [],
    community_members: [],
    community_groups: [],
    community_posts: [],
    community_comments: [],
    community_reels: [],
    community_reports: [],
    community_notifications: []
  };
}

class Database {
  constructor() {
    this.memoryData = null;
    this.init();
  }

  init() {
    try {
      try {
        if (!fs.existsSync(DATA_DIR)) {
          fs.mkdirSync(DATA_DIR, { recursive: true });
        }
      } catch (dirErr) {
        // Read-only serverless environment
      }

      let raw = null;
      if (fs.existsSync(TMP_DB_FILE)) {
        try { raw = fs.readFileSync(TMP_DB_FILE, 'utf-8'); } catch (e) {}
      }
      if (!raw && fs.existsSync(DB_FILE)) {
        try { raw = fs.readFileSync(DB_FILE, 'utf-8'); } catch (e) {}
      }

      if (!raw) {
        const seed = getInitialSeed();
        this.memoryData = seed;
        try {
          if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
          fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
        } catch (e) {}
        try {
          fs.writeFileSync(TMP_DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
        } catch (e) {}
      } else {
        this.memoryData = JSON.parse(raw);

        const defaultSeed = getInitialSeed();
        let changed = false;
        for (const [key, value] of Object.entries(defaultSeed)) {
          if (this.memoryData[key] == null || (key === 'users' && this.memoryData.users.length === 0 && value.length > 0)) {
            this.memoryData[key] = value;
            changed = true;
          }
        }
        if (changed) {
          this.save();
        }
      }
    } catch (err) {
      console.warn('Filesystem persistence warning (using in-memory fallback):', err.message);
      if (!this.memoryData) {
        this.memoryData = getInitialSeed();
      }
    }
  }

  get(collection) {
    if (!this.memoryData[collection]) {
      this.memoryData[collection] = [];
    }
    return this.memoryData[collection];
  }

  save() {
    const jsonStr = JSON.stringify(this.memoryData, null, 2);

    // 1. Write to local repo DATA_DIR
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tempFile = path.join(DATA_DIR, 'db.tmp.' + Date.now() + '.' + Math.random().toString(36).substr(2, 4));
      fs.writeFileSync(tempFile, jsonStr, 'utf-8');
      fs.renameSync(tempFile, DB_FILE);
    } catch (err) {
      // Expected in read-only serverless filesystems
    }

    // 2. Also write to serverless writable /tmp directory
    try {
      const tmpTemp = TMP_DB_FILE + '.tmp.' + Date.now() + '.' + Math.random().toString(36).substr(2, 4);
      fs.writeFileSync(tmpTemp, jsonStr, 'utf-8');
      fs.renameSync(tmpTemp, TMP_DB_FILE);
    } catch (err) {
      // Ignore tmp errors
    }
  }

  logAction(userEmail, action, entityType, entityId, details = '') {
    const log = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      user_email: userEmail || 'anonymous',
      action,
      entity_type: entityType,
      entity_id: entityId || '',
      details: typeof details === 'object' ? JSON.stringify(details) : String(details),
      created_at: new Date().toISOString()
    };
    if (!this.memoryData.audit_logs) this.memoryData.audit_logs = [];
    this.memoryData.audit_logs.unshift(log);
    // Keep max 1000 logs
    if (this.memoryData.audit_logs.length > 1000) {
      this.memoryData.audit_logs = this.memoryData.audit_logs.slice(0, 1000);
    }
    this.save();
    return log;
  }
}

const db = new Database();

module.exports = {
  db,
  hashPassword,
  verifyPassword
};
