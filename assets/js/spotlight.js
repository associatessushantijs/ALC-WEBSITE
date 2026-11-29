/**
 * Ambedkarite Lawyers Collective (ALC) — Spotlight Dynamic Showcase
 * Automatically reshuffles with latest events, fellowships, and opportunities
 * on every page reload, return visit, or interactive shuffle request.
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'alc_last_spotlight_idx';

  const SPOTLIGHT_ITEMS = [
    {
      id: 'constitution-day',
      categoryType: 'event',
      badge: '📸 Featured Event Slide • 26 Nov',
      slideImg: 'assets/img/uploads/1795716623974_fin_sl_1.png',
      altText: 'Constitution Day Commemorative Slide - ALC and GASA remembering Dr. B.R. Ambedkar',
      tags: [
        { label: 'Commemorative Symposium', isJoint: false },
        { label: 'ALC & GASA Joint Convening', isJoint: true }
      ],
      title: 'Constitution Day: Remembering the Transformative Vision of Dr. B.R. Ambedkar',
      org: '<strong>Jointly Convened by:</strong> Ambedkarite Lawyers Collective (ALC) &amp; Global Ambedkarite Scholars Association (GASA)',
      desc: 'Annual commemorative symposium and release of the Constitution Day archival slide, examining Dr. Ambedkar’s transformative constitutional morality, substantive equality under Article 14, and social democracy.',
      meta: [
        { icon: '🗓️', label: 'Date', value: '26 November (Annual Flagship)' },
        { icon: '🏛️', label: 'Conveners', value: 'ALC & GASA Joint Assembly' },
        { icon: '📍', label: 'Format', value: 'Hybrid Convening & Slide Release' },
        { icon: '📜', label: 'Access', value: 'Publicly Archiving All Papers' }
      ],
      actions: [
        { text: 'Browse Events Calendar &rarr;', href: 'events.html', primary: true },
        { text: 'View Full Slide ↗', onclick: 'window.alcOpenSpotlightModal()', primary: false },
        { text: 'Inquire via WhatsApp', href: 'https://wa.me/918448446004?text=Hello%20ALC%2C%20I%20would%20like%20to%20inquire%20about%20ALC%20events.', isExternal: true }
      ]
    },
    {
      id: 'chamber-fellowship',
      categoryType: 'opportunity',
      badge: '💼 Fellowship Open • Careers & Mentorship',
      slideImg: 'assets/img/spotlight/spotlight-fellowship.webp',
      altText: '2026 Chamber Mentorship and Litigation Placement Fellowship - ALC',
      tags: [
        { label: 'Chamber Fellowship', isJoint: false },
        { label: 'First-Generation Advocates', isJoint: true },
        { label: 'Stipend Provided', isJoint: false }
      ],
      title: '2026 Chamber Mentorship &amp; Litigation Placement Fellowship',
      org: '<strong>Administered by:</strong> ALC Careers &amp; Mentorship Desk in partnership with Senior Advocates',
      desc: 'Structured 6-month litigation fellowship pairing early-career Dalit, Bahujan, and Adivasi advocates with leading chambers in the Supreme Court and State High Courts. Includes monthly stipend, trial &amp; appellate drafting mentorship, and court appearance exposure.',
      meta: [
        { icon: '⚖️', label: 'Eligibility', value: 'Law Graduates & Advocates (0–3 Yrs PQE)' },
        { icon: '🏛️', label: 'Placements', value: 'Supreme Court & High Court Chambers' },
        { icon: '💼', label: 'Support', value: 'Structured Monthly Allowance Provided' },
        { icon: '📅', label: 'Timeline', value: 'Spring / Summer 2026 Cohort' }
      ],
      actions: [
        { text: 'View Fellowship &amp; Apply &rarr;', href: 'career.html', primary: true },
        { text: 'View Full Slide ↗', onclick: 'window.alcOpenSpotlightModal()', primary: false },
        { text: 'Apply / Inquire via WhatsApp', href: 'https://wa.me/918448446004?text=Hello%20ALC%2C%20I%20am%20interested%20in%20the%202026%20Chamber%20Mentorship%20Fellowship.', isExternal: true }
      ]
    },
    {
      id: 'representation-audit',
      categoryType: 'research',
      badge: '📊 Research Release • Diversity Audit',
      slideImg: 'assets/img/spotlight/spotlight-audit.webp',
      altText: 'Higher Judiciary Representation Audit - ALC Empirical Baseline Report',
      tags: [
        { label: 'Empirical Research', isJoint: false },
        { label: 'Social Diversity on Bench', isJoint: true },
        { label: 'Open Data Dossier', isJoint: false }
      ],
      title: 'Higher Judiciary Representation Audit: 2026 High Court Baseline Report',
      org: '<strong>Conducted by:</strong> ALC Research &amp; Data Intelligence Wing',
      desc: 'Comprehensive empirical survey auditing social diversity, caste composition, and collegium recommendations across all 25 High Courts and the Supreme Court of India, establishing empirical baselines for equitable judicial appointments.',
      meta: [
        { icon: '🏛️', label: 'Audit Scope', value: 'Supreme Court & 25 State High Courts' },
        { icon: '📈', label: 'Key Finding', value: 'Severe Underrepresentation Documented' },
        { icon: '📑', label: 'Deliverables', value: 'Interactive Dashboard & Research Dossier' },
        { icon: '🔍', label: 'Status', value: 'Open-Access Public Resource' }
      ],
      actions: [
        { text: 'Explore Audit Dashboard &rarr;', href: 'representation-audit.html', primary: true },
        { text: 'View Full Slide ↗', onclick: 'window.alcOpenSpotlightModal()', primary: false },
        { text: 'Request Full Research Dossier', href: 'https://wa.me/918448446004?text=Hello%20ALC%2C%20I%20would%20like%20to%20request%20the%20Representation%20Audit%20Report.', isExternal: true }
      ]
    },
    {
      id: 'pro-bono-docket',
      categoryType: 'legalaid',
      badge: '⚖️ Legal Aid Update • Pro Bono Network',
      slideImg: 'assets/img/spotlight/spotlight-legal-aid.webp',
      altText: 'District Court Pro Bono Legal Defense Docket - ALC Access to Justice',
      tags: [
        { label: 'Access to Justice', isJoint: false },
        { label: 'Pro Bono Defense', isJoint: true },
        { label: 'Grassroots Representation', isJoint: false }
      ],
      title: 'District Court Pro Bono Legal Defense Docket',
      org: '<strong>Coordinated by:</strong> ALC Access to Justice Mission &amp; Community Legal Defense Cell',
      desc: 'ALC is actively onboarding pro bono defense advocates across tier-2 and tier-3 district courts to provide free legal representation for marginalized individuals facing caste discrimination, arbitrary arrests, and custodial violations.',
      meta: [
        { icon: '📍', label: 'Coverage', value: 'Pan-India District & Sessions Courts' },
        { icon: '🛡️', label: 'Focus', value: 'Bail Jurisprudence & Criminal Defense' },
        { icon: '👥', label: 'Beneficiaries', value: '100% Free for Marginalized Litigants' },
        { icon: '🤝', label: 'Network', value: 'Advocates Empaneled Pro Bono' }
      ],
      actions: [
        { text: 'Seek Free Legal Aid &rarr;', href: 'seek-legal-aid.html', primary: true },
        { text: 'Join as Pro Bono Counsel &rarr;', href: 'join-alc.html', primary: false },
        { text: 'Urgent Legal Helpline', href: 'https://wa.me/918448446004?text=Urgent%20Legal%20Aid%20Request%3A%20I%20require%20legal%20assistance.', isExternal: true }
      ]
    },
    {
      id: 'pil-masterclass',
      categoryType: 'workshop',
      badge: '🎓 Workshop Alert • Practical Advocacy',
      slideImg: 'assets/img/spotlight/spotlight-masterclass.webp',
      altText: 'Constitutional Law & PIL Drafting Masterclass - ALC Practical Workshop',
      tags: [
        { label: 'Practical Advocacy', isJoint: false },
        { label: 'Article 32 & 226 Practice', isJoint: true },
        { label: 'Cohort Training', isJoint: false }
      ],
      title: 'Constitutional Law Masterclass &amp; Appellate PIL Drafting Bootcamp',
      org: '<strong>Convened by:</strong> ALC Academic &amp; Practical Advocacy Cell',
      desc: 'Intensive practical weekend workshop led by experienced constitutional lawyers. Topics include formulating substantive Article 14 &amp; 21 arguments, drafting high-impact writ petitions, evidentiary requirements for PILs, and oral advocacy before High Courts.',
      meta: [
        { icon: '📜', label: 'Curriculum', value: 'Writ Drafting & Substantive Equality' },
        { icon: '🏛️', label: 'Faculty', value: 'Senior Constitutional Practitioners' },
        { icon: '💻', label: 'Format', value: 'Live Interactive Virtual Masterclass' },
        { icon: '🗓️', label: 'Schedule', value: 'Bi-Monthly Weekend Intensives' }
      ],
      actions: [
        { text: 'View Workshop Schedule &rarr;', href: 'events.html', primary: true },
        { text: 'View Full Slide ↗', onclick: 'window.alcOpenSpotlightModal()', primary: false },
        { text: 'Register via WhatsApp', href: 'https://wa.me/918448446004?text=Hello%20ALC%2C%20I%20would%20like%20to%20register%20for%20the%20Constitutional%20Law%20Masterclass.', isExternal: true }
      ]
    },
    {
      id: 'global-scholarships',
      categoryType: 'opportunity',
      badge: '🌍 Scholarship Alert • Higher Education',
      slideImg: 'assets/img/spotlight/spotlight-scholarships.webp',
      altText: 'Global Scholarships & International LL.M. Desk - ALC Higher Education',
      tags: [
        { label: 'International LL.M.', isJoint: false },
        { label: 'Ph.D. Routes', isJoint: true },
        { label: '1-on-1 Mentorship', isJoint: false }
      ],
      title: 'Global Scholarships &amp; Higher Education Desk: International LL.M. Pathways',
      org: '<strong>Organized by:</strong> ALC Higher Education &amp; International Pathways Desk',
      desc: 'Specialized mentorship, statement-of-purpose (SOP) reviews, and funding guidance for Dalit and Bahujan law graduates targeting Chevening, Commonwealth, Inlaks, and Fulbright scholarships for LL.M. and doctoral studies abroad.',
      meta: [
        { icon: '🎓', label: 'Target Degrees', value: 'International LL.M. & Ph.D. in Law' },
        { icon: '🌍', label: 'Destinations', value: 'UK, US, Europe & Leading Global Law Schools' },
        { icon: '📝', label: 'Guidance', value: 'Free 1-on-1 SOP & Application Review' },
        { icon: '📅', label: 'Admissions Cycle', value: '2026–2027 Admissions Open' }
      ],
      actions: [
        { text: 'Explore Opportunities Hub &rarr;', href: 'career.html', primary: true },
        { text: 'View Full Slide ↗', onclick: 'window.alcOpenSpotlightModal()', primary: false },
        { text: 'Inquire with Higher Ed Desk', href: 'https://wa.me/918448446004?text=Hello%20ALC%2C%20I%20would%20like%20guidance%20for%20International%20LLM%20applications.', isExternal: true }
      ]
    }
  ];

  let currentIndex = 0;
  let isShuffling = false;

  function pickFreshIndex() {
    let lastIdx = -1;
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored !== null) lastIdx = parseInt(stored, 10);
    } catch (e) {}

    const candidates = [];
    for (let i = 0; i < SPOTLIGHT_ITEMS.length; i++) {
      if (i !== lastIdx) candidates.push(i);
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    return chosen !== undefined ? chosen : 0;
  }

  function renderSpotlight(idx, animate) {
    if (idx < 0 || idx >= SPOTLIGHT_ITEMS.length) idx = 0;
    currentIndex = idx;
    const item = SPOTLIGHT_ITEMS[idx];
    if (!item) return;

    try {
      sessionStorage.setItem(STORAGE_KEY, idx.toString());
    } catch (e) {}

    const card = document.getElementById('alc-spotlight-card');
    const shuffleBtn = document.getElementById('alc-spotlight-shuffle-btn');

    if (animate && card) {
      isShuffling = true;
      card.classList.add('is-shuffling');
      if (shuffleBtn) shuffleBtn.classList.add('is-spinning');
    }

    setTimeout(function () {
      // Badge
      const badgeEl = document.getElementById('alc-spotlight-badge');
      if (badgeEl) badgeEl.textContent = item.badge;

      // Slide image
      const imgEl = document.getElementById('alc-spotlight-slide-img');
      if (imgEl) {
        imgEl.src = item.slideImg;
        imgEl.alt = item.altText;
      }

      // Tags
      const tagsEl = document.getElementById('alc-spotlight-tags');
      if (tagsEl) {
        tagsEl.innerHTML = item.tags
          .map(t => `<span class="alc-event-tag ${t.isJoint ? 'joint' : ''}">${t.label}</span>`)
          .join('');
      }

      // Title
      const titleEl = document.getElementById('alc-spotlight-title');
      if (titleEl) titleEl.innerHTML = item.title;

      // Org
      const orgEl = document.getElementById('alc-spotlight-org');
      if (orgEl) orgEl.innerHTML = item.org;

      // Description
      const descEl = document.getElementById('alc-spotlight-desc');
      if (descEl) descEl.textContent = item.desc;

      // Meta items
      const metaEl = document.getElementById('alc-spotlight-meta');
      if (metaEl) {
        metaEl.innerHTML = item.meta
          .map(m => `<div class="alc-event-meta-item"><span>${m.icon}</span> <span><strong>${m.label}:</strong> ${m.value}</span></div>`)
          .join('');
      }

      // Action buttons
      const actionsEl = document.getElementById('alc-spotlight-actions');
      if (actionsEl) {
        actionsEl.innerHTML = item.actions
          .map(a => {
            if (a.primary) {
              return `<a href="${a.href}" class="alc-btn alc-btn-primary" style="padding:10px 20px; font-size:0.86rem;">${a.text}</a>`;
            } else if (a.onclick) {
              return `<button type="button" class="alc-btn" style="background:#fff; border:1px solid var(--alc-line, #e2e8f0); color:var(--alc-ink, #0A1931); padding:10px 18px; font-size:0.86rem; cursor:pointer;" onclick="${a.onclick}">${a.text}</button>`;
            } else {
              return `<a href="${a.href}" target="_blank" rel="noopener" class="alc-btn" style="background:#fff; border:1px solid var(--alc-line, #e2e8f0); color:var(--alc-ink, #0A1931); padding:10px 18px; font-size:0.86rem; text-decoration:none;">${a.text}</a>`;
            }
          })
          .join('');
      }

      // Counter labels
      const idxLabel = document.getElementById('alc-spotlight-index-label');
      if (idxLabel) idxLabel.textContent = (idx + 1).toString();
      const totLabel = document.getElementById('alc-spotlight-total-label');
      if (totLabel) totLabel.textContent = SPOTLIGHT_ITEMS.length.toString();

      // Modal preview synchronization
      const modalImg = document.getElementById('alc-modal-img');
      if (modalImg) modalImg.src = item.slideImg;
      const modalCap = document.getElementById('alc-modal-caption');
      if (modalCap) modalCap.textContent = item.title.replace(/&amp;/g, '&');

      if (card) {
        card.classList.remove('is-shuffling');
      }
      if (shuffleBtn) {
        shuffleBtn.classList.remove('is-spinning');
      }
      isShuffling = false;
    }, animate ? 150 : 0);
  }

  window.alcShuffleSpotlight = function () {
    if (isShuffling) return;
    const candidates = [];
    for (let i = 0; i < SPOTLIGHT_ITEMS.length; i++) {
      if (i !== currentIndex) candidates.push(i);
    }
    const nextIdx = candidates[Math.floor(Math.random() * candidates.length)];
    renderSpotlight(nextIdx, true);
  };

  window.alcNextSpotlight = function () {
    if (isShuffling) return;
    const nextIdx = (currentIndex + 1) % SPOTLIGHT_ITEMS.length;
    renderSpotlight(nextIdx, true);
  };

  window.alcPrevSpotlight = function () {
    if (isShuffling) return;
    const prevIdx = (currentIndex - 1 + SPOTLIGHT_ITEMS.length) % SPOTLIGHT_ITEMS.length;
    renderSpotlight(prevIdx, true);
  };

  window.alcOpenSpotlightModal = function () {
    const modal = document.getElementById('alc-slide-modal');
    if (modal) modal.style.display = 'flex';
  };

  function init() {
    const shuffleBtn = document.getElementById('alc-spotlight-shuffle-btn');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', function (e) {
        e.preventDefault();
        window.alcShuffleSpotlight();
      });
    }

    // Auto-reshuffle on initial page load
    const freshIdx = pickFreshIndex();
    renderSpotlight(freshIdx, false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Auto-reshuffle on back/forward cache navigation (bfcache)
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      renderSpotlight(pickFreshIndex(), true);
    }
  });
})();
