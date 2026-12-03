/**
 * ALC — Ambedkarite Lawyers Collective
 * main.js — Universal responsive navigation & progressive enhancement
 */

(function () {
  'use strict';

  /* ── Universal Mobile Navigation & Drawer ── */
  const burgerBtn = document.getElementById('alc-burger-btn') || document.querySelector('.alc-burger') || document.querySelector('.nav-toggle');
  const siteNav   = document.getElementById('alc-nav') || document.querySelector('.alc-nav') || document.querySelector('.primary-nav');
  let backdrop    = document.getElementById('alc-nav-backdrop');

  if (!backdrop && siteNav) {
    backdrop = document.createElement('div');
    backdrop.id = 'alc-nav-backdrop';
    backdrop.className = 'alc-nav-backdrop';
    document.body.appendChild(backdrop);
  }

  function closeMobileNav() {
    if (!siteNav) return;
    siteNav.classList.remove('open');
    siteNav.classList.remove('is-open');
    if (burgerBtn) {
      burgerBtn.classList.remove('active');
      burgerBtn.classList.remove('is-active');
      burgerBtn.setAttribute('aria-expanded', 'false');
    }
    if (backdrop) {
      backdrop.classList.remove('open');
    }
  }

  function openMobileNav() {
    if (!siteNav) return;
    siteNav.classList.add('open');
    siteNav.classList.add('is-open');
    if (burgerBtn) {
      burgerBtn.classList.add('active');
      burgerBtn.classList.add('is-active');
      burgerBtn.setAttribute('aria-expanded', 'true');
    }
    if (backdrop) {
      backdrop.classList.add('open');
    }
  }

  function toggleMobileNav(e) {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    if (!siteNav) return;
    const isOpen = siteNav.classList.contains('open') || siteNav.classList.contains('is-open');
    if (isOpen) {
      closeMobileNav();
    } else {
      openMobileNav();
    }
  }

  if (burgerBtn && siteNav) {
    if (siteNav.id) burgerBtn.setAttribute('aria-controls', siteNav.id);
    burgerBtn.addEventListener('click', toggleMobileNav);

    // Close when tapping backdrop
    if (backdrop) {
      backdrop.addEventListener('click', closeMobileNav);
    }

    // Close when tapping anywhere outside nav or burger
    document.addEventListener('click', (e) => {
      const isOpen = siteNav.classList.contains('open') || siteNav.classList.contains('is-open');
      if (isOpen && !siteNav.contains(e.target) && !burgerBtn.contains(e.target)) {
        closeMobileNav();
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMobileNav();
      }
    });

    // Close when clicking any link inside the navigation drawer
    siteNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        closeMobileNav();
      });
    });

    // Auto-close if resized to desktop width
    window.addEventListener('resize', () => {
      if (window.innerWidth > 860) {
        closeMobileNav();
      }
    });
  }

  // Expose to window for external triggers
  window.ALCNav = {
    open: openMobileNav,
    close: closeMobileNav,
    toggle: toggleMobileNav
  };

  /* ── Unified Member Auth Sync for Headers & Menus ── */
  window.handleAuthClick = function () {
    if (window.ALCAuth) {
      const member = window.ALCAuth.getMember();
      if (member) {
        window.location.href = 'community.html';
      } else {
        window.ALCAuth.openModal({
          onSuccess: function () {
            updateAuthUI();
          }
        });
      }
    } else {
      window.location.href = 'join-alc.html';
    }
  };

  function updateAuthUI() {
    if (!window.ALCAuth) return;
    const member = window.ALCAuth.getMember();
    const headerBtn = document.getElementById('alc-auth-header-btn');
    const mobileBtn = document.querySelector('.alc-auth-mobile-btn');
    const card3Text = document.getElementById('card3-go-text');

    if (member) {
      const firstName = (member.display_name || member.full_name || 'Member').split(' ')[0];
      if (headerBtn) {
        headerBtn.textContent = 'Hi, ' + firstName;
        headerBtn.classList.add('alc-btn-primary');
        headerBtn.classList.remove('alc-btn-ghost');
      }
      if (mobileBtn) {
        mobileBtn.textContent = 'Hi, ' + firstName + ' (Profile)';
        mobileBtn.classList.add('alc-btn-primary');
        mobileBtn.classList.remove('alc-btn-ghost');
      }
      if (card3Text) {
        card3Text.innerHTML = 'View My Status &rarr;';
      }
    } else {
      if (headerBtn) {
        headerBtn.textContent = 'Sign in';
      }
      if (mobileBtn) {
        mobileBtn.textContent = 'Sign In / Member Status';
      }
    }
  }

  document.addEventListener('DOMContentLoaded', updateAuthUI);
  window.addEventListener('alc_auth_change', updateAuthUI);
  updateAuthUI();

  /* ── Accordion ── */
  document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panel    = document.getElementById(trigger.getAttribute('aria-controls'));

      // Close all in same accordion
      const parentAccordion = trigger.closest('.accordion');
      if (parentAccordion) {
        parentAccordion.querySelectorAll('.accordion-trigger').forEach(t => {
          t.setAttribute('aria-expanded', 'false');
          const p = document.getElementById(t.getAttribute('aria-controls'));
          if (p) p.classList.remove('is-open');
        });
      }

      if (!expanded) {
        trigger.setAttribute('aria-expanded', 'true');
        if (panel) panel.classList.add('is-open');
      }
    });
  });

  /* ── Tabs ── */
  document.querySelectorAll('.tab-list').forEach(list => {
    const tabs   = list.querySelectorAll('.tab-btn');
    const panels = list.closest('.tabs')?.querySelectorAll('.tab-panel') || [];

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.setAttribute('aria-selected', 'false'));
        panels.forEach(p => p.classList.remove('is-active'));
        tab.setAttribute('aria-selected', 'true');
        if (panels[i]) panels[i].classList.add('is-active');
      });

      // Keyboard: left/right arrow nav
      tab.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const dir  = e.key === 'ArrowRight' ? 1 : -1;
          const next = (i + dir + tabs.length) % tabs.length;
          tabs[next].click();
          tabs[next].focus();
        }
      });
    });
  });

  /* ── Opportunity / Event Filter ── */
  function initFilter(containerSelector, itemSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const searchInput = container.querySelector('[data-filter-search]');
    const categorySelect = container.querySelector('[data-filter-category]');
    const typeSelect = container.querySelector('[data-filter-type]');
    const countEl   = container.querySelector('[data-filter-count]');
    const items      = container.querySelectorAll(itemSelector);

    function filter() {
      const q    = (searchInput?.value || '').toLowerCase().trim();
      const cat  = categorySelect?.value || '';
      const type = typeSelect?.value || '';
      let visible = 0;

      items.forEach(item => {
        const text     = item.textContent.toLowerCase();
        const itemCat  = item.dataset.category || '';
        const itemType = item.dataset.type || '';

        const matchQ    = !q   || text.includes(q);
        const matchCat  = !cat || itemCat === cat;
        const matchType = !type || itemType === type;

        const show = matchQ && matchCat && matchType;
        item.style.display = show ? '' : 'none';
        if (show) visible++;
      });

      if (countEl) countEl.textContent = visible;

      // Show/hide empty state
      const emptyState = container.querySelector('[data-empty-state]');
      if (emptyState) emptyState.style.display = visible === 0 ? 'block' : 'none';
    }

    searchInput?.addEventListener('input', filter);
    categorySelect?.addEventListener('change', filter);
    typeSelect?.addEventListener('change', filter);
    filter(); // initial run
  }

  initFilter('#opportunities-section', '.opp-card');
  initFilter('#events-section', '.event-card');

  /* ── Back to Top ── */
  const backBtn = document.querySelector('.back-to-top');
  if (backBtn) {
    window.addEventListener('scroll', () => {
      backBtn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    backBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ── Active nav link ── */
  const currentPath = location.pathname.replace(/\/$/, '') || '/index';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href')?.replace(/\/$/, '') || '';
    if (href && currentPath.endsWith(href) && href !== '') {
      link.setAttribute('aria-current', 'page');
    }
  });

  /* ── Animate on scroll (simple intersection observer) ── */
  if ('IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('anim-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.anim-fade').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      observer.observe(el);
    });

    document.addEventListener('click', e => {
      const el = e.target.closest('.anim-fade');
      if (el) el.classList.add('anim-visible');
    });

    // Add global anim-visible style
    const style = document.createElement('style');
    style.textContent = '.anim-visible { opacity: 1 !important; transform: none !important; }';
    document.head.appendChild(style);
  }

  /* ── Current year for copyright ── */
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  /* ── First-visit newsletter notice ── */
  if (!/\/(?:panel|newsletter)\.html$/.test(location.pathname)) {
    const noticeKey = 'alc-newsletter-notice-dismissed-v1';
    let dismissed = false;
    try { dismissed = localStorage.getItem(noticeKey) === '1'; } catch (_) { /* storage may be unavailable */ }

    if (!dismissed && document.body.classList.contains('home-community')) {
      const strip = document.createElement('aside');
      strip.className = 'home-dispatch-notice';
      strip.innerHTML = '<span>The ALC Dispatch</span><a href="#dispatch">Subscribe to our newsletter ↗</a><button type="button" aria-label="Dismiss newsletter notice">×</button>';
      const dismiss = () => {
        try { localStorage.setItem(noticeKey, '1'); } catch (_) {}
        strip.remove();
      };
      strip.querySelector('button').addEventListener('click', dismiss);
      strip.querySelector('a').addEventListener('click', () => {
        dismiss();
        document.getElementById('alc-substack-email').focus();
      });
      document.querySelector('.editorial-header').before(strip);
    } else if (!dismissed) {
      const notice = document.createElement('aside');
      notice.className = 'alc-newsletter-notice';
      notice.setAttribute('role', 'region');
      notice.setAttribute('aria-labelledby', 'alc-newsletter-notice-title');
      notice.innerHTML = `
        <div class="alc-newsletter-notice-copy">
          <p class="alc-newsletter-notice-kicker">A notice from ALC · The ALC Dispatch</p>
          <h2 id="alc-newsletter-notice-title">Stay informed with our newsletter</h2>
          <p>Receive regular updates from the Ambedkarite Lawyers Collective.</p>
        </div>
        <form class="alc-newsletter-notice-form" action="https://ambedkaritelawyers.substack.com/subscribe" method="get" target="_blank" rel="noopener noreferrer">
          <label for="alc-newsletter-notice-email">Your email address</label>
          <div class="alc-newsletter-notice-fields">
            <input id="alc-newsletter-notice-email" type="email" name="email" autocomplete="email" placeholder="Enter your email" required>
            <button class="alc-newsletter-notice-submit" type="submit">Continue on Substack</button>
          </div>
          <p>Complete your subscription on Substack.</p>
        </form>
        <button class="alc-newsletter-notice-close" type="button" aria-label="Dismiss newsletter notice">Not now <span aria-hidden="true">×</span></button>`;

      const remember = () => {
        try { localStorage.setItem(noticeKey, '1'); } catch (_) { /* storage may be unavailable */ }
        notice.remove();
      };
      notice.querySelector('.alc-newsletter-notice-close').addEventListener('click', remember);
      notice.querySelector('form').addEventListener('submit', remember);
      document.body.appendChild(notice);
    }
  }

})();
