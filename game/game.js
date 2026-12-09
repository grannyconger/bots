'use strict';
(() => {
  const G = window.PINNACLE;
  if (!G) return;
  const $ = s => document.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const official = r => `${G.manualUrl}#${r.anchor || 'achieve-rule-' + r.id}`;
  const qaFor = id => G.qa.filter(q => q[1] === id);
  const pageOf = r => G.pages[r.page].file;
  const ruleHref = r => `${pageOf(r)}#r-${(r.key || r.id).replace(/\./g, '-')}`;
  document.querySelectorAll('[data-version]').forEach(n => { n.textContent = `v${G.version}, ${G.versionDate}`; });
  document.querySelectorAll('[data-checked]').forEach(n => { n.textContent = G.checked; });
  document.querySelectorAll('[data-manual]').forEach(a => { a.href = G.manualUrl; });
  document.querySelectorAll('[data-pdf]').forEach(a => { a.href = G.pdfUrl; });
  document.querySelectorAll('[data-qa]').forEach(a => { a.href = G.qaUrl; });
  document.querySelectorAll('[data-calc]').forEach(a => { a.href = G.calculatorUrl; });

  // ---------- Rule cards ----------
  function qaList(items) {
    const ul = el('ul', 'qa-items');
    items.forEach(([n, , q, a]) => {
      const li = el('li');
      const head = el('p', 'qa-q'); head.append(el('span', 'qa-n', `Q&A ${n}`), document.createTextNode(q));
      const link = el('a', 'ext', 'Official answer'); link.href = `${G.qaUrl}/${n}`; link.target = '_blank'; link.rel = 'noopener noreferrer';
      const ans = el('p', 'qa-a', a + ' ');
      ans.append(link);
      li.append(head, ans); ul.append(li);
    });
    return ul;
  }
  function examplesBlock(kind) {
    const wrap = el('div', 'examples');
    G.examples[kind].forEach((ex, i) => {
      const card = el('div', 'example');
      card.append(el('p', 'ex-n', `Example ${i + 1}`), el('p', 'ex-goal', ex.goal));
      const ul = el('ul'); ex.lines.forEach(l => ul.append(el('li', '', l)));
      card.append(ul, el('p', 'ex-total', `Total: ${ex.total}`));
      wrap.append(card);
    });
    return wrap;
  }
  function ruleCard(r, seenQa) {
    const card = el('article', 'rule');
    card.id = `r-${(r.key || r.id).replace(/\./g, '-')}`;
    const head = el('div', 'rule-head');
    const num = el('span', 'rule-num', r.id);
    num.setAttribute('aria-label', `Rule ${r.id}`);
    head.append(num, el('h3', '', r.title));
    card.append(head, el('p', 'rule-text', r.text));
    if (r.nums) { const ul = el('ul', 'nums'); r.nums.forEach(n => ul.append(el('li', '', n))); card.append(ul); }
    if (r.examples) card.append(examplesBlock(r.examples));
    if (r.links) { const p = el('p', 'rule-links'); r.links.forEach(([t, u], i) => { const a = el('a', 'ext', t); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; if (i) p.append(document.createTextNode(' · ')); p.append(a); }); card.append(p); }
    const items = seenQa.has(r.id) ? [] : qaFor(r.id);
    seenQa.add(r.id);
    if (items.length) {
      const det = el('details', 'qa');
      det.append(el('summary', '', `Clarified in ${items.length} official Q&A answer${items.length === 1 ? '' : 's'}`), qaList(items));
      card.append(det);
    }
    const foot = el('a', 'rule-official ext', 'Official wording'); foot.href = official(r); foot.target = '_blank'; foot.rel = 'noopener noreferrer';
    card.append(foot);
    return card;
  }
  const ruleRoot = $('[data-rules]');
  if (ruleRoot) {
    const page = ruleRoot.dataset.rules;
    const rules = G.rules.filter(r => r.page === page);
    const ORDER = {
      scoring: ['Solo match points', 'Alliance match points', 'Rankings'],
      matches: ['Solo driving matches', 'Solo coding matches', 'Alliance matches', 'Fouls and penalties', 'When things go wrong'],
      event: ['The program', 'How the day runs', 'The field', 'Matches, selection and finals', 'Judging and awards', 'Who runs the event']
    };
    const found = [...new Set(rules.map(r => r.group))];
    const groups = ORDER[page] ? [...ORDER[page].filter(g => found.includes(g)), ...found.filter(g => !ORDER[page].includes(g))] : found;
    const toc = $('#toc');
    const seenQa = new Set();
    groups.forEach(g => {
      const sec = el('section', 'group');
      const gid = 'g-' + g.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      sec.id = gid;
      sec.setAttribute('aria-labelledby', gid + '-h');
      const h = el('h2', '', g); h.id = gid + '-h';
      sec.append(h);
      rules.filter(r => r.group === g).forEach(r => sec.append(ruleCard(r, seenQa)));
      ruleRoot.append(sec);
      if (toc) { const a = el('a', '', g); a.href = '#' + gid; toc.append(a); }
    });
  }

  // ---------- Glossary ----------
  const gloss = $('#glossary');
  if (gloss) {
    const filter = $('#gloss-filter'), count = $('#gloss-count');
    const sorted = [...G.definitions].sort((a, b) => a[1].localeCompare(b[1]));
    const draw = () => {
      const t = filter.value.trim().toLowerCase();
      gloss.replaceChildren();
      const hits = sorted.filter(d => `${d[1]} ${d[2]}`.toLowerCase().includes(t));
      count.textContent = `${hits.length} term${hits.length === 1 ? '' : 's'}`;
      hits.forEach(([id, term, def]) => {
        const div = el('div', 'term'); div.id = 'd-' + id;
        const dt = el('dt'); dt.append(document.createTextNode(term + ' '), el('span', 'term-id', id));
        div.append(dt, el('dd', '', def));
        gloss.append(div);
      });
      if (!hits.length) { const p = el('p', 'empty', `No terms match “${filter.value.trim()}”. `); const b = el('button', 'link-btn', 'Clear'); b.type = 'button'; b.onclick = () => { filter.value = ''; draw(); filter.focus(); }; p.append(b); gloss.append(p); }
    };
    filter.addEventListener('input', draw); draw();
  }

  // ---------- Q&A page ----------
  const qaRoot = $('#qa-list');
  if (qaRoot) {
    const filter = $('#qa-filter'), count = $('#qa-count');
    const order = id => { const r = G.rules.find(x => x.id === id); return r ? G.rules.indexOf(r) : 999; };
    const draw = () => {
      const t = filter.value.trim().toLowerCase();
      qaRoot.replaceChildren();
      const hits = G.qa.filter(q => `${q[0]} ${q[1]} ${q[2]} ${q[3]}`.toLowerCase().includes(t));
      count.textContent = `${hits.length} of ${G.qa.length} answers`;
      const byRule = [...new Set(hits.map(q => q[1]))].sort((a, b) => order(a) - order(b) || a.localeCompare(b));
      byRule.forEach(id => {
        const r = G.rules.find(x => x.id === id);
        const d = G.definitions.find(x => x[0] === id);
        const sec = el('section', 'qa-group');
        const h = el('h2');
        h.append(el('span', 'rule-num', id), document.createTextNode(' ' + (r ? r.title : d ? d[1] : '')));
        if (r) { const a = el('a', 'see', 'Read the rule'); a.href = ruleHref(r); h.append(a); }
        sec.append(h, qaList(hits.filter(q => q[1] === id)));
        qaRoot.append(sec);
      });
      if (!hits.length) { const p = el('p', 'empty', `No answers match “${filter.value.trim()}”. `); const b = el('button', 'link-btn', 'Clear'); b.type = 'button'; b.onclick = () => { filter.value = ''; draw(); filter.focus(); }; p.append(b); qaRoot.append(p); }
    };
    filter.addEventListener('input', draw); draw();
  }

  // ---------- Version history ----------
  const changes = $('#changes');
  if (changes) G.changes.forEach(([v, date, what]) => { const li = el('li'); li.append(el('b', '', `v${v}`), el('span', 'meta', ` ${date}`), el('p', '', what)); changes.append(li); });

  // ---------- Keep the current section visible in the scrolling nav ----------
  const nav = $('.sections');
  if (nav) {
    const cur = nav.querySelector('[aria-current=page]');
    if (cur && cur.offsetLeft + cur.offsetWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - 20;
    const edge = () => nav.classList.toggle('more', nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 4);
    nav.addEventListener('scroll', edge, { passive: true }); window.addEventListener('resize', edge); edge();
  }

  // ---------- Section counts on the overview ----------
  document.querySelectorAll('[data-count]').forEach(n => {
    const p = n.dataset.count;
    n.textContent = p === 'glossary' ? `${G.definitions.length} terms` : p === 'qa' ? `${G.qa.length} answers` : `${new Set(G.rules.filter(r => r.page === p).map(r => r.key || r.id)).size} rules`;
  });

  // ---------- Search: rules, terms and Q&A (Ctrl+K, Cmd+K or /) ----------
  const index = [
    ...G.rules.map(r => ({ kind: 'Rule', id: r.id, title: r.title, text: r.text, href: ruleHref(r) })),
    ...G.definitions.map(([id, term, def]) => ({ kind: 'Term', id, title: term, text: def, href: `glossary.html#d-${id}` })),
    ...G.qa.map(([n, rule, q, a]) => ({ kind: 'Q&A', id: `${n}`, title: q, text: `${a} (rule ${rule})`, href: `qa.html?q=${n}` }))
  ];
  const words = s => s.toLowerCase().split(/[^a-z0-9.&]+/).filter(w => w.length > 1);
  function search(q, limit = 12) {
    const terms = words(q);
    if (!terms.length) return [];
    return index.map(item => {
      const t = item.title.toLowerCase(), body = item.text.toLowerCase();
      let s = 0;
      for (const w of terms) {
        if (item.id.toLowerCase() === w) s += 20;
        if (t.includes(w)) s += 6;
        if (body.includes(w)) s += 2;
      }
      if (item.kind === 'Rule') s += 4;
      else if (item.kind === 'Term') s += 2;
      return [s, item];
    }).filter(([s]) => s > 2).sort((a, b) => b[0] - a[0]).slice(0, limit).map(x => x[1]);
  }
  window.PINNACLE_SEARCH = search;
  const dialog = $('#search');
  if (dialog) {
    const input = $('#search-input'), list = $('#search-results');
    const draw = () => {
      list.replaceChildren();
      const q = input.value.trim();
      if (!q) {
        const li = el('li', 'suggest'); li.append(el('p', 'hint', 'Try one of these'));
        ['parking', 'carry', '3D print', 'red card', 'robot size', '5.3.4'].forEach(t => {
          const b = el('button', 'chip-btn', t); b.type = 'button';
          b.addEventListener('click', () => { input.value = t; draw(); input.focus(); });
          li.append(b);
        });
        list.append(li); return;
      }
      const hits = search(q);
      if (!hits.length) { list.append(el('li', 'hint', `Nothing matches “${q}”. Try a simpler word, or browse the sections.`)); return; }
      hits.forEach(h => {
        const li = el('li'), a = el('a'); a.href = h.href;
        const top = el('span', 'sr-top'); top.append(el('span', 'sr-kind', `${h.kind} ${h.id}`), el('span', 'sr-title', h.title));
        a.append(top, el('span', 'sr-text', h.text.length > 140 ? h.text.slice(0, 140) + '…' : h.text));
        a.addEventListener('click', () => dialog.close());
        li.append(a); list.append(li);
      });
    };
    const open = () => { dialog.showModal(); input.select(); draw(); };
    document.querySelectorAll('[data-open-search]').forEach(b => b.addEventListener('click', open));
    input.addEventListener('input', draw);
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    document.addEventListener('keydown', e => {
      const typing = /input|textarea|select/i.test(document.activeElement.tagName);
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); if (!dialog.open) open(); }
    });
    list.addEventListener('keydown', e => {
      const links = [...list.querySelectorAll('a')], i = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (links[i + 1] || links[0])?.focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (i <= 0 ? input : links[i - 1]).focus(); }
    });
    input.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); list.querySelector('a')?.focus(); } });
  }
  // Deep link to one Q&A (?q=123) filters the Q&A page to it.
  const qp = new URLSearchParams(location.search).get('q');
  if (qp && $('#qa-filter')) { $('#qa-filter').value = qp; $('#qa-filter').dispatchEvent(new Event('input')); }

  // ---------- Video: load YouTube only after a tap ----------
  document.querySelectorAll('[data-video]').forEach(box => {
    const id = box.dataset.video;
    const btn = box.querySelector('button');
    btn.addEventListener('click', () => {
      const f = el('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      f.title = box.dataset.title || 'Video';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      box.replaceChildren(f);
    });
  });

  // ---------- Ask a question (only when a relay is configured) ----------
  const cfg = window.GAME_CHAT || {};
  if (cfg.endpoint) {
    const fab = el('button', 'chat-fab', 'Ask a rules question'); fab.type = 'button';
    const panel = el('dialog', 'chat');
    panel.innerHTML = `<div class="chat-head"><h2>Ask about Pinnacle</h2><button type="button" class="chat-close" aria-label="Close">×</button></div>
      <p class="chat-note">Answers come from an AI reading this guide. It can be wrong, and the official manual and Q&A always win.</p>
      <div class="chat-log" aria-live="polite"></div>
      <form class="chat-form"><label class="sr-only" for="chat-q">Your question</label><textarea id="chat-q" rows="2" maxlength="500" placeholder="e.g. How many points is parking?" required></textarea><button class="btn primary" type="submit">Ask</button></form>`;
    document.body.append(fab, panel);
    const log = panel.querySelector('.chat-log'), form = panel.querySelector('form'), ta = panel.querySelector('textarea'), send = form.querySelector('button');
    const history = [];
    fab.addEventListener('click', () => { panel.showModal(); ta.focus(); });
    panel.querySelector('.chat-close').addEventListener('click', () => panel.close());
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const q = ta.value.trim(); if (!q) return;
      log.append(el('p', 'msg me', q)); ta.value = '';
      const wait = el('p', 'msg bot pending', 'Thinking…'); log.append(wait); log.scrollTop = log.scrollHeight;
      send.disabled = true;
      const context = search(q, 8).map(h => ({ kind: h.kind, id: h.id, title: h.title, text: h.text }));
      try {
        const res = await fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q, context, history: history.slice(-6), version: G.version }) });
        if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        wait.classList.remove('pending'); wait.textContent = data.answer || 'No answer came back. Try asking another way.';
        history.push({ role: 'user', content: q }, { role: 'assistant', content: wait.textContent });
        const rules = context.filter(c => c.kind === 'Rule');
        const named = rules.filter(c => new RegExp(`\\b${c.id.replace(/\./g, '\\.')}\\b`).test(wait.textContent));
        const refs = (named.length ? named : rules.slice(0, 1)).slice(0, 3);
        if (refs.length) { const p = el('p', 'msg refs', 'Related: '); refs.forEach((c, i) => { const r = G.rules.find(x => x.id === c.id && x.title === c.title); if (!r) return; const a = el('a', '', `${c.id} ${c.title}`); a.href = ruleHref(r); if (i) p.append(document.createTextNode(' · ')); p.append(a); }); log.append(p); }
      } catch {
        wait.classList.remove('pending'); wait.classList.add('err');
        wait.textContent = 'The question could not be sent. Check your connection and try again, or search the rules instead.';
        ta.value = q;
      } finally { send.disabled = false; log.scrollTop = log.scrollHeight; ta.focus(); }
    });
  }
})();
