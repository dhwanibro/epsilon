/**
 * AI-Powered Recommendation Engine
 * Analyzes workout, nutrition, and recovery data to generate intelligent insights
 */

// Helper function to get average of array
const average = (arr) => {
  if (!arr || arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
};

// Helper function to get workouts from last N days
const getRecentWorkouts = (daySchedule, days = 7) => {
  if (!daySchedule) return [];
  
  const now = new Date();
  const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  
  return Object.entries(daySchedule)
    .filter(([date]) => new Date(date) >= cutoff)
    .flatMap(([_, workouts]) => workouts || [])
    .filter(w => w.completed);
};

/**
 * Analyze workout adherence (completion rate)
 */
export const analyzeWorkoutAdherence = (daySchedule, days = 7) => {
  if (!daySchedule) return { rate: 0, completed: 0, total: 0 };
  
  const now = new Date();
  const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  
  let completed = 0;
  let total = 0;
  
  Object.entries(daySchedule).forEach(([date, workouts]) => {
    if (new Date(date) >= cutoff && workouts) {
      workouts.forEach(workout => {
        total++;
        if (workout.completed) completed++;
      });
    }
  });
  
  return {
    rate: total > 0 ? (completed / total) * 100 : 0,
    completed,
    total
  };
};

/**
 * Analyze recovery state from energy and mood scores
 */
export const analyzeRecoveryState = (daySchedule, days = 7) => {
  const recentWorkouts = getRecentWorkouts(daySchedule, days);
  
  if (recentWorkouts.length === 0) {
    return { state: 'unknown', avgEnergy: 0, avgMood: 0, workoutCount: 0 };
  }
  
  const energyScores = recentWorkouts
    .filter(w => w.energyLevel !== undefined)
    .map(w => w.energyLevel);
  
  const moodScores = recentWorkouts
    .filter(w => w.mood !== undefined)
    .map(w => w.mood);
  
  const avgEnergy = average(energyScores);
  const avgMood = average(moodScores);
  
  let state = 'unknown';
  if (avgEnergy >= 4 && avgMood >= 4) {
    state = 'optimal';
  } else if (avgEnergy >= 3 && avgMood >= 3) {
    state = 'good';
  } else if (avgEnergy >= 2 && avgMood >= 2) {
    state = 'moderate';
  } else {
    state = 'fatigued';
  }
  
  return {
    state,
    avgEnergy: energyScores.length > 0 ? avgEnergy : null,
    avgMood: moodScores.length > 0 ? avgMood : null,
    workoutCount: recentWorkouts.length
  };
};

/**
 * Analyze nutrition adherence
 */
export const analyzeNutrition = (dailyLogs, nutritionGoals, days = 7) => {
  if (!dailyLogs || !nutritionGoals) {
    return { calorieAdherence: 0, proteinAdherence: 0, daysLogged: 0 };
  }
  
  const now = new Date();
  const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  
  // Transform dailyLogs to get daily totals
  const recentLogs = Object.entries(dailyLogs)
    .filter(([date]) => new Date(date) >= cutoff)
    .map(([_, logs]) => {
      // If logs is an array of meals, sum them up
      if (Array.isArray(logs)) {
        return logs.reduce((totals, meal) => ({
          calories: totals.calories + (meal.calories || 0),
          protein: totals.protein + (meal.protein || 0),
          carbs: totals.carbs + (meal.carbs || 0),
          fats: totals.fats + (meal.fats || 0)
        }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
      }
      // If it's already a totals object
      return logs;
    });
  
  if (recentLogs.length === 0) {
    return { calorieAdherence: 0, proteinAdherence: 0, daysLogged: 0 };
  }
  
  const calorieRates = recentLogs.map(log => 
    (log.calories / nutritionGoals.calories) * 100
  );
  
  const proteinRates = recentLogs.map(log => 
    (log.protein / nutritionGoals.protein) * 100
  );
  
  return {
    calorieAdherence: average(calorieRates),
    proteinAdherence: average(proteinRates),
    daysLogged: recentLogs.length,
    avgCalories: average(recentLogs.map(l => l.calories)),
    avgProtein: average(recentLogs.map(l => l.protein))
  };
};

/**
 * Analyze training load (volume over time)
 */
export const analyzeTrainingLoad = (daySchedule, days = 14) => {
  if (!daySchedule) return { trend: 'stable', changePercent: 0 };
  
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  
  let thisWeekWorkouts = 0;
  let lastWeekWorkouts = 0;
  
  Object.entries(daySchedule).forEach(([date, workouts]) => {
    const dateObj = new Date(date);
    if (workouts) {
      const completedCount = workouts.filter(w => w.completed).length;
      if (dateObj >= weekAgo) {
        thisWeekWorkouts += completedCount;
      } else if (dateObj >= twoWeeksAgo) {
        lastWeekWorkouts += completedCount;
      }
    }
  });
  
  const loadChange = lastWeekWorkouts > 0 
    ? ((thisWeekWorkouts - lastWeekWorkouts) / lastWeekWorkouts) * 100 
    : 0;
  
  let trend = 'stable';
  if (loadChange > 20) trend = 'ramping_up';
  else if (loadChange < -20) trend = 'deloading';
  
  return {
    trend,
    changePercent: loadChange,
    thisWeek: thisWeekWorkouts,
    lastWeek: lastWeekWorkouts
  };
};

/**
 * Generate smart recommendation based on all data
 */
export const generateSmartRecommendation = (daySchedule, dailyLogs, nutritionGoals) => {
  const recovery = analyzeRecoveryState(daySchedule);
  const adherence = analyzeWorkoutAdherence(daySchedule);
  const nutrition = analyzeNutrition(dailyLogs, nutritionGoals);
  const trainingLoad = analyzeTrainingLoad(daySchedule);
  
  // Priority 1: Fatigue detection
  if (recovery.state === 'fatigued' && recovery.workoutCount >= 3) {
    return {
      priority: 'high',
      icon: '😴',
      title: 'Prioritize Recovery',
      message: `Your recent energy (${recovery.avgEnergy?.toFixed(1)}/5) and mood (${recovery.avgMood?.toFixed(1)}/5) indicate fatigue. Consider a deload or active recovery session.`,
      action: 'Schedule a low-intensity workout or rest day',
      color: 'orange'
    };
  }
  
  // Priority 2: High training load spike
  if (trainingLoad.trend === 'ramping_up' && trainingLoad.changePercent > 30) {
    return {
      priority: 'high',
      icon: '⚠️',
      title: 'High Training Load Detected',
      message: `Your training volume increased ${Math.round(trainingLoad.changePercent)}% this week. Consider a deload to prevent overtraining.`,
      action: 'Plan 1-2 lighter sessions this week',
      color: 'red'
    };
  }
  
  // Priority 3: Low nutrition adherence (protein)
  if (nutrition.proteinAdherence > 0 && nutrition.proteinAdherence < 70 && nutrition.daysLogged >= 3) {
    return {
      priority: 'medium',
      icon: '🥩',
      title: 'Low Protein Intake',
      message: `You're averaging ${Math.round(nutrition.proteinAdherence)}% of your protein goal. Protein is crucial for recovery and gains.`,
      action: 'Add protein-rich foods to each meal',
      color: 'yellow'
    };
  }
  
  // Priority 4: Low workout adherence
  if (adherence.total >= 5 && adherence.rate < 60) {
    return {
      priority: 'medium',
      icon: '📅',
      title: 'Consistency is Key',
      message: `You've completed ${adherence.completed} of ${adherence.total} planned workouts (${Math.round(adherence.rate)}%). Small consistent efforts compound over time.`,
      action: 'Try scheduling workouts at the same time each day',
      color: 'blue'
    };
  }
  
  // Priority 5: Low calorie adherence
  if (nutrition.calorieAdherence > 0 && nutrition.calorieAdherence < 80 && nutrition.daysLogged >= 3) {
    return {
      priority: 'medium',
      icon: '⚡',
      title: 'Fuel Your Performance',
      message: `You're averaging ${Math.round(nutrition.calorieAdherence)}% of your calorie goal. Adequate fuel is essential for training adaptation.`,
      action: 'Add calorie-dense snacks between meals',
      color: 'yellow'
    };
  }
  
  // Everything looks good!
  if (recovery.state === 'optimal' && adherence.rate >= 80 && nutrition.proteinAdherence >= 80) {
    return {
      priority: 'low',
      icon: '🔥',
      title: 'Crushing It! 💪',
      message: `Your consistency, recovery, and nutrition are all on point. You're primed for a breakthrough.`,
      action: 'Consider progressive overload in your next session',
      color: 'green'
    };
  }
  
  // Good progress
  if (recovery.state === 'good' || recovery.state === 'optimal') {
    return {
      priority: 'low',
      icon: '✨',
      title: 'Keep Up The Momentum',
      message: 'Your training is progressing well. Stay consistent with your routine.',
      action: 'Focus on quality over quantity in each session',
      color: 'green'
    };
  }
  
  // Default: Getting started
  return {
    priority: 'low',
    icon: '🎯',
    title: 'Get Started',
    message: 'Log your workouts and nutrition to receive personalized insights and recommendations.',
    action: 'Complete your first workout with energy and mood ratings',
    color: 'blue'
  };
};

/**
 * Get optimal next workout recommendation
 */
export const getOptimalNextWorkout = (daySchedule, dailyLogs, nutritionGoals) => {
  const recovery = analyzeRecoveryState(daySchedule);
  const trainingLoad = analyzeTrainingLoad(daySchedule);
  
  // Fatigued - recommend deload
  if (recovery.state === 'fatigued') {
    return {
      recommendation: 'deload',
      message: 'Recovery-focused session recommended',
      intensity: 'Low',
      adjustments: ['Reduce volume by 30-50%', 'Focus on technique', 'Add mobility work']
    };
  }
  
  // High training load - maintain or reduce
  if (trainingLoad.trend === 'ramping_up' && trainingLoad.changePercent > 25) {
    return {
      recommendation: 'maintain',
      message: 'Maintain current intensity',
      intensity: 'Moderate',
      adjustments: ['Keep intensity moderate', 'Prioritize recovery between sets', 'Don\'t add extra volume']
    };
  }
  
  // Moderate recovery - proceed as planned
  if (recovery.state === 'moderate' || recovery.state === 'good') {
    return {
      recommendation: 'as_planned',
      message: 'Proceed as planned',
      intensity: 'Moderate to High',
      adjustments: ['Follow your program', 'Listen to your body', 'Adjust if needed']
    };
  }
  
  // Optimal recovery - push it!
  if (recovery.state === 'optimal') {
    return {
      recommendation: 'push',
      message: 'You\'re ready to push hard!',
      intensity: 'High',
      adjustments: ['Consider progressive overload', 'Add an extra set if feeling strong', 'Try a new personal record']
    };
  }
  
  // Default
  return {
    recommendation: 'as_planned',
    message: 'Proceed with your planned workout',
    intensity: 'Moderate',
    adjustments: ['Follow your program', 'Rate your energy and mood after']
  };
};

/**
 * Get weekly summary statistics
 */
export const getWeeklySummary = (daySchedule, dailyLogs, nutritionGoals) => {
  const adherence = analyzeWorkoutAdherence(daySchedule, 7);
  const recovery = analyzeRecoveryState(daySchedule, 7);
  const nutrition = analyzeNutrition(dailyLogs, nutritionGoals, 7);
  const trainingLoad = analyzeTrainingLoad(daySchedule, 14);
  
  return {
    workoutsCompleted: adherence.completed,
    adherenceRate: adherence.rate,
    avgEnergy: recovery.avgEnergy,
    avgMood: recovery.avgMood,
    recoveryState: recovery.state,
    nutritionAdherence: nutrition.calorieAdherence,
    proteinAdherence: nutrition.proteinAdherence,
    trainingTrend: trainingLoad.trend,
    loadChange: trainingLoad.changePercent
  };
};
