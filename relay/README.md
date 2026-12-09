# Rules chat relay

The game guide can show an "Ask a rules question" button that answers with OpenAI. The site is public, so the OpenAI key cannot live in it. This small Cloudflare Worker holds the key and passes questions through. It is free on Cloudflare's free plan. OpenAI bills per question, usually well under a cent each.

The chat stays hidden until step 6 is done.

## Set it up

1. **Get an OpenAI key.** Sign in at platform.openai.com, open API keys, and create a key. Set a monthly spending limit under Billing > Limits, for example $5.
2. **Create a Cloudflare account** at dash.cloudflare.com (free).
3. **Create the worker.** Go to Workers & Pages > Create > Create Worker. Name it `gmc-rules-chat`, click Deploy, then Edit code.
4. **Paste the code.** Replace everything in the editor with the contents of `relay/worker.js`, then click Deploy.
5. **Add the key.** In the worker, open Settings > Variables and secrets > Add. Type **Secret**, name `OPENAI_API_KEY`, value your key. Save and deploy.
   - Optional: add `OPENAI_MODEL` (text) to choose a different model. The default is `gpt-4.1-mini`. Check OpenAI's models page for a current low-cost model.
   - Optional: add `DAILY_LIMIT` (text), the number of questions one visitor can ask per day. The default is 40.
   - Optional: add `ALLOWED_ORIGINS` (text) if the site moves. The default is `https://www.coachw.club,https://coachw.club`.
6. **Connect the site.** Copy the worker's address (like `https://gmc-rules-chat.yourname.workers.dev`). In the repo, open `game/chat-config.js` and paste it as `endpoint: 'https://...'`. Commit. The button appears on every game guide page within a couple of minutes.

## Turn it off

Clear the `endpoint` in `game/chat-config.js`, or delete the worker in Cloudflare.

## How it answers

The page searches the guide for the rules that best match the question and sends those along. The worker tells the model to answer only from them, name the rule numbers, and point to the official manual when it is unsure. Answers can still be wrong, which the chat window says.
