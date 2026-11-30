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
        const article = document.createElement('article');
        article.className = 'alc-opportunity-card';
        const category = document.createElement('span');
        category.className = 'alc-opportunity-category';
        category.textContent = item.category || 'Opportunity';
        const title = document.createElement('h3');
        title.textContent = item.title;
        const organizer = document.createElement('p');
        organizer.textContent = item.organizer;
        article.append(category, title, organizer);
        if (item.image) {
          const image = document.createElement('img');
          image.className = 'alc-opportunity-image'; image.src = item.image;
          image.alt = `${item.title} opportunity image`; image.loading = 'lazy';
          article.append(image);
        }
        if (item.body || item.summary) {
          const content = document.createElement('div');
          content.className = 'alc-opportunity-content formatted-content';
          if (item.body) content.innerHTML = markdown.render(item.body);
          else content.textContent = item.summary;
          article.append(content);
        }
        if (item.deadline) {
          const deadline = document.createElement('p');
          deadline.className = 'alc-opportunity-deadline';
          deadline.textContent = `Apply by ${new Date(item.deadline + 'T12:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}`;
          article.append(deadline);
        }
        const link = document.createElement('a');
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'View official details ↗';
        article.append(link);
        list.append(article);
      }
      empty.hidden = current.length > 0;
    })
    .catch(() => {
      empty.textContent = 'Opportunities are temporarily unavailable. Please check back later.';
    });
})();
