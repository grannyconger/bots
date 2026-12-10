'use strict';
/* Rules chat, shared by the home page and the game guide.
   Shows only when chat-config.js sets an endpoint. The relay (relay/worker.js)
   holds the OpenAI key and reads the whole game guide and schedule itself,
   so this page only sends the question and the recent conversation. */
(() => {
  const cfg = window.GAME_CHAT || {};
  if (!cfg.endpoint) return;
  const G = window.PINNACLE; // present on game guide pages only
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  // The site's pin favicon, wherever this script is loaded from (home page or /game/).
  const me = document.currentScript || document.querySelector('script[src$="chat.js"]');
  const LOGO = `<img class="ai-logo" src="${new URL('favicon.svg', me ? me.src : location.href).href}" alt="" width="40" height="40">`;

  const fab = el('button', 'ai-fab'); fab.type = 'button';
  fab.innerHTML = `<span class="ai-badge">${LOGO}</span><span>Ask AI about the rules</span>`;
  const panel = el('dialog', 'ai-chat');
  panel.setAttribute('aria-labelledby', 'ai-chat-title');
  panel.innerHTML = `<div class="ai-head"><h2 id="ai-chat-title"><span class="ai-badge">${LOGO}</span>Ask about Pinnacle</h2><button type="button" class="ai-close" aria-label="Close">×</button></div>
    <p class="ai-note">Answers come from OpenAI reading our game guide and event schedule, and RECF’s own site when the guide doesn’t say. It can be wrong: the official manual and Q&A always win.</p>
    <div class="ai-log" aria-live="polite"></div>
    <form class="ai-form"><textarea rows="2" maxlength="500" aria-label="Your question" placeholder="e.g. How many points is a parked robot?" required></textarea><button class="ai-send" type="submit">Ask</button></form>`;
  document.body.append(fab, panel);
  const log = panel.querySelector('.ai-log'), form = panel.querySelector('form'), ta = panel.querySelector('textarea'), send = form.querySelector('button');
  const history = [];
  const asked = new Map(); // same question again in this chat: same answer
  const norm = t => t.toLowerCase().replace(/match[\s-]+load/g, 'matchload').replace(/[^a-z0-9]+/g, ' ').trim();

  // Links in answers: [text](https://…) and bare https://… addresses, plus RECF and
  // coachw.club addresses written without https://. Only http(s) links are made.
  const LINK = /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>"'\])]+)|\b((?:www\.)?(?:coachw\.club|games\.recf\.org|recf\.org|kb\.roboticseducation\.org|recfevents\.org)\/[^\s<>"'\])]*)/gi;
  function linkify(target, text) {
    let last = 0;
    for (const m of text.matchAll(LINK)) {
      let label = m[1], url = m[2] || m[3] || m[4], tail = '';
      if (!m[1]) { const t = url.match(/[.,;:!?]+$/); if (t) { tail = t[0]; url = url.slice(0, -tail.length); } label = url.replace(/^https?:\/\//, '').replace(/\/$/, ''); }
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      let href;
      try { href = new URL(url); } catch { continue; }
      if (m.index > last) target.append(text.slice(last, m.index));
      const a = el('a', 'ai-link', label);
      a.href = href.href;
      if (href.host.replace(/^www\./, '') === location.host.replace(/^www\./, '')) {
        if (href.pathname === location.pathname && href.hash) a.addEventListener('click', () => panel.close());
      } else { a.target = '_blank'; a.rel = 'noopener'; }
      target.append(a);
      if (tail) target.append(tail);
      last = m.index + m[0].length;
    }
    if (last < text.length) target.append(text.slice(last));
  }

  // Light formatting: **bold**, "- " bullet lines and links. Built from text nodes, never HTML.
  function render(node, text) {
    node.replaceChildren();
    let list = null;
    text.split('\n').forEach(line => {
      const bullet = /^\s*[-•*]\s+/.test(line);
      const target = bullet ? (list ||= node.appendChild(el('ul'))).appendChild(el('li')) : node.appendChild(el('p'));
      if (!bullet) list = null;
      if (!bullet && !line.trim()) { target.remove(); return; }
      line.replace(/^\s*[-•*]\s+/, '').split(/(\*\*[^*]+\*\*)/).forEach(part => {
        if (/^\*\*[^*]+\*\*$/.test(part)) linkify(target.appendChild(el('strong')), part.slice(2, -2));
        else if (part) linkify(target, part);
      });
    });
  }

  // On guide pages, link the rule numbers the answer names.
  function refs(answer) {
    if (!G) return;
    const seen = new Set();
    const found = G.rules.filter(r => {
      if (seen.has(r.id) || !new RegExp(`(^|[^\\d.])${r.id.replace(/\./g, '\\.')}(?![\\d.]*\\d)`).test(answer)) return false;
      seen.add(r.id); return true;
    }).slice(0, 4);
    if (!found.length) return;
    const p = el('p', 'ai-refs', 'Rules: ');
    found.forEach((r, i) => {
      const a = el('a', '', `${r.id} ${r.title}`);
      a.href = `${G.pages[r.page].file}#r-${(r.key || r.id).replace(/\./g, '-')}`;
      a.addEventListener('click', () => panel.close());
      if (i) p.append(document.createTextNode(' · '));
      p.append(a);
    });
    log.append(p);
  }

  fab.addEventListener('click', () => { panel.showModal(); ta.focus(); });
  panel.querySelector('.ai-close').addEventListener('click', () => panel.close());
  panel.addEventListener('click', e => { if (e.target === panel) panel.close(); });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const q = ta.value.trim(); if (!q) return;
    log.append(el('p', 'ai-msg me', q)); ta.value = '';
    const wait = el('div', 'ai-msg bot pending', 'Checking the whole guide…'); log.append(wait); log.scrollTop = log.scrollHeight;
    send.disabled = true;
    try {
      const again = asked.get(norm(q));
      if (again) {
        wait.classList.remove('pending'); render(wait, again);
        history.push({ role: 'user', content: q }, { role: 'assistant', content: again });
        refs(again);
        return;
      }
      const res = await fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q, history: history.slice(-6), page: location.pathname }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok && !data.answer) throw new Error(res.status);
      const answer = data.answer || 'No answer came back. Try asking another way.';
      wait.classList.remove('pending'); render(wait, answer);
      history.push({ role: 'user', content: q }, { role: 'assistant', content: answer });
      if (data.answer && res.ok) asked.set(norm(q), answer);
      refs(answer);
    } catch {
      wait.classList.remove('pending'); wait.classList.add('err');
      wait.textContent = 'The question could not be sent. Check your connection and try again.';
      ta.value = q;
    } finally { send.disabled = false; log.scrollTop = log.scrollHeight; ta.focus(); }
  });
})();
