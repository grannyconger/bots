// GMC Robotics rules chat relay (Cloudflare Worker).
// Keeps the OpenAI API key secret. For every question it gives the model the WHOLE
// game guide (game/rules.js: every rule, glossary term, official Q&A answer and worked
// example) and the season schedule (config.js), fetched from the live site, so answers
// are checked against everything, not just the closest search match.
//
// Same question, same answer: every answer is saved under the question (and the
// conversation before it, the guide and the instructions). Asking again returns the
// saved answer instead of asking OpenAI again. A change to the guide starts fresh.
//
// Only when the guide and schedule do not answer, it searches the web, limited to
// RECF's own sites, and never uses anything about other games (Override, VEX IQ, V5).
//
// Settings (Cloudflare dashboard > Worker > Settings > Variables and secrets / Bindings):
//   AI_API_KEY        secret, required: the OpenAI key (OPENAI_API_KEY also works)
//   ANSWERS           KV namespace binding, recommended: keeps saved answers for everyone.
//                     Without it, answers are only kept until the worker restarts.
//   OPENAI_MODEL      text, optional (default below)
//   OPENAI_REASONING  text, optional: low, medium or high (default low; reasoning models only)
//   WEB_SEARCH        text, optional: "off" turns off the web search fallback
//   ALLOWED_ORIGINS   text, optional, comma separated (default: the coachw.club site)
//   DAILY_LIMIT       text, optional, questions per visitor per day (default 40)
//   SITE_URL          text, optional, where the site lives (default below)

const DEFAULT_MODEL = 'gpt-5-mini';
const FALLBACK_MODEL = 'gpt-4.1-mini'; // used if the default model is not available on the key
const DEFAULT_ORIGINS = 'https://www.coachw.club,https://coachw.club';
const DEFAULT_SITE = 'https://coachw.club/bots/';
const SAVE_DAYS = 30;
const NOT_FOUND = 'NOT_IN_GUIDE';
// Web search may only read RECF's own sites (subdomains included).
const SEARCH_DOMAINS = ['games.recf.org', 'recf.org', 'roboticseducation.org', 'recfevents.org'];
// Anything about another game. An answer that touches these is thrown away.
const OTHER_GAMES = /\boverride\b|vexrobotics\.com|robotevents\.com|vexforum|\bvrc\b|\bv5rc\b|\bviqrc\b|vex\s*(iq|v5|u|ai)\s*(robotics\s*)?(game|competition|challenge)|push\s*back|high\s*stakes|rapid\s*relay|full\s*volume/i;
const NO_ANSWER = 'The game guide does not cover that, and RECF’s site did not answer it either. Check the official manual and Q&A at https://games.recf.org/achieve or ask Coach Weaver.';

const hits = new Map();   // per-visitor counts, reset when the worker restarts or the day changes
const memory = new Map(); // saved answers when there is no ANSWERS binding
let cache = { at: 0, text: '', hash: '' };

// Fallback instructions. The live ones are relay/chat-instructions.txt on the site,
// read on every question (cached 10 minutes), so they can be changed without
// touching Cloudflare.
const SYSTEM = `You are the rules helper on the GMC Robotics website, for students and parents of three RECF Achieve teams (95059S Robros, 95059D Wubba Duckies, 95059W Hyper Focus). The game is "Pinnacle".

Below are two files from the site:
- GAME GUIDE: every rule of the Pinnacle manual in plain words (by rule number), the glossary, official Q&A answers (each tied to a rule), worked scoring examples and version changes.
- SCHEDULE: the team's events this season and the packing checklist.

BEFORE ANSWERING: check ALL of the material that touches the question. A rule or official Q&A answer that directly answers the question decides it. Do not reason past it from other rules.

HOW TO ANSWER: need to know only. Start with the direct answer in one sentence, then the exact numbers, limits and exceptions, citing rule numbers like (5.1.5) and Q&A answers like (Q&A 123). Under 80 words. Plain words a 14-year-old understands. If the answer depends on something the person did not say, ask ONE short clarifying question.

Never invent rules, numbers, rulings or event details. Answer only about the game, the robot, competitions and the team's events.`;

// Added by the worker (not the editable file) because the worker acts on it.
const SEARCH_RULE = `WHEN THE MATERIAL DOES NOT ANSWER: if the game guide and schedule below do not contain the answer to a question about Pinnacle, the robot, RECF Achieve competitions or the team's events, reply with exactly ${NOT_FOUND} and nothing else. The site will then search RECF's official pages. Do not use ${NOT_FOUND} for clarifying questions or for questions you would refuse.`;

const WEB_RULE = `The game guide did not answer the last question, so search the web for it now.
- Use only RECF's official pages for RECF Achieve and its 2026-2027 game Pinnacle: the manual and Q&A at games.recf.org/achieve, recf.org, the RECF knowledge base at kb.roboticseducation.org, and event pages on recfevents.org.
- Never use, mention or compare with any other game or program: not Override, not any VEX IQ, VEX V5, VRC, VEX U or VEX AI game, not past RECF or VEX seasons. Skip any page about them.
- If those official pages do not answer it, say so in one sentence and point to https://games.recf.org/achieve/qa or Coach Weaver.
- Answer in the same short style. End with the page you used as a full https link.`;

