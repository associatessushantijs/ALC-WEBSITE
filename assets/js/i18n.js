/**
 * ALC — Ambedkarite Lawyers Collective
 * Bilingual Engine (English <-> Hindi / हिन्दी)
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'alc_lang';
  const BLOCK_SELECTOR = [
    'p', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    '.editorial-brand > span:not(.editorial-monogram)',
    '.notice-phase', 'blockquote', 'figcaption', 'td', 'th', 'label',
    '.callout', '.measure-text', '.accordion-panel-inner', '.mem-list div',
    '.alc-newsletter-badge-row', '.wcag-badge', '.alc-search-no-results p',
    '.alc-search-no-results h3', '.alc-search-results-count',
    '.justice-hero-mark', '.mentorship-hero-mark'
  ].join(', ');

  let currentLang = 'en';
  let observer = null;
  let isApplying = false;
  let applyTimer = null;

  function getDict() {
    return window.ALC_I18N_DICT || { titles: {}, placeholders: {}, html: {}, text: {} };
  }

  function norm(str) {
    return (str || '').replace(/\s+/g, ' ').trim();
  }

  function ensureHindiFonts() {
    if (document.getElementById('alc-hindi-fonts')) return;
    const link = document.createElement('link');
    link.id = 'alc-hindi-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700&display=swap';
    document.head.appendChild(link);
  }

  function translateDynamicText(core) {
    const dict = getDict();
    if (dict.text[core]) return dict.text[core];

    // Search results dynamic counts
    const noMatch = core.match(/^No matches found for "(.+)"$/);
    if (noMatch) {
      return `"${noMatch[1]}" के लिए कोई परिणाम नहीं मिला`;
    }
    const foundMatch = core.match(/^Found (\d+) matching results?$/);
    if (foundMatch) {
      return `${foundMatch[1]} मिलते-जुलते परिणाम मिले`;
    }
    return null;
  }

  function translateDynamicHtml(coreHtml) {
    const dict = getDict();
    if (dict.html[coreHtml]) return dict.html[coreHtml];

    // Search modal result count HTML: Found <strong>N</strong> matching results
    const foundHtml = coreHtml.match(/^Found <strong>(\d+)<\/strong> matching results?$/i);
    if (foundHtml) {
      return `<strong>${foundHtml[1]}</strong> मिलते-जुलते परिणाम मिले`;
    }
    // Search no results prompt paragraph
    if (coreHtml.includes('Try searching for broader terms such as')) {
      return 'कृपया <strong>विधिक सहायता (Legal Aid)</strong>, <strong>कार्यक्रम (Events)</strong>, <strong>मेंटरशिप (Mentorship)</strong>, <strong>हेल्पलाइन</strong> या <strong>सदस्यता</strong> जैसे व्यापक शब्द खोजें।';
    }
    if (coreHtml.includes('Need direct legal assistance?')) {
      return 'प्रत्यक्ष विधिक सहायता चाहिए? <a href="https://wa.me/918448446004" target="_blank" rel="noopener" style="color:var(--alc-green); font-weight:700;">व्हाट्सएप पर संपर्क करें (+91 84484 46004)</a> या <a href="seek-legal-aid.html" style="color:var(--alc-blue); font-weight:700;">विधिक सहायता प्राप्त करें</a>।';
    }
    return null;
  }

  function syncSwitchers(lang) {
    const isHi = lang === 'hi';
    document.querySelectorAll('[data-alc-lang-switch]').forEach((btn) => {
      btn.setAttribute('aria-checked', isHi ? 'true' : 'false');
      btn.classList.toggle('is-hi', isHi);
      btn.setAttribute(
        'title',
        isHi ? 'Switch language to English' : 'हिन्दी में अनुवाद करें (Switch to Hindi)'
      );
      btn.setAttribute(
        'aria-label',
        isHi ? 'Language: Hindi. Switch to English' : 'Language: English. Switch to Hindi'
      );
    });
  }

  function applyLang(lang) {
    const targetLang = lang === 'hi' ? 'hi' : 'en';
    currentLang = targetLang;

    if (isApplying) return;
    isApplying = true;
    if (observer) observer.disconnect();

    try {
      if (targetLang === 'hi') ensureHindiFonts();
      document.documentElement.setAttribute('lang', targetLang);
      document.documentElement.classList.toggle('alc-lang-hi', targetLang === 'hi');

      const dict = getDict();

      // 1. Document title
      if (typeof document._alcEnTitle === 'undefined') {
        document._alcEnTitle = norm(document.title);
      }
      if (targetLang === 'hi') {
        if (dict.titles[document._alcEnTitle]) {
          document.title = dict.titles[document._alcEnTitle];
        }
      } else {
        document.title = document._alcEnTitle;
      }

      // 2. Pass 1: Mixed inline HTML blocks
      if (document.body) {
        const blocks = document.body.querySelectorAll(BLOCK_SELECTOR);
        blocks.forEach((el) => {
          if (el.closest('script, style, noscript, [data-alc-lang-switch]')) return;
          if (el.querySelector('p, ul, ol, h1, h2, h3, h4, h5, h6, table, form')) return;
          if (el.tagName === 'LI' && el.querySelector('div')) return;

          if (typeof el._alcEnHtml === 'undefined') {
            const hasInlineTag = el.querySelector('a, strong, em, br, code, b, i, u');
            const hasDirectText = Array.from(el.childNodes).some(
              (n) => n.nodeType === 3 && n.nodeValue.trim().length > 0
            );
            if (!hasInlineTag || !hasDirectText) return;
            el._alcEnHtml = el.innerHTML;
            el._alcEnHtmlNorm = norm(el._alcEnHtml);
          }

          if (targetLang === 'hi') {
            const hiHtml = translateDynamicHtml(el._alcEnHtmlNorm);
            if (hiHtml) {
              if (el.innerHTML !== hiHtml) {
                el.innerHTML = hiHtml;
              }
              el.setAttribute('data-alc-i18n-locked', '1');
            }
          } else {
            if (el.hasAttribute('data-alc-i18n-locked')) {
              el.innerHTML = el._alcEnHtml;
              el.removeAttribute('data-alc-i18n-locked');
            }
          }
        });

        // 3. Pass 2: Text nodes outside locked HTML blocks and switcher controls
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          const parent = node.parentElement;
          if (!parent) continue;
          if (parent.closest('script, style, noscript, [data-alc-i18n-locked="1"], [data-alc-lang-switch]')) {
            continue;
          }

          if (typeof node._alcEnText === 'undefined') {
            node._alcEnText = node.nodeValue;
          }

          if (targetLang === 'hi') {
            const raw = node._alcEnText;
            const match = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
            if (!match || !match[2]) continue;
            const core = norm(match[2]);
            const hiCore = translateDynamicText(core);
            if (hiCore) {
              const targetVal = match[1] + hiCore + match[3];
              if (node.nodeValue !== targetVal) {
                node.nodeValue = targetVal;
              }
            }
          } else {
            if (node.nodeValue !== node._alcEnText) {
              node.nodeValue = node._alcEnText;
            }
          }
        }

        // 4. Pass 3: Placeholders & Submit Inputs
        document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
          if (typeof el._alcEnPh === 'undefined') {
            el._alcEnPh = norm(el.getAttribute('placeholder') || '');
          }
          if (targetLang === 'hi') {
            if (dict.placeholders[el._alcEnPh]) {
              el.setAttribute('placeholder', dict.placeholders[el._alcEnPh]);
            }
          } else {
            el.setAttribute('placeholder', el._alcEnPh);
          }
        });

        document.querySelectorAll('input[type="submit"], input[type="button"]').forEach((el) => {
          if (typeof el._alcEnVal === 'undefined') {
            el._alcEnVal = norm(el.value || '');
          }
          if (targetLang === 'hi') {
            const hi = translateDynamicText(el._alcEnVal);
            if (hi) el.value = hi;
          } else {
            el.value = el._alcEnVal;
          }
        });
      }

      syncSwitchers(targetLang);
    } finally {
      isApplying = false;
      startObserver();
    }
  }

  function startObserver() {
    if (!document.body || typeof MutationObserver === 'undefined') return;
    if (!observer) {
      observer = new MutationObserver(() => {
        if (isApplying || currentLang !== 'hi') return;
        clearTimeout(applyTimer);
        applyTimer = setTimeout(() => {
          if (currentLang === 'hi') applyLang('hi');
        }, 25);
      });
    }
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function setLang(lang) {
    const normalized = lang === 'hi' ? 'hi' : 'en';
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch (e) { /* ignore storage errors */ }
    applyLang(normalized);
    window.dispatchEvent(new CustomEvent('alc:langchange', { detail: { lang: normalized } }));
  }

  function toggleLang() {
    setLang(currentLang === 'hi' ? 'en' : 'hi');
  }

  function getSavedLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang');
      if (urlLang === 'hi' || urlLang === 'en') {
        localStorage.setItem(STORAGE_KEY, urlLang);
        return urlLang;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'hi' || saved === 'en') return saved;
    } catch (e) { /* ignore */ }
    return 'en';
  }

  // Event delegation for switcher buttons
  document.addEventListener('click', (e) => {
    const sw = e.target && e.target.closest && e.target.closest('[data-alc-lang-switch]');
    if (sw) {
      e.preventDefault();
      e.stopPropagation();
      toggleLang();
    }
  });

  // Expose global API
  window.ALC_I18N = {
    getLang: () => currentLang,
    setLang,
    toggleLang,
    applyLang
  };

  function init() {
    currentLang = getSavedLang();
    syncSwitchers(currentLang);
    if (currentLang === 'hi') {
      applyLang('hi');
    } else {
      startObserver();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
