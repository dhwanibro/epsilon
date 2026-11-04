// Empty schedule - new users create their own workouts
export const workoutSchedule = [];

// App-provided workout templates - shown to all users
export const appTemplates = [
  {
    id: 'leg-day-1',
    name: 'Leg Day 1',
    type: 'Strength',
    intensity: 'High',
    description: 'Glute/hamstring-focused leg day',
    isAppTemplate: true,
    exercises: [
      { id: 1, name: 'Hip Thrust', sets: 3, reps: 10, weight: 110, notes: '' },
      { id: 2, name: 'Romanian Deadlift', sets: 3, reps: 10, weight: 50, notes: '' },
      { id: 3, name: 'Bulgarian Split Squat', sets: 3, reps: 10, weight: 20, notes: 'Per leg' },
      { id: 4, name: 'Glute Extension / Cable Kickbacks', sets: 3, reps: 12, weight: 0, notes: 'Swap between the two' }
    ]
  },
  {
    id: 'leg-day-2',
    name: 'Leg Day 2',
    type: 'Strength',
    intensity: 'High',
    description: 'Quad-focused leg day',
    isAppTemplate: true,
    exercises: [
      { id: 1, name: 'Squats', sets: 4, reps: 8, weight: 0, notes: '' },
      { id: 2, name: 'Leg Extension', sets: 3, reps: 12, weight: 0, notes: '' },
      { id: 3, name: 'Leg Curls', sets: 3, reps: 12, weight: 0, notes: '' },
      { id: 4, name: 'Step Ups', sets: 3, reps: 10, weight: 0, notes: 'Per leg' },
      { id: 5, name: 'Calf Raises', sets: 3, reps: 15, weight: 0, notes: '' }
    ]
  },
  {
    id: 'pull-day',
    name: 'Pull Day',
    type: 'Strength',
    intensity: 'High',
    description: 'Back and biceps',
    isAppTemplate: true,
    exercises: [
      { id: 1, name: 'Pull Ups', sets: 3, reps: 8, weight: 0, notes: '' },
      { id: 2, name: 'Single Arm Row', sets: 3, reps: 10, weight: 0, notes: 'Per side' },
      { id: 3, name: 'Lat Pulldown', sets: 3, reps: 10, weight: 0, notes: '' },
      { id: 4, name: 'Rear Delt Fly', sets: 3, reps: 15, weight: 0, notes: '' },
      { id: 5, name: 'Dumbbell Curls', sets: 3, reps: 12, weight: 0, notes: '' }
    ]
  },
  {
    id: 'push-day',
    name: 'Push Day',
    type: 'Strength',
    intensity: 'High',
    description: 'Chest, shoulders, and triceps',
    isAppTemplate: true,
    exercises: [
      { id: 1, name: 'Incline Dumbbell Press', sets: 4, reps: 10, weight: 0, notes: '3-4 sets x 8-12 reps' },
      { id: 2, name: 'Flat Dumbbell Press / Push-ups', sets: 3, reps: 12, weight: 0, notes: '2-3 sets x 10-12 reps' },
      { id: 3, name: 'Dumbbell Shoulder Press', sets: 3, reps: 9, weight: 0, notes: '3 sets x 8-10 reps' },
      { id: 4, name: 'Lateral Raises', sets: 4, reps: 15, weight: 0, notes: 'Most important — 4 sets x 12-15 reps' },
      { id: 5, name: 'Tricep Pushdowns', sets: 3, reps: 12, weight: 0, notes: '3 sets x 10-12 reps' },
      { id: 6, name: 'Overhead Tricep Extension', sets: 3, reps: 15, weight: 0, notes: '2-3 sets x 12-15 reps' }
    ]
  }
];

export const communityEvents = [
  {
    id: 1,
    title: 'Morning Coffee Run',
    sport: 'Running',
    date: 'Oct 15, 8:00 AM',
    location: 'Central Park',
    attendees: 12,
    maxAttendees: 20,
    entryFee: 'Free',
    image: '🏃'
  },
  {
    id: 2,
    title: 'Sunset Yoga Session',
    sport: 'Yoga',
    date: 'Oct 16, 6:30 PM',
    location: 'Beach Club Studio',
    attendees: 8,
    maxAttendees: 15,
    entryFee: '$15',
    image: '🧘'
  },
  {
    id: 3,
    title: 'Squash Tournament',
    sport: 'Squash',
    date: 'Oct 20, 10:00 AM',
    location: 'Elite Sports Complex',
    attendees: 24,
    maxAttendees: 32,
    entryFee: '$50',
    image: '🎾'
  }
];

export const friendsActivity = [
  { name: 'Sarah M.', activity: 'crushed leg day', time: '2h ago', mood: 4 },
  { name: 'James K.', activity: 'morning run - 5K', time: '5h ago', mood: 4 },
  { name: 'Alex Chen', activity: 'match play session', time: '1d ago', mood: 5 }
];

export const friendsScheduledEvents = [
  {
    id: 1,
    name: 'Sarah M.',
    activity: 'Morning Run',
    type: 'Running',
    date: 'Tomorrow',
    time: '7:00 AM',
    duration: '30 mins',
    intensity: 'Medium',
    attendees: ['You', 'Sarah M.'],
    maxAttendees: 5,
    joined: true,
    image: '🏃‍♀️'
  },
  {
    id: 2,
    name: 'James K.',
    activity: 'Gym Session - Upper Body',
    type: 'Strength',
    date: 'Tomorrow',
    time: '5:00 PM',
    duration: '60 mins',
    intensity: 'High',
    attendees: ['James K.'],
    maxAttendees: 8,
    joined: false,
    image: '💪'
  },
  {
    id: 3,
    name: 'Alex Chen',
    activity: 'Yoga & Stretching',
    type: 'Flexibility',
    date: 'Oct 16',
    time: '6:30 PM',
    duration: '45 mins',
    intensity: 'Low',
    attendees: ['Alex Chen', 'Sarah M.'],
    maxAttendees: 10,
    joined: false,
    image: '🧘'
  },
  {
    id: 4,
    name: 'Mike P.',
    activity: 'Cycling Adventure',
    type: 'Cardio',
    date: 'Oct 17',
    time: '9:00 AM',
    duration: '90 mins',
    intensity: 'High',
    attendees: ['Mike P.', 'James K.'],
    maxAttendees: 6,
    joined: false,
    image: '🚴'
  }
];
