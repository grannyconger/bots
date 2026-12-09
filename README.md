# GMC Robotics: event guide for families

One page for parents of the GMC robotics teams at Greer Middle College Charter High School in Taylors, SC. Parents pick their student's team (Robros, Wubba Duckies or Hyper Focus) and see the next event, the rest of the season, times, address, parking, directions and an "Add to calendar" button.

Live at https://www.coachw.club/bots/. A link like `coachw.club/bots/#robros` opens straight to that team. The page also remembers the last team picked on each device.

## Updating events

Everything lives in `config.js`. Change it, push to `main`, and the site updates in a minute or two.

- **Add an event:** copy an existing entry in `events` and change it. Use ISO dates like `2027-01-16`, and add `endDate` for multi-day events.
- **Which teams go:** `teams: { S: 'registered', W: 'waitlist' }`. Codes are D (Wubba Duckies), S (Robros) and W (Hyper Focus). The status can be `registered`, `waitlist` or `deciding`. Leave a team out if it isn't going.
- **Times:** `schedule` is what families read. `day: { start, end }` sets the calendar entry in 24-hour time. Leave `day` out for multi-day events and they are added as all-day events.
- **Team notes:** `notes: { W: 'text' }` shows a highlighted note on that event for that team only.
- Events drop off the page the day after they end. Update `updated` when you change things.

## Keep off this site

It is public. No fees, invoices, payment details, student names, phone numbers or host contact emails.

## Local preview

```sh
npm run dev
```

Then open `http://localhost:4173`. Run `npm run check` to check the scripts for errors.

`calendar.html` and `faq.html` only redirect to the main page so old links keep working.
