'use strict';
(() => {
  const d = window.CLUB;
  if (!d) return;
  const $ = selector => document.querySelector(selector);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const external = (url, text, cls = '') => {
    const a = el('a', `ext ${cls}`.trim(), text);
    a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    return a;
  };
  document.querySelectorAll('[data-classroom]').forEach(a => { a.href = d.classroomUrl; });
  document.querySelectorAll('[data-season]').forEach(n => { n.textContent = d.season; });
  const year = $('#copyright-year');
  if (year) year.textContent = new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: d.timeZone }).format(new Date());

  // Dates are calendar days in the club's time zone.
  const dateValue = date => new Date(`${date}T12:00:00Z`);
  const format = (date, options) => new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(dateValue(date));
  const ordinal = date => Date.parse(`${date}T00:00:00Z`) / 86400000;
  const today = () => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: d.timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const value = type => parts.find(p => p.type === type).value;
    return `${value('year')}-${value('month')}-${value('day')}`;
  };

  const rank = { confirmed: 0, semi: 1, waitlisted: 2, none: 3 };
  const statuses = { confirmed: 'Confirmed', semi: 'Semi-confirmed', waitlisted: 'Waitlisted', none: 'No team registered' };
  const entries = event => Object.entries(event.entries || {}).sort((a, b) => rank[a[1]] - rank[b[1]]);
  const registration = event => entries(event).map(([, value]) => value)[0] || 'none';
  const registered = event => registration(event) !== 'none';
  const events = [...d.events].sort((a, b) => a.date.localeCompare(b.date) || rank[registration(a)] - rank[registration(b)] || a.name.localeCompare(b.name));
  const ended = event => ordinal(today()) > ordinal(event.endDate || event.date);
  const remaining = event => {
    const current = ordinal(today());
    if (ended(event)) return 'Event ended';
    if (current >= ordinal(event.date)) return event.endDate && event.date !== event.endDate ? 'Happening now' : 'Today';
    const days = ordinal(event.date) - current;
    return days === 1 ? 'Tomorrow' : `${days} days to go`;
  };
  const dateLabel = event => event.endDate
    ? `${format(event.date, { weekday: 'short', month: 'short', day: 'numeric' })} – ${format(event.endDate, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}`
    : format(event.date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const nextEvent = () => events.find(e => !ended(e) && registered(e)) || events.find(e => !ended(e));
  const sourceLink = (event, cls) => external(event.source, event.source === 'https://recfevents.org/' ? 'Search RECF Events' : 'Official event information', cls);
  const countdown = event => {
    const node = el('span', 'countdown', remaining(event));
    node.dataset.countdown = event.date;
    return node;
  };

  // One chip per registered team, status in words and colour.
  function entryChips(event) {
    const list = el('ul', 'entries');
    list.setAttribute('aria-label', 'Team status');
    const rows = entries(event);
    if (!rows.length) {
      list.append(el('li', 'entry none', statuses.none));
      return list;
    }
    rows.forEach(([team, value]) => {
      const chip = el('li', `entry ${value}`);
      chip.append(el('b', '', team), document.createTextNode(statuses[value]));
      list.append(chip);
    });
    return list;
  }

  function eventRow(event, withLinks) {
    const row = el('li', ended(event) ? 'is-ended' : '');
    const when = el('div', 'event-date');
    when.setAttribute('aria-hidden', 'true');
    when.append(el('span', 'm', format(event.date, { month: 'short' })), el('span', 'd', format(event.date, { day: 'numeric' })));
    const body = el('div', 'event-body');
    const meta = el('p', 'meta');
    meta.append(el('span', 'sr-only', `${dateLabel(event)}. `), document.createTextNode(`${event.location} · `), countdown(event));
    body.append(el('p', 'event-name', event.name), meta);
    if (registered(event)) body.append(entryChips(event));
    if (withLinks) body.append(sourceLink(event, 'event-link'));
    row.append(when, body);
    return row;
  }

  function renderLineup(target, list, withLinks) {
    if (!target) return;
    target.replaceChildren();
    const groups = withLinks
      ? [['Teams registered', e => !ended(e) && registered(e)], ['No team registered', e => !ended(e) && !registered(e)], ['Finished', ended]]
      : [['', () => true]];
    groups.forEach(([title, test]) => {
      const rows = list.filter(test);
      if (!rows.length) return;
      const finished = title === 'Finished';
      const group = el(finished ? 'details' : 'div', 'group');
      if (finished) group.append(el('summary', '', `Finished (${rows.length})`));
      else if (title) group.append(el('h3', '', title));
      const ol = el('ol', 'events');
      rows.forEach(event => ol.append(eventRow(event, withLinks)));
      group.append(ol);
      target.append(group);
    });
    if (!target.children.length) {
      target.append(el('p', 'meta', 'No events listed yet. Check Classroom for updates.'));
    }
  }

  // Home: the countdown headline and the next event.
  function renderNext() {
    const target = $('#next-event');
    if (!target) return;
    const lead = nextEvent();
    const setHeadline = (one, two) => {
      document.querySelectorAll('[data-line-one]').forEach(n => { if (n.textContent !== one) n.textContent = one; });
      document.querySelectorAll('[data-line-two]').forEach(n => { if (n.textContent !== two) n.textContent = two; });
      $('.hero').style.setProperty('--chars', Math.max(one.length, two.length, 8));
    };
    target.replaceChildren();
    if (!lead) {
      setHeadline('Season', 'complete');
      target.append(el('h2', 'title', 'No upcoming events are listed'), el('p', 'meta', 'Check Classroom for updates.'));
      return;
    }
    const days = ordinal(lead.date) - ordinal(today());
    setHeadline(days > 1 ? `${days} days to` : days === 1 ? '1 day to' : 'Now at', lead.short || 'Next event');
    target.append(el('h2', 'title', lead.name), el('p', 'meta', `${dateLabel(lead)} · ${lead.location}`), entryChips(lead));
    const others = events.filter(e => e !== lead && e.date === lead.date && registered(e));
    if (others.length) target.append(el('p', 'meta next-also', `Same day: ${others.map(e => `${e.name}, ${e.location}`).join('; ')}.`));
    const actions = el('p', 'next-actions'), calendar = el('a', 'more', 'Full calendar');
    calendar.href = 'calendar.html';
    actions.append(calendar, sourceLink(lead, 'more'));
    target.append(actions);
  }
  renderNext();

  // Home: prep checklist, ticks saved per event in this browser.
  const prep = $('#prep-list');
  if (prep) {
    const lead = nextEvent();
    const key = `gmc-prep-${lead ? lead.date : 'none'}`;
    const read = () => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
    const write = value => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* the list still works for this visit */ } };
    const done = new Set(read());
    const total = d.prepChecklist.length;
    const count = () => {
      $('#prep-count').textContent = done.size === total ? 'All set' : `${done.size} of ${total} ready`;
      $('#prep-bar').style.setProperty('--p', total ? done.size / total : 0);
    };
    d.prepChecklist.forEach((item, i) => {
      const row = el('li'), label = el('label'), box = el('input');
      box.type = 'checkbox'; box.checked = done.has(i);
      box.addEventListener('change', () => { if (box.checked) done.add(i); else done.delete(i); write([...done]); count(); });
      label.append(box, el('span', '', item));
      row.append(label); prep.append(row);
    });
    count();
  }

  // Home: meetings first, then announcements that haven't expired.
  const updates = $('#announcements');
  if (updates) {
    (d.meetings || []).forEach(m => {
      const li = el('li', 'is-meeting');
      const title = el('p', 'title', 'Meets ');
      const [days, ...time] = m.when.split(', ');
      title.append(document.createTextNode(time.length ? `${days}, ` : days));
      if (time.length) title.append(el('span', 'nowrap', time.join(', ')));
      li.append(title, el('p', '', m.where));
      updates.append(li);
    });
    d.announcements.filter(a => !a.expires || a.expires >= today()).forEach(item => {
      const li = el('li');
      li.append(el('p', 'title', item.title), el('p', '', item.detail));
      updates.append(li);
    });
    if (!updates.children.length) updates.closest('section').hidden = true;
  }

  // Home: team cards.
  const teams = $('#teams-grid');
  if (teams) d.teams.forEach(item => {
    const tile = el('article', 'team'), art = el('div', `team-art art-${item.drawing}`);
    if (item.photo) {
      const img = el('img');
      img.src = item.photo; img.alt = item.photoAlt || ''; img.loading = 'lazy';
      art.append(img);
    } else {
      art.innerHTML = `<svg viewBox="0 0 400 400" aria-hidden="true"><use href="#${item.drawing}"/></svg>`;
    }
    const head = el('div');
    head.append(el('h3', 'title', item.name), el('p', 'meta', `${item.status} · ${item.members}`));
    const info = el('dl', 'team-info');
    const add = (term, value) => { const wrap = el('div'); wrap.append(el('dt', '', term)); wrap.append(value instanceof Node ? value : el('dd', '', value)); info.append(wrap); };
    add('About', item.description);
    add('Next focus', item.goal);
    const upcoming = events.filter(e => !ended(e) && e.entries && e.entries[item.name]);
    if (upcoming.length) {
      const dd = el('dd'), ul = el('ul', 'team-events');
      upcoming.forEach(e => {
        const li = el('li'), what = el('span', '', e.name);
        what.append(el('b', '', statuses[e.entries[item.name]]));
        li.append(el('span', 'when', format(e.date, { month: 'short', day: 'numeric' })), what);
        ul.append(li);
      });
      dd.append(ul);
      add('Events', dd);
    }
    add('Leaders', item.leaders);
    tile.append(art, head, info);
    teams.append(tile);
  });

  // Home: resources grouped by their group.
  const resources = $('#resources-grid');
  if (resources) {
    const groups = [...new Set(d.resources.map(r => r.group || 'More'))];
    groups.forEach(name => {
      const section = el('div');
      section.append(el('h3', '', name));
      d.resources.filter(r => (r.group || 'More') === name).forEach(item => {
        const a = external(item.url, '', 'resource');
        a.classList.remove('ext');
        const title = el('span', 'resource-title ext', item.title);
        a.append(title, el('span', 'resource-text', item.description));
        section.append(a);
      });
      resources.append(section);
    });
  }

  if ($('body').dataset.page === 'home') renderLineup($('#events-list'), events.filter(e => !ended(e) && registered(e)), false);

  // FAQ: search, category filter, native disclosure for each answer.
  const search = $('#faq-search');
  if (search) {
    const filters = $('#faq-filters'), list = $('#faq-list'), count = $('#faq-results');
    let active = 'All';
    const setActive = category => {
      active = category;
      filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.category === category)));
    };
    function renderFaq() {
      const term = search.value.trim().toLowerCase();
      const matches = d.faq.filter(x => (active === 'All' || x.category === active) && `${x.q} ${x.a} ${x.category}`.toLowerCase().includes(term));
      list.replaceChildren();
      count.textContent = `${matches.length} question${matches.length === 1 ? '' : 's'}`;
      if (!matches.length) {
        const empty = el('div', 'faq-empty');
        empty.append(el('p', 'title', 'No matching questions'), el('p', 'meta', term ? `Nothing matches “${search.value.trim()}”${active === 'All' ? '' : ` in ${active}`}.` : `Nothing in ${active}.`));
        const clear = el('button', 'button', 'Clear search');
        clear.type = 'button';
        clear.addEventListener('click', () => { search.value = ''; setActive('All'); renderFaq(); search.focus(); });
        empty.append(clear);
        list.append(empty);
        return;
      }
      matches.forEach(item => {
        const details = el('details', 'faq-item');
        if (term) details.open = true;
        const answer = el('div', 'answer');
        answer.append(el('p', '', item.a), el('p', 'meta', item.category));
        details.append(el('summary', '', item.q), answer);
        list.append(details);
      });
    }
    ['All', ...new Set(d.faq.map(x => x.category))].forEach(category => {
      const button = el('button', 'filter', category === 'All' ? 'All' : category);
      button.type = 'button'; button.dataset.category = category;
      button.addEventListener('click', () => { setActive(category); renderFaq(); });
      filters.append(button);
    });
    setActive('All');
    search.addEventListener('input', renderFaq);
    renderFaq();
  }

  // Calendar page.
  if ($('#calendar-grid')) {
    const first = Number(events[0].date.slice(0, 4));
    const last = Number((events[events.length - 1].endDate || events[events.length - 1].date).slice(0, 4));
    const clampYear = y => Math.min(last, Math.max(first, y));
    const now = () => today().split('-').map(Number);
    let year = clampYear(now()[0]);
    let month = now()[0] < first ? 0 : now()[0] > last ? 11 : now()[1] - 1;
    let selected = null;
    const yearSwitch = $('#calendar-year');
    for (let y = first; y <= last; y++) {
      const b = el('button', '', String(y));
      b.type = 'button'; b.dataset.year = String(y);
      b.addEventListener('click', () => { year = y; month = y === now()[0] ? now()[1] - 1 : 0; selected = null; renderCalendar(); });
      yearSwitch.append(b);
    }
    const iso = day => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const covers = (event, date) => event.date <= date && (event.endDate || event.date) >= date;
    function renderMonthEvents() {
      const list = $('#month-events'); list.replaceChildren();
      const start = iso(1), end = iso(new Date(Date.UTC(year, month + 1, 0)).getUTCDate());
      const visible = events.filter(e => selected ? covers(e, selected) : e.date <= end && (e.endDate || e.date) >= start);
      $('#month-events-title').textContent = selected ? format(selected, { month: 'long', day: 'numeric' }) : `In ${format(start, { month: 'long' })}`;
      if (!visible.length) { list.append(el('p', 'meta', 'No events listed. Check Classroom for practice plans and updates.')); return; }
      visible.forEach(event => {
        const card = el('article', 'month-event');
        const meta = el('p', 'meta');
        meta.append(document.createTextNode(`${format(event.date, { month: 'short', day: 'numeric' })} · ${event.location} · `), countdown(event));
        card.append(el('strong', '', event.name), meta, entryChips(event));
        list.append(card);
      });
    }
    function renderTimeline() {
      $('#list-year').textContent = String(year);
      yearSwitch.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.year === String(year))));
      renderLineup($('#events-list'), events.filter(e => e.date.startsWith(String(year)) || (e.endDate || '').startsWith(String(year))), true);
    }
    function renderCalendar() {
      const grid = $('#calendar-grid'); grid.replaceChildren();
      const title = format(iso(1), { month: 'long', year: 'numeric' });
      $('#month-title').textContent = title; grid.setAttribute('aria-label', title);
      const offset = new Date(Date.UTC(year, month, 1)).getUTCDay(), days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
      for (let i = 0; i < offset; i++) { const blank = el('div', 'calendar-day empty'); blank.setAttribute('aria-hidden', 'true'); grid.append(blank); }
      for (let day = 1; day <= days; day++) {
        const date = iso(day), onDay = events.filter(e => covers(e, date));
        const cell = el(onDay.length ? 'button' : 'div', `calendar-day${onDay.length ? ' has-event' : ''}${date === today() ? ' today' : ''}${date === selected ? ' selected' : ''}`, String(day));
        cell.setAttribute('aria-label', `${format(date, { month: 'long', day: 'numeric', year: 'numeric' })}${onDay.length ? ': ' + onDay.map(e => e.name).join(', ') : ''}`);
        if (date === today()) cell.setAttribute('aria-current', 'date');
        if (onDay.length) {
          cell.type = 'button'; cell.setAttribute('aria-pressed', String(date === selected));
          if (onDay.length > 1) cell.append(el('span', 'day-count', `${onDay.length} events`));
          cell.addEventListener('click', () => {
            selected = selected === date ? null : date;
            grid.querySelectorAll('button').forEach(b => { const active = b === cell && selected !== null; b.classList.toggle('selected', active); b.setAttribute('aria-pressed', String(active)); });
            renderMonthEvents();
          });
        }
        grid.append(cell);
      }
      $('#prev-month').disabled = year === first && month === 0;
      $('#next-month').disabled = year === last && month === 11;
      renderMonthEvents(); renderTimeline();
    }
    function move(delta) { const date = new Date(Date.UTC(year, month + delta, 1)); year = date.getUTCFullYear(); month = date.getUTCMonth(); selected = null; renderCalendar(); }
    $('#prev-month').addEventListener('click', () => move(-1));
    $('#next-month').addEventListener('click', () => move(1));
    $('#calendar-today').addEventListener('click', () => { const n = now(); year = clampYear(n[0]); month = n[0] < first ? 0 : n[0] > last ? 11 : n[1] - 1; selected = null; renderCalendar(); });
    renderCalendar();
  }

  // Keep countdowns current while the page stays open.
  setInterval(() => {
    document.querySelectorAll('[data-countdown]').forEach(node => { const event = events.find(e => e.date === node.dataset.countdown); if (event) node.textContent = remaining(event); });
    renderNext();
  }, 60000);
})();
