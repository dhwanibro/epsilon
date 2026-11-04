// Sport-specific training templates
export const sportTemplates = {
  'Squash': [
    { id: 'squash-1', name: 'Court Movement & Explosiveness', desc: 'Focus on lateral movement and quick bursts', difficulty: 'intermediate' },
    { id: 'squash-2', name: 'Endurance & Pace Control', desc: 'Build stamina for long rallies', difficulty: 'intermediate' },
    { id: 'squash-3', name: 'Advanced Match Simulation', desc: 'Game-like scenarios and strategy', difficulty: 'advanced' }
  ],
  'Tennis': [
    { id: 'tennis-novak', name: 'Novak Djokovic Training Protocol', desc: 'Elite flexibility, mental resilience, and match endurance', difficulty: 'advanced', featured: true, isPaid: true },
    { id: 'tennis-1', name: 'Serve & Volley Mastery', desc: 'Improve service power and net play', difficulty: 'intermediate' },
    { id: 'tennis-2', name: 'Baseline Consistency', desc: 'Strong groundstrokes and court positioning', difficulty: 'beginner' },
    { id: 'tennis-3', name: 'Tournament Preparation', desc: 'Match-fitness and mental toughness', difficulty: 'advanced' }
  ],
  'Running': [
    { id: 'running-1', name: 'Distance Building', desc: 'Increase aerobic base and endurance', difficulty: 'beginner' },
    { id: 'running-2', name: 'Speed Work & Intervals', desc: 'VO2 max development and pace improvement', difficulty: 'intermediate' },
    { id: 'running-3', name: 'Marathon Training', desc: 'Structured 16-week marathon program', difficulty: 'advanced' }
  ],
  'Swimming': [
    { id: 'swim-1', name: 'Stroke Technique', desc: 'Perfect your swimming form', difficulty: 'beginner' },
    { id: 'swim-2', name: 'Endurance Sets', desc: 'Build aerobic capacity and distance', difficulty: 'intermediate' },
    { id: 'swim-3', name: 'Competitive Training', desc: 'Race-specific training and tapering', difficulty: 'advanced' }
  ],
  'Cycling': [
    { id: 'cycling-1', name: 'Road Bike Fundamentals', desc: 'Build cycling fitness and efficiency', difficulty: 'beginner' },
    { id: 'cycling-2', name: 'Climbing & Power', desc: 'Develop hills and sprint power', difficulty: 'intermediate' },
    { id: 'cycling-3', name: 'Century Ride Prep', desc: 'Long-distance endurance training', difficulty: 'advanced' }
  ],
  'CrossFit': [
    { id: 'cf-1', name: 'Functional Fitness Basics', desc: 'Learn fundamental movement patterns', difficulty: 'beginner' },
    { id: 'cf-2', name: 'Strength & Conditioning', desc: 'Build functional strength and power', difficulty: 'intermediate' },
    { id: 'cf-3', name: 'Competition Prep', desc: 'Advanced WOD training and competition readiness', difficulty: 'advanced' }
  ],
  'Basketball': [
    { id: 'bb-pro', name: 'Professional Training Regimen', desc: 'NBA-style conditioning, shooting, and game IQ development', difficulty: 'advanced', featured: true, isPaid: true },
    { id: 'bb-1', name: 'Ball Handling & Court Sense', desc: 'Dribbling, passing, and positioning', difficulty: 'beginner' },
    { id: 'bb-2', name: 'Shooting Accuracy', desc: 'Consistent shooting form and range', difficulty: 'intermediate' },
    { id: 'bb-3', name: 'Competitive Team Training', desc: 'Full-court play and match strategies', difficulty: 'advanced' }
  ],
  'Boxing': [
    { id: 'box-1', name: 'Fundamental Skills', desc: 'Stance, footwork, and basic combinations', difficulty: 'beginner' },
    { id: 'box-2', name: 'Technique & Power', desc: 'Advanced combinations and power development', difficulty: 'intermediate' },
    { id: 'box-3', name: 'Fight Preparation', desc: 'Match preparation and sparring focus', difficulty: 'advanced' }
  ],
  'Climbing': [
    { id: 'climb-1', name: 'Beginner Fundamentals', desc: 'Learn climbing basics and safety', difficulty: 'beginner' },
    { id: 'climb-2', name: 'Strength & Technique', desc: 'Improve climbing grades and efficiency', difficulty: 'intermediate' },
    { id: 'climb-3', name: 'Advanced Sport Climbing', desc: 'Challenging routes and competition prep', difficulty: 'advanced' }
  ],
  'Martial Arts': [
    { id: 'ma-1', name: 'Technique Fundamentals', desc: 'Basic forms and techniques', difficulty: 'beginner' },
    { id: 'ma-2', name: 'Sparring Development', desc: 'Combat skills and strategy', difficulty: 'intermediate' },
    { id: 'ma-3', name: 'Tournament Competition', desc: 'Advanced competition preparation', difficulty: 'advanced' }
  ]
};

