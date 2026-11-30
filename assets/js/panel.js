(() => {
  const $ = (selector) => document.querySelector(selector);
  const state = { user: null, events: [], opportunities: [], users: [], audit: [], view: 'overview', kind: 'events', id: null, photos: [], opportunityImage: '' };
  const markdown = window.markdownit({ html: false, linkify: false, breaks: true });
  markdown.disable('image');
  const labels = { overview: 'Overview', events: 'Events', opportunities: 'Opportunities', users: 'Team access', activity: 'Activity', security: 'Security' };

  async function request(path, options = {}) {
    const response = await fetch('/api/cms' + path, { credentials: 'same-origin', ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Request failed. Please try again.');
    return data;
  }

  function json(method, path, body) {
    return request(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  }

  function message(text, error = false) {
    const el = $('#app-message');
    el.textContent = text;
    el.classList.toggle('error', error);
    el.hidden = false;
    setTimeout(() => { if (el.textContent === text) el.hidden = true; }, 6000);
  }

  function showView(view) {
    if (!labels[view] || (!state.user || (state.user.role !== 'owner' && (view === 'users' || view === 'activity')))) return;
    state.view = view;
    document.querySelectorAll('.view').forEach(el => { el.hidden = el.id !== `view-${view}`; });
    document.querySelectorAll('[data-view]').forEach(el => el.classList.toggle('active', el.dataset.view === view));
    $('#crumb').textContent = labels[view];
    if (view === 'users' || view === 'activity') refreshOwner();
  }

  function setAccount(user) {
    state.user = user;
    $('#login-view').hidden = true;
    $('#app-view').hidden = false;
    $('#account-name').textContent = `${user.name} · ${user.role}`;
    document.querySelectorAll('.owner-only').forEach(el => { if (user.role !== 'owner') el.hidden = true; });
    showView('overview');
    refresh();
  }

  function make(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function renderList(kind) {
    const list = $(`#${kind}-list`);
    const query = $(`#${kind}-search`).value.trim().toLowerCase();
    const status = $(`#${kind}-status`).value;
    list.replaceChildren();
    const items = state[kind].filter(item =>
      (status === 'all' || item.status === status) &&
      (!query || [item.title, item.organizer, item.location, item.category].join(' ').toLowerCase().includes(query)));
    if (!items.length) { list.append(make('p', 'list-empty', `No ${kind} match this view.`)); return; }
    for (const item of items) {
      const row = make('article', 'item-row');
      const main = make('div', 'item-main');
      main.append(make('h3', '', item.title));
      const detail = kind === 'events' ? [item.date, item.location, `${(item.photos || []).length} photo(s)`] : [item.organizer, item.deadline ? `Deadline ${item.deadline}` : 'No deadline'];
      main.append(make('div', 'item-meta', detail.filter(Boolean).join(' · ')));
      const actions = make('div', 'item-actions');
      actions.append(make('span', `status ${item.status}`, item.status));
      const edit = make('button', 'small-button', 'Edit'); edit.type = 'button'; edit.addEventListener('click', () => openEditor(kind, item));
      const remove = make('button', 'small-button danger', 'Delete'); remove.type = 'button'; remove.addEventListener('click', () => deleteItem(kind, item));
      actions.append(edit, remove); row.append(main, actions); list.append(row);
    }
  }

  function renderMetrics() {
    $('#event-count').textContent = state.events.length;
    $('#opportunity-count').textContent = state.opportunities.length;
    $('#draft-count').textContent = [...state.events, ...state.opportunities].filter(item => item.status === 'draft').length;
  }

  async function refresh() {
    try {
      [state.events, state.opportunities] = await Promise.all([request('/manage/events'), request('/manage/opportunities')]);
      renderMetrics(); renderList('events'); renderList('opportunities');
    } catch (error) { message(error.message, true); }
  }

  async function refreshOwner() {
    if (state.user?.role !== 'owner') return;
    try {
      [state.users, state.audit] = await Promise.all([request('/users'), request('/audit')]);
      const users = $('#users-list'); users.replaceChildren();
      for (const user of state.users) {
        const row = make('div', 'item-row'); const main = make('div', 'item-main');
        main.append(make('h3', '', user.name), make('div', 'item-meta', `${user.email} · ${user.role}`)); row.append(main);
        if (user.id !== state.user.id) {
          const remove = make('button', 'small-button danger', 'Remove access'); remove.type = 'button';
          remove.addEventListener('click', async () => {
            if (!confirm(`Remove access for ${user.email}?`)) return;
            try { await request(`/users/${user.id}`, { method: 'DELETE' }); message('Access removed.'); refreshOwner(); }
            catch (error) { message(error.message, true); }
          }); row.append(remove);
        }
        users.append(row);
      }
      const activity = $('#activity-list'); activity.replaceChildren();
      for (const entry of state.audit) {
        const row = make('div', 'item-row');
        row.append(make('strong', '', `${entry.action.replaceAll('_', ' ')} · ${entry.item_kind || 'account'}`), make('span', 'item-meta', `${entry.email || 'Former user'} · ${new Date(entry.created_at).toLocaleString()}`));
        activity.append(row);
      }
      if (!state.audit.length) activity.append(make('p', 'list-empty', 'No activity yet.'));
    } catch (error) { message(error.message, true); }
  }

  function renderPhotos() {
    const list = $('#photo-list'); list.replaceChildren();
    state.photos.forEach((url, index) => {
      const tile = make('div', 'photo-tile'); const img = make('img'); img.src = url; img.alt = `Event photo ${index + 1}`; img.loading = 'lazy';
      const remove = make('button', '', '×'); remove.type = 'button'; remove.setAttribute('aria-label', `Remove photo ${index + 1}`);
      remove.addEventListener('click', () => { state.photos.splice(index, 1); renderPhotos(); });
      tile.append(img, remove); list.append(tile);
    });
  }

  function renderOpportunityImage() {
    const list = $('#opportunity-image-preview'); list.replaceChildren();
    if (!state.opportunityImage) return;
    const tile = make('div', 'photo-tile'); const img = make('img'); img.src = state.opportunityImage; img.alt = 'Opportunity image preview';
    const remove = make('button', '', '×'); remove.type = 'button'; remove.setAttribute('aria-label', 'Remove opportunity image');
    remove.addEventListener('click', () => { state.opportunityImage = ''; renderOpportunityImage(); });
    tile.append(img, remove); list.append(tile);
  }

  function renderOpportunityBody() {
    $('#opportunity-preview').innerHTML = markdown.render($('#opportunity-body').value || '');
  }

  function formatOpportunity(type) {
    const area = $('#opportunity-body'); const start = area.selectionStart; const end = area.selectionEnd;
    const selected = area.value.slice(start, end); const lineStart = area.value.lastIndexOf('\n', start - 1) + 1;
    const formats = { heading: ['#### ', 'Heading'], subheading: ['##### ', 'Subheading'], bullets: ['- ', 'List item'], numbers: ['1. ', 'List item'], quote: ['> ', 'Quote'] };
    let replacement;
    if (formats[type]) {
      const [prefix, placeholder] = formats[type];
      const lineEnd = area.value.indexOf('\n', end);
      const blockEnd = lineEnd === -1 ? area.value.length : lineEnd;
      const content = area.value.slice(lineStart, blockEnd) || placeholder;
      replacement = content.split('\n').map(line => prefix + line).join('\n');
      area.setRangeText(replacement, lineStart, blockEnd);
    } else if (type === 'link') {
      replacement = `[${selected || 'link text'}](https://)`;
      area.setRangeText(replacement, start, end);
    } else {
      const marker = type === 'bold' ? '**' : '*';
      replacement = marker + (selected || 'text') + marker;
      area.setRangeText(replacement, start, end);
    }
    area.focus(); renderOpportunityBody();
  }

  function openEditor(kind, item = null) {
    state.kind = kind; state.id = item?.id || null; state.photos = [...(item?.photos || [])]; state.opportunityImage = item?.image || '';
    const form = $('#editor-form'); form.reset();
    $('#editor-kind').textContent = kind === 'events' ? 'Event editor' : 'Opportunity editor';
    $('#editor-title').textContent = `${item ? 'Edit' : 'New'} ${kind === 'events' ? 'event' : 'opportunity'}`;
    $('#event-fields').hidden = kind !== 'events'; $('#opportunity-fields').hidden = kind !== 'opportunities';
    $('#editor-message').textContent = '';
    if (item) {
      for (const field of ['title','date','time','location','description','registration_url','organizer','url','deadline','status']) {
        if (form.elements[field] && item[field] !== undefined) form.elements[field].value = item[field];
      }
      form.elements[kind === 'events' ? 'event_category' : 'opportunity_category'].value = item.category || '';
      if (kind === 'opportunities') form.elements.body.value = item.body || item.summary || '';
    }
    renderPhotos(); renderOpportunityImage(); renderOpportunityBody(); $('#editor-dialog').showModal();
  }

  async function deleteItem(kind, item) {
    if (!confirm(`Delete “${item.title}”? This removes it from the website.`)) return;
    try { await request(`/manage/${kind}/${item.id}`, { method: 'DELETE' }); message('Deleted from the website.'); await refresh(); }
    catch (error) { message(error.message, true); }
  }

  async function optimiseImage(file) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas'); canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d'); context.fillStyle = 'white'; context.fillRect(0, 0, canvas.width, canvas.height); context.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not prepare this photo.')), 'image/webp', .84));
  }

  $('#photo-input').addEventListener('change', async (event) => {
    const files = [...event.target.files]; event.target.value = '';
    const note = $('#editor-message');
    for (const file of files) {
      if (state.photos.length >= 12) { note.textContent = 'An event can have up to 12 photos.'; break; }
      try {
        note.textContent = `Uploading ${file.name}…`;
        const image = await optimiseImage(file);
        if (image.size > 4 * 1024 * 1024) throw new Error('Photo is too large after optimisation.');
        const result = await request('/photos', { method: 'POST', headers: { 'Content-Type': 'image/webp' }, body: image });
        state.photos.push(result.url); renderPhotos(); note.textContent = `${state.photos.length} photo(s) ready. Save the event to publish them.`;
      } catch (error) { note.textContent = error.message; break; }
    }
  });

  $('#opportunity-image-input').addEventListener('change', async (event) => {
    const file = event.target.files[0]; event.target.value = ''; if (!file) return;
    try {
      $('#editor-message').textContent = `Uploading ${file.name}…`;
      const image = await optimiseImage(file);
      if (image.size > 4 * 1024 * 1024) throw new Error('Image is too large after optimisation.');
      const result = await request('/photos?kind=opportunities', { method: 'POST', headers: { 'Content-Type': 'image/webp' }, body: image });
      state.opportunityImage = result.url; renderOpportunityImage(); $('#editor-message').textContent = 'Image ready. Save the opportunity to publish it.';
    } catch (error) { $('#editor-message').textContent = error.message; }
  });

  $('#opportunity-body').addEventListener('input', renderOpportunityBody);
  document.querySelectorAll('[data-format]').forEach(button => button.addEventListener('click', () => formatOpportunity(button.dataset.format)));

  $('#editor-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget; const data = Object.fromEntries(new FormData(form));
    const body = state.kind === 'events' ? {
      title: data.title, date: data.date, time: data.time, category: data.event_category,
      location: data.location, description: data.description, registration_url: data.registration_url,
      photos: state.photos, status: data.status
    } : {
      title: data.title, organizer: data.organizer, category: data.opportunity_category,
      url: data.url, deadline: data.deadline, body: data.body, image: state.opportunityImage, status: data.status
    };
    const button = $('#save-editor'); button.disabled = true; button.textContent = 'Saving…';
    try {
      await json(state.id ? 'PUT' : 'POST', `/manage/${state.kind}${state.id ? '/' + state.id : ''}`, body);
      $('#editor-dialog').close(); message('Saved to the website.'); await refresh(); showView(state.kind);
    } catch (error) { $('#editor-message').textContent = error.message; }
    finally { button.disabled = false; button.textContent = 'Save changes'; }
  });

  $('#user-form').addEventListener('submit', async (event) => {
    event.preventDefault(); const form = event.currentTarget;
    try { await json('POST', '/users', Object.fromEntries(new FormData(form))); form.reset(); message('Team member added. Share the temporary password privately.'); refreshOwner(); }
    catch (error) { message(error.message, true); }
  });

  $('#password-form').addEventListener('submit', async (event) => {
    event.preventDefault(); const form = event.currentTarget;
    try { await json('POST', '/password', Object.fromEntries(new FormData(form))); form.reset(); message('Password changed. Other sessions were signed out.'); }
    catch (error) { message(error.message, true); }
  });

  $('#login-form').addEventListener('submit', async (event) => {
    event.preventDefault(); const form = event.currentTarget; const button = form.querySelector('button'); button.disabled = true;
    try { const data = await json('POST', '/login', Object.fromEntries(new FormData(form))); form.reset(); setAccount(data.user); }
    catch (error) { $('#login-message').textContent = error.message; }
    finally { button.disabled = false; }
  });

  $('#logout-button').addEventListener('click', async () => {
    try { await request('/logout', { method: 'POST' }); } catch { /* clear UI regardless */ }
    location.reload();
  });
  $('#close-editor').addEventListener('click', () => $('#editor-dialog').close());
  $('#cancel-editor').addEventListener('click', () => $('#editor-dialog').close());
  document.querySelectorAll('[data-view]').forEach(el => el.addEventListener('click', () => showView(el.dataset.view)));
  document.querySelectorAll('[data-new]').forEach(el => el.addEventListener('click', () => openEditor(el.dataset.new)));
  for (const kind of ['events', 'opportunities']) {
    $(`#${kind}-search`).addEventListener('input', () => renderList(kind));
    $(`#${kind}-status`).addEventListener('change', () => renderList(kind));
  }

  request('/session').then(data => setAccount(data.user)).catch(error => {
    if (error.message !== 'Please sign in.' && !error.message.includes('Session expired')) $('#login-message').textContent = error.message;
  });
})();
