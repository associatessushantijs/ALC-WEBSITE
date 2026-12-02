/**
 * ALC — Ambedkarite Lawyers Collective
 * Multilingual Engine (English + All 22 Official Languages of India)
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'alc_lang';
  const BLOCK_SELECTOR = [
    'p', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    '.editorial-brand > span:not(.editorial-monogram)',
    '.notice-phase', 'blockquote', 'figcaption', 'td', 'th', 'label',
    '.callout', '.measure-text', '.accordion-panel-inner', '.mem-list div',
    '.alc-newsletter-badge-row', '.wcag-badge', '.alc-search-results-count',
    '.justice-hero-mark', '.mentorship-hero-mark'
  ].join(', ');

  const LANGUAGES = [
    { code: 'en', name: 'English', native: 'English', short: 'EN', dir: 'ltr', ready: true, aliases: 'eng', font: null, uiFont: null, serifFont: null },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी', short: 'हिन्दी', dir: 'ltr', ready: true, aliases: 'hindi devanagari', font: 'Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700', uiFont: "'Noto Sans Devanagari'", serifFont: "'Noto Serif Devanagari'" },
    { code: 'as', name: 'Assamese', native: 'অসমীয়া', short: 'অসমীয়া', dir: 'ltr', ready: true, aliases: 'asamiya assamese', font: 'Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;600;700', uiFont: "'Noto Sans Bengali'", serifFont: "'Noto Serif Bengali'" },
    { code: 'bn', name: 'Bengali', native: 'বাংলা', short: 'বাংলা', dir: 'ltr', ready: true, aliases: 'bangla bengali', font: 'Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;600;700', uiFont: "'Noto Sans Bengali'", serifFont: "'Noto Serif Bengali'" },
    { code: 'brx', name: 'Bodo', native: 'बड़ो', short: 'बड़ो', dir: 'ltr', ready: true, aliases: 'bodo boro', font: 'Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700', uiFont: "'Noto Sans Devanagari'", serifFont: "'Noto Serif Devanagari'" },
    { code: 'doi', name: 'Dogri', native: 'डोगरी', short: 'डोगरी', dir: 'ltr', ready: true, aliases: 'dogri', font: 'Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700', uiFont: "'Noto Sans Devanagari'", serifFont: "'Noto Serif Devanagari'" },
    { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', short: 'ગુજરાતી', dir: 'ltr', ready: true, aliases: 'gujarati', font: 'Noto+Sans+Gujarati:wght@400;500;600;700&family=Noto+Serif+Gujarati:wght@400;600;700', uiFont: "'Noto Sans Gujarati'", serifFont: "'Noto Serif Gujarati'" },
    { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', short: 'ಕನ್ನಡ', dir: 'ltr', ready: true, aliases: 'kannada', font: 'Noto+Sans+Kannada:wght@400;500;600;700&family=Noto+Serif+Kannada:wght@400;600;700', uiFont: "'Noto Sans Kannada'", serifFont: "'Noto Serif Kannada'" },
    { code: 'ks', name: 'Kashmiri', native: 'کٲشُر', short: 'کٲشُر', dir: 'rtl', ready: false, aliases: 'kashmiri koshur', font: 'Noto+Sans+Arabic:wght@400;500;600;700', uiFont: "'Noto Sans Arabic'", serifFont: "'Noto Sans Arabic'" },
    { code: 'kok', name: 'Konkani', native: 'कोंकणी', short: 'कोंकणी', dir: 'ltr', ready: true, aliases: 'konkani', font: 'Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700', uiFont: "'Noto Sans Devanagari'", serifFont: "'Noto Serif Devanagari'" },
    { code: 'mai', name: 'Maithili', native: 'मैथिली', short: 'मैथिली', dir: 'ltr', ready: true, aliases: 'maithili', font: 'Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700', uiFont: "'Noto Sans Devanagari'", serifFont: "'Noto Serif Devanagari'" },
    { code: 'ml', name: 'Malayalam', native: 'മലയാളം', short: 'മലയാളം', dir: 'ltr', ready: false, aliases: 'malayalam', font: 'Noto+Sans+Malayalam:wght@400;500;600;700&family=Noto+Serif+Malayalam:wght@400;600;700', uiFont: "'Noto Sans Malayalam'", serifFont: "'Noto Serif Malayalam'" },
    { code: 'mni', name: 'Manipuri (Meitei)', native: 'ꯃꯩꯇꯩꯂꯣꯟ', short: 'ꯃꯩꯇꯩ', dir: 'ltr', ready: true, aliases: 'manipuri meitei meetei mayek', font: 'Noto+Sans+Meetei+Mayek:wght@400;500;600;700', uiFont: "'Noto Sans Meetei Mayek'", serifFont: "'Noto Sans Meetei Mayek'" },
    { code: 'mr', name: 'Marathi', native: 'मराठी', short: 'मराठी', dir: 'ltr', ready: true, aliases: 'marathi', font: 'Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700', uiFont: "'Noto Sans Devanagari'", serifFont: "'Noto Serif Devanagari'" },
    { code: 'ne', name: 'Nepali', native: 'नेपाली', short: 'नेपाली', dir: 'ltr', ready: false, aliases: 'nepali', font: 'Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700', uiFont: "'Noto Sans Devanagari'", serifFont: "'Noto Serif Devanagari'" },
    { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', short: 'ଓଡ଼ିଆ', dir: 'ltr', ready: false, aliases: 'odia oriya', font: 'Noto+Sans+Oriya:wght@400;500;600;700&family=Noto+Serif+Oriya:wght@400;600;700', uiFont: "'Noto Sans Oriya'", serifFont: "'Noto Serif Oriya'" },
    { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', short: 'ਪੰਜਾਬੀ', dir: 'ltr', ready: false, aliases: 'punjabi panjabi gurmukhi', font: 'Noto+Sans+Gurmukhi:wght@400;500;600;700&family=Noto+Serif+Gurmukhi:wght@400;600;700', uiFont: "'Noto Sans Gurmukhi'", serifFont: "'Noto Serif Gurmukhi'" },
    { code: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', short: 'संस्कृतम्', dir: 'ltr', ready: false, aliases: 'sanskrit samskritam', font: 'Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700', uiFont: "'Noto Sans Devanagari'", serifFont: "'Noto Serif Devanagari'" },
    { code: 'sat', name: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', short: 'ᱥᱟᱱᱛᱟᱲᱤ', dir: 'ltr', ready: false, aliases: 'santali santhali ol chiki', font: 'Noto+Sans+Ol+Chiki:wght@400;500;600;700', uiFont: "'Noto Sans Ol Chiki'", serifFont: "'Noto Sans Ol Chiki'" },
    { code: 'sd', name: 'Sindhi', native: 'سنڌي', short: 'سنڌي', dir: 'rtl', ready: false, aliases: 'sindhi', font: 'Noto+Sans+Arabic:wght@400;500;600;700', uiFont: "'Noto Sans Arabic'", serifFont: "'Noto Sans Arabic'" },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்', short: 'தமிழ்', dir: 'ltr', ready: true, aliases: 'tamil', font: 'Noto+Sans+Tamil:wght@400;500;600;700&family=Noto+Serif+Tamil:wght@400;600;700', uiFont: "'Noto Sans Tamil'", serifFont: "'Noto Serif Tamil'" },
    { code: 'te', name: 'Telugu', native: 'తెలుగు', short: 'తెలుగు', dir: 'ltr', ready: false, aliases: 'telugu', font: 'Noto+Sans+Telugu:wght@400;500;600;700&family=Noto+Serif+Telugu:wght@400;600;700', uiFont: "'Noto Sans Telugu'", serifFont: "'Noto Serif Telugu'" },
    { code: 'ur', name: 'Urdu', native: 'اُردُو', short: 'اُردُو', dir: 'rtl', ready: false, aliases: 'urdu nastaliq', font: 'Noto+Sans+Arabic:wght@400;500;600;700', uiFont: "'Noto Sans Arabic'", serifFont: "'Noto Sans Arabic'" }
  ];

  const LANG_MAP = Object.create(null);
  LANGUAGES.forEach((l) => { LANG_MAP[l.code] = l; });

  const scriptBase = (function () {
    try {
      const scripts = document.querySelectorAll('script[src*="i18n.js"]');
      if (scripts.length > 0) {
        const src = scripts[scripts.length - 1].getAttribute('src') || '';
        return src.replace(/i18n\.js(?:\?.*)?$/, 'i18n/');
      }
    } catch (e) { /* fallback */ }
    return 'assets/js/i18n/';
  })();

  window.ALC_I18N_DICTS = window.ALC_I18N_DICTS || {};
  if (window.ALC_I18N_DICT && !window.ALC_I18N_DICTS.hi) {
    window.ALC_I18N_DICTS.hi = window.ALC_I18N_DICT;
  }
  window.ALC_I18N_REGISTER = function (code, dict) {
    if (code && dict) {
      window.ALC_I18N_DICTS[code] = dict;
    }
  };

  let currentLang = 'en';
  let pendingLang = null;
  let observer = null;
  let isApplying = false;
  let applyTimer = null;
  let activeTrigger = null;
  const loadingPromises = Object.create(null);

  function normalizeCode(lang) {
    if (!lang) return 'en';
    const clean = String(lang).trim().toLowerCase();
    return (LANG_MAP[clean] && LANG_MAP[clean].ready) ? clean : 'en';
  }

  function getLangMeta(code) {
    return LANG_MAP[normalizeCode(code)] || LANG_MAP.en;
  }

  function getDict(code) {
    const target = normalizeCode(code || currentLang);
    if (target === 'en') {
      return { titles: {}, placeholders: {}, html: {}, text: {}, dynamic: {} };
    }
    const d = window.ALC_I18N_DICTS[target] || (target === 'hi' ? window.ALC_I18N_DICT : null);
    return d || { titles: {}, placeholders: {}, html: {}, text: {}, dynamic: {} };
  }

  function norm(str) {
    return (str || '').replace(/\s+/g, ' ').trim();
  }

  function ensureScriptFonts(meta) {
    const root = document.documentElement;
    if (!meta || meta.code === 'en' || !meta.font) {
      root.style.removeProperty('--alc-lang-ui');
      root.style.removeProperty('--alc-lang-serif');
      return;
    }
    if (meta.uiFont) {
      root.style.setProperty('--alc-lang-ui', meta.uiFont);
    }
    if (meta.serifFont) {
      root.style.setProperty('--alc-lang-serif', meta.serifFont);
    }
    const linkId = 'alc-font-' + meta.font.replace(/[^a-z0-9]/gi, '').slice(0, 24);
    if (document.getElementById(linkId)) return;
    const link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=' + meta.font + '&display=swap';
    document.head.appendChild(link);
  }

  function loadDict(code) {
    const target = normalizeCode(code);
    if (target === 'en' || window.ALC_I18N_DICTS[target]) {
      return Promise.resolve(getDict(target));
    }
    if (loadingPromises[target]) return loadingPromises[target];

    loadingPromises[target] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = scriptBase + encodeURIComponent(target) + '.js';
      s.async = true;
      s.onload = () => {
        resolve(getDict(target));
      };
      s.onerror = () => {
        delete loadingPromises[target];
        reject(new Error('Failed to load language pack: ' + target));
      };
      document.head.appendChild(s);
    });
    return loadingPromises[target];
  }

  function formatTemplate(tpl, vars) {
    if (!tpl) return '';
    return String(tpl).replace(/\{(\w+)\}/g, (_, k) => (vars && k in vars ? String(vars[k]) : ''));
  }

  function formatDynamic(key, vars, code) {
    const target = normalizeCode(code || currentLang);
    const dict = getDict(target);
    const dyn = dict.dynamic || {};
    if (dyn[key]) return formatTemplate(dyn[key], vars);
    if (key === 'substackOpening') {
      return '✓ Opening Substack for <strong>' + (vars && vars[0] ? vars[0] : '') + '</strong>. Please confirm your subscription!';
    }
    return '';
  }

  function translateDynamicText(core, dict) {
    if (!core) return null;
    if (dict.text && dict.text[core]) return dict.text[core];
    const dyn = dict.dynamic || {};

    const noMatch = core.match(/^No matches found for "(.+)"$/);
    if (noMatch && dyn.noMatches) {
      return formatTemplate(dyn.noMatches, { 0: noMatch[1] });
    }
    const foundMatch = core.match(/^Found (\d+) matching results?$/);
    if (foundMatch && dyn.foundResults) {
      return formatTemplate(dyn.foundResults, { 0: foundMatch[1] });
    }
    const netLabel = core.match(/^Current members · (.+) of the network$/);
    if (netLabel && dyn.networkCurrentLabel) {
      return formatTemplate(dyn.networkCurrentLabel, { 0: netLabel[1] });
    }
    const linkRegion = core.match(/^Link to (.+) section$/);
    if (linkRegion && dyn.linkToRegion) {
      const regionName = (dict.text && dict.text[linkRegion[1]]) || linkRegion[1];
      return formatTemplate(dyn.linkToRegion, { 0: regionName });
    }
    return null;
  }

  function translateDynamicHtml(coreHtml, dict) {
    if (!coreHtml) return null;
    if (dict.html && dict.html[coreHtml]) return dict.html[coreHtml];
    const dyn = dict.dynamic || {};

    const foundHtml = coreHtml.match(/^Found <strong>(\d+)<\/strong> matching results?$/i);
    if (foundHtml && dyn.foundResultsHtml) {
      return formatTemplate(dyn.foundResultsHtml, { 0: foundHtml[1] });
    }
    if (coreHtml.includes('Try searching for broader terms such as')) {
      const key = 'Try searching for broader terms such as <strong>Legal Aid</strong>, <strong>Events</strong>, <strong>Mentorship</strong>, <strong>Helpline</strong>, or <strong>Membership</strong>.';
      if (dict.html && dict.html[key]) return dict.html[key];
    }
    if (coreHtml.includes('Need direct legal assistance?')) {
      const key = 'Need direct legal assistance? <a href="https://wa.me/918448446004" target="_blank" rel="noopener" style="color:var(--alc-green); font-weight:700;">Inquire via WhatsApp (+91 84484 46004)</a> or <a href="seek-legal-aid.html" style="color:var(--alc-blue); font-weight:700;">Seek Legal Aid</a>.';
      if (dict.html && dict.html[key]) return dict.html[key];
    }
    return null;
  }

  function syncSwitchers(lang, isLoading) {
    const meta = getLangMeta(lang);
    const isNonEn = meta.code !== 'en';
    document.querySelectorAll('[data-alc-lang-switch]').forEach((btn) => {
      btn.classList.toggle('is-translated', isNonEn);
      btn.classList.toggle('is-hi', meta.code === 'hi');
      btn.classList.toggle('is-loading', Boolean(isLoading));
      const cur = btn.querySelector('[data-alc-lang-current]');
      if (cur) {
        cur.textContent = meta.code === 'en' ? 'EN' : meta.short;
      }
      btn.setAttribute('title', meta.native + ' (' + meta.name + ') — Change language');
      btn.setAttribute('aria-label', 'Language: ' + meta.name + '. Open language selector');
    });

    const menu = document.getElementById('alc-lang-menu');
    if (menu) {
      menu.querySelectorAll('[data-alc-lang-option]').forEach((opt) => {
        const selected = opt.getAttribute('data-alc-lang-option') === meta.code;
        opt.classList.toggle('is-active', selected);
        opt.setAttribute('aria-selected', selected ? 'true' : 'false');
      });
      updateMenuCopy(meta.code);
    }
  }

  function updateMenuCopy(code) {
    const menu = document.getElementById('alc-lang-menu');
    if (!menu) return;
    const dict = getDict(code);
    const t = (s) => (code !== 'en' && dict.text && dict.text[s]) ? dict.text[s] : s;
    const titleEl = menu.querySelector('#alc-lang-menu-title');
    const subEl = menu.querySelector('.alc-lang-menu-sub');
    const searchEl = menu.querySelector('.alc-lang-menu-search');
    const emptyEl = menu.querySelector('.alc-lang-menu-empty');
    if (titleEl) titleEl.textContent = t('Select Language');
    if (subEl) subEl.textContent = t('22 Official Languages of India');
    if (searchEl) searchEl.setAttribute('placeholder', t('Search language...'));
    if (emptyEl) emptyEl.textContent = t('No matching language found');
  }

  function applyLang(lang) {
    const targetLang = normalizeCode(lang);
    const meta = getLangMeta(targetLang);
    currentLang = targetLang;

    if (isApplying) return;
    isApplying = true;
    if (observer) observer.disconnect();

    try {
      ensureScriptFonts(meta);
      document.documentElement.setAttribute('lang', targetLang);
      document.documentElement.setAttribute('dir', meta.dir);
      document.documentElement.classList.toggle('alc-lang-hi', targetLang === 'hi');
      document.documentElement.classList.toggle('alc-lang-translated', targetLang !== 'en');
      document.documentElement.classList.toggle('alc-lang-rtl', meta.dir === 'rtl');

      const dict = getDict(targetLang);

      // 1. Document title
      if (typeof document._alcEnTitle === 'undefined') {
        document._alcEnTitle = norm(document.title);
      }
      if (targetLang !== 'en') {
        if (dict.titles && dict.titles[document._alcEnTitle]) {
          document.title = dict.titles[document._alcEnTitle];
        } else {
          document.title = document._alcEnTitle;
        }
      } else {
        document.title = document._alcEnTitle;
      }

      // 2. Pass 1: Mixed inline HTML blocks
      if (document.body) {
        const blocks = document.body.querySelectorAll(BLOCK_SELECTOR);
        blocks.forEach((el) => {
          if (el.closest('script, style, noscript, [data-alc-lang-switch], #alc-lang-menu, [data-alc-i18n-skip]')) return;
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

          if (targetLang !== 'en') {
            const translatedHtml = translateDynamicHtml(el._alcEnHtmlNorm, dict);
            if (translatedHtml) {
              if (el.innerHTML !== translatedHtml) {
                el.innerHTML = translatedHtml;
              }
              el.setAttribute('data-alc-i18n-locked', '1');
            } else if (el.hasAttribute('data-alc-i18n-locked')) {
              el.innerHTML = el._alcEnHtml;
              el.removeAttribute('data-alc-i18n-locked');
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
          if (parent.closest('script, style, noscript, [data-alc-i18n-locked="1"], [data-alc-lang-switch], #alc-lang-menu, [data-alc-i18n-skip]')) {
            continue;
          }

          if (typeof node._alcEnText === 'undefined') {
            node._alcEnText = node.nodeValue;
          }

          if (targetLang !== 'en') {
            const raw = node._alcEnText;
            const match = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
            if (!match || !match[2]) continue;
            const core = norm(match[2]);
            const translatedCore = translateDynamicText(core, dict);
            const targetVal = translatedCore ? (match[1] + translatedCore + match[3]) : raw;
            if (node.nodeValue !== targetVal) {
              node.nodeValue = targetVal;
            }
          } else {
            if (node.nodeValue !== node._alcEnText) {
              node.nodeValue = node._alcEnText;
            }
          }
        }

        // 4. Pass 3: Placeholders & Submit Inputs
        document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
          if (el.closest('#alc-lang-menu')) return;
          if (typeof el._alcEnPh === 'undefined') {
            el._alcEnPh = norm(el.getAttribute('placeholder') || '');
          }
          if (targetLang !== 'en' && dict.placeholders && dict.placeholders[el._alcEnPh]) {
            el.setAttribute('placeholder', dict.placeholders[el._alcEnPh]);
          } else {
            el.setAttribute('placeholder', el._alcEnPh);
          }
        });

        document.querySelectorAll('input[type="submit"], input[type="button"]').forEach((el) => {
          if (el.closest('#alc-lang-menu')) return;
          if (typeof el._alcEnVal === 'undefined') {
            el._alcEnVal = norm(el.value || '');
          }
          if (targetLang !== 'en') {
            const tr = translateDynamicText(el._alcEnVal, dict);
            el.value = tr || el._alcEnVal;
          } else {
            el.value = el._alcEnVal;
          }
        });
      }

      syncSwitchers(targetLang, false);
    } finally {
      isApplying = false;
      startObserver();
    }
  }

  function startObserver() {
    if (!document.body || typeof MutationObserver === 'undefined') return;
    if (!observer) {
      observer = new MutationObserver(() => {
        if (isApplying || currentLang === 'en') return;
        clearTimeout(applyTimer);
        applyTimer = setTimeout(() => {
          if (currentLang !== 'en') applyLang(currentLang);
        }, 25);
      });
    }
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function setLang(lang) {
    const normalized = normalizeCode(lang);
    pendingLang = normalized;
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch (e) { /* ignore storage errors */ }

    if (normalized === 'en' || window.ALC_I18N_DICTS[normalized]) {
      applyLang(normalized);
      window.dispatchEvent(new CustomEvent('alc:langchange', { detail: { lang: normalized } }));
      return Promise.resolve(normalized);
    }

    syncSwitchers(normalized, true);
    return loadDict(normalized).then(() => {
      if (pendingLang !== normalized) return pendingLang;
      applyLang(normalized);
      window.dispatchEvent(new CustomEvent('alc:langchange', { detail: { lang: normalized } }));
      return normalized;
    }).catch((err) => {
      console.warn(err);
      syncSwitchers(currentLang, false);
      return currentLang;
    });
  }

  function toggleLang() {
    openMenu();
  }

  function getSavedLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang');
      if (urlLang && LANG_MAP[urlLang.trim().toLowerCase()] && LANG_MAP[urlLang.trim().toLowerCase()].ready) {
        const clean = urlLang.trim().toLowerCase();
        localStorage.setItem(STORAGE_KEY, clean);
        return clean;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && LANG_MAP[saved.trim().toLowerCase()] && LANG_MAP[saved.trim().toLowerCase()].ready) {
        return saved.trim().toLowerCase();
      }
    } catch (e) { /* ignore */ }
    return 'en';
  }

  function ensureMenuMounted() {
    let menu = document.getElementById('alc-lang-menu');
    if (menu) return menu;

    const backdrop = document.createElement('div');
    backdrop.id = 'alc-lang-backdrop';
    backdrop.className = 'alc-lang-backdrop';
    backdrop.hidden = true;

    menu = document.createElement('div');
    menu.id = 'alc-lang-menu';
    menu.className = 'alc-lang-menu';
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-modal', 'true');
    menu.setAttribute('aria-labelledby', 'alc-lang-menu-title');
    menu.setAttribute('dir', 'ltr');
    menu.hidden = true;

    const header = document.createElement('div');
    header.className = 'alc-lang-menu-head';

    const titleWrap = document.createElement('div');
    const title = document.createElement('h2');
    title.id = 'alc-lang-menu-title';
    title.className = 'alc-lang-menu-title';
    title.textContent = 'Select Language';
    const sub = document.createElement('p');
    sub.className = 'alc-lang-menu-sub';
    sub.textContent = '22 Official Languages of India';
    titleWrap.append(title, sub);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'alc-lang-menu-close';
    closeBtn.setAttribute('aria-label', 'Close language selector');
    closeBtn.innerHTML = '&times;';
    closeBtn.addEventListener('click', closeMenu);

    header.append(titleWrap, closeBtn);

    const searchWrap = document.createElement('div');
    searchWrap.className = 'alc-lang-menu-search-wrap';
    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'alc-lang-menu-search';
    searchInput.setAttribute('placeholder', 'Search language...');
    searchInput.setAttribute('aria-label', 'Search among English and 22 official languages of India');
    searchInput.setAttribute('autocomplete', 'off');
    searchWrap.appendChild(searchInput);

    const grid = document.createElement('div');
    grid.className = 'alc-lang-menu-grid';
    grid.setAttribute('role', 'listbox');
    grid.setAttribute('aria-label', 'Available languages');

    LANGUAGES.forEach((lang) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'alc-lang-option';
      btn.setAttribute('role', 'option');
      btn.setAttribute('data-alc-lang-option', lang.code);
      btn.setAttribute('data-search', (lang.name + ' ' + lang.native + ' ' + lang.code + ' ' + (lang.aliases || '')).toLowerCase());
      btn.setAttribute('aria-selected', lang.code === currentLang ? 'true' : 'false');

      const textCol = document.createElement('span');
      textCol.className = 'alc-lang-option-text';
      const nativeEl = document.createElement('span');
      nativeEl.className = 'alc-lang-option-native';
      nativeEl.setAttribute('lang', lang.code);
      nativeEl.setAttribute('dir', lang.dir);
      nativeEl.textContent = lang.native;
      const metaEl = document.createElement('span');
      metaEl.className = 'alc-lang-option-meta';
      metaEl.textContent = lang.name + ' · ' + lang.code.toUpperCase() + (lang.ready ? '' : ' · Pending');
      textCol.append(nativeEl, metaEl);

      const checkEl = document.createElement('span');
      checkEl.className = 'alc-lang-option-check';
      checkEl.setAttribute('aria-hidden', 'true');
      checkEl.textContent = lang.ready ? '✓' : '…';

      if (!lang.ready) {
        btn.disabled = true;
        btn.classList.add('is-pending');
        btn.setAttribute('aria-disabled', 'true');
      }

      btn.append(textCol, checkEl);
      btn.addEventListener('click', () => {
        if (!lang.ready) return;
        closeMenu();
        setLang(lang.code);
      });
      grid.appendChild(btn);
    });

    const emptyEl = document.createElement('p');
    emptyEl.className = 'alc-lang-menu-empty';
    emptyEl.textContent = 'No matching language found';
    emptyEl.hidden = true;

    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      let shown = 0;
      grid.querySelectorAll('.alc-lang-option').forEach((opt) => {
        const hay = opt.getAttribute('data-search') || '';
        const match = !q || hay.includes(q);
        opt.hidden = !match;
        if (match) shown += 1;
      });
      emptyEl.hidden = shown > 0;
    });

    menu.append(header, searchWrap, grid, emptyEl);
    backdrop.addEventListener('click', closeMenu);
    document.body.append(backdrop, menu);
    updateMenuCopy(currentLang);
    return menu;
  }

  function positionMenu(menu, trigger) {
    if (!menu) return;
    if (window.innerWidth <= 640 || !trigger) {
      menu.style.top = '';
      menu.style.left = '';
      menu.style.right = '';
      return;
    }
    const rect = trigger.getBoundingClientRect();
    const menuWidth = Math.min(540, window.innerWidth - 24);
    const maxLeft = window.innerWidth - menuWidth - 12;
    let left = rect.right - menuWidth;
    if (left < 12) left = 12;
    if (left > maxLeft) left = maxLeft;
    let top = rect.bottom + 8;
    const estHeight = Math.min(480, window.innerHeight - 24);
    if (top + estHeight > window.innerHeight - 12) {
      top = Math.max(12, window.innerHeight - estHeight - 12);
    }
    menu.style.top = top + 'px';
    menu.style.left = left + 'px';
    menu.style.right = 'auto';
  }

  function openMenu(trigger) {
    const menu = ensureMenuMounted();
    const backdrop = document.getElementById('alc-lang-backdrop');
    activeTrigger = trigger || document.querySelector('[data-alc-lang-switch]');
    const wasOpen = !menu.hidden;
    if (wasOpen) {
      closeMenu();
      return;
    }
    if (window.ALCNav && typeof window.ALCNav.close === 'function') {
      window.ALCNav.close();
    }
    syncSwitchers(currentLang, false);
    const searchInput = menu.querySelector('.alc-lang-menu-search');
    if (searchInput) {
      searchInput.value = '';
      menu.querySelectorAll('.alc-lang-option').forEach((opt) => { opt.hidden = false; });
      const emptyEl = menu.querySelector('.alc-lang-menu-empty');
      if (emptyEl) emptyEl.hidden = true;
    }
    if (backdrop) backdrop.hidden = false;
    menu.hidden = false;
    positionMenu(menu, activeTrigger);
    document.querySelectorAll('[data-alc-lang-switch]').forEach((btn) => {
      btn.setAttribute('aria-expanded', 'true');
    });
    if (searchInput) {
      setTimeout(() => searchInput.focus(), 20);
    }
  }

  function closeMenu() {
    const menu = document.getElementById('alc-lang-menu');
    const backdrop = document.getElementById('alc-lang-backdrop');
    if (menu) menu.hidden = true;
    if (backdrop) backdrop.hidden = true;
    document.querySelectorAll('[data-alc-lang-switch]').forEach((btn) => {
      btn.setAttribute('aria-expanded', 'false');
    });
    if (activeTrigger && typeof activeTrigger.focus === 'function') {
      try { activeTrigger.focus(); } catch (e) { /* ignore */ }
    }
    activeTrigger = null;
  }

  // Event delegation for switcher buttons
  document.addEventListener('click', (e) => {
    const sw = e.target && e.target.closest && e.target.closest('[data-alc-lang-switch]');
    if (sw) {
      e.preventDefault();
      e.stopPropagation();
      openMenu(sw);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const menu = document.getElementById('alc-lang-menu');
      if (menu && !menu.hidden) {
        e.preventDefault();
        closeMenu();
      }
    }
  });

  window.addEventListener('resize', () => {
    const menu = document.getElementById('alc-lang-menu');
    if (menu && !menu.hidden) {
      positionMenu(menu, activeTrigger);
    }
  });

  // Expose global API
  window.ALC_I18N = {
    getLang: () => currentLang,
    getLanguages: () => LANGUAGES.slice(),
    setLang,
    toggleLang,
    openMenu,
    closeMenu,
    applyLang,
    format: formatDynamic,
    t: (str) => {
      if (currentLang === 'en') return str;
      const dict = getDict(currentLang);
      return (dict.text && dict.text[str]) || str;
    }
  };

  function init() {
    const saved = getSavedLang();
    currentLang = saved;
    syncSwitchers(saved, saved !== 'en' && !window.ALC_I18N_DICTS[saved]);
    if (saved !== 'en') {
      setLang(saved);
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
