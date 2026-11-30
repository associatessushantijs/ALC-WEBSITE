(() => {
  const grids = {
    upcoming: document.getElementById('upcoming-events-grid'),
    past: document.getElementById('past-events-grid'),
    all: document.getElementById('all-events-grid')
  };
  if (!grids.all) return;

  function el(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function card(item) {
    const article = el('article', 'event-card');
    article.dataset.category = item.category || 'event';
    const images = Array.isArray(item.photos) ? item.photos : [];
    if (images[0]) {
      const cover = el('img', 'event-cover'); cover.src = images[0]; cover.alt = `${item.title} event photo`; cover.loading = 'lazy';
      article.append(cover);
    }
    const header = el('div', 'event-card-header');
    const date = el('div', 'event-date');
    const parsed = new Date(`${item.date}T12:00:00Z`);
    date.append(el('span', 'event-month', parsed.toLocaleString('en-IN', { month: 'short', timeZone: 'UTC' })), el('span', 'event-day', String(parsed.getUTCDate())));
    const heading = el('div');
    heading.append(el('span', 'event-category-badge', (item.category || 'event').replaceAll('-', ' ')), el('h3', 'event-title', item.title));
    header.append(date, heading); article.append(header);
    const body = el('div', 'event-body');
    const details = [item.location, item.time].filter(Boolean).join(' · ');
    if (details) body.append(el('p', 'event-meta', details));
    if (item.description) body.append(el('p', 'event-desc', item.description));
    article.append(body);
    if (images.length > 1) {
      const gallery = el('div', 'event-gallery');
      for (const [index, url] of images.entries()) {
        const link = el('a'); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.setAttribute('aria-label', `View photo ${index + 1} from ${item.title}`);
        const photo = el('img'); photo.src = url; photo.alt = ''; photo.loading = 'lazy'; link.append(photo); gallery.append(link);
      }
      article.append(gallery);
    }
    if (item.registration_url) {
      const footer = el('div', 'event-card-footer');
      const link = el('a', 'btn btn-primary', 'Official event details ↗'); link.href = item.registration_url; link.target = '_blank'; link.rel = 'noopener noreferrer';
      footer.append(link); article.append(footer);
    }
    return article;
  }

  fetch('/api/cms/events', { cache: 'no-store' }).then(response => {
    if (!response.ok) throw new Error('Events unavailable');
    return response.json();
  }).then(items => {
    if (!Array.isArray(items)) return;
    const today = new Date().toISOString().slice(0, 10);
    items.sort((a, b) => a.date.localeCompare(b.date));
    for (const item of items) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date || '')) continue;
      const section = item.date >= today ? 'upcoming' : 'past';
      grids[section].append(card(item));
      grids.all.append(card(item));
    }
    window.dispatchEvent(new Event('alc:events-loaded'));
  }).catch(() => { /* Existing empty states remain visible until the CMS is available. */ });
})();
