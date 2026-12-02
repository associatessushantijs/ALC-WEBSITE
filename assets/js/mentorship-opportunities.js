(() => {
  const list = document.getElementById('mentorship-opportunities-list');
  const empty = document.getElementById('mentorship-opportunities-empty');
  if (!list || !empty) return;
  const markdown = window.markdownit({ html: false, linkify: false, breaks: true });
  markdown.disable('image');

  fetch('/api/cms/opportunities', { cache: 'no-store' })
    .then((response) => {
      if (!response.ok) throw new Error('Opportunities unavailable');
      return response.json();
    })
    .then((items) => {
      if (!Array.isArray(items)) throw new Error('Invalid opportunities data');
      const today = new Date().toISOString().slice(0, 10);
      const current = items.filter((item) => {
        if (!item || !item.title || !item.organizer || !item.url) return false;
        try {
          if (new URL(item.url).protocol !== 'https:') return false;
        } catch { return false; }
        return !item.deadline || (typeof item.deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.deadline) && !Number.isNaN(Date.parse(item.deadline)) && item.deadline >= today);
      });
      current.sort((a, b) => (a.deadline || '9999-12-31').localeCompare(b.deadline || '9999-12-31'));
      for (const item of current) {
        const article = document.createElement('details');
        article.className = 'alc-opportunity-card alc-opportunity-accordion';
        const heading = document.createElement('summary');
        heading.className = 'alc-opportunity-summary';
        const category = document.createElement('span');
        category.className = 'alc-opportunity-category';
        category.textContent = item.category || 'Opportunity';
        const title = document.createElement('span');
        title.className = 'alc-opportunity-title';
        title.textContent = item.title;
        const organizer = document.createElement('span');
        organizer.className = 'alc-opportunity-organizer';
        organizer.textContent = item.organizer;
        const indicator = document.createElement('span');
        indicator.className = 'alc-opportunity-indicator';
        indicator.setAttribute('aria-hidden', 'true');
        indicator.textContent = '+';
        heading.append(category, title, organizer, indicator);
        const details = document.createElement('div');
        details.className = 'alc-opportunity-details';
        article.append(heading, details);
        if (item.image) {
          const image = document.createElement('img');
          image.className = 'alc-opportunity-image'; image.src = item.image;
          image.alt = `${item.title} opportunity image`; image.loading = 'lazy';
          details.append(image);
        }
        if (item.body || item.summary) {
          const content = document.createElement('div');
          content.className = 'alc-opportunity-content formatted-content';
          if (item.body) content.innerHTML = markdown.render(item.body);
          else content.textContent = item.summary;
          details.append(content);
        }
        if (item.deadline) {
          const deadline = document.createElement('p');
          deadline.className = 'alc-opportunity-deadline';
          deadline.textContent = `Apply by ${new Date(item.deadline + 'T12:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}`;
          details.append(deadline);
        }
        const link = document.createElement('a');
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'View official details ↗';
        details.append(link);
        list.append(article);
      }
      empty.hidden = current.length > 0;
    })
    .catch(() => {
      empty.textContent = 'Opportunities are temporarily unavailable. Please check back later.';
    });
})();
