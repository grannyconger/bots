# Rules chat relay

The game guide can show an "Ask a rules question" button that answers with OpenAI. The site is public, so the OpenAI key cannot live in it. This small Cloudflare Worker holds the key and passes questions through. It is free on Cloudflare's free plan. OpenAI bills per question, usually well under a cent each.

The chat stays hidden until step 7 is done.

## Set it up

1. **Get an OpenAI key.** Sign in at platform.openai.com, open API keys, and create a key. Set a monthly spending limit under Billing > Limits, for example $5.
2. **Create a Cloudflare account** at dash.cloudflare.com (free).
3. **Create the worker.** Go to Workers & Pages > Create > Create Worker. Name it `gmc-rules-chat`, click Deploy, then Edit code.
4. **Paste the code.** Replace everything in the editor with the contents of `relay/worker.js`, then click Deploy.
5. **Add the key.** In the worker, open Settings > Variables and secrets > Add. Type **Secret**, name `AI_API_KEY`, value your key. Save and deploy.
   - Optional: add `OPENAI_MODEL` (text) to choose a different model. The default is `gpt-5-mini` (it falls back to `gpt-4.1-mini` if the key can't use it). `OPENAI_REASONING` (text: low, medium or high) sets how hard it thinks; the default is low.
   - Optional: add `WEB_SEARCH` (text) set to `off` to stop it from searching RECF's site when the guide has no answer.
   - Optional: add `DAILY_LIMIT` (text), the number of questions one visitor can ask per day. The default is 40.
   - Optional: add `ALLOWED_ORIGINS` (text) if the site moves. The default is `https://www.coachw.club,https://coachw.club`.
6. **Save answers (recommended).** So everyone who asks the same question gets the same answer, give the worker a place to keep them:
   1. In the Cloudflare dashboard, open Storage & Databases > Workers KV > Create instance. Name it `gmc-chat-answers` and click Create.
   2. Open Workers & Pages > `gmc-rules-chat` > Bindings > Add binding > KV namespace. Variable name `ANSWERS`, namespace `gmc-chat-answers`. Click Add binding (it deploys).

   Without it, answers are only kept until the worker restarts.
7. **Connect the site.** Copy the worker's address (like `https://gmc-rules-chat.yourname.workers.dev`). In the repo, open `game/chat-config.js` and paste it as `endpoint: 'https://...'`. Commit. The button appears on every game guide page within a couple of minutes.

## Turn it off

Clear the `endpoint` in `game/chat-config.js`, or delete the worker in Cloudflare.

## How it answers

For every question the worker loads the whole game guide (`game/rules.js`) and the season schedule (`config.js`) from the live site and tells the model to check all of it before answering. Answers are short and need-to-know: the direct answer first, then exact numbers and exceptions, with rule and Q&A numbers. When a question depends on something unsaid, like the match type, it asks one clarifying question. To change this, edit `relay/chat-instructions.txt` and push. The worker picks it up within 10 minutes, with no Cloudflare step. (`SYSTEM` in `worker.js` is only a fallback for when that file can't be loaded.)

**Same question, same answer.** Each answer is saved (in `ANSWERS`, for 30 days) under the question, the conversation before it, the guide and the instructions. Asking again, even with different capitals or punctuation, returns the saved answer word for word. Editing the guide or the instructions starts fresh, so fixed rules get fresh answers. A saved answer costs nothing and doesn't count toward the daily limit.

**When the guide has no answer**, the model says so to the worker, which then asks again with web search turned on, limited to RECF's sites (games.recf.org, recf.org, roboticseducation.org, recfevents.org). It is told to use only Achieve Pinnacle pages and never another game. Any answer that mentions Override, a VEX IQ/V5 game, or VEX's own sites is thrown away, and the chat points to the official Q&A instead.

Each question sends the whole guide (about 20,000 tokens), so it costs about a cent, less when OpenAI's prompt caching applies; a web search adds about a cent. Answers can still be wrong, which the chat window says.

## Updating the worker

`relay/worker.js` is not deployed by pushing. From a computer logged in with `npx wrangler login`, run `npx wrangler deploy` in the `relay` folder. `relay/wrangler.toml` holds the worker's name and the `ANSWERS` binding; the OpenAI key stays a Cloudflare secret. Without wrangler: Workers & Pages > `gmc-rules-chat` > Edit code, select all in `worker.js`, paste the new file, click Deploy.
