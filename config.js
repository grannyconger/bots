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
     out lists team codes that dropped out, so their page says so on the day.
     roster and matches (optional) power the event-day view: on the event's date, a team that is
     going sees its matches, the full match list and the teams there.
     qualifyOnly: true marks a championship teams must qualify for. qualified lists the codes
     of teams that have qualified, like ['S']. Each team's page shows its own status. */
  events: [
    {
      name: 'Mann Winter Qualifier', date: '2026-12-12',
      venue: 'JL Mann High School', address: '160 Fairforest Way, Greenville, SC 29607',
      arrive: '7:30 AM', pickup: '4:30 PM', day: { start: '07:30', end: '16:30' },
      parking: 'Park in the student lot or the main front lot. Enter at the main entrance.',
      teams: ['W'], judging: false,
      out: ['S'],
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
        ['1:00 PM', 'Qualification matches resume, until 2:00'],
        ['4:30 PM', 'Event closes. Awards']
      ],
      // From the host's registered team list: number, name, organization.
      roster: [
        ['13940A', 'The Rapid Raptors', 'CTE Innovation Center'],
        ['13940B', 'The Raging Raptors', 'CTE Innovation Center'],
        ['13940C', 'The Cheese Weasels', 'CTE Innovation Center'],
        ['3796B', 'Birds Aren’t Real', 'Mann Robotics'],
        ['3796D', 'Dinoco', 'Mann Robotics'],
        ['3796F', 'Pay Respects', 'Mann Robotics'],
        ['3796H', 'Hooligans', 'Mann Robotics'],
        ['3796K', 'Roomba', 'Mann Robotics'],
        ['65162A', 'Déjà Vu', 'Bob Jones Academy'],
        ['65162B', 'Cohesion', 'Bob Jones Academy'],
        ['65162C', 'Antares', 'Bob Jones Academy'],
        ['7447A', 'Antithesis', 'Team 7447'],
        ['7447B', 'Blind as a Bat', 'Team 7447'],
        ['7447C', 'Corruption', 'Team 7447'],
        ['7447G', 'The Dysfunctional', 'Team 7447'],
        ['7447J', 'The Blue J’s', 'Team 7447'],
        ['79184A', 'Team Garfield', 'Greenville Senior High'],
        ['79184C', 'EFISHency', 'Greenville Senior High'],
        ['86400M', 'MetalHeads', 'Wade Hampton High'],
        ['95059S', 'Robros', 'Greer Middle College'],
        ['95059W', 'Hyper Focus', 'Greer Middle College']
      ],
      // The host's match list, pasted in its own column order: match, time, field, Red 1, Red 2, Blue 1, Blue 2.
      matches: [
        ['Q1', '10:30 AM', 1, '13940C', '7447G', '3796F', '79184C'],
        ['Q2', '10:35 AM', 2, '3796B', '95059W', '65162B', '7447C'],
        ['Q3', '10:40 AM', 1, '3796H', '65162A', '13940B', '7447J'],
        ['Q4', '10:45 AM', 2, '3796K', '79184A', '7447A', '7447B'],
        ['Q5', '10:50 AM', 1, '3796D', '65162C', '13940A', '86400M'],
        ['Q6', '10:55 AM', 2, '3796F', '3796H', '13940C', '7447C'],
        ['Q7', '11:00 AM', 1, '13940B', '3796B', '7447G', '79184A'],
        ['Q8', '11:05 AM', 2, '65162C', '7447J', '65162B', '7447A'],
        ['Q9', '11:10 AM', 1, '3796K', '65162A', '3796D', '95059W'],
        ['Q10', '11:15 AM', 2, '13940A', '7447B', '79184C', '86400M'],
        ['Q11', '11:20 AM', 1, '3796B', '7447J', '13940C', '65162C'],
        ['Q12', '11:25 AM', 2, '3796D', '3796F', '13940B', '7447A'],
        ['Q13', '11:30 AM', 1, '65162A', '79184A', '65162B', '79184C'],
        ['Q14', '11:35 AM', 2, '7447B', '7447G', '3796H', '95059W'],
        ['Q15', '11:40 AM', 1, '3796K', '7447C', '13940A', '86400M'],
        ['Q16', '11:45 AM', 2, '3796D', '65162B', '13940B', '13940C'],
        ['Q17', '11:50 AM', 1, '65162A', '7447G', '3796B', '7447A'],
        ['Q18', '11:55 AM', 2, '3796H', '3796K', '65162C', '79184C'],
        ['Q19', '12:00 PM', 1, '3796F', '79184A', '7447J', '86400M'],
        ['Q20', '12:05 PM', 2, '13940A', '95059W', '7447B', '7447C'],
        ['Q21', '12:10 PM', 1, '3796H', '65162B', '3796K', '7447G'],
        ['Q22', '12:15 PM', 2, '65162A', '86400M', '13940C', '7447A'],
        ['Q23', '12:20 PM', 1, '13940B', '79184C', '7447C', '7447J'],
        ['Q24', '12:25 PM', 2, '3796F', '7447B', '3796B', '65162C'],
        ['Q25', '1:00 PM', 1, '13940A', '79184A', '3796D', '95059W'],
        ['Q26', '1:05 PM', 2, '7447C', '7447G', '7447A', '7447J'],
        ['Q27', '1:10 PM', 1, '65162B', '86400M', '13940B', '7447B'],
        ['Q28', '1:15 PM', 2, '65162C', '95059W', '3796F', '65162A'],
        ['Q29', '1:20 PM', 1, '13940A', '3796B', '13940C', '3796H'],
        ['Q30', '1:25 PM', 2, '3796D', '79184C', '3796K', '79184A'],
        ['Q31', '1:30 PM', 1, '3796F', '65162B', '13940A', '7447J'],
        ['Q32', '1:35 PM', 2, '65162C', '7447G', '7447C', '86400M'],
        ['Q33', '1:40 PM', 1, '3796H', '79184A', '7447A', '95059W'],
        ['Q34', '1:45 PM', 2, '13940C', '3796K', '13940B', '7447B'],
        ['Q35', '1:50 PM', 1, '3796B', '3796D', '65162A', '79184C']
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
