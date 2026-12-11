/* EDIT THIS FILE to update the site.
   It is public: only what a parent needs to get their student to an event.
   No fees, invoices, registration status, student names or phone numbers. */
window.CLUB = {
  name: 'GMC Robotics',
  school: 'Greer Middle College Charter High School',
  timeZone: 'America/New_York',
  contact: { name: 'Coach Weaver', email: 'bweaver@greermiddlecollege.org' },
  food: 'Students bring their own food and drinks. Parents can buy food, snacks or drinks for the team and earn Blazer Barter parent service hours ($10 = 1 hour).',

  /* The night-before packing checklist, shown for every event.
     {arrive}, {pickup}, {venue} and {notebook} fill in from the event.
     only: 'overnight' shows a group for multi-day events only. */
  checklist: [
    { group: 'Robot', items: [
      'Fits inside 18 × 18 × 18 in at the start',
      'Both sets of license plates, red and blue',
      'Every V5 battery charged',
      'Controller charged and paired with the robot',
      'Checked against the Robot Inspection Sheet'
    ] },
    { group: 'Code and tools', items: [
      'Final driver and coding programs on the robot brain',
      'Laptop, charger and USB cable, code backed up',
      'Battery charger and an extension cord',
      'Tool kit: hex keys, wrenches, screwdriver',
      'Spares: screws, nuts, zip ties, a motor and cables'
    ] },
    { group: 'Judging', only: 'judging', items: [
      'Engineering notebook submitted{notebook}',
      'Interview practiced, with every student speaking'
    ] },
    { group: 'Student', items: [
      'Eye protection for drivers (glasses count)',
      'Food, snacks and a water bottle',
      'Phone and charger',
      'A jacket or layers and comfortable shoes',
      'RECF release form done this season'
    ] },
    { group: 'Overnight', only: 'overnight', items: [
      'Clothes for each day and toiletries',
      'Medications and a copy of the insurance card',
      'Money for meals'
    ] },
    { group: 'Getting there', items: [
      'Alarm set to arrive by {arrive} at {venue}',
      'Ride home planned for about {pickup}'
    ] }
  ],

  // id is used in links, like coachw.club/bots/#robros
  teams: [
    { id: 'robros', code: 'S', name: 'Robros', number: '95059S' },
    { id: 'wubba-duckies', code: 'D', name: 'Wubba Duckies', number: '95059D' },
    { id: 'hyper-focus', code: 'W', name: 'Hyper Focus', number: '95059W' }
  ],

  /* One entry per event. teams lists the team codes going (D, S, W).
     arrive and pickup are what parents see. day sets the calendar entry (24-hour time).
     Leave day out for multi-day events: they are saved as all-day events.
     Events drop off the site the day after they end.
     schedule (optional) is the host's agenda, shown behind "Full schedule": [time, what happens].
     For multi-day events, start each day with ['day', 'Thu, Feb 18'].
     notes (optional) are short host updates shown on the event. livestream (optional) is a link families can watch.
     judging: false hides the Judging group in the packing checklist.
     qualifyOnly: true marks a championship teams must qualify for. qualified lists the codes
     of teams that have qualified, like ['S']. Each team's page shows its own status. */
  events: [
    {
      name: 'Mann Winter Qualifier', date: '2026-12-12',
      venue: 'JL Mann High School', address: '160 Fairforest Way, Greenville, SC 29607',
      arrive: '7:30 AM', pickup: '4:30 PM', day: { start: '07:30', end: '16:30' },
      parking: 'Park in the student lot or the main front lot. Enter at the main entrance.',
      teams: ['S', 'W'], judging: false,
      notes: [
        'No judging at this event (RECFevents.com listed it by mistake).',
        'Matches start on a 5-minute cycle and will speed up during the day. Watch the match queue, not the clock.'
      ],
      livestream: 'https://www.youtube.com/@mannrobotics/streams',
      schedule: [
        ['7:30 AM', 'Doors open and check-in. Inspection opens as soon as possible'],
        ['8:30 AM', 'Solo runs, until 10:15'],
        ['10:20 AM', 'Driver meeting'],
        ['10:30 AM', 'Qualification matches, until 2:00'],
        ['12:30 PM', 'Brief lunch break'],
        ['4:30 PM', 'Event closes. Awards']
      ]
    },
    {
      name: 'PCCTC Winter Qualifier', date: '2027-01-16',
      venue: 'Pickens County Career and Technology Center', address: '990 Chastain Rd, Liberty, SC 29657',
      arrive: '7:30 AM', pickup: '3:30 PM', day: { start: '07:30', end: '15:30' },
      parking: 'Use the second entrance by the PCCTC sign and park in the back lot on the left. Not the bus loop or the car loop.',
      notebook: 'Mon, Jan 11',
      teams: ['D', 'S', 'W'],
      schedule: [
        ['7:30 AM', 'Doors open. Inspections until 8:30'],
        ['8:45 AM', 'Drivers meeting'],
        ['9:00 AM', 'Solo and qualification matches'],
        ['12:00 PM', 'Lunch, until 12:30'],
        ['12:30 PM', 'Alliance selection'],
        ['1:00 PM', 'Alliance matches, until 3:00'],
        ['3:30 PM', 'Awards']
      ]
    },
    {
      name: 'Sparks Winter Qualifier', date: '2027-01-30',
      venue: 'Pickens Middle School', address: '140 Torch Lane, Pickens, SC 29671',
      arrive: '7:30 AM', pickup: '3:00 PM', day: { start: '07:30', end: '15:00' },
      parking: 'Park behind the school. The Main St entrance is for buses.',
      teams: ['S', 'W'],
      schedule: [
        ['7:30 AM', 'Doors open. Registration'],
        ['7:45 AM', 'Inspection begins'],
        ['8:45 AM', 'Drivers meeting, once inspections finish'],
        ['9:00 AM', 'Matches and solo events'],
        ['12:00 PM', 'Lunch, until 12:30'],
        ['1:00 PM', 'Alliance selection'],
        ['1:30 PM', 'Alliance matches begin'],
        ['3:00 PM', 'Awards']
      ]
    },
    {
      name: 'SCORE Showdown at Auburn University', date: '2027-02-18', endDate: '2027-02-20',
      venue: 'Beard-Eaves Memorial Coliseum, Auburn University', address: '650 Biggio Drive, Auburn, AL 36849',
      arrive: 'Thu 12 PM CT', pickup: 'Sat 12 PM CT',
      parking: 'Overnight trip. Times are Central Time, one hour behind Greenville. Coach Weaver will share travel plans.',
      teams: ['D'],
      schedule: [
        ['day', 'Thu, Feb 18 (Central Time)'],
        ['12:00 PM', 'Doors open. Registration until 1:00, inspection until 2:00'],
        ['2:00 PM', 'Opening ceremony and meeting'],
        ['3:00 PM', 'Qualification matches and solo fields, until 8:00'],
        ['8:00 PM', 'Pits close'],
        ['day', 'Fri, Feb 19'],
        ['12:30 PM', 'Pits open. Judges interview until 2:00'],
        ['2:00 PM', 'Qualification matches, solo and practice fields, until 6:30'],
        ['6:30 PM', 'Alliance selection'],
        ['7:15 PM', 'Pits close'],
        ['day', 'Sat, Feb 20'],
        ['9:00 AM', 'Pits open'],
        ['9:30 AM', 'Elimination matches, until noon'],
        ['12:00 PM', 'Awards, until 12:30']
      ]
    },
    {
      name: 'ACTC Last Chance', date: '2027-02-20',
      venue: 'Wren Middle School', address: '1010 Wren School Road, Piedmont, SC 29673',
      arrive: '7:30 AM', pickup: '2:00 PM', day: { start: '07:30', end: '14:00' },
      parking: 'Park in the lot to the left of the cafeteria.',
      teams: ['D', 'W']
    },
    {
      name: 'SC Achieve State Championship', date: '2027-03-05', endDate: '2027-03-06',
      venue: 'River Bluff High School', address: '320 Corley Mill Road, Lexington, SC 29072',
      arrive: 'Fri 4:15 PM', pickup: 'Sat 5:45 PM',
      parking: 'Cars use entrance A and come in through door 2. Please don’t arrive before 4:15 on Friday: traffic on Corley Mill is heavy after school lets out.',
      notebook: 'Wed, Mar 3, 11:59 PM',
      teams: ['D', 'S', 'W'], qualifyOnly: true, qualified: [],
      schedule: [
        ['day', 'Fri, Mar 5'],
        ['4:15 PM', 'Doors open'],
        ['4:30 PM', 'Registration and inspections'],
        ['5:15 PM', 'Solo matches open. Judges interviews until 7:15'],
        ['8:00 PM', 'Solo matches close'],
        ['day', 'Sat, Mar 6'],
        ['8:00 AM', 'Doors open'],
        ['8:30 AM', 'Opening ceremony, senior recognition, drivers meeting'],
        ['9:00 AM', 'Solo matches, until 9:50'],
        ['10:00 AM', 'Qualification matches start'],
        ['12:30 PM', 'Lunch'],
        ['1:00 PM', 'Qualification matches resume, until 2:30'],
        ['3:00 PM', 'Alliance selection'],
        ['3:30 PM', 'Elimination matches, until 4:45'],
        ['5:00 PM', 'Awards ceremony'],
        ['5:45 PM', 'Doors close']
      ]
    },
    {
      name: 'RECF World Championship', date: '2027-04-25', endDate: '2027-04-28',
      venue: 'St. Louis, Missouri', address: 'St. Louis, MO',
      arrive: 'TBA', pickup: 'TBA',
      parking: 'High school division. Overnight trip. The venue, times and travel plans come with an invitation.',
      teams: ['D', 'S', 'W'], qualifyOnly: true, qualified: []
    }
  ]
};
