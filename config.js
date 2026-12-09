/* EDIT THIS FILE to update the site.
   It is public: only what a parent needs to get their student to an event.
   No fees, invoices, registration status, student names or phone numbers. */
window.CLUB = {
  name: 'GMC Robotics',
  school: 'Greer Middle College Charter High School',
  timeZone: 'America/New_York',
  contact: { name: 'Coach Weaver', email: 'bweaver@greermiddlecollege.org' },
  food: 'Students bring their own food and drinks. Parents can buy food, snacks or drinks for the team and earn Blazer Barter parent service hours ($10 = 1 hour).',

  // id is used in links, like coachw.club/bots/#robros
  teams: [
    { id: 'robros', code: 'S', name: 'Robros', number: '95059S' },
    { id: 'wubba-duckies', code: 'D', name: 'Wubba Duckies', number: '95059D' },
    { id: 'hyper-focus', code: 'W', name: 'Hyper Focus', number: '95059W' }
  ],

  /* One entry per event. teams lists the team codes going (D, S, W).
     arrive and pickup are what parents see. day sets the calendar entry (24-hour time).
     Leave day out for multi-day events: they are saved as all-day events.
     Events drop off the site the day after they end. */
  events: [
    {
      name: 'Mann Winter Qualifier', date: '2026-12-12',
      venue: 'JL Mann High School', address: '160 Fairforest Way, Greenville, SC 29607',
      arrive: '7:30 AM', pickup: '4:30 PM', day: { start: '07:30', end: '16:30' },
      parking: 'Park in the student lot or the main front lot. Enter at the main entrance.',
      teams: ['S', 'W']
    },
    {
      name: 'PCCTC Winter Qualifier', date: '2027-01-16',
      venue: 'Pickens County Career and Technology Center', address: '990 Chastain Rd, Liberty, SC 29657',
      arrive: '7:30 AM', pickup: '3:30 PM', day: { start: '07:30', end: '15:30' },
      parking: 'Use the second entrance by the PCCTC sign and park in the back lot on the left. Not the bus loop or the car loop.',
      teams: ['D', 'S', 'W']
    },
    {
      name: 'Sparks Winter Qualifier', date: '2027-01-30',
      venue: 'Pickens Middle School', address: '140 Torch Lane, Pickens, SC 29671',
      arrive: '7:30 AM', pickup: '3:00 PM', day: { start: '07:30', end: '15:00' },
      parking: 'Park behind the school. The Main St entrance is for buses.',
      teams: ['S', 'W']
    },
    {
      name: 'SCORE Showdown at Auburn University', date: '2027-02-18', endDate: '2027-02-20',
      venue: 'Beard-Eaves Memorial Coliseum, Auburn University', address: '650 Biggio Drive, Auburn, AL 36849',
      arrive: 'Thu 12 PM CT', pickup: 'Sat 12 PM CT',
      parking: 'Overnight trip. Times are Central Time, one hour behind Greenville. Coach Weaver will share travel plans.',
      teams: ['D']
    },
    {
      name: 'ACTC Last Chance', date: '2027-02-20',
      venue: 'Wren Middle School', address: '1010 Wren School Road, Piedmont, SC 29673',
      arrive: '7:30 AM', pickup: '2:00 PM', day: { start: '07:30', end: '14:00' },
      parking: 'Park in the lot to the left of the cafeteria.',
      teams: ['D', 'W']
    }
  ]
};
