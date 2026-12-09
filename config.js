/* EDIT THIS FILE to update the family event guide.
   This site is public. Keep fees, invoices, student names, phone numbers
   and private plans out of it. */
window.CLUB = {
  name: 'GMC Robotics',
  school: 'Greer Middle College Charter High School',
  season: '2026–2027',
  timeZone: 'America/New_York',
  updated: '2026-12-09',
  contact: { name: 'Coach Weaver', email: 'bweaver@greermiddlecollege.org' },

  // id is used in links, like coachw.club/bots/#robros
  teams: [
    { id: 'robros', code: 'S', name: 'Robros', number: '95059S', drawing: 'robot' },
    { id: 'wubba-duckies', code: 'D', name: 'Wubba Duckies', number: '95059D', drawing: 'duck' },
    { id: 'hyper-focus', code: 'W', name: 'Hyper Focus', number: '95059W', drawing: 'focus' }
  ],

  /* One entry per event.
     teams: team code -> 'registered', 'waitlist' or 'deciding'. Leave a team out if it isn't going.
     day: when people should arrive and when it usually ends, 24-hour time. Used for "Add to calendar".
     schedule: the times families see, in order.
     Events disappear from the site the day after they end. */
  events: [
    {
      name: 'Mann Winter Qualifier',
      date: '2026-12-12',
      venue: 'JL Mann High School',
      address: '160 Fairforest Way, Greenville, SC 29607',
      day: { start: '07:30', end: '16:30' },
      schedule: [['Doors open', '7:30 AM'], ['Matches start', '8:30 AM'], ['Awards', '4:30 PM']],
      parking: 'Park in the student lot or the main front lot. Enter at the main entrance.',
      teams: { S: 'registered', W: 'registered' }
    },
    {
      name: 'PCCTC Winter Qualifier',
      date: '2027-01-16',
      venue: 'Pickens County Career and Technology Center',
      address: '990 Chastain Rd, Liberty, SC 29657',
      day: { start: '07:30', end: '15:30' },
      schedule: [['Doors open', '7:30 AM'], ['Robot inspection', '7:30 to 8:30 AM'], ['Awards', '3:30 PM']],
      parking: 'Use the second entrance by the PCCTC sign and park in the back lot on the left. Not the bus loop or the car loop.',
      teams: { D: 'registered', S: 'registered', W: 'registered' }
    },
    {
      name: 'Sparks Winter Qualifier',
      date: '2027-01-30',
      venue: 'Pickens Middle School',
      address: '140 Torch Lane, Pickens, SC 29671',
      day: { start: '07:30', end: '15:00' },
      schedule: [['Doors open', '7:30 AM'], ['Robot inspection', '7:45 AM'], ['Awards', '3:00 PM']],
      parking: 'Park behind the school. The Main St entrance is for buses.',
      teams: { S: 'registered', W: 'waitlist' },
      notes: { W: 'Hyper Focus is on the waitlist. If a spot opens, Coach Weaver will let families know.' }
    },
    {
      name: 'SCORE Showdown at Auburn University',
      date: '2027-02-18',
      endDate: '2027-02-20',
      venue: 'Beard-Eaves Memorial Coliseum, Auburn University',
      address: '650 Biggio Drive, Auburn, AL 36849',
      timeNote: 'Times are Central Time, one hour behind Greenville.',
      schedule: [['Thu Feb 18', 'Doors open 12 PM, matches 3 to 8 PM'], ['Fri Feb 19', 'Interviews and matches, alliance selection 6:30 PM'], ['Sat Feb 20', 'Finals 9:30 AM, awards at noon']],
      parking: 'Overnight trip. Travel plans will come from Coach Weaver if the team goes.',
      teams: { D: 'deciding' },
      notes: { D: 'Wubba Duckies will go to this event or to ACTC Last Chance on Feb 20, not both. Decision by Jan 8.' }
    },
    {
      name: 'ACTC Last Chance',
      date: '2027-02-20',
      venue: 'Wren Middle School',
      address: '1010 Wren School Road, Piedmont, SC 29673',
      day: { start: '07:30', end: '14:00' },
      schedule: [['Doors open', '7:30 AM'], ['Matches start', '9:00 AM'], ['Finals and awards', '2:00 PM']],
      parking: 'Park in the lot to the left of the cafeteria.',
      teams: { D: 'registered', W: 'registered' },
      notes: { D: 'Wubba Duckies may switch to SCORE at Auburn instead. Decision by Jan 8.' }
    }
  ]
};
