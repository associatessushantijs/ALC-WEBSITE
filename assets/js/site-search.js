/**
 * ALC Universal Site Search Engine
 * Provides instant public content search across all pages, legal aid resources,
 * mentorship opportunities, events, and institutional publications.
 */

(function () {
  'use strict';

  // Comprehensive static index of all public ALC content
  const SITE_INDEX = [
    {
      id: 'p_home',
      title: 'Ambedkarite Lawyers Collective — Home',
      url: 'index.html',
      category: 'Pages',
      type: 'page',
      keywords: 'home main portal sushant inderjeet singh ambedkar constitution justice through law advocate high court delhi',
      excerpt: 'National collective of Ambedkarite lawyers, judicial scholars, and law students transforming individual excellence into collective strength for social justice, pro bono representation, and diversity.'
    },
    {
      id: 'p_events_showcase',
      title: 'Events & Slide Gallery — Constitution Day & Symposia',
      url: 'index.html#alc-events-showcase',
      category: 'Events & Slides',
      type: 'event',
      keywords: 'constitution day slides photos dr ambedkar gasa 26 november symposium presentation gallery instagram google photos',
      excerpt: 'Commemorative presentation slides, event photographs, and proceedings from ALC’s national symposia, including the Constitution Day joint convening with GASA.'
    },
    {
      id: 'p_newsletter',
      title: 'The ALC Dispatch — Substack Newsletter & Legal Articles',
      url: 'newsletter.html',
      category: 'Pages',
      type: 'page',
      keywords: 'newsletter substack dispatch articles ambedkaritelawyers subscribe publications weekly legal updates',
      excerpt: 'Official Substack publication of the Ambedkarite Lawyers Collective providing in-depth constitutional briefings, pro bono litigation case studies, and chamber mentorship announcements.'
    },
    {
      id: 'p_about',
      title: 'About ALC — Principles, Mission & Governance',
      url: 'about.html',
      category: 'Pages',
      type: 'page',
      keywords: 'about mission vision history principles founder sushant inderjeet singh soas london nlu delhi ambedkarite lawyers collective',
      excerpt: 'Constitutional foundation, collective mission, leadership particulars, and organizational charter anchored in Dr. B.R. Ambedkar’s transformative legal doctrine.'
    },
    {
      id: 'p_seek_legal_aid',
      title: 'Seek Pro Bono Legal Aid — Defense Panel',
      url: 'seek-legal-aid.html',
      category: 'Legal Aid',
      type: 'legal-aid',
      keywords: 'seek legal aid pro bono lawyer advocate caste discrimination sc st poa act bail defense atrocity wrongful prosecution emergency helpline',
      excerpt: 'Coordinated defense panel offering pro bono legal representation for victims of caste discrimination, wrongful prosecution, and constitutional rights violations across District and High Courts.'
    },
    {
      id: 'p_join_alc',
      title: 'Apply to Join ALC — Membership Application',
      url: 'join-alc.html',
      category: 'Pages',
      type: 'page',
      keywords: 'join apply membership form advocate enrollment law student researcher volunteer collective state chapter',
      excerpt: 'Online membership application form for practicing advocates, judicial clerks, law students, and legal researchers joining the nationwide Ambedkarite collective.'
    },
    {
      id: 'p_career',
      title: 'Careers & Mentorship — Chamber Placements & Clerkships',
      url: 'career.html',
      category: 'Careers & Mentorship',
      type: 'career',
      keywords: 'career mentorship clerkship supreme court high court internship fellowship scholarship llm foreign chamber placement first generation',
      excerpt: 'Structured 1:1 mentorship connecting first-generation advocates with Supreme Court clerkships, appellate chambers, judicial exam prep, and foreign LL.M. scholarships.'
    },
    {
      id: 'p_events',
      title: 'Events, Workshops & Symposia Calendar',
      url: 'events.html',
      category: 'Events & Slides',
      type: 'event',
      keywords: 'events calendar workshops webinars moot courts conferences symposia constitution day roundtables dialogues',
      excerpt: 'National calendar of upcoming constitutional law workshops, chamber mentorship briefings, moot court trainings, and commemorative public dialogues.'
    },
    {
      id: 'p_evt_constitution_day',
      title: 'Constitution Day Commemoration: Transformative Vision of Dr. B.R. Ambedkar',
      url: 'events.html',
      category: 'Events & Slides',
      type: 'event',
      keywords: 'constitution day 26 november dr ambedkar gasa transformative vision equality code fundamental rights symposium slide',
      excerpt: 'Annual national symposium jointly convened by ALC and GASA exploring constitutional morality, the equality code, and institutional diversity in the higher judiciary.'
    },
    {
      id: 'p_evt_chamber_workshop',
      title: 'Workshop: Navigating Chamber Placements in High Courts & Tribunals',
      url: 'events.html',
      category: 'Events & Slides',
      type: 'event',
      keywords: 'chamber placement workshop high court appellate drafting filing rejoinders junior advocate court appearance',
      excerpt: 'Practical briefing for first-generation advocates on navigating chamber culture, appellate court appearances, drafting rejoinders, and independent litigation practice.'
    },
    {
      id: 'p_evt_roundtable',
      title: 'Roundtable: Constitutional Morality & Judicial Diversity',
      url: 'events.html',
      category: 'Events & Slides',
      type: 'event',
      keywords: 'republic day roundtable collegium diversity benchmarks representation supreme court high courts judicial appointments',
      excerpt: 'Keynote dialogue examining judicial diversity benchmarks, collegium appointment criteria, and Article 14 & 21 constitutional representation.'
    },
    {
      id: 'p_representation_audit',
      title: 'Judicial Representation Audit & Diversity Benchmarks',
      url: 'representation-audit.html',
      category: 'Pages',
      type: 'page',
      keywords: 'representation audit diversity statistics high court judges collegium sc st obc representation data empirical legal research',
      excerpt: 'Empirical research and data analysis tracking social diversity, marginalized representation, and collegium elevation benchmarks across the Indian judiciary.'
    },
    {
      id: 'p_access_to_justice',
      title: 'Access to Justice & Grassroots Defense Clinics',
      url: 'access-to-justice.html',
      category: 'Legal Aid',
      type: 'legal-aid',
      keywords: 'access to justice legal literacy bail undertrials paralegal training grassroots clinics legal defense network',
      excerpt: 'Grassroots legal clinics providing community legal literacy, undertrial defense support, and fundamental rights protection across district jurisdictions.'
    },
    {
      id: 'p_contact',
      title: 'Contact Coordination Desk & Helpline',
      url: 'contact.html',
      category: 'Pages',
      type: 'page',
      keywords: 'contact office phone email whatsapp helpline 8448446004 connectwithalc@gmail.com address new delhi coordination desk',
      excerpt: 'Direct communications desk for institutional collaborations, pro bono inquiries, media requests, and official WhatsApp helpline (+91 84484 46004).'
    },
    {
      id: 'p_community',
      title: 'ALC Community Platform & Networking Forums',
      url: 'community.html',
      category: 'Pages',
      type: 'page',
      keywords: 'community member discussions research circles peer networking advocate forums',
      excerpt: 'Dedicated member network for case discussions, appellate legal research, and peer collaboration across state chapters.'
    },
    {
      id: 'p_privacy',
      title: 'Privacy Policy & Data Protection',
      url: 'privacy.html',
      category: 'Pages',
      type: 'page',
      keywords: 'privacy policy data protection confidentiality applicant details gdpr dpdp attorney client privilege',
      excerpt: 'Strict confidentiality and data security protocols protecting applicant submissions, legal aid beneficiary details, and member communications.'
    },
    {
      id: 'p_terms',
      title: 'Terms of Use & Code of Professional Conduct',
      url: 'terms.html',
      category: 'Pages',
      type: 'page',
      keywords: 'terms of use code of conduct pro bono non commercial collective principles advocate ethics',
      excerpt: 'Platform terms governing pro bono service, member responsibilities, non-commercial ethics, and constitutional advocacy standards.'
    },
    {
      id: 'p_accessibility',
      title: 'Accessibility Statement (WCAG 2.2 AA)',
      url: 'accessibility.html',
      category: 'Pages',
      type: 'page',
      keywords: 'accessibility statement wcag 2.2 aa screen reader contrast keyboard navigation assistive technology',
      excerpt: 'ALC’s digital accessibility policy ensuring equitable access for persons with disabilities through WCAG 2.2 AA compliant markup and navigation.'
    }
  ];

  let dynamicDataLoaded = false;
  let dynamicItems = [];

  // Fetch dynamic database content (events, opportunities, resources) to expand the search index
  async function loadDynamicContent() {
    if (dynamicDataLoaded) return;
    try {
      const res = await fetch('/api/public-data');
      if (res.ok) {
        const data = await res.json();
        
        // Index opportunities
        if (Array.isArray(data.opportunities)) {
          data.opportunities.forEach(opp => {
            dynamicItems.push({
              id: 'opp_' + (opp.id || Math.random()),
              title: opp.title,
              url: opp.apply_url || 'career.html',
              category: 'Careers & Mentorship',
              type: 'career',
              keywords: `${opp.title} ${opp.organisation || ''} ${opp.category || ''} ${opp.eligibility || ''}`,
              excerpt: `${opp.organisation ? opp.organisation + ' — ' : ''}${opp.description || opp.eligibility || 'Career opportunity / fellowship'}`
            });
          });
        }

        // Index events from DB
        if (Array.isArray(data.events)) {
          data.events.forEach(evt => {
            if (evt.status !== 'draft') {
              dynamicItems.push({
                id: 'evt_' + (evt.id || Math.random()),
                title: evt.title,
                url: evt.registration_url || 'events.html',
                category: 'Events & Slides',
                type: 'event',
                keywords: `${evt.title} ${evt.location || ''} ${evt.category || ''} ${evt.description || ''}`,
                excerpt: `${evt.date ? 'Date: ' + evt.date + ' • ' : ''}${evt.description || 'ALC national convening and workshop'}`
              });
            }
          });
        }

        // Index resources from DB
        if (Array.isArray(data.resources)) {
          data.resources.forEach(r => {
            dynamicItems.push({
              id: 'res_' + (r.id || Math.random()),
              title: r.title,
              url: r.file_url || 'about.html',
              category: 'Legal Aid',
              type: 'resource',
              keywords: `${r.title} ${r.category || ''} ${r.description || ''}`,
              excerpt: r.description || 'Public constitutional resource, template, or legal briefing document.'
            });
          });
        }

        dynamicDataLoaded = true;
      }
    } catch (e) {
      // Graceful fallback to static index
    }
  }

  // Pre-load dynamic content in background
  if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', loadDynamicContent);
    } else {
      loadDynamicContent();
    }
  }

  // Search function scoring matches by relevance
  function searchIndex(query, activeCategory = 'All') {
    const rawTerms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (rawTerms.length === 0) return [];

    const allItems = [...SITE_INDEX, ...dynamicItems];
    const scored = [];

    allItems.forEach(item => {
      if (activeCategory !== 'All' && item.category !== activeCategory) {
        return;
      }

      let score = 0;
      const titleLower = item.title.toLowerCase();
      const keywordsLower = item.keywords.toLowerCase();
      const excerptLower = item.excerpt.toLowerCase();
      const fullQuery = query.toLowerCase().trim();

      // Exact full query matches
      if (titleLower.includes(fullQuery)) score += 50;
      if (keywordsLower.includes(fullQuery)) score += 30;
      if (excerptLower.includes(fullQuery)) score += 20;

      // Individual term matches
      rawTerms.forEach(term => {
        if (titleLower.includes(term)) score += 15;
        if (keywordsLower.includes(term)) score += 8;
        if (excerptLower.includes(term)) score += 5;
      });

      if (score > 0) {
        scored.push({ item, score });
      }
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.map(s => s.item);
  }

  // Highlight search terms safely
  function highlightMatches(text, query) {
    if (!query || !query.trim()) return text;
    const terms = query.trim().split(/\s+/).filter(t => t.length > 1);
    if (terms.length === 0) return text;
    const escaped = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const regex = new RegExp(`(${escaped})`, 'gi');
    return text.replace(regex, '<mark class="alc-search-highlight">$1</mark>');
  }

  // Render modal DOM structure
  let modalMounted = false;
  let activeTab = 'All';

  function ensureModalMounted() {
    if (modalMounted || document.getElementById('alc-search-modal')) {
      modalMounted = true;
      return;
    }

    const modal = document.createElement('div');
    modal.id = 'alc-search-modal';
    modal.className = 'alc-search-modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Search public content on ALC');
    modal.style.display = 'none';

    modal.innerHTML = `
      <div class="alc-search-modal-container" onclick="event.stopPropagation()">
        
        <!-- Header & Input -->
        <div class="alc-search-header">
          <svg class="alc-search-input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input 
            type="search" 
            id="alc-search-query-input" 
            class="alc-search-query-input" 
            placeholder="Search public legal aid, mentorship, events, articles..." 
            autocomplete="off" 
            spellcheck="false"
            aria-label="Search query"
          >
          <button type="button" id="alc-search-clear-btn" class="alc-search-clear-btn" aria-label="Clear search text" style="display:none;">&times;</button>
          <button type="button" id="alc-search-close-btn" class="alc-search-close-btn" aria-label="Close search (Esc)">
            <kbd>ESC</kbd>
          </button>
        </div>

        <!-- Category Tabs -->
        <div class="alc-search-tabs" role="tablist" aria-label="Filter search results">
          <button type="button" class="alc-search-tab is-active" data-cat="All">All Results</button>
          <button type="button" class="alc-search-tab" data-cat="Legal Aid">⚖️ Legal Aid</button>
          <button type="button" class="alc-search-tab" data-cat="Careers & Mentorship">🤝 Mentorship</button>
          <button type="button" class="alc-search-tab" data-cat="Events & Slides">📅 Events & Slides</button>
          <button type="button" class="alc-search-tab" data-cat="Pages">📄 Pages</button>
        </div>

        <!-- Results Body -->
        <div id="alc-search-results-list" class="alc-search-results-list" role="region" aria-live="polite">
          <!-- Populated by search input -->
        </div>

        <!-- Modal Footer -->
        <div class="alc-search-footer">
          <div class="alc-search-shortcuts">
            <span><kbd>↑</kbd><kbd>↓</kbd> to navigate</span>
            <span><kbd>↵</kbd> to select</span>
            <span><kbd>ESC</kbd> to close</span>
          </div>
          <div class="alc-search-attribution">
            Ambedkarite Lawyers Collective Public Index
          </div>
        </div>

      </div>
    `;

    document.body.appendChild(modal);
    modalMounted = true;

    // Attach event listeners
    const input = document.getElementById('alc-search-query-input');
    const clearBtn = document.getElementById('alc-search-clear-btn');
    const closeBtn = document.getElementById('alc-search-close-btn');
    const tabs = modal.querySelectorAll('.alc-search-tab');

    // Close on backdrop click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) window.alcCloseSearch();
    });

    // Close on button click
    closeBtn.addEventListener('click', () => window.alcCloseSearch());

    // Clear input
    clearBtn.addEventListener('click', () => {
      input.value = '';
      clearBtn.style.display = 'none';
      renderResults('', activeTab);
      input.focus();
    });

    // Live search on typing
    input.addEventListener('input', () => {
      const q = input.value;
      clearBtn.style.display = q ? 'block' : 'none';
      renderResults(q, activeTab);
    });

    // Category switch
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        activeTab = tab.getAttribute('data-cat') || 'All';
        renderResults(input.value, activeTab);
      });
    });

    // Keyboard navigation
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        window.alcCloseSearch();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const first = modal.querySelector('.alc-search-result-item');
        if (first) first.focus();
      }
    });

    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        window.alcCloseSearch();
      }
    });
  }

  // Render search results or helpful suggestions
  function renderResults(query, category) {
    const list = document.getElementById('alc-search-results-list');
    if (!list) return;

    const trimmed = query.trim();

    if (!trimmed) {
      // Suggested searches state
      list.innerHTML = `
        <div class="alc-search-empty-state">
          <p class="alc-search-suggest-heading">Suggested Searches:</p>
          <div class="alc-search-quick-tags">
            <button type="button" class="alc-quick-tag" onclick="window.alcSetSearch('Legal Aid')">⚖️ Pro Bono Legal Aid</button>
            <button type="button" class="alc-quick-tag" onclick="window.alcSetSearch('Constitution Day')">📜 Constitution Day Slides</button>
            <button type="button" class="alc-quick-tag" onclick="window.alcSetSearch('Newsletter')">📰 ALC Substack Newsletter</button>
            <button type="button" class="alc-quick-tag" onclick="window.alcSetSearch('Mentorship')">🤝 Chamber Mentorship</button>
            <button type="button" class="alc-quick-tag" onclick="window.alcSetSearch('Bail')">🛡️ Criminal Defense & Bail</button>
            <button type="button" class="alc-quick-tag" onclick="window.alcSetSearch('Apply to Join')">📝 Membership Application</button>
            <button type="button" class="alc-quick-tag" onclick="window.alcSetSearch('WhatsApp')">📞 Official Helpline</button>
            <button type="button" class="alc-quick-tag" onclick="window.alcSetSearch('Clerkship')">🏛️ Supreme Court Clerkships</button>
            <button type="button" class="alc-quick-tag" onclick="window.alcSetSearch('Representation Audit')">📊 Judicial Diversity Audit</button>
          </div>
          <div class="alc-search-empty-note">
            Type any topic, case type, court level, or program to search across all public pages and materials.
          </div>
        </div>
      `;
      return;
    }

    const matches = searchIndex(trimmed, category);

    if (matches.length === 0) {
      list.innerHTML = `
        <div class="alc-search-no-results">
          <div class="alc-search-no-results-icon">🔍</div>
          <h3>No matches found for "${trimmed}"</h3>
          <p>Try searching for broader terms such as <strong>Legal Aid</strong>, <strong>Events</strong>, <strong>Mentorship</strong>, <strong>Helpline</strong>, or <strong>Membership</strong>.</p>
          <p style="margin-top:14px;">
            Need direct legal assistance? <a href="https://wa.me/918448446004" target="_blank" rel="noopener" style="color:var(--alc-green); font-weight:700;">Inquire via WhatsApp (+91 84484 46004)</a> or <a href="seek-legal-aid.html" style="color:var(--alc-blue); font-weight:700;">Seek Legal Aid</a>.
          </p>
        </div>
      `;
      return;
    }

    let html = `
      <div class="alc-search-results-count">
        Found <strong>${matches.length}</strong> matching result${matches.length === 1 ? '' : 's'}
      </div>
      <div class="alc-search-cards-wrapper">
    `;

    matches.forEach((item, idx) => {
      const highlightedTitle = highlightMatches(item.title, trimmed);
      const highlightedExcerpt = highlightMatches(item.excerpt, trimmed);

      let badgeClass = 'alc-badge-default';
      if (item.category === 'Legal Aid') badgeClass = 'alc-badge-red';
      else if (item.category === 'Careers & Mentorship') badgeClass = 'alc-badge-blue';
      else if (item.category === 'Events & Slides') badgeClass = 'alc-badge-gold';

      html += `
        <a href="${item.url}" class="alc-search-result-item" tabindex="0">
          <div class="alc-result-header">
            <span class="alc-result-badge ${badgeClass}">${item.category}</span>
            <span class="alc-result-url">${item.url}</span>
          </div>
          <h4 class="alc-result-title">${highlightedTitle}</h4>
          <p class="alc-result-excerpt">${highlightedExcerpt}</p>
          <div class="alc-result-go">Open page &rarr;</div>
        </a>
      `;
    });

    html += `</div>`;
    list.innerHTML = html;
  }

  // Global methods
  window.alcOpenSearch = function (initialQuery = '') {
    ensureModalMounted();
    const modal = document.getElementById('alc-search-modal');
    const input = document.getElementById('alc-search-query-input');
    const clearBtn = document.getElementById('alc-search-clear-btn');

    if (modal && input) {
      window.ALCNav?.close();
      modal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
      if (initialQuery) {
        input.value = initialQuery;
        clearBtn.style.display = 'block';
      }
      renderResults(input.value, activeTab);
      setTimeout(() => input.focus(), 50);
    }
  };

  window.alcCloseSearch = function () {
    const modal = document.getElementById('alc-search-modal');
    if (modal) {
      modal.style.display = 'none';
      document.body.style.overflow = '';
    }
  };

  window.alcSetSearch = function (query) {
    const input = document.getElementById('alc-search-query-input');
    const clearBtn = document.getElementById('alc-search-clear-btn');
    if (input) {
      input.value = query;
      if (clearBtn) clearBtn.style.display = 'block';
      renderResults(query, activeTab);
      input.focus();
    }
  };

  // Keyboard shortcut listener: "/" or "Ctrl+K" / "Cmd+K"
  document.addEventListener('keydown', function (e) {
    // If not typing in another input/textarea
    const tag = (e.target && e.target.tagName) || '';
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable;

    if (e.key === '/' && !isTyping) {
      e.preventDefault();
      window.alcOpenSearch();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      window.alcOpenSearch();
    }
  });

  // Check URL query param ?q= or ?search= on load
  document.addEventListener('DOMContentLoaded', function () {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') || params.get('search');
    if (q) {
      setTimeout(() => window.alcOpenSearch(q), 300);
    }
  });

})();
