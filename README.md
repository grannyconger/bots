# GMC Robotics: event guide for families

One page for parents of the GMC robotics teams at Greer Middle College Charter High School in Taylors, SC. Parents pick their student's team by its number plate (95059S Robros, 95059D Wubba Duckies, 95059W Hyper Focus) and see the next event, the rest of the season, arrive and pickup times, address, directions and an "Add to calendar" button.

The page opens on the team picker, standing on a Pinnacle field drawn in SVG (`field.js`). It is set up exactly as the manual sets up an alliance match (figures 3.0.1 and 5.2.2): zones, starting areas, goals, rollers, loaders, and every cup and pin at its starting spot. Update `pieces` in `field.js` if a new manual moves anything. A slow drift and scroll parallax switch off for reduced motion. Colors: the field's tile grey, white, and field red for the one action.

Live at https://www.coachw.club/bots/. A link like `coachw.club/bots/#robros` opens straight to that team. The page also remembers the last team picked on each device.

## Updating events

Everything lives in `config.js`. Change it, push to `main`, and the site updates in a minute or two.

- **Add an event:** copy an existing entry in `events` and change it. Use ISO dates like `2027-01-16`, and add `endDate` for multi-day events.
- **Which teams go:** `teams: ['S', 'W']`. Codes are D (Wubba Duckies), S (Robros) and W (Hyper Focus). Every listed team shows the same way. Registration status is never shown.
- **Times:** `arrive` and `pickup` are what parents read. `day: { start, end }` sets the calendar entry in 24-hour time. Leave `day` out for multi-day events and they are saved as all-day events.
- **Full schedule:** `schedule` is the host's agenda from the event's RECFevents.org page, as `[time, what happens]` rows. For multi-day events, start each day with `['day', 'Thu, Feb 18']`. Leave it out and the row doesn't show.
- **Host updates:** `notes: ['…']` shows short bullets on the event, and `livestream: 'https://…'` adds a "Watch the livestream" link. `judging: false` drops the Judging group from the packing checklist.
- **Championships:** add `qualifyOnly: true` and `qualified: []`. Each team sees "Qualify only" with its own status. When a team qualifies, add its code, like `qualified: ['S']`. The calendar file says "(only if qualified)" until then.
- **Packing checklist:** every event has a yellow "Packing checklist" button. The items live in `checklist` at the top of `config.js`, in groups. `{arrive}`, `{pickup}`, `{venue}` and `{notebook}` fill in from the event, and `only: 'overnight'` groups show for multi-day events only. Add `notebook: 'Fri, Dec 11, 11:59 PM'` to an event to show its notebook deadline. Checks are saved on each device, per team and event.
- **Food note:** `food` shows on the next event card.
- Events drop off the page the day after they end.

## Keep off this site

It is public. Only what a parent needs to get a student to an event. No fees, invoices, registration or waitlist status, student names, phone numbers or host contact emails.

## Local preview

```sh
npm run dev
```

Then open `http://localhost:4173`. Run `npm run check` to check the scripts for errors.

`calendar.html` and `faq.html` only redirect to the main page so old links keep working.

## Game guide (`/game/`)

A plain-language guide to the RECF Achieve game Pinnacle, for students and families, at `coachw.club/bots/game/`.

- **Content:** `game/rules.js` holds every rule from the manual by number, in plain words, plus the worked examples, glossary, Q&A summaries and version history. Pages render from it, so edit that one file when RECF updates the manual. Each rule number links to RECF's official wording. Don't paste the manual's text. The one exception, the coach's call: RECF's field setup figures (3.0.1, 3.0.2, 5.2.2) are shown on the overview from `game/img/`, credited to RECF. Replace them when a new manual changes the field.
- **Pages:** overview (`index.html`), `scoring`, `matches`, `robot`, `event`, `glossary`, `qa` and `manual` (the official manual embedded from RECF, with download links). Shared code is `game.js` and `game.css`.
- **Search:** press `/` or Ctrl+K on any guide page to search rules, terms and Q&A.
- **Videos:** on the overview page, each `data-video` holds a YouTube video ID. They are unofficial and load only after a tap.
- **Rules chat:** the black "Ask AI about the rules" button (with the pin favicon) on the home page and every guide page (`chat.js`, `chat.css`). Links in answers are tappable. The same question always gets the same answer: the relay saves each answer, and the chat repeats an answer if the same question is asked twice. When the guide has no answer, the relay searches RECF's own sites only, never other games such as Override or VEX IQ/V5 games. Hidden until `game/chat-config.js` has an `endpoint`. The relay reads all of `game/rules.js` and `config.js` from the live site for every question, so edits there reach the chat within about 10 minutes. How it answers is set in `relay/chat-instructions.txt` (push to change it, no Cloudflare step). Setup steps are in `relay/README.md`. Never put an API key in the site.
- **Updating for a new manual version:** change `version`, `versionDate`, `checked` and the URLs at the top of `rules.js`, update the changed rules, add a line to `changes`, and add new Q&A answers to `qa`.
