// Celebrity workout templates - Pro feature
export const celebrityTemplates = {
  strength: [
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
          exercises: ['Hundred', 'Roll Up', 'Single Leg Circle', 'Rolling Like a Ball', 'Single Leg Stretch'],
          duration: 45
        },
        {
          name: 'Core Stability',
          exercises: ['Plank Variations', 'Side Plank', 'Teaser', 'Leg Pull Front', 'Swimming'],
          duration: 30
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
          exercises: ['Box Jumps', 'Medicine Ball Slams', 'Battle Ropes', 'Sled Pushes', 'Agility Ladder'],
          duration: 50
        },
        {
          name: 'Strength Training',
          exercises: ['Back Squat', 'Deadlift', 'Bench Press', 'Pull Ups', 'Core Circuit'],
          duration: 60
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
          exercises: ['Push Ups', 'Dumbbell Press', 'Lateral Raises', 'Tricep Dips', 'Cable Rows'],
          duration: 45
        },
        {
          name: 'Lower Body Power',
          exercises: ['Bulgarian Split Squats', 'Lunges', 'Hip Thrusts', 'Leg Press', 'Calf Raises'],
          duration: 45
        },
        {
          name: 'Cardio & Core',
          exercises: ['HIIT Intervals', 'Mountain Climbers', 'Plank Hold', 'Russian Twists', 'Bicycle Crunches'],
          duration: 30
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
          exercises: ['Kettlebell Swings', 'Burpees', 'Turkish Get-Ups', 'Farmer\'s Walks', 'Box Jumps'],
          duration: 40
        },
        {
          name: 'Combat Conditioning',
          exercises: ['Shadow Boxing', 'Heavy Bag Work', 'Medicine Ball Throws', 'Battle Ropes', 'Jump Rope'],
          duration: 35
        }
      ]
    }
  ],
  tennis: [
    {
      id: 'sania-tennis',
      name: 'Sania Mirza\'s Tennis Prep',
      desc: 'Professional tennis training and conditioning',
      author: 'Sania Mirza',
      style: 'Tennis Performance',
      isPro: true,
      workouts: [
        {
          name: 'Court Movement',
          exercises: ['Ladder Drills', 'Cone Sprints', 'Lateral Shuffles', 'Quick Feet', 'Reaction Ball'],
          duration: 40
        },
        {
          name: 'Serve Power',
          exercises: ['Medicine Ball Rotations', 'Cable Woodchops', 'Overhead Press', 'Core Rotations'],
          duration: 30
        }
      ]
    }
  ],
  yoga: [
    {
      id: 'shilpa-yoga',
      name: 'Shilpa Shetty\'s Yoga Flow',
      desc: 'Wellness and flexibility-focused yoga practice',
      author: 'Shilpa Shetty',
      style: 'Yoga/Wellness',
      isPro: true,
      workouts: [
        {
          name: 'Power Yoga',
          exercises: ['Sun Salutation A', 'Warrior Sequence', 'Balancing Poses', 'Core Strengthening', 'Inversions'],
          duration: 60
        },
        {
          name: 'Flexibility & Recovery',
          exercises: ['Yin Yoga', 'Deep Stretching', 'Hip Openers', 'Shoulder Mobility', 'Meditation'],
          duration: 45
        }
      ]
    }
  ]
};

// Helper function to get all celebrity templates
export const getAllCelebrityTemplates = () => {
  const allTemplates = [];
  Object.keys(celebrityTemplates).forEach(category => {
    allTemplates.push(...celebrityTemplates[category]);
  });
  return allTemplates;
};

// Helper function to get celebrity templates for a specific sport
export const getCelebrityTemplatesForSport = (sport) => {
  const sportKey = sport.toLowerCase().replace(/ /g, '-');
  
  // Map sports to template categories
  const sportMapping = {
    'tennis': 'tennis',
    'yoga': 'yoga',
    'strength-training-only': 'strength'
  };
  
  const category = sportMapping[sportKey] || 'strength';
  return celebrityTemplates[category] || [];
};
