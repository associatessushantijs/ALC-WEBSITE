/**
 * ALC Public Site — Dynamic Content Hydration & Real-Time Admin Sync
 * Connects all public pages to live Admin API data and immediate local admin updates.
 */

(function () {
  'use strict';

  const STORAGE_OVERRIDE_KEY = 'alc_public_data_launch';

  // Format clean phone for WhatsApp wa.me links
  function cleanPhoneForWa(phone) {
    if (!phone) return '918448446004';
    return phone.replace(/[^0-9]/g, '');
  }

  // Apply public data (from API or local admin override) to the live DOM
  function applyPublicData(data) {
    if (!data) return;

    const settings = data.settings || {};
    const hero = data.hero || {};
    const opps = data.opportunities || [];
    const events = data.events || [];

    // ─────────────────────────────────────────────────────────────
    // 1. Maintenance Mode Banner
    // ─────────────────────────────────────────────────────────────
    let banner = document.getElementById('alc-maintenance-banner');
    if (settings.maintenance_mode) {
      if (!banner) {
        banner = document.createElement('div');
        banner.id = 'alc-maintenance-banner';
        banner.style.cssText = 'background:#D97706; color:white; padding:12px 18px; text-align:center; font-size:0.9rem; font-weight:600; position:sticky; top:0; z-index:99999; box-shadow:0 4px 12px rgba(0,0,0,0.25);';
        document.body.prepend(banner);
      }
      banner.innerHTML = `⚠️ <span>${settings.maintenance_message || 'Platform Maintenance Notice: Scheduled updates in progress.'}</span>`;
    } else if (banner) {
      banner.remove();
    }

    // ─────────────────────────────────────────────────────────────
    // 2. Global Site Branding & Settings
    // ─────────────────────────────────────────────────────────────
    if (settings.site_name) {
      document.querySelectorAll('.alc-brand-titles strong').forEach(el => {
        el.textContent = settings.site_name;
      });
    }
    if (settings.tagline) {
      document.querySelectorAll('.alc-brand-titles small').forEach(el => {
        el.textContent = settings.tagline;
      });
    }

    // ─────────────────────────────────────────────────────────────
    // 3. WhatsApp Helpline Sync (across all pages, headers, footers)
    // ─────────────────────────────────────────────────────────────
    const waPhone = settings.whatsapp_helpline || settings.contact_phone || '+91 84484 46004';
    const cleanWa = cleanPhoneForWa(waPhone);

    document.querySelectorAll('a[href*="wa.me"]').forEach(a => {
      const oldHref = a.getAttribute('href');
      let textParam = '';
      if (oldHref && oldHref.includes('text=')) {
        const m = oldHref.match(/text=([^&]*)/);
        if (m) textParam = m[1];
      }
      a.href = `https://wa.me/${cleanWa}${textParam ? '?text=' + textParam : ''}`;
      if (a.getAttribute('title')) {
        a.setAttribute('title', `Chat on WhatsApp (${waPhone})`);
      }

      // Update child text nodes matching WhatsApp or phone numbers
      Array.from(a.childNodes).forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          const t = node.textContent;
          if (t.includes('WhatsApp:')) {
            node.textContent = `WhatsApp: ${waPhone}`;
          } else if (t.includes('Chat on WhatsApp')) {
            node.textContent = `Chat on WhatsApp (${waPhone})`;
          } else if (/\+91\s*[0-9\s-]+/.test(t)) {
            node.textContent = t.replace(/\+91\s*[0-9\s-]+/, waPhone);
          }
        }
      });
    });

    // Update WhatsApp display text in announcement bars, action cards, and buttons
    document.querySelectorAll('[aria-label*="WhatsApp"], .topbar a[href*="wa.me"], .alc-action-card p, .alc-action-desc').forEach(el => {
      if (el.textContent && el.textContent.includes('WhatsApp:')) {
        el.textContent = el.textContent.replace(/WhatsApp:\s*\+91\s*[0-9\s-]+/, `WhatsApp: ${waPhone}`);
      } else if (el.textContent && el.textContent.includes('WhatsApp helpline')) {
        el.textContent = el.textContent.replace(/\+91\s*[0-9\s-]+/, waPhone);
      }
    });

    // ─────────────────────────────────────────────────────────────
    // 4. Contact Email Sync (across all mailto: links and footer)
    // ─────────────────────────────────────────────────────────────
    if (settings.contact_email) {
      document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
        const oldHref = a.getAttribute('href');
        let queryParam = '';
        if (oldHref && oldHref.includes('?')) {
          queryParam = oldHref.substring(oldHref.indexOf('?'));
        }
        a.href = `mailto:${settings.contact_email}${queryParam}`;
        if (a.textContent.includes('@')) {
          a.textContent = settings.contact_email;
        }
      });
    }

    // ─────────────────────────────────────────────────────────────
    // 5. Homepage Hero Section (index.html)
    // ─────────────────────────────────────────────────────────────
    if (hero && hero.status === 'published') {
      // Hero Headline
      const heroH1 = document.querySelector('.alc-hero-left h1') || document.querySelector('.alc-compact-hero h1') || document.querySelector('.alc-hero h1');
      if (heroH1 && hero.title) {
        heroH1.textContent = hero.title;
      }

      // Hero Subtitle / Lead
      const heroLead = document.querySelector('.alc-hero-left .alc-lead') || document.querySelector('.alc-compact-hero .alc-lead') || document.querySelector('.alc-hero .alc-lead');
      if (heroLead && hero.subtitle) {
        heroLead.textContent = hero.subtitle;
      }

      // Babasaheb Quote
      const quoteEl = document.querySelector('.alc-dual-content em');
      if (quoteEl && hero.meta && hero.meta.portrait_quote) {
        const cleanQuote = hero.meta.portrait_quote.replace(/^[“"']|[”"']$/g, '').trim();
        quoteEl.textContent = `“${cleanQuote}”`;
      }
    }

    // ─────────────────────────────────────────────────────────────
    // 6. Contact Page Particulars (contact.html)
    // ─────────────────────────────────────────────────────────────
    if (window.location.pathname.includes('contact')) {
      if (settings.contact_email) {
        document.querySelectorAll('.contact-routing-email, [data-contact-email]').forEach(el => {
          el.href = `mailto:${settings.contact_email}`;
          el.textContent = settings.contact_email;
        });
      }
      if (settings.office_address) {
        document.querySelectorAll('.contact-routing-address, [data-contact-address]').forEach(el => {
          el.textContent = settings.office_address;
        });
      }
    }

    // ─────────────────────────────────────────────────────────────
    // 7. Opportunities Hub (career.html)
    // ─────────────────────────────────────────────────────────────
    const oppsContainer = document.getElementById('opportunities-section');
    if (oppsContainer && opps.length > 0) {
      const grid = oppsContainer.querySelector('.grid') || oppsContainer.querySelector('.opp-grid') || oppsContainer.querySelector('[data-empty-state]')?.parentElement;
      if (grid) {
        const emptyState = oppsContainer.querySelector('[data-empty-state]');
        if (emptyState) emptyState.style.display = 'none';

        // Remove previously injected dynamic cards
        oppsContainer.querySelectorAll('.dynamic-opp-card').forEach(c => c.remove());

        opps.forEach(o => {
          const card = document.createElement('div');
          card.className = 'opp-card dynamic-opp-card';
          card.dataset.category = o.category || '';
          card.dataset.type = o.type || '';
          card.innerHTML = `
            <div class="opp-card-top">
              <div class="card-meta">
                <span class="badge badge-blue">${(o.category || 'OPPORTUNITY').toUpperCase()}</span>
                <span class="badge badge-gray">${(o.type || '').toUpperCase()}</span>
                ${o.featured ? '<span class="badge badge-amber">FEATURED</span>' : ''}
              </div>
              <h3 class="opp-title">
                ${o.title}
              </h3>
              <div class="opp-org">${o.organisation || ''}</div>
              <p class="opp-desc">${o.description || ''}</p>
              ${o.eligibility ? `<div class="opp-meta"><strong>Eligibility:</strong> ${o.eligibility}</div>` : ''}
            </div>
            <div class="opp-card-bottom">
              <span class="opp-meta"><strong>Deadline:</strong> ${o.deadline || ''}</span>
              ${o.apply_url ? `<a href="${o.apply_url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Apply Officially ↗</a>` : ''}
            </div>
          `;
          grid.appendChild(card);
        });

        const countEl = oppsContainer.querySelector('[data-filter-count]');
        if (countEl) countEl.textContent = opps.length;
      }
    }

    // ─────────────────────────────────────────────────────────────
    // 8. Events Calendar (events.html)
    // ─────────────────────────────────────────────────────────────
    const eventsContainer = document.getElementById('events-section');
    if (eventsContainer && events.length > 0) {
      const upcomingPanel = document.querySelector('#panel-upcoming') || eventsContainer;
      const emptyState = upcomingPanel.querySelector('[data-empty-state]');
      if (emptyState) emptyState.style.display = 'none';

      upcomingPanel.querySelectorAll('.dynamic-event-card').forEach(c => c.remove());

      events.forEach(e => {
        const d = new Date(e.date);
        const monthStr = isNaN(d.getTime()) ? 'UPCOMING' : d.toLocaleString('default', { month: 'short' }).toUpperCase();
        const dayNum = isNaN(d.getTime()) ? '&bull;' : d.getDate();

        const card = document.createElement('div');
        card.className = 'event-card dynamic-event-card';
        card.dataset.category = e.category || '';
        card.innerHTML = `
          <div class="event-date">
            <span class="month">${monthStr}</span>
            <span class="day">${dayNum}</span>
          </div>
          <div class="event-body">
            <span class="badge badge-amber" style="margin-bottom:0.5rem;">${(e.category || '').toUpperCase()}</span>
            <h3 class="event-title">${e.title}</h3>
            <div class="event-meta">${[e.location, e.time].filter(Boolean).join(' &bull; ')}</div>
            <p class="event-desc">${e.description || ''}</p>
            ${e.speaker ? `<div style="font-size:0.85rem; color:var(--alc-ink); margin-top:0.4rem;"><strong>Speaker:</strong> ${e.speaker}</div>` : ''}
          </div>
          <div class="event-card-actions">
            ${e.registration_url ? `<a href="${e.registration_url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Register / Details ↗</a>` : ''}
          </div>
        `;
        upcomingPanel.appendChild(card);
      });
    }
  }

  // Fetch live public data from API with cache-busting
  async function loadPublicData() {
    // 1. Immediately check for local admin override (0ms instant sync)
    try {
      const localOverride = localStorage.getItem(STORAGE_OVERRIDE_KEY);
      if (localOverride) {
        const parsed = JSON.parse(localOverride);
        applyPublicData(parsed);
      }
    } catch (e) {}

    // 2. Fetch fresh live data from server API
    try {
      const res = await fetch(`/api/public-data?_t=${Date.now()}`, {
        cache: 'no-store'
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data) {
        applyPublicData(data);
        // Update local cache
        try {
          localStorage.setItem(STORAGE_OVERRIDE_KEY, JSON.stringify(data));
        } catch (e) {}
      }
    } catch (err) {
      console.warn('Live public data hydration note:', err.message);
    }
  }

  // Listen to cross-tab storage updates, custom admin update events, and BroadcastChannel
  try {
    const channel = new BroadcastChannel('alc_admin_channel');
    channel.onmessage = (e) => {
      if (e.data && e.data.data) {
        applyPublicData(e.data.data);
      } else {
        loadPublicData();
      }
    };
  } catch (err) {}

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_OVERRIDE_KEY && e.newValue) {
      try {
        applyPublicData(JSON.parse(e.newValue));
      } catch (err) {}
    }
  });

  window.addEventListener('alc_admin_update', (e) => {
    if (e.detail) {
      applyPublicData(e.detail);
    } else {
      loadPublicData();
    }
  });

  // Run on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      loadPublicData();
    });
  } else {
    loadPublicData();
  }
})();
