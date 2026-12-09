'use strict';
(() => {
  const d = window.CLUB;
  if (!d) return;
  const $ = s => document.querySelector(s);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  // Dates are calendar days in the club's time zone.
  const fmt = (date, options) => new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
  const dayNumber = date => Date.parse(`${date}T00:00:00Z`) / 86400000;
  const today = () => {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: d.timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const v = t => p.find(x => x.type === t).value;
    return `${v('year')}-${v('month')}-${v('day')}`;
  };
  const lastDay = e => e.endDate || e.date;
  const upcoming = () => d.events.filter(e => dayNumber(lastDay(e)) >= dayNumber(today())).sort((a, b) => a.date.localeCompare(b.date));
  const longDate = e => e.endDate
    ? `${fmt(e.date, { weekday: 'short', month: 'short', day: 'numeric' })} to ${fmt(e.endDate, { weekday: 'short', month: 'short', day: 'numeric' })}`
    : fmt(e.date, { weekday: 'long', month: 'long', day: 'numeric' });
  const countdown = e => {
    const now = dayNumber(today()), start = dayNumber(e.date);
    if (now >= start) return e.endDate ? 'Happening now' : 'Today';
    const n = start - now;
    return n === 1 ? 'Tomorrow' : `In ${n} days`;
  };
  const city = address => { const parts = address.split(',').map(s => s.trim()); return parts.length >= 3 ? `${parts[parts.length - 2]}, ${parts[parts.length - 1].split(' ')[0]}` : address; };
  const mapsUrl = address => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  const statusWords = { registered: 'Registered', waitlist: 'On the waitlist', deciding: 'Not decided yet' };
  const teamByCode = code => d.teams.find(t => t.code === code);

  document.querySelectorAll('[data-season]').forEach(n => { n.textContent = d.season; });
  document.querySelectorAll('[data-school]').forEach(n => { n.textContent = d.school; });
  $('#updated').textContent = fmt(d.updated, { month: 'short', day: 'numeric', year: 'numeric' });
  const contact = $('#contact');
  contact.href = `mailto:${d.contact.email}?subject=${encodeURIComponent('Robotics event question')}`;
  contact.textContent = `Email ${d.contact.name}`;

  // Which team: the link (#robros) wins, then the last choice on this device, then all teams.
  const KEY = 'gmc-bots-team';
  const valid = id => id === 'all' || d.teams.some(t => t.id === id);
  const fromHash = () => decodeURIComponent(location.hash.slice(1));
  let selected = valid(fromHash()) ? fromHash() : (() => { try { const v = localStorage.getItem(KEY); return valid(v) ? v : 'all'; } catch { return 'all'; } })();
  const currentTeam = () => d.teams.find(t => t.id === selected) || null;

  // Add to calendar: one .ics file, times converted to UTC.
  const pad = n => String(n).padStart(2, '0');
  function utcStamp(date, time) {
    const [y, m, day] = date.split('-').map(Number), [h, min] = time.split(':').map(Number);
    const guess = new Date(Date.UTC(y, m - 1, day, h, min));
    const offset = new Intl.DateTimeFormat('en-US', { timeZone: d.timeZone, timeZoneName: 'longOffset' }).formatToParts(guess).find(p => p.type === 'timeZoneName').value;
    const match = offset.match(/GMT([+-])(\d{2}):?(\d{2})?/);
    const minutes = match ? (match[1] === '-' ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3] || 0)) : 0;
    const t = new Date(guess.getTime() - minutes * 60000);
    return `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}T${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}00Z`;
  }
  const icsText = s => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  function icsEvent(e) {
    const lines = ['BEGIN:VEVENT', `UID:${e.date}-${e.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}@coachw.club`, `DTSTAMP:${utcStamp(today(), '12:00')}`];
    if (e.day) {
      lines.push(`DTSTART:${utcStamp(e.date, e.day.start)}`, `DTEND:${utcStamp(e.date, e.day.end)}`);
    } else {
      const after = new Date(Date.parse(`${lastDay(e)}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
      lines.push(`DTSTART;VALUE=DATE:${e.date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${after.replace(/-/g, '')}`);
    }
    const teams = Object.keys(e.teams).map(c => teamByCode(c).name).join(', ');
    const about = [`Teams: ${teams}`, ...e.schedule.map(([a, b]) => `${a}: ${b}`), e.timeNote, `Parking: ${e.parking}`, 'Details: https://www.coachw.club/bots/'].filter(Boolean).join('\n');
    lines.push(`SUMMARY:${icsText(`Robotics: ${e.name}`)}`, `LOCATION:${icsText(`${e.venue}, ${e.address}`)}`, `DESCRIPTION:${icsText(about)}`, 'END:VEVENT');
    return lines;
  }
  function downloadIcs(events, filename) {
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GMC Robotics//Event guide//EN', 'CALSCALE:GREGORIAN', ...events.flatMap(icsEvent), 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
    const a = el('a'); a.href = url; a.download = filename;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // The parts every event shows: who, times, place, parking.
  function teamChips(e, team) {
    const list = el('ul', 'chips');
    const codes = team ? [team.code] : Object.keys(e.teams);
    codes.forEach(code => {
      const status = e.teams[code];
      if (team && status === 'registered') return;
      const li = el('li', `chip ${status}`);
      if (!team) li.append(el('b', '', teamByCode(code).name), document.createTextNode(status === 'registered' ? '' : ` · ${statusWords[status]}`));
      else li.textContent = statusWords[status];
      list.append(li);
    });
    return list.children.length ? list : null;
  }
  function eventDetails(e, team) {
    const frag = document.createDocumentFragment();
    const notes = e.notes ? Object.entries(e.notes).filter(([code]) => !team || code === team.code).map(([, text]) => text) : [];
    notes.forEach(text => frag.append(el('p', 'callout', text)));
    const times = el('dl', 'times');
    e.schedule.forEach(([what, when]) => { const row = el('div'); row.append(el('dt', '', what), el('dd', '', when)); times.append(row); });
    frag.append(times);
    if (e.timeNote) frag.append(el('p', 'meta', e.timeNote));
    const place = el('div', 'place');
    const where = el('p');
    where.append(el('b', '', e.venue), el('br'), document.createTextNode(e.address));
    place.append(where, el('p', 'meta', e.parking));
    frag.append(place);
    const actions = el('div', 'actions');
    const add = el('button', 'button', 'Add to calendar');
    add.type = 'button';
    add.addEventListener('click', () => downloadIcs([e], `${slug(e.name)}.ics`));
    const map = el('a', 'link', 'Directions');
    map.href = mapsUrl(e.address); map.target = '_blank'; map.rel = 'noopener noreferrer';
    actions.append(add, map);
    frag.append(actions);
    return frag;
  }

  function renderPicker() {
    const box = $('#team-picker');
    box.replaceChildren();
    [...d.teams, { id: 'all', name: 'All teams' }].forEach(t => {
      const b = el('button', `team-option${t.id === 'all' ? ' all' : ''}`);
      b.type = 'button'; b.dataset.team = t.id;
      b.setAttribute('aria-pressed', String(t.id === selected));
      if (t.drawing) {
        const art = el('span', `art art-${t.drawing}`);
        art.innerHTML = `<svg viewBox="0 0 400 400" aria-hidden="true"><use href="#${t.drawing}"/></svg>`;
        b.append(art);
      }
      b.append(el('span', 'team-name', t.name));
      b.addEventListener('click', () => choose(t.id));
      box.append(b);
    });
  }

  function render() {
    const team = currentTeam();
    const list = upcoming().filter(e => !team || e.teams[team.code]);
    const next = $('#next'), rest = $('#event-list');
    next.replaceChildren(); rest.replaceChildren();
    $('#season').hidden = list.length < 2;

    if (!list.length) {
      next.append(el('h2', 'label', team ? `Next up for ${team.name}` : 'Next event'));
      const empty = el('div', 'card empty');
      empty.append(el('p', 'title', 'No more events listed'), el('p', 'meta', team ? `${team.name} has no more events on the schedule right now. New events show up here once the team registers.` : 'No events are on the schedule right now.'));
      const ask = el('a', 'button', `Email ${d.contact.name}`); ask.href = contact.href;
      empty.append(ask);
      next.append(empty);
      return;
    }

    const lead = list[0];
    next.append(el('h2', 'label', team ? `Next up for ${team.name}` : 'Next event'));
    const card = el('article', 'card');
    card.append(el('p', 'countdown', countdown(lead)), el('h3', 'title', lead.name), el('p', 'when', longDate(lead)));
    const chips = teamChips(lead, team); if (chips) card.append(chips);
    card.append(eventDetails(lead, team));
    next.append(card);

    list.slice(1).forEach(e => {
      const li = el('li'), det = el('details', 'event');
      const sum = el('summary');
      const date = el('span', 'date');
      date.setAttribute('aria-hidden', 'true');
      date.append(el('span', 'm', fmt(e.date, { month: 'short' })), el('span', 'd', fmt(e.date, { day: 'numeric' })));
      const what = el('span', 'what');
      what.append(el('span', 'name', e.name), el('span', 'meta', `${longDate(e)} · ${city(e.address)}`));
      const c = teamChips(e, team); if (c) what.append(c);
      sum.append(date, what);
      const body = el('div', 'event-body');
      body.append(eventDetails(e, team));
      det.append(sum, body); li.append(det); rest.append(li);
    });

    const all = el('li', 'all-link');
    const b = el('button', 'link', team ? `Add all ${team.name} events to your calendar` : 'Add every event to your calendar');
    b.type = 'button';
    b.addEventListener('click', () => downloadIcs(list, `${team ? team.id : 'gmc-robotics'}-events.ics`));
    all.append(b); rest.append(all);
  }

  function choose(id, fromLink) {
    if (!valid(id)) id = 'all';
    selected = id;
    try { localStorage.setItem(KEY, id); } catch { /* still works for this visit */ }
    if (!fromLink) history.replaceState(null, '', id === 'all' ? location.pathname : `#${id}`);
    document.querySelectorAll('.team-option').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.team === id)));
    render();
  }

  renderPicker();
  if (selected !== 'all' && !location.hash) history.replaceState(null, '', `#${selected}`);
  render();
  window.addEventListener('hashchange', () => choose(fromHash() || 'all', true));
  // Re-draw only when the date changes, so open details stay open.
  let shownDay = today();
  setInterval(() => { if (today() !== shownDay) { shownDay = today(); render(); } }, 60000);
})();
