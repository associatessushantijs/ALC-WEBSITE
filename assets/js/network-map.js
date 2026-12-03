(() => {
  const map = document.getElementById('network-map');
  const select = document.getElementById('network-region-select');
  const detail = document.getElementById('network-state-detail');
  if (!map || !select || !detail) return;

  const slug = name => name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const text = (tag, value, className) => {
    const element = document.createElement(tag);
    element.textContent = String(value);
    if (className) element.className = className;
    return element;
  };
  const fact = (value, label) => {
    const container = document.createElement('div');
    container.append(text('strong', value), text('span', label));
    return container;
  };

  Promise.all([
    fetch('assets/data/india-states.geojson').then(response => response.json()),
    fetch('assets/data/network-members.json').then(response => response.json())
  ]).then(([geometry, members]) => {
    const records = new Map(members.states.map(row => [row.name, row]));
    records.set('Outside India', members.outsideIndia);
    const names = geometry.features.map(feature => feature.properties.name).sort((a, b) => a.localeCompare(b));
    const allOption = document.createElement('option');
    allOption.value = '';
    allOption.textContent = 'Total network';
    select.append(allOption);
    for (const name of [...names, 'Outside India']) {
      const option = document.createElement('option');
      option.value = name;
      option.textContent = name;
      select.append(option);
    }

    const projection = d3.geoMercator().fitExtent([[20, 13], [530, 414]], geometry);
    const path = d3.geoPath(projection);
    const links = new Map();
    let selected = '';
    for (const feature of geometry.features) {
      const name = feature.properties.name;
      const record = records.get(name);
      const link = document.createElementNS('http://www.w3.org/2000/svg', 'a');
      const shape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      link.setAttribute('href', `#state-${slug(name)}`);
      link.setAttribute('class', 'network-map-link');
      link.setAttribute('aria-label', `${name}: ${record ? `${record.current} current members` : 'membership figures not supplied'}`);
      shape.setAttribute('d', path(feature));
      shape.setAttribute('class', 'network-map-region');
      const t = record ? Math.min(1, Math.sqrt(record.current / 154)) : 0;
      shape.setAttribute('fill', record ? `rgb(${Math.round(191 - 183 * t)},${Math.round(219 - 175 * t)},${Math.round(254 - 153 * t)})` : '#d9dde0');
      link.append(shape);
      link.addEventListener('click', event => {
        event.preventDefault();
        choose(name, true);
      });
      map.append(link);
      links.set(name, link);
    }

    function choose(name, updateHash = false) {
      if (name && !names.includes(name) && name !== 'Outside India') return;
      selected = name;
      select.value = name;
      detail.replaceChildren();
      if (!name) {
        detail.append(text('p', 'ALC at a glance', 'network-detail-kicker'));
        detail.append(text('h3', 'Our total network'));
        detail.append(text('p', 'Members across India and outside India', 'network-detail-lead'));
        detail.append(text('p', members.total.current, 'network-current'));
        detail.append(text('p', 'Current members across the network', 'network-current-label'));
        const breakdown = text('div', '', 'network-breakdown');
        breakdown.append(fact(members.total.advocates, 'Advocates'), fact(members.total.lawStudents, 'Law students'), fact(members.total.others, 'Others'));
        detail.append(breakdown);
        const facts = text('div', '', 'network-facts');
        facts.append(fact(members.total.placesCovered, 'Districts / cities covered'), fact(members.states.length, 'States and UTs with members'), fact(members.outsideIndia.current, 'Members outside India'));
        detail.append(facts);
        const explore = text('a', 'Explore a state or UT', 'network-permalink');
        explore.href = '#network-region-select';
        detail.append(explore);
        for (const link of links.values()) link.removeAttribute('aria-current');
        if (updateHash) history.replaceState(null, '', location.pathname + location.search);
        return;
      }
      const anchor = document.createElement('span');
      anchor.id = `state-${slug(name)}`;
      detail.append(anchor);
      detail.append(text('p', name === 'Outside India' ? 'Network profile' : 'State profile', 'network-detail-kicker'));
      detail.append(text('h3', name));
      const record = records.get(name);
      if (record) {
        detail.append(text('p', name === 'Outside India' ? 'ALC members based outside India' : 'ALC members currently based here', 'network-detail-lead'));
        detail.append(text('p', record.current, 'network-current'));
        detail.append(text('p', `Current members · ${record.percent} of the network`, 'network-current-label'));
        const breakdown = text('div', '', 'network-breakdown');
        breakdown.append(fact(record.advocates, 'Advocates'), fact(record.lawStudents, 'Law students'), fact(record.others, 'Others'));
        detail.append(breakdown);
        const facts = text('div', '', 'network-facts');
        facts.append(fact(record.placesCovered, 'Districts / cities covered'));
        if (name !== 'Outside India') facts.append(fact(record.homeStateMembers, 'Members from this state (home)'));
        detail.append(facts);
      } else {
        detail.append(text('p', 'Membership figures have not been supplied for this region.', 'network-empty'));
      }
      const permalink = text('a', `Link to ${name} section`, 'network-permalink');
      permalink.href = `#state-${slug(name)}`;
      detail.append(permalink);
      for (const [region, link] of links) {
        if (region === name) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
      if (updateHash) {
        history.replaceState(null, '', `#state-${slug(name)}`);
        if (matchMedia('(max-width: 800px)').matches) detail.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
    }

    select.addEventListener('change', () => choose(select.value, true));
    window.addEventListener('alc:langchange', () => {
      choose(selected, false);
    });
    window.addEventListener('hashchange', () => {
      const requested = [...names, 'Outside India'].find(name => location.hash === `#state-${slug(name)}`);
      if (requested !== selected) choose(requested || '');
    });
    const requested = [...names, 'Outside India'].find(name => location.hash === `#state-${slug(name)}`);
    choose(requested || '');
  }).catch(() => {
    detail.append(text('p', 'The map could not load. Please try again later.', 'network-empty'));
  });
})();
