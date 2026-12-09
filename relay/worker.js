// GMC Robotics rules chat relay (Cloudflare Worker).
// Keeps the OpenAI API key secret. The public site sends the question plus the
// matching rules from its own search, and this worker asks OpenAI to answer from them.
//
// Settings (Cloudflare dashboard > Worker > Settings > Variables and secrets):
//   OPENAI_API_KEY   secret, required
//   OPENAI_MODEL     text, optional (default below)
//   ALLOWED_ORIGINS  text, optional, comma separated (default: the coachw.club site)
//   DAILY_LIMIT      text, optional, questions per visitor per day (default 40)

const DEFAULT_MODEL = 'gpt-4.1-mini';
const DEFAULT_ORIGINS = 'https://www.coachw.club,https://coachw.club';
const hits = new Map(); // per-visitor counts, reset when the worker restarts or the day changes

const SYSTEM = `You answer questions from students and parents about the RECF Achieve robotics game "Pinnacle".
Answer only from the RULES given in the user message. If they do not answer the question, say you are not sure and suggest checking the official manual at https://games.recf.org/achieve or asking the team's coach.
Write for a 14-year-old: short, plain words, at most about 120 words. Name the rule numbers you used, like (rule 5.1.5).
Never invent rules, numbers or rulings. Do not answer questions unrelated to the game, the robot or competition events. Do not give personal, medical or legal advice.`;

export default {
  async fetch(request, env) {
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
    if (!env.OPENAI_API_KEY) return reply(500, { error: 'The relay has no API key yet' });

    // Basic per-visitor daily limit.
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const day = new Date().toISOString().slice(0, 10);
    const key = `${day}:${ip}`;
    const count = (hits.get(key) || 0) + 1;
    if (hits.size > 5000) hits.clear();
    hits.set(key, count);
    if (count > Number(env.DAILY_LIMIT || 40)) return reply(429, { answer: 'That is a lot of questions for one day. Try again tomorrow, or search the rules on the page.' });

    let data;
    try { data = await request.json(); } catch { return reply(400, { error: 'Bad JSON' }); }
    const question = String(data.question || '').trim().slice(0, 500);
    if (!question) return reply(400, { error: 'Empty question' });
    const context = (Array.isArray(data.context) ? data.context : []).slice(0, 8)
      .map(c => `[${String(c.kind).slice(0, 8)} ${String(c.id).slice(0, 12)}] ${String(c.title).slice(0, 120)}: ${String(c.text).slice(0, 1200)}`)
      .join('\n');
    const history = (Array.isArray(data.history) ? data.history : []).slice(-6)
      .filter(m => m && (m.role === 'user' || m.role === 'assistant'))
      .map(m => ({ role: m.role, content: String(m.content).slice(0, 800) }));

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: env.OPENAI_MODEL || DEFAULT_MODEL,
        max_tokens: 350,
        temperature: 0.2,
        messages: [
          { role: 'system', content: SYSTEM },
          ...history,
          { role: 'user', content: `RULES (manual v${String(data.version || '').slice(0, 8)}):\n${context || '(none found)'}\n\nQUESTION: ${question}` }
        ]
      })
    });
    if (!res.ok) return reply(502, { error: 'OpenAI request failed', status: res.status });
    const out = await res.json();
    const answer = out.choices?.[0]?.message?.content?.trim() || '';
    return reply(200, { answer });
  }
};
