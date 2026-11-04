// Strength training templates with detailed exercise data

export const strengthTemplates = [
  { 
    id: 'mentzer', 
    name: 'Mike Mentzer HIT', 
    desc: 'High intensity, low volume, 1 set to failure', 
    author: 'Mike Mentzer', 
    style: 'HIT',
    workouts: [
      {
        name: 'Upper Body Heavy',
        exercises: [
          { id: 1, name: 'Bench Press', sets: 1, reps: '6-8', notes: 'To absolute failure', restSeconds: 180 },
          { id: 2, name: 'Barbell Row', sets: 1, reps: '6-8', notes: 'To absolute failure', restSeconds: 180 },
          { id: 3, name: 'Overhead Press', sets: 1, reps: '6-8', notes: 'To absolute failure', restSeconds: 180 },
          { id: 4, name: 'Weighted Dips', sets: 1, reps: '6-10', notes: 'To absolute failure', restSeconds: 180 }
        ]
      },
      {
        name: 'Lower Body Heavy',
        exercises: [
          { id: 1, name: 'Squat', sets: 1, reps: '6-10', notes: 'To absolute failure', restSeconds: 240 },
          { id: 2, name: 'Deadlift', sets: 1, reps: '4-6', notes: 'To absolute failure', restSeconds: 240 },
          { id: 3, name: 'Leg Press', sets: 1, reps: '8-12', notes: 'To absolute failure', restSeconds: 180 }
        ]
      }
    ]
  },
  { 
    id: '5x5', 
    name: '5x5 StrongLifts', 
    desc: 'Classic compound lifts, linear progression', 
    author: 'StrongLifts', 
    style: 'Compound',
    workouts: [
      {
        name: 'Workout A',
        exercises: [
          { id: 1, name: 'Back Squat', sets: 5, reps: 5, notes: 'Linear progression', restSeconds: 180 },
          { id: 2, name: 'Bench Press', sets: 5, reps: 5, notes: 'Linear progression', restSeconds: 180 },
          { id: 3, name: 'Barbell Row', sets: 5, reps: 5, notes: 'Linear progression', restSeconds: 180 }
        ]
      },
      {
        name: 'Workout B',
        exercises: [
          { id: 1, name: 'Back Squat', sets: 5, reps: 5, notes: 'Linear progression', restSeconds: 180 },
          { id: 2, name: 'Overhead Press', sets: 5, reps: 5, notes: 'Linear progression', restSeconds: 180 },
          { id: 3, name: 'Deadlift', sets: 1, reps: 5, notes: 'Heavy single set', restSeconds: 240 }
        ]
      }
    ]
  },
  { 
    id: 'ppl', 
    name: 'Push/Pull/Legs', 
    desc: '6-day split, muscle group focus', 
    author: 'Traditional', 
    style: 'Split',
    workouts: [
      {
        name: 'Push Day',
        exercises: [
          { id: 1, name: 'Bench Press', sets: 4, reps: '8-10', restSeconds: 120 },
          { id: 2, name: 'Overhead Press', sets: 3, reps: '8-12', restSeconds: 90 },
          { id: 3, name: 'Incline Dumbbell Press', sets: 3, reps: '10-12', restSeconds: 90 },
          { id: 4, name: 'Lateral Raises', sets: 3, reps: '12-15', restSeconds: 60 },
          { id: 5, name: 'Tricep Dips', sets: 3, reps: '10-12', restSeconds: 90 },
          { id: 6, name: 'Overhead Tricep Extension', sets: 3, reps: '12-15', restSeconds: 60 }
        ]
      },
      {
        name: 'Pull Day',
        exercises: [
          { id: 1, name: 'Deadlift', sets: 3, reps: '5-8', notes: 'Heavy compound', restSeconds: 180 },
          { id: 2, name: 'Pull-ups', sets: 4, reps: '8-12', notes: 'Add weight if needed', restSeconds: 120 },
          { id: 3, name: 'Barbell Row', sets: 4, reps: '8-10', restSeconds: 120 },
          { id: 4, name: 'Face Pulls', sets: 3, reps: '15-20', restSeconds: 60 },
          { id: 5, name: 'Barbell Curl', sets: 3, reps: '10-12', restSeconds: 90 },
          { id: 6, name: 'Hammer Curl', sets: 3, reps: '12-15', restSeconds: 60 }
        ]
      },
      {
        name: 'Leg Day',
        exercises: [
          { id: 1, name: 'Back Squat', sets: 4, reps: '8-10', restSeconds: 180 },
          { id: 2, name: 'Romanian Deadlift', sets: 3, reps: '10-12', restSeconds: 120 },
          { id: 3, name: 'Leg Press', sets: 3, reps: '12-15', restSeconds: 120 },
          { id: 4, name: 'Leg Curl', sets: 3, reps: '12-15', restSeconds: 90 },
          { id: 5, name: 'Calf Raises', sets: 4, reps: '15-20', restSeconds: 60 },
          { id: 6, name: 'Ab Wheel Rollouts', sets: 3, reps: '10-15', restSeconds: 90 }
        ]
      }
    ]
  },
  { 
    id: 'upper_lower', 
    name: 'Upper/Lower Split', 
    desc: '4-day program, balanced approach', 
    author: 'Traditional', 
    style: 'Split',
    workouts: [
      {
        name: 'Upper Body',
        exercises: [
          { id: 1, name: 'Bench Press', sets: 4, reps: '6-8', restSeconds: 150 },
          { id: 2, name: 'Barbell Row', sets: 4, reps: '6-8', restSeconds: 150 },
          { id: 3, name: 'Overhead Press', sets: 3, reps: '8-10', restSeconds: 120 },
          { id: 4, name: 'Pull-ups', sets: 3, reps: '8-12', restSeconds: 120 },
          { id: 5, name: 'Dips', sets: 3, reps: '10-12', restSeconds: 90 },
          { id: 6, name: 'Barbell Curl', sets: 3, reps: '10-12', restSeconds: 90 }
        ]
      },
      {
        name: 'Lower Body',
        exercises: [
          { id: 1, name: 'Squat', sets: 4, reps: '6-8', restSeconds: 180 },
          { id: 2, name: 'Romanian Deadlift', sets: 3, reps: '8-10', restSeconds: 150 },
          { id: 3, name: 'Leg Press', sets: 3, reps: '10-12', restSeconds: 120 },
          { id: 4, name: 'Leg Curl', sets: 3, reps: '12-15', restSeconds: 90 },
          { id: 5, name: 'Bulgarian Split Squat', sets: 3, reps: '10-12', notes: 'Each leg', restSeconds: 90 },
          { id: 6, name: 'Calf Raises', sets: 4, reps: '15-20', restSeconds: 60 }
        ]
      }
    ]
  },
  { 
    id: 'custom', 
    name: 'Custom Program', 
    desc: 'Build your own routine', 
    author: 'You', 
    style: 'Custom',
    workouts: [
      {
        name: 'Custom Workout',
        exercises: [] // User builds this themselves
      }
    ]
  }
];