// Strength training templates (Mike Mentzer style and others)
export const strengthTemplates = [
  { 
    id: 'hdt', 
    name: 'Heavy Duty Training', 
    desc: 'Mike Mentzer\'s high-intensity, low-volume approach - 1-2 intense sets per exercise',
    author: 'Mike Mentzer',
    style: 'High Intensity',
    featured: true,
    isPaid: true
  },
  { 
    id: 'ppl', 
    name: 'Push/Pull/Legs', 
    desc: 'Classic 6-day split - Push (chest, shoulders, triceps), Pull (back, biceps), Legs',
    author: 'General',
    style: 'Volume-Based'
  },
  { 
    id: 'upper_lower', 
    name: 'Upper/Lower Split', 
    desc: '4-day split alternating upper body and lower body days',
    author: 'General',
    style: 'Balanced'
  },
  { 
    id: 'fullbody', 
    name: 'Full Body 3x', 
    desc: '3 days per week, hitting all muscle groups each session',
    author: 'General',
    style: 'Compound-Focused'
  },
  { 
    id: 'mentzer_mass', 
    name: 'Mentzer\'s Mass Building', 
    desc: 'Heavy Duty principles applied for muscle growth - intense, brief workouts',
    author: 'Mike Mentzer',
    style: 'High Intensity'
  },
  { 
    id: 'periodized', 
    name: 'Periodized Strength', 
    desc: 'Cycling through different rep ranges and intensities for progressive overload',
    author: 'General',
    style: 'Progressive'
  },
  { 
    id: 'arnold', 
    name: 'Arnold\'s Golden Era Split', 
    desc: 'Classic 6-day bodybuilding split for aesthetic muscle development',
    author: 'Arnold Schwarzenegger',
    style: 'Bodybuilding',
    featured: true,
    isPaid: true
  },
  { 
    id: 'conjugate', 
    name: 'Conjugate Method', 
    desc: 'Westside Barbell approach - rotating main lifts and training methods',
    author: 'Westside Barbell',
    style: 'Strength'
  }
];

// Injury severity and prevention recommendations
export const injuryOptions = [
  { id: 'mild', name: 'Mild Strain', desc: 'Minor discomfort, full range of motion', severity: 'low' },
  { id: 'moderate', name: 'Moderate Injury', desc: 'Some pain with movement, limited range', severity: 'medium' },
  { id: 'severe', name: 'Severe Injury', desc: 'Significant pain, restricted movement', severity: 'high' }
];

export const bodyParts = [
  { id: 'shoulder', name: 'Shoulder', icon: '💪' },
  { id: 'elbow', name: 'Elbow', icon: '🦴' },
  { id: 'wrist', name: 'Wrist', icon: '🤚' },
  { id: 'back', name: 'Back', icon: '🔙' },
  { id: 'knee', name: 'Knee', icon: '🦵' },
  { id: 'ankle', name: 'Ankle', icon: '🦶' },
  { id: 'hip', name: 'Hip', icon: '📍' },
  { id: 'neck', name: 'Neck', icon: '🗣️' }
];

// Nutrition recommendations based on goals
export const nutritionRecommendations = {
  'weight': {
    type: 'Caloric Deficit',
    description: 'Create a 300-500 calorie deficit to lose weight gradually (0.5-1 lb/week)',
    tips: [
      'Track daily calorie intake',
      'Increase protein to preserve muscle (0.8-1g per lb body weight)',
      'Focus on whole foods and vegetables',
      'Stay hydrated throughout the day'
    ]
  },
  'muscle': {
    type: 'Caloric Surplus',
    description: 'Create a 300-500 calorie surplus to support muscle growth',
    tips: [
      'Eat in a controlled surplus (aim for 0.25-0.5 lb/week weight gain)',
      'High protein intake: 1-1.2g per lb body weight',
      'Prioritize complex carbs for energy and recovery',
      'Include healthy fats for hormone production'
    ]
  },
  'fitness': {
    type: 'Maintenance',
    description: 'Eat at maintenance calories to improve fitness without major weight changes',
    tips: [
      'Maintain consistent protein intake (0.7-0.9g per lb)',
      'Balance carbs and fats based on training intensity',
      'Focus on nutrient timing around workouts',
      'Prioritize micronutrients and whole foods'
    ]
  },
  'sport': {
    type: 'Performance Nutrition',
    description: 'Optimize nutrition for your sport and performance goals',
    tips: [
      'Time carbs around training sessions',
      'Maintain adequate protein for recovery',
      'Focus on sport-specific energy systems',
      'Consider periodized nutrition with training cycles'
    ]
  }
};