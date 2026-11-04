// Injury-aware workout modifications

// Maps body parts to affected muscle groups
const bodyPartToMuscles = {
  shoulder: ['shoulders', 'upper-back', 'chest'],
  elbow: ['biceps', 'triceps', 'forearms'],
  wrist: ['forearms', 'grip'],
  back: ['lower-back', 'upper-back', 'core'],
  knee: ['quads', 'hamstrings', 'calves'],
  ankle: ['calves', 'feet'],
  hip: ['glutes', 'hip-flexors', 'core'],
  neck: ['traps', 'neck']
};

// Exercise modifications based on injury
const injuryModifications = {
  shoulder: {
    avoid: ['overhead-press', 'lateral-raises', 'upright-rows', 'pull-ups'],
    reduce: ['bench-press', 'rows', 'face-pulls'],
    replace: {
      'overhead-press': 'machine-shoulder-press (lighter)',
      'lateral-raises': 'cable-lateral-raises (controlled)',
      'pull-ups': 'lat-pulldown (neutral-grip)'
    },
    recovery: ['band-pull-aparts', 'wall-slides', 'shoulder-mobility']
  },
  elbow: {
    avoid: ['heavy-curls', 'skull-crushers', 'dips'],
    reduce: ['bench-press', 'rows', 'pull-ups'],
    replace: {
      'heavy-curls': 'cable-curls (light)',
      'skull-crushers': 'overhead-extensions',
      'dips': 'cable-pushdowns'
    },
    recovery: ['wrist-curls', 'reverse-wrist-curls', 'grip-work']
  },
  wrist: {
    avoid: ['heavy-pressing', 'heavy-rows', 'barbell-curls'],
    reduce: ['push-ups', 'bench-press', 'overhead-press'],
    replace: {
      'barbell-curls': 'cable-curls',
      'push-ups': 'machine-chest-press'
    },
    recovery: ['wrist-mobility', 'grip-strengthening']
  },
  back: {
    avoid: ['deadlifts', 'good-mornings', 'heavy-squats'],
    reduce: ['bent-over-rows', 'romanian-deadlifts'],
    replace: {
      'deadlifts': 'trap-bar-deadlift (light)',
      'squats': 'leg-press',
      'bent-over-rows': 'chest-supported-rows'
    },
    recovery: ['cat-cow', 'bird-dogs', 'planks', 'pelvic-tilts']
  },
  knee: {
    avoid: ['heavy-squats', 'lunges', 'leg-extensions'],
    reduce: ['leg-press', 'step-ups', 'running'],
    replace: {
      'squats': 'box-squats (higher-box)',
      'lunges': 'split-squats (controlled)',
      'leg-extensions': 'terminal-knee-extensions'
    },
    recovery: ['quad-sets', 'straight-leg-raises', 'wall-sits']
  },
  ankle: {
    avoid: ['jumping', 'sprinting', 'calf-raises'],
    reduce: ['squats', 'lunges', 'running'],
    replace: {
      'running': 'cycling',
      'calf-raises': 'seated-calf-raises (light)'
    },
    recovery: ['ankle-circles', 'toe-raises', 'balance-work']
  },
  hip: {
    avoid: ['heavy-squats', 'deadlifts', 'hip-thrusts'],
    reduce: ['lunges', 'step-ups', 'leg-press'],
    replace: {
      'squats': 'goblet-squats',
      'deadlifts': 'single-leg-rdls (light)'
    },
    recovery: ['hip-flexor-stretches', 'clamshells', 'fire-hydrants']
  },
  neck: {
    avoid: ['heavy-shrugs', 'overhead-press', 'upright-rows'],
    reduce: ['deadlifts', 'squats', 'rows'],
    replace: {
      'shrugs': 'light-shrugs (controlled)',
      'overhead-press': 'machine-press'
    },
    recovery: ['neck-stretches', 'chin-tucks', 'cervical-rotations']
  }
};

/**
 * Modify a workout based on injury history
 * @param {Object} workout - The workout to modify
 * @param {Array} injuryHistory - User's injury history
 * @returns {Object} Modified workout with injury considerations
 */
export const modifyWorkoutForInjury = (workout, injuryHistory) => {
  if (!injuryHistory || injuryHistory.length === 0) {
    return workout;
  }

  const activeInjuries = injuryHistory.filter(
    (injury) => injury.severity === 'moderate' || injury.severity === 'severe'
  );

  if (activeInjuries.length === 0) {
    return workout;
  }

  // Create a modified copy
  const modifiedWorkout = { ...workout };
  const modifications = [];
  const recoveryExercises = [];

  activeInjuries.forEach((injury) => {
    const bodyPart = injury.bodyPart;
    const mod = injuryModifications[bodyPart];

    if (!mod) return;

    // Reduce intensity
    if (modifiedWorkout.intensity === 'High') {
      modifiedWorkout.intensity = 'Medium';
      modifications.push(
        `Reduced intensity from High to Medium due to ${injury.bodyPartName} injury`
      );
    } else if (modifiedWorkout.intensity === 'Medium') {
      modifiedWorkout.intensity = 'Low';
      modifications.push(
        `Reduced intensity from Medium to Low due to ${injury.bodyPartName} injury`
      );
    }

    // Add recovery exercises
    mod.recovery.forEach((exercise) => {
      if (!recoveryExercises.includes(exercise)) {
        recoveryExercises.push(exercise);
      }
    });

    // Add modification note
    modifications.push(
      `⚠️ Modified for ${injury.bodyPartName} ${injury.severityName.toLowerCase()}`
    );
  });

  // Add modifications and recovery exercises to workout
  modifiedWorkout.injuryModifications = modifications;
  modifiedWorkout.recoveryExercises = recoveryExercises;
  modifiedWorkout.modifiedForInjury = true;

  return modifiedWorkout;
};

/**
 * Get recovery recommendations for an injury
 * @param {Object} injury - The injury object
 * @returns {Array} Array of recovery recommendations
 */
export const getRecoveryRecommendations = (injury) => {
  const mod = injuryModifications[injury.bodyPart];
  if (!mod) return [];

  return mod.recovery.map((exercise) => ({
    name: exercise.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' '),
    sets: '2-3',
    reps: '10-15',
    notes: 'Focus on form and control, not weight'
  }));
};

/**
 * Generate post-workout injury feedback
 * @param {Object} injury - The injury object
 * @returns {Object} Feedback questions and guidance
 */
export const generateInjuryFeedback = (injury) => {
  return {
    question: `How is your ${injury.bodyPartName.toLowerCase()} feeling after this workout?`,
    options: [
      { 
        value: 'better', 
        label: 'Better than before', 
        emoji: '😊',
        message: 'Great! Keep up with the recovery exercises.' 
      },
      { 
        value: 'same', 
        label: 'About the same', 
        emoji: '😐',
        message: 'Continue with modified workouts and prioritize recovery.' 
      },
      { 
        value: 'worse', 
        label: 'Worse than before', 
        emoji: '😟',
        message: 'Consider taking extra rest days and consult a professional if pain persists.' 
      }
    ]
  };
};

/**
 * Get weekly injury check-in questions
 * @param {Array} injuryHistory - User's injury history
 * @returns {Array} Check-in questions
 */
export const getWeeklyInjuryCheckIn = (injuryHistory) => {
  return injuryHistory.map((injury) => ({
    injury,
    question: `How is your ${injury.bodyPartName.toLowerCase()} doing this week?`,
    scale: [1, 2, 3, 4, 5],
    labels: ['Much worse', 'Worse', 'Same', 'Better', 'Much better']
  }));
};