// Celebrity strength templates (Pro feature)
export const celebrityStrengthTemplates = [
  {
    id: 'janhvi-pilates',
    name: 'Janhvi Kapoor\'s Pilates Routine',
    desc: 'Bollywood star\'s complete body conditioning program',
    author: 'Janhvi Kapoor',
    style: 'Pilates/Flexibility',
    isPro: true,
    workouts: [
      {
        name: 'Full Body Pilates',
        exercises: [
          { id: 1, name: 'Hundred', sets: 1, reps: '100 pulses', notes: 'Core activation', restSeconds: 30 },
          { id: 2, name: 'Roll Up', sets: 3, reps: '10', notes: 'Spine articulation', restSeconds: 30 },
          { id: 3, name: 'Single Leg Circle', sets: 2, reps: '10', notes: 'Each leg', restSeconds: 20 },
          { id: 4, name: 'Rolling Like a Ball', sets: 3, reps: '10', notes: 'Control', restSeconds: 30 },
          { id: 5, name: 'Single Leg Stretch', sets: 3, reps: '20', notes: 'Alternating', restSeconds: 30 }
        ]
      },
      {
        name: 'Core Stability',
        exercises: [
          { id: 1, name: 'Plank Hold', sets: 3, reps: '60 sec', restSeconds: 45 },
          { id: 2, name: 'Side Plank', sets: 2, reps: '45 sec', notes: 'Each side', restSeconds: 30 },
          { id: 3, name: 'Teaser', sets: 3, reps: '10', restSeconds: 40 },
          { id: 4, name: 'Leg Pull Front', sets: 3, reps: '10', restSeconds: 40 },
          { id: 5, name: 'Swimming', sets: 3, reps: '30 sec', restSeconds: 30 }
        ]
      }
    ]
  },
  {
    id: 'virat-cricket',
    name: 'Virat Kohli\'s Cricket Conditioning',
    desc: 'Elite cricket athlete\'s strength and agility program',
    author: 'Virat Kohli',
    style: 'Athletic Performance',
    isPro: true,
    workouts: [
      {
        name: 'Power & Explosiveness',
        exercises: [
          { id: 1, name: 'Box Jumps', sets: 4, reps: '8', notes: 'Maximum height', restSeconds: 120 },
          { id: 2, name: 'Medicine Ball Slams', sets: 4, reps: '12', notes: 'Explosive', restSeconds: 90 },
          { id: 3, name: 'Battle Ropes', sets: 3, reps: '30 sec', notes: 'Max intensity', restSeconds: 60 },
          { id: 4, name: 'Sled Push', sets: 4, reps: '20m', notes: 'Heavy load', restSeconds: 120 },
          { id: 5, name: 'Agility Ladder Drills', sets: 3, reps: '5 patterns', notes: 'Speed focus', restSeconds: 60 }
        ]
      },
      {
        name: 'Strength Training',
        exercises: [
          { id: 1, name: 'Back Squat', sets: 4, reps: '6-8', restSeconds: 180 },
          { id: 2, name: 'Deadlift', sets: 3, reps: '5-6', restSeconds: 180 },
          { id: 3, name: 'Bench Press', sets: 4, reps: '8-10', restSeconds: 150 },
          { id: 4, name: 'Pull Ups', sets: 3, reps: '10-12', restSeconds: 120 },
          { id: 5, name: 'Core Circuit', sets: 3, reps: '60 sec', notes: 'Various exercises', restSeconds: 90 }
        ]
      }
    ]
  },
  {
    id: 'deepika-training',
    name: 'Deepika Padukone\'s Training Split',
    desc: 'Actress\'s balanced strength and cardio routine',
    author: 'Deepika Padukone',
    style: 'Balanced Fitness',
    isPro: true,
    workouts: [
      {
        name: 'Upper Body Sculpting',
        exercises: [
          { id: 1, name: 'Push Ups', sets: 3, reps: '15-20', notes: 'Various angles', restSeconds: 90 },
          { id: 2, name: 'Dumbbell Press', sets: 3, reps: '12-15', restSeconds: 90 },
          { id: 3, name: 'Lateral Raises', sets: 3, reps: '15', restSeconds: 60 },
          { id: 4, name: 'Tricep Dips', sets: 3, reps: '12-15', restSeconds: 75 },
          { id: 5, name: 'Cable Rows', sets: 3, reps: '15', restSeconds: 75 }
        ]
      },
      {
        name: 'Lower Body Power',
        exercises: [
          { id: 1, name: 'Bulgarian Split Squats', sets: 3, reps: '12', notes: 'Each leg', restSeconds: 90 },
          { id: 2, name: 'Walking Lunges', sets: 3, reps: '20', notes: 'Total steps', restSeconds: 90 },
          { id: 3, name: 'Hip Thrusts', sets: 4, reps: '15', restSeconds: 90 },
          { id: 4, name: 'Leg Press', sets: 3, reps: '15', restSeconds: 90 },
          { id: 5, name: 'Calf Raises', sets: 4, reps: '20', restSeconds: 60 }
        ]
      },
      {
        name: 'Cardio & Core',
        exercises: [
          { id: 1, name: 'HIIT Intervals', sets: 8, reps: '30 sec on / 30 sec off', restSeconds: 0 },
          { id: 2, name: 'Mountain Climbers', sets: 4, reps: '20', restSeconds: 45 },
          { id: 3, name: 'Plank Hold', sets: 3, reps: '60 sec', restSeconds: 45 },
          { id: 4, name: 'Russian Twists', sets: 3, reps: '40', notes: 'Total', restSeconds: 45 },
          { id: 5, name: 'Bicycle Crunches', sets: 3, reps: '30', notes: 'Total', restSeconds: 45 }
        ]
      }
    ]
  },
  {
    id: 'ranveer-functional',
    name: 'Ranveer Singh\'s Functional Training',
    desc: 'High-intensity functional fitness for film roles',
    author: 'Ranveer Singh',
    style: 'Functional/HIIT',
    isPro: true,
    workouts: [
      {
        name: 'Full Body Functional',
        exercises: [
          { id: 1, name: 'Kettlebell Swings', sets: 4, reps: '20', notes: 'Explosive hips', restSeconds: 90 },
          { id: 2, name: 'Burpees', sets: 4, reps: '15', restSeconds: 90 },
          { id: 3, name: 'Turkish Get-Ups', sets: 3, reps: '5', notes: 'Each side', restSeconds: 120 },
          { id: 4, name: 'Farmer\'s Walks', sets: 4, reps: '40m', notes: 'Heavy load', restSeconds: 90 },
          { id: 5, name: 'Box Jumps', sets: 4, reps: '12', restSeconds: 90 }
        ]
      },
      {
        name: 'Combat Conditioning',
        exercises: [
          { id: 1, name: 'Shadow Boxing', sets: 5, reps: '3 min', notes: 'High intensity', restSeconds: 60 },
          { id: 2, name: 'Heavy Bag Work', sets: 4, reps: '2 min', notes: 'Power punches', restSeconds: 90 },
          { id: 3, name: 'Medicine Ball Throws', sets: 4, reps: '15', notes: 'Explosive', restSeconds: 75 },
          { id: 4, name: 'Battle Ropes', sets: 3, reps: '45 sec', notes: 'Max effort', restSeconds: 60 },
          { id: 5, name: 'Jump Rope', sets: 4, reps: '2 min', notes: 'Double unders', restSeconds: 60 }
        ]
      }
    ]
  }
];

// Combined list of all strength templates
export const allStrengthTemplates = [
  ...strengthTemplates,
  ...celebrityStrengthTemplates
];

// Helper function to get workout by template ID and workout index
export const getWorkoutFromTemplate = (templateId, workoutIndex = 0) => {
  const template = allStrengthTemplates.find(t => t.id === templateId);
  if (!template || !template.workouts) return null;
  
  return template.workouts[workoutIndex] || template.workouts[0];
};

// Helper to get all workouts for a template
export const getAllWorkoutsForTemplate = (templateId) => {
  const template = allStrengthTemplates.find(t => t.id === templateId);
  return template?.workouts || [];
};
