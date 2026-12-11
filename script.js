'use strict';
(() => {
  const d = window.CLUB;
  if (!d) return;
  const $ = s => document.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

  // Dates are calendar days in the club's time zone.
  const fmt = (date, o) => new Intl.DateTimeFormat('en-US', { ...o, timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
  const dayNum = date => Date.parse(`${date}T00:00:00Z`) / 86400000;
  const today = () => { const p = new Intl.DateTimeFormat('en-US', { timeZone: d.timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()); const v = t => p.find(x => x.type === t).value; return `${v('year')}-${v('month')}-${v('day')}`; };
  const last = e => e.endDate || e.date;
  const upcoming = () => d.events.filter(e => dayNum(last(e)) >= dayNum(today())).sort((a, b) => a.date.localeCompare(b.date));
  const dateText = e => e.endDate ? `${fmt(e.date, { month: 'long', day: 'numeric' })} to ${fmt(e.endDate, { month: 'long', day: 'numeric' })}` : fmt(e.date, { month: 'long', day: 'numeric' });
  const whenText = e => {
    const n = dayNum(e.date) - dayNum(today()), wd = fmt(e.date, { weekday: 'long' });
    if (n <= 0) return e.endDate ? 'Happening now' : 'Today';
    return n === 1 ? `${wd} · tomorrow` : `${wd} · in ${n} days`;
  };
  const city = a => { const p = a.split(',').map(s => s.trim()); return `${p[p.length - 2]}, ${p[p.length - 1].split(' ')[0]}`; };
  const street = a => a.split(',')[0];
  const maps = a => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}`;

  const mail = `mailto:${d.contact.email}?subject=${encodeURIComponent('Robotics event question')}`;
  $('#contact').href = mail; $('#contact').textContent = `Email ${d.contact.name}`;
  document.querySelectorAll('[data-school]').forEach(n => { n.textContent = d.school; });

  // Team: a link like #robros wins, then this device's last pick. A first visit picks nothing,
  // because a wrong guess would show a family another team's events.
  const KEY = 'gmc-bots-team';
  const byId = id => d.teams.find(t => t.id === id);
  const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  let team = byId(location.hash.slice(1)) || byId(stored()) || null;

  // Add to calendar (.ics), times converted to UTC.
  const pad = n => String(n).padStart(2, '0');
  function utc(date, time) {
    const [y, m, dd] = date.split('-').map(Number), [h, mi] = time.split(':').map(Number);
    const guess = new Date(Date.UTC(y, m - 1, dd, h, mi));
    const off = new Intl.DateTimeFormat('en-US', { timeZone: d.timeZone, timeZoneName: 'longOffset' }).formatToParts(guess).find(p => p.type === 'timeZoneName').value.match(/GMT([+-])(\d{2}):?(\d{2})?/);
    const mins = off ? (off[1] === '-' ? -1 : 1) * (Number(off[2]) * 60 + Number(off[3] || 0)) : 0;
    const t = new Date(guess.getTime() - mins * 60000);
    return `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}T${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}00Z`;
  }
  const esc = s => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  function ics(events, name) {
    const rows = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GMC Robotics//Events//EN', 'CALSCALE:GREGORIAN'];
    events.forEach(e => {
      rows.push('BEGIN:VEVENT', `UID:${e.date}-${e.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}@coachw.club`, `DTSTAMP:${utc(today(), '12:00')}`);
      if (e.day) rows.push(`DTSTART:${utc(e.date, e.day.start)}`, `DTEND:${utc(e.date, e.day.end)}`);
      else { const after = new Date(Date.parse(`${last(e)}T00:00:00Z`) + 86400000).toISOString().slice(0, 10).replace(/-/g, ''); rows.push(`DTSTART;VALUE=DATE:${e.date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${after}`); }
      rows.push(`SUMMARY:${esc(`Robotics: ${e.name}${e.qualifyOnly && !qualified(e) ? ' (only if qualified)' : ''}`)}`, `LOCATION:${esc(`${e.venue}, ${e.address}`)}`, `DESCRIPTION:${esc(`Arrive: ${e.arrive}\nPick up: ${e.pickup}\n${e.parking}\nhttps://www.coachw.club/bots/`)}`, 'END:VEVENT');
    });
    rows.push('END:VCALENDAR');
    const url = URL.createObjectURL(new Blob([rows.join('\r\n')], { type: 'text/calendar' }));
    const a = el('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  function times(e) {
    const box = el('div', 'times');
    [['Arrive by', e.arrive], ['Pick up about', e.pickup]].forEach(([k, v]) => { const t = el('div', 'time'); t.append(el('span', '', k), el('b', '', v)); box.append(t); });
    return box;
  }
  // After the download, say what happened and what to do next.
  function saved(after, text) {
    let p = after.nextElementSibling;
    if (!p || !p.classList.contains('saved')) { p = el('p', 'saved'); p.setAttribute('role', 'status'); after.after(p); }
    p.textContent = text;
  }
  // Championships a team has to qualify for: say so, with this team's status.
  const qualified = e => (e.qualified || []).includes(team.code);
  function status(e) {
    if (!e.qualifyOnly) return null;
    const p = el('span', 'qual' + (qualified(e) ? ' yes' : ''));
    p.append(el('b', '', 'Qualify only'), document.createTextNode(` · ${team.name}: ${qualified(e) ? 'Qualified' : 'Not qualified yet'}`));
    return p;
  }

  // The host's agenda, folded behind one row.
  function schedule(e) {
    if (!e.schedule || !e.schedule.length) return null;
    const det = el('details', 'sched'), sum = el('summary', '', 'Full schedule');
    const ol = el('ol');
    e.schedule.forEach(([t, what]) => {
      if (t === 'day') { ol.append(el('li', 'sched-day', what)); return; }
      const li = el('li'); li.append(el('span', 'sched-time', t), el('span', '', what)); ol.append(li);
    });
    det.append(sum, ol);
    return det;
  }
  // Host updates and the livestream link.
  function notes(e) {
    if (!(e.notes && e.notes.length) && !e.livestream) return null;
    const ul = el('ul', 'ev-notes');
    (e.notes || []).forEach(t => ul.append(el('li', '', t)));
    if (e.livestream) {
      const li = el('li'), a = el('a', '', 'Watch the livestream'); a.href = e.livestream; a.target = '_blank'; a.rel = 'noopener noreferrer';
      li.append(a, document.createTextNode(' from home.')); ul.append(li);
    }
    return ul;
  }
  // Night-before packing checklist. Checks are saved on this device, per team and event.
  const packKey = e => `gmc-bots-pack:${team.id}:${e.date}:${slug(e.name)}`;
  const packed = e => { try { return new Set(JSON.parse(localStorage.getItem(packKey(e)) || '[]')); } catch { return new Set(); } };
  function packItems(e) {
    const fill = { arrive: e.arrive, pickup: e.pickup, venue: e.venue, notebook: e.notebook ? ` (due ${e.notebook})` : ' (check the deadline with the coach)' };
    return (d.checklist || []).filter(g => (g.only !== 'overnight' || e.endDate) && (g.only !== 'judging' || e.judging !== false)).map(g => ({
      group: g.group,
      items: g.items.filter(t => !/\{(arrive|pickup)\}/.test(t) || !/TBA/.test(t.replace(/\{(\w+)\}/g, (_, k) => fill[k] || '')))
        .map(t => t.replace(/\{(\w+)\}/g, (_, k) => fill[k] ?? ''))
    })).filter(g => g.items.length);
  }
  const packLabel = e => { const total = packItems(e).reduce((n, g) => n + g.items.length, 0), done = [...packed(e)].length; return done ? `Packing checklist · ${Math.min(done, total)}/${total}` : 'Packing checklist'; };
  function openPack(e) {
    const dlg = $('#pack'), body = dlg.querySelector('.pack-body'), count = dlg.querySelector('.pack-count');
    dlg.querySelector('.pack-sub').textContent = `${team.name} · ${e.name} · ${dateText(e)}`;
    const groups = packItems(e), total = groups.reduce((n, g) => n + g.items.length, 0);
    let have = packed(e);
    const save = () => {
      try { localStorage.setItem(packKey(e), JSON.stringify([...have])); } catch { /* checks last this visit only */ }
      const n = groups.reduce((k, g) => k + g.items.filter(t => have.has(t)).length, 0);
      count.textContent = n === total ? `All packed. ${e.arrive !== 'TBA' ? `Arrive by ${e.arrive}.` : 'Have a great trip.'}` : `${n} of ${total} packed`;
      count.classList.toggle('done', n === total);
      document.querySelectorAll(`[data-pack="${packKey(e)}"]`).forEach(b => { b.textContent = packLabel(e); });
    };
    body.replaceChildren();
    groups.forEach(g => {
      const sec = el('fieldset', 'pack-group'); sec.append(el('legend', '', g.group));
      g.items.forEach(t => {
        const lab = el('label', 'pack-item'), box = el('input'); box.type = 'checkbox'; box.checked = have.has(t);
        box.addEventListener('change', () => { box.checked ? have.add(t) : have.delete(t); save(); });
        lab.append(box, el('span', '', t)); sec.append(lab);
      });
      body.append(sec);
    });
    dlg.querySelector('.pack-clear').onclick = () => { have = new Set(); body.querySelectorAll('input').forEach(b => { b.checked = false; }); save(); };
    save();
    dlg.showModal(); body.scrollTop = 0;
  }

  function actions(e) {
    const box = el('div', 'actions');
    const add = el('button', 'btn primary', 'Add to calendar'); add.type = 'button';
    add.addEventListener('click', () => { ics([e], `${slug(e.name)}.ics`); saved(box, `Calendar file saved for ${fmt(e.date, { month: 'long', day: 'numeric' })}. If your calendar didn’t open, open the downloaded file to add it.`); });
    const dir = el('a', 'btn quiet', 'Directions'); dir.href = maps(e.address); dir.target = '_blank'; dir.rel = 'noopener noreferrer';
    const pack = el('button', 'btn pack-btn', packLabel(e)); pack.type = 'button'; pack.dataset.pack = packKey(e);
    pack.addEventListener('click', () => openPack(e));
    box.append(add, dir, pack);
    return box;
  }

  function renderPlates() {
    const box = $('#plates'); box.replaceChildren();
    d.teams.forEach(t => {
      const b = el('button', 'plate-btn'); b.type = 'button';
      b.setAttribute('aria-pressed', String(t === team));
      b.setAttribute('aria-label', `${t.name}, team ${t.number}`);
      b.append(el('span', 'plate', t.number), el('span', 'plate-name', t.name));
      b.addEventListener('click', () => choose(t));
      box.append(b);
    });
  }

  function render() {
    const next = $('#next'), rest = $('#event-list');
    next.replaceChildren(); rest.replaceChildren();
    rest.parentElement.querySelectorAll('.cal-all, .saved').forEach(n => n.remove());
    if (!team) {
      $('#season').hidden = true;
      const c = el('article', 'card empty');
      c.append(el('h2', '', 'Your team’s next tournament shows here'), el('p', '', 'Tap a team number above. This device remembers your pick.'));
      next.append(c); return;
    }
    const list = upcoming().filter(e => e.teams.includes(team.code));
    $('#season').hidden = list.length < 2;
    if (!list.length) {
      const c = el('article', 'card empty');
      c.append(el('h2', '', 'No events right now'), el('p', '', `${team.name} has no more tournaments on the schedule. New ones show up here.`));
      const ask = el('div', 'actions'); const a = el('a', 'btn primary', `Email ${d.contact.name}`); a.href = mail; ask.append(a); c.append(ask);
      next.append(c); return;
    }
    const e = list[0], c = el('article', 'card');
    c.append(el('p', 'when', `${team.name} · ${whenText(e)}`), el('h2', '', e.name));
    const st = status(e); if (st) c.append(st);
    c.append(el('p', 'date', `${dateText(e)} · ${e.venue}`), times(e));
    const addr = el('p', 'address'); addr.append(el('b', '', street(e.address)), document.createTextNode(`, ${city(e.address)}`)); c.append(addr);
    if (e.parking) c.append(el('p', 'parking', e.parking));
    const nt = notes(e); if (nt) c.append(nt);
    const sch = schedule(e); if (sch) c.append(sch);
    c.append(actions(e));
    const food = el('p', 'note'); food.append(el('b', '', 'Food. '), document.createTextNode(d.food)); c.append(food);
    next.append(c);

    list.slice(1).forEach(ev => {
      const li = el('li'), det = el('details'), sum = el('summary');
      const cal = el('span', 'cal'); cal.setAttribute('aria-hidden', 'true'); cal.append(el('small', '', fmt(ev.date, { month: 'short' })), el('b', '', fmt(ev.date, { day: 'numeric' })));
      const what = el('span'); what.append(el('span', 'ev-name', ev.name), el('span', 'ev-meta', `${fmt(ev.date, { weekday: 'short', month: 'short', day: 'numeric' })}${ev.endDate ? ' to ' + fmt(ev.endDate, { weekday: 'short', month: 'short', day: 'numeric' }) : ''} · ${city(ev.address)}`));
      const st = status(ev); if (st) what.append(st);
      sum.append(cal, what);
      const body = el('div', 'ev-body');
      body.append(times(ev), el('p', 'parking', `${ev.venue}, ${ev.address}. ${ev.parking}`));
      const nt = notes(ev); if (nt) body.append(nt);
      const sch = schedule(ev); if (sch) body.append(sch);
      body.append(actions(ev));
      det.append(sum, body); li.append(det); rest.append(li);
    });
    const all = el('button', 'cal-all', `Add all ${team.name} events to your calendar`); all.type = 'button';
    all.addEventListener('click', () => { ics(list, `${team.id}-events.ics`); saved(all, `Calendar file saved with all ${list.length} ${team.name} events. If your calendar didn’t open, open the downloaded file to add them.`); });
    rest.after(all);
  }

  function choose(t, fromLink) {
    team = t;
    try { localStorage.setItem(KEY, t.id); } catch { /* still works for this visit */ }
    if (!fromLink) history.replaceState(null, '', `#${t.id}`);
    document.querySelectorAll('.plate-btn').forEach((b, i) => b.setAttribute('aria-pressed', String(d.teams[i] === t)));
    render();
  }

  renderPlates();
  render();
  window.addEventListener('hashchange', () => { const t = byId(location.hash.slice(1)); if (t) choose(t, true); });
  let shown = today();
  setInterval(() => { if (today() !== shown) { shown = today(); render(); } }, 60000);
})();
