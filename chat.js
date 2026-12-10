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
  const LOGO = '<svg class="oai" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/></svg>';

  const fab = el('button', 'ai-fab'); fab.type = 'button';
  fab.innerHTML = `<span class="ai-badge">${LOGO}</span><span>Ask AI about the rules</span>`;
  const panel = el('dialog', 'ai-chat');
  panel.setAttribute('aria-labelledby', 'ai-chat-title');
  panel.innerHTML = `<div class="ai-head"><h2 id="ai-chat-title"><span class="ai-badge">${LOGO}</span>Ask about Pinnacle</h2><button type="button" class="ai-close" aria-label="Close">×</button></div>
    <p class="ai-note">Answers come from OpenAI reading our game guide and event schedule. It can be wrong: the official manual and Q&A always win.</p>
    <div class="ai-log" aria-live="polite"></div>
    <form class="ai-form"><textarea rows="2" maxlength="500" aria-label="Your question" placeholder="e.g. How many points is a parked robot?" required></textarea><button class="ai-send" type="submit">Ask</button></form>`;
  document.body.append(fab, panel);
  const log = panel.querySelector('.ai-log'), form = panel.querySelector('form'), ta = panel.querySelector('textarea'), send = form.querySelector('button');
  const history = [];

  // Light formatting: **bold** and "- " bullet lines. Built from text nodes, never HTML.
  function render(node, text) {
    node.replaceChildren();
    let list = null;
    text.split('\n').forEach(line => {
      const bullet = /^\s*[-•*]\s+/.test(line);
      const target = bullet ? (list ||= node.appendChild(el('ul'))).appendChild(el('li')) : node.appendChild(el('p'));
      if (!bullet) list = null;
      if (!bullet && !line.trim()) { target.remove(); return; }
      line.replace(/^\s*[-•*]\s+/, '').split(/(\*\*[^*]+\*\*)/).forEach(part => {
        if (/^\*\*[^*]+\*\*$/.test(part)) target.append(el('strong', '', part.slice(2, -2)));
        else if (part) target.append(part);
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
      const res = await fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q, history: history.slice(-6), page: location.pathname }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok && !data.answer) throw new Error(res.status);
      const answer = data.answer || 'No answer came back. Try asking another way.';
      wait.classList.remove('pending'); render(wait, answer);
      history.push({ role: 'user', content: q }, { role: 'assistant', content: answer });
      refs(answer);
    } catch {
      wait.classList.remove('pending'); wait.classList.add('err');
      wait.textContent = 'The question could not be sent. Check your connection and try again.';
      ta.value = q;
    } finally { send.disabled = false; log.scrollTop = log.scrollHeight; ta.focus(); }
  });
})();