const normalize = s => String(s || '').toLowerCase().replace(/match[\s-]+load/g, 'matchload').replace(/[^a-z0-9]+/g, ' ').trim();
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function material(site) {
  if (cache.text && Date.now() - cache.at < 10 * 60 * 1000) return cache;
  const get = async path => {
    const r = await fetch(new URL(path, site), { cf: { cacheTtl: 300 } });
    if (!r.ok) throw new Error(`${path} ${r.status}`);
    return r.text();
  };
  const [guide, schedule, rules] = await Promise.all([get('game/rules.js'), get('config.js'), get('relay/chat-instructions.txt').catch(() => SYSTEM)]);
  const text = `${rules.trim() || SYSTEM}\n\n${SEARCH_RULE}\n\nGAME GUIDE (game/rules.js):\n${guide}\n\nSCHEDULE (config.js):\n${schedule}`;
  cache = { at: Date.now(), text, hash: await sha256(text) };
  return cache;
}

// One call to OpenAI's Responses API. Returns { text, urls } or throws { status, reason }.
async function ask(env, apiKey, model, docs, input, web) {
  const reasoning = /^(gpt-5|o\d)/.test(model);
  const body = {
    model,
    instructions: docs,
    input,
    max_output_tokens: reasoning ? 6000 : 700,
    store: false
  };
  if (reasoning) body.reasoning = { effort: env.OPENAI_REASONING || 'low' };
  else body.temperature = 0;
  if (web) body.tools = [{ type: 'web_search', filters: { allowed_domains: SEARCH_DOMAINS } }];
  const res = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    let reason = '';
    try { const err = await res.json(); reason = err.error?.code || err.error?.type || ''; } catch {}
    throw { status: res.status, reason };
  }
  const out = await res.json();
  const parts = (out.output || []).filter(o => o.type === 'message').flatMap(o => o.content || []).filter(c => c.type === 'output_text');
  return {
    text: parts.map(c => c.text).join('').trim(),
    urls: parts.flatMap(c => (c.annotations || []).filter(a => a.type === 'url_citation').map(a => `${a.url} ${a.title || ''}`))
  };
}

export default {
  async fetch(request, env, ctx) {
    const allowed = (env.ALLOWED_ORIGINS || DEFAULT_ORIGINS).split(',').map(s => s.trim());
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
    const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply(405, { error: 'POST only' });
    if (!allowed.includes(origin)) return reply(403, { error: 'Not allowed from this site' });
    const apiKey = env.AI_API_KEY || env.OPENAI_API_KEY;
    if (!apiKey) return reply(500, { error: 'The relay has no API key yet' });

    let data;
    try { data = await request.json(); } catch { return reply(400, { error: 'Bad JSON' }); }
    const question = String(data.question || '').trim().slice(0, 500);
    if (!question) return reply(400, { error: 'Empty question' });
    const history = (Array.isArray(data.history) ? data.history : []).slice(-6)
      .filter(m => m && (m.role === 'user' || m.role === 'assistant'))
      .map(m => ({ role: m.role, content: String(m.content).slice(0, 800) }));

    let docs;
    try { docs = await material(env.SITE_URL || DEFAULT_SITE); }
    catch (e) { return reply(502, { error: 'Could not load the game guide', detail: String(e.message || e) }); }

    // A saved answer comes back word for word, and does not count toward the daily limit.
    const model = env.OPENAI_MODEL || DEFAULT_MODEL;
    const key = 'a:' + await sha256([model, docs.hash, ...history.map(m => `${m.role}:${normalize(m.content)}`), normalize(question)].join('\n'));
    const saved = env.ANSWERS ? await env.ANSWERS.get(key).catch(() => null) : memory.get(key);
    if (saved) return reply(200, { answer: saved, saved: true });

    // Basic per-visitor daily limit.
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const day = new Date().toISOString().slice(0, 10);
    const count = (hits.get(`${day}:${ip}`) || 0) + 1;
    if (hits.size > 5000) hits.clear();
    hits.set(`${day}:${ip}`, count);
    if (count > Number(env.DAILY_LIMIT || 40)) return reply(429, { answer: 'That is a lot of questions for one day. Try again tomorrow, or search the rules in the game guide.' });

    const input = [...history, { role: 'user', content: question }];
    let used = model, answer = '';
    try {
      let first;
      try { first = await ask(env, apiKey, used, docs.text, input, false); }
      catch (e) {
        // The default model may not be open to this key yet: fall back once.
        if (env.OPENAI_MODEL || !(e.status === 400 || e.status === 403 || e.status === 404)) throw e;
        used = FALLBACK_MODEL;
        first = await ask(env, apiKey, used, docs.text, input, false);
      }
      answer = first.text;
      if (answer.includes(NOT_FOUND)) {
        answer = NO_ANSWER;
        if (String(env.WEB_SEARCH || '').toLowerCase() !== 'off') {
          try {
            const web = await ask(env, apiKey, used, docs.text, [...input, { role: 'developer', content: WEB_RULE }], true);
            const bad = OTHER_GAMES.test(web.text) || web.urls.some(u => OTHER_GAMES.test(u));
            if (web.text && !bad && !web.text.includes(NOT_FOUND)) answer = web.text;
          } catch {}
        }
      }
    } catch (e) {
      return reply(502, { error: 'AI request failed', provider: 'openai', status: e.status, reason: e.reason || String(e.message || '') });
    }
    if (!answer) return reply(200, { answer: 'No answer came back. Try asking another way.' });

    if (env.ANSWERS) ctx.waitUntil(env.ANSWERS.put(key, answer, { expirationTtl: SAVE_DAYS * 86400 }).catch(() => {}));
    else { if (memory.size > 2000) memory.clear(); memory.set(key, answer); }
    return reply(200, { answer });
  }
};
