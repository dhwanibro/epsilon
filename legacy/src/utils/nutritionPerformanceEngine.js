/**
 * Nutrition-Based Performance Algorithm
 * Analyzes nutrition data to predict workout readiness and provide suggestions
 */

export class NutritionPerformanceEngine {
  constructor(userProfile, nutritionData, workoutData) {
    this.user = userProfile;
    this.nutrition = nutritionData;
    this.workout = workoutData;
    
    // User-specific targets
    this.targets = this.calculateTargets();
  }

  /**
   * Calculate daily nutrition targets based on user profile
   */
  calculateTargets() {
    const { current_weight, height_cm, age, sex, activity_level, current_phase, athlete_type } = this.user;
    
    // BMR calculation (Mifflin-St Jeor)
    let bmr;
    if (sex === 'Male') {
      bmr = 10 * current_weight + 6.25 * height_cm - 5 * age + 5;
    } else {
      bmr = 10 * current_weight + 6.25 * height_cm - 5 * age - 161;
    }
    
    // Activity multipliers
    const activityMultipliers = {
      'sedentary': 1.2,
      'light': 1.375,
      'moderate': 1.55,
      'active': 1.725,
      'very_active': 1.9
    };
    
    const tdee = bmr * (activityMultipliers[activity_level] || 1.55);
    
    // Phase-based calorie adjustments
    let calories = tdee;
    if (current_phase === 'bulk') calories *= 1.1;
    if (current_phase === 'cut') calories *= 0.85;
    if (current_phase === 'prep') calories *= 0.80;
    
    // Protein: 1.6-2.2g per kg
    const proteinMultiplier = athlete_type === 'competitive' ? 2.2 : 
                              athlete_type === 'goal' ? 2.0 :
                              athlete_type === 'fitness' ? 1.8 : 1.6;
    const protein = current_weight * proteinMultiplier;
    
    // Fat: 20-30% of calories
    const fatPercentage = current_phase === 'bulk' ? 0.30 : 0.25;
    const fat = (calories * fatPercentage) / 9;
    
    // Carbs: remaining calories
    const carbCalories = calories - (protein * 4) - (fat * 9);
    const carbs = carbCalories / 4;
    
    return {
      calories: Math.round(calories),
      protein: Math.round(protein),
      carbs: Math.round(carbs),
      fat: Math.round(fat),
      fiber: 25 + (calories > 2500 ? 10 : 0)
    };
  }

  /**
   * Main analysis function
   */
  analyze() {
    let readiness = 50;
    let intensityModifier = 0;
    let suggestions = [];
    
    const yesterdayAnalysis = this.analyzeYesterdayNutrition();
    readiness += yesterdayAnalysis.readiness;
    intensityModifier += yesterdayAnalysis.intensityModifier;
    suggestions.push(...yesterdayAnalysis.suggestions);
    
    const todayAnalysis = this.analyzeTodayNutrition();
    readiness += todayAnalysis.readiness;
    suggestions.push(...todayAnalysis.suggestions);
    
    const mealTimingAnalysis = this.analyzeLastMealTiming();
    readiness += mealTimingAnalysis.readiness;
    intensityModifier += mealTimingAnalysis.intensityModifier;
    suggestions.push(...mealTimingAnalysis.suggestions);
    
    const trendAnalysis = this.analyzeWeeklyTrends();
    readiness += trendAnalysis.readiness;
    suggestions.push(...trendAnalysis.suggestions);
    
    const workoutAnalysis = this.analyzeWorkoutSpecific();
    intensityModifier += workoutAnalysis.intensityModifier;
    suggestions.push(...workoutAnalysis.suggestions);
    
    const phaseAnalysis = this.analyzeTrainingPhase();
    readiness += phaseAnalysis.readiness;
    intensityModifier += phaseAnalysis.intensityModifier;
    suggestions.push(...phaseAnalysis.suggestions);
    
    const energyAnalysis = this.analyzeEnergyBalance();
    readiness += energyAnalysis.readiness;
    suggestions.push(...energyAnalysis.suggestions);
    
    readiness = Math.max(0, Math.min(100, readiness));
    intensityModifier = Math.max(-30, Math.min(30, intensityModifier));
    
    const primarySuggestion = this.generatePrimarySuggestion(readiness, intensityModifier);
    const preWorkoutNutrition = this.recommendPreWorkoutNutrition();
    const postWorkoutNutrition = this.recommendPostWorkoutNutrition();
    
    return {
      readinessScore: Math.round(readiness),
      intensityModifier: Math.round(intensityModifier),
      suggestions: suggestions.filter(s => s),
      primarySuggestion,
      preWorkoutNutrition,
      postWorkoutNutrition,
      metrics: {
        glycogenStatus: this.calculateGlycogenStatus(),
        recoveryStatus: this.calculateRecoveryStatus(),
        energyStatus: this.calculateEnergyStatus()
      }
    };
  }

  analyzeYesterdayNutrition() {
    const yesterday = this.nutrition.yesterday;
    const targets = this.targets;
    let readiness = 0;
    let intensityModifier = 0;
    let suggestions = [];
    
    if (!yesterday) {
      return { readiness: -10, intensityModifier: 0, suggestions: ['⚠️ No nutrition data from yesterday'] };
    }
    
    const carbRatio = yesterday.carbs / targets.carbs;
    
    if (carbRatio >= 1.2) {
      readiness += 15;
      intensityModifier += 10;
      suggestions.push('🔋 Glycogen stores well-loaded from yesterday. Energy should be high.');
      if (this.workout.type === 'strength' || this.workout.type === 'hiit') {
        suggestions.push('💪 Perfect for heavy lifting. Consider pushing for PRs on compounds.');
      }
    } else if (carbRatio >= 0.9) {
      readiness += 5;
      suggestions.push('✓ Adequate carbs yesterday. Standard energy levels expected.');
    } else if (carbRatio >= 0.7) {
      readiness -= 10;
      intensityModifier -= 10;
      suggestions.push('⚠️ Below-target carbs yesterday. Glycogen may be suboptimal.');
      if (this.workout.type === 'strength') {
        suggestions.push('Consider reducing volume by 10% or focus on technique over weight.');
      }
    } else {
      readiness -= 20;
      intensityModifier -= 15;
      suggestions.push('🔴 Significantly low carbs yesterday. Glycogen likely depleted.');
      suggestions.push('This may be a good recovery/technique day rather than high-intensity.');
    }
    
    const proteinRatio = yesterday.protein / targets.protein;
    if (proteinRatio >= 0.9) {
      readiness += 5;
    } else if (proteinRatio < 0.7) {
      readiness -= 5;
      suggestions.push('⚠️ Low protein yesterday may affect recovery quality.');
    }
    
    const calorieRatio = yesterday.calories / targets.calories;
    if (this.user.current_phase === 'cut' && calorieRatio < 0.9) {
      readiness -= 5;
      suggestions.push('📉 In deficit: Energy may be slightly reduced.');
    }
    if (calorieRatio > 1.2 && this.user.current_phase === 'bulk') {
      readiness += 5;
      suggestions.push('📈 Calorie surplus: Recovery and performance boosted.');
    }
    
    return { readiness, intensityModifier, suggestions };
  }

  analyzeTodayNutrition() {
    const today = this.nutrition.today;
    const targets = this.targets;
    let readiness = 0;
    let suggestions = [];
    
    if (!today) return { readiness: 0, suggestions: [] };
    
    const currentHour = new Date().getHours();
    const expectedRatio = currentHour / 24;
    const calorieRatio = today.calories / targets.calories;
    
    if (calorieRatio < expectedRatio - 0.2) {
      readiness -= 10;
      suggestions.push('⚠️ Significantly under-eating today. May feel low energy.');
      suggestions.push(`Consider consuming ${Math.round((targets.calories * expectedRatio) - today.calories)} more calories before workout.`);
    }
    
    if (this.workout.scheduledTime) {
      const hoursUntilWorkout = this.getHoursUntil(this.workout.scheduledTime);
      if (hoursUntilWorkout <= 3 && today.carbs < targets.carbs * 0.3) {
        suggestions.push(`⏰ Workout in ${hoursUntilWorkout}h. Consider 30-50g carbs 1-2h before.`);
      }
    }
    
    return { readiness, suggestions };
  }

  analyzeLastMealTiming() {
    const lastMeal = this.nutrition.lastMeal;
    let readiness = 0;
    let intensityModifier = 0;
    let suggestions = [];
    
    if (!lastMeal) {
      readiness -= 15;
      suggestions.push('🍽️ No recent meal logged. Consider eating 1-2h before workout.');
      return { readiness, intensityModifier, suggestions };
    }
    
    const hoursSinceLastMeal = this.getHoursSince(lastMeal.time);
    
    if (hoursSinceLastMeal < 1) {
      readiness -= 10;
      suggestions.push('⏰ Just ate < 1h ago. May feel sluggish. Light warm-up recommended.');
    } else if (hoursSinceLastMeal >= 1 && hoursSinceLastMeal <= 3) {
      readiness += 10;
      intensityModifier += 5;
      suggestions.push('✓ Perfect pre-workout timing. Nutrients digested, energy available.');
      if (lastMeal.carbs >= 30 && lastMeal.carbs <= 60) {
        suggestions.push('✓ Good pre-workout carb amount for sustained energy.');
      }
      if (lastMeal.protein >= 20) {
        suggestions.push('✓ Adequate protein for muscle protection during workout.');
      }
    } else if (hoursSinceLastMeal > 3 && hoursSinceLastMeal <= 5) {
      readiness -= 5;
      suggestions.push('⏰ 3-5h since last meal. Consider a small snack if energy feels low.');
    } else if (hoursSinceLastMeal > 5) {
      readiness -= 15;
      intensityModifier -= 10;
      suggestions.push('🔴 Long gap since last meal (>5h). Blood sugar likely low.');
      suggestions.push('Recommend 20-30g quick carbs before starting workout.');
    }
    
    if (hoursSinceLastMeal < 2 && lastMeal.fat > 15) {
      readiness -= 5;
      suggestions.push('⚠️ High fat recent meal may slow digestion. Performance might lag slightly.');
    }
    
    return { readiness, intensityModifier, suggestions };
  }

  analyzeWeeklyTrends() {
    const last7Days = this.nutrition.last7Days;
    let readiness = 0;
    let suggestions = [];
    
    if (!last7Days || last7Days.length < 3) {
      return { readiness: 0, suggestions: [] };
    }
    
    const avgCarbs = this.average(last7Days.map(d => d.carbs));
    const avgProtein = this.average(last7Days.map(d => d.protein));
    const avgCalories = this.average(last7Days.map(d => d.calories));
    const targets = this.targets;
    
    if (avgCarbs < targets.carbs * 0.8) {
      readiness -= 15;
      suggestions.push('📉 Chronic low carb intake detected. Glycogen stores chronically depleted.');
      suggestions.push('Consider a refeed day or increasing daily carb intake.');
    }
    
    if (avgProtein < targets.protein * 0.9) {
      readiness -= 10;
      suggestions.push('⚠️ Below-target protein intake this week. Recovery may be compromised.');
    }
    
    const calorieDeficit = ((targets.calories - avgCalories) / targets.calories) * 100;
    if (calorieDeficit > 25 && this.user.current_phase !== 'prep') {
      readiness -= 15;
      suggestions.push(`🔴 Severe calorie deficit (${Math.round(calorieDeficit)}% below target). Performance will be impacted.`);
    }
    
    if (avgProtein >= targets.protein * 1.0 && avgCarbs >= targets.carbs * 0.95) {
      readiness += 10;
      suggestions.push('✅ Excellent nutrition consistency this week. Recovery optimal.');
    }
    
    return { readiness, suggestions };
  }

  analyzeWorkoutSpecific() {
    let intensityModifier = 0;
    let suggestions = [];
    const glycogenStatus = this.calculateGlycogenStatus();
    
    if (this.workout.type === 'strength') {
      if (glycogenStatus === 'loaded') {
        intensityModifier += 10;
        suggestions.push('🏋️ Glycogen loaded - perfect for heavy compounds. Go for PRs!');
        suggestions.push('Consider adding an extra set to your main lifts.');
      } else if (glycogenStatus === 'depleted') {
        intensityModifier -= 15;
        suggestions.push('🏋️ Glycogen depleted - reduce working weight by 10-15%.');
        suggestions.push('Focus on form and technique rather than max effort.');
      }
    }
    
    if (this.workout.type === 'cardio' || this.workout.type === 'endurance') {
      const last3DaysCarbs = this.nutrition.last7Days.slice(0, 3);
      const avgCarbs = this.average(last3DaysCarbs.map(d => d.carbs));
      
      if (avgCarbs >= this.targets.carbs * 1.1) {
        intensityModifier += 15;
        suggestions.push('🏃 Well carb-loaded. Can sustain higher pace for longer duration.');
      } else if (avgCarbs < this.targets.carbs * 0.8) {
        intensityModifier -= 20;
        suggestions.push('🏃 Low carb intake lately. Endurance capacity reduced by ~20%.');
        suggestions.push('Consider shortening session or reducing pace.');
      }
    }
    
    if (this.workout.type === 'hiit') {
      const lastMealCarbs = this.nutrition.lastMeal?.carbs || 0;
      const yesterdayCarbs = this.nutrition.yesterday?.carbs || 0;
      
      if (yesterdayCarbs >= this.targets.carbs && lastMealCarbs >= 30) {
        intensityModifier += 12;
        suggestions.push('⚡ Dual energy systems primed. Go all-out on intervals.');
      } else {
        intensityModifier -= 10;
        suggestions.push('⚡ Energy systems suboptimal. Consider moderate-intensity intervals.');
      }
    }
    
    return { intensityModifier, suggestions };
  }

  analyzeTrainingPhase() {
    let readiness = 0;
    let intensityModifier = 0;
    let suggestions = [];
    const phase = this.user.current_phase;
    const yesterday = this.nutrition.yesterday;
    
    if (phase === 'cut') {
      readiness -= 10;
      intensityModifier -= 5;
      suggestions.push('📉 Cutting phase: Slight performance reduction expected.');
      
      if (yesterday && yesterday.carbs >= this.targets.carbs) {
        readiness += 5;
        intensityModifier += 5;
        suggestions.push('✓ Carbs adequate despite deficit. Strength should be maintained.');
      }
      
      if (this.workout.scheduledTime) {
        const hoursUntil = this.getHoursUntil(this.workout.scheduledTime);
        if (hoursUntil <= 4) {
          suggestions.push('💡 Cutting tip: Save most carbs for around workout window.');
        }
      }
    }
    
    if (phase === 'bulk') {
      readiness += 5;
      intensityModifier += 5;
      suggestions.push('📈 Bulking phase: Performance should be elevated.');
      
      if (yesterday && yesterday.carbs > this.targets.carbs * 1.2) {
        intensityModifier += 5;
        suggestions.push('💪 Surplus + high carbs = PR territory. Push intensity!');
      }
    }
    
    if (phase === 'prep' && this.user.competition_date) {
      const daysUntil = this.getDaysUntil(this.user.competition_date);
      
      if (daysUntil <= 7 && daysUntil >= 1) {
        readiness -= 15;
        suggestions.push('🎯 Peak week: Energy will be lower. Focus on maintenance.');
        
        if (daysUntil <= 3) {
          const today = this.nutrition.today;
          if (today && today.carbs > this.targets.carbs * 1.5) {
            readiness += 10;
            suggestions.push('🔋 Carb loading active. Energy should be peaking for competition.');
          }
        }
      }
    }
    
    return { readiness, intensityModifier, suggestions };
  }

  analyzeEnergyBalance() {
    let readiness = 0;
    let suggestions = [];
    
    const yesterday = this.nutrition.yesterday;
    if (!yesterday) return { readiness: 0, suggestions: [] };
    
    const calorieBalance = yesterday.calories - this.targets.calories;
    const balancePercentage = (calorieBalance / this.targets.calories) * 100;
    
    if (balancePercentage < -20 && this.user.current_phase !== 'cut') {
      readiness -= 10;
      suggestions.push(`⚠️ Large calorie deficit yesterday (${Math.round(Math.abs(balancePercentage))}%). Energy may be low.`);
    }
    
    if (balancePercentage > 20 && this.user.current_phase === 'bulk') {
      readiness += 5;
      suggestions.push(`✓ Good surplus yesterday (+${Math.round(balancePercentage)}%). Recovery boosted.`);
    }
    
    // Fiber check (affects digestion and energy)
    if (yesterday.fiber && yesterday.fiber < 20) {
      suggestions.push('💡 Low fiber intake. May affect digestion and sustained energy.');
    }
    
    return { readiness, suggestions };
  }

  calculateGlycogenStatus() {
    const yesterday = this.nutrition.yesterday;
    if (!yesterday) return 'unknown';
    
    const carbRatio = yesterday.carbs / this.targets.carbs;
    
    if (carbRatio >= 1.2) return 'loaded';
    if (carbRatio >= 0.9) return 'normal';
    if (carbRatio >= 0.7) return 'suboptimal';
    return 'depleted';
  }

  calculateRecoveryStatus() {
    const last3Days = this.nutrition.last7Days?.slice(0, 3) || [];
    if (last3Days.length < 2) return 'unknown';
    
    const avgProtein = this.average(last3Days.map(d => d.protein));
    const proteinRatio = avgProtein / this.targets.protein;
    
    if (proteinRatio >= 1.0) return 'optimal';
    if (proteinRatio >= 0.9) return 'adequate';
    if (proteinRatio >= 0.7) return 'suboptimal';
    return 'poor';
  }

  calculateEnergyStatus() {
    const yesterday = this.nutrition.yesterday;
    const today = this.nutrition.today;
    
    if (!yesterday || !today) return 'unknown';
    
    const totalCalories = yesterday.calories + today.calories;
    const targetFor2Days = this.targets.calories * 2;
    const ratio = totalCalories / targetFor2Days;
    
    if (ratio >= 0.95) return 'high';
    if (ratio >= 0.85) return 'normal';
    if (ratio >= 0.75) return 'low';
    return 'very_low';
  }

  generatePrimarySuggestion(readiness, intensityModifier) {
    if (readiness >= 80) {
      return `🔥 Excellent readiness! ${intensityModifier > 5 ? 'Push hard and go for PRs.' : 'Great day for quality training.'}`;
    }
    
    if (readiness >= 60) {
      return `✓ Good readiness. ${intensityModifier > 0 ? 'Standard training intensity appropriate.' : 'Stick to your planned workout.'}`;
    }
    
    if (readiness >= 40) {
      return `⚠️ Moderate readiness. ${intensityModifier < 0 ? 'Consider reducing intensity by 10-15%.' : 'Listen to your body and adjust as needed.'}`;
    }
    
    return `🔴 Low readiness. ${intensityModifier < -10 ? 'Consider a recovery day or light technique work.' : 'Keep intensity low and focus on movement quality.'}`;
  }

  recommendPreWorkoutNutrition() {
    const lastMeal = this.nutrition.lastMeal;
    const hoursUntilWorkout = this.workout.scheduledTime ? 
      this.getHoursUntil(this.workout.scheduledTime) : null;
    
    if (!hoursUntilWorkout || hoursUntilWorkout > 4) {
      return {
        recommended: true,
        timing: '1-2 hours before workout',
        meal: {
          carbs: '30-50g',
          protein: '20-30g',
          fat: 'minimal (<10g)',
          examples: [
            'Banana + protein shake',
            'Oatmeal with protein powder',
            'Rice cakes with peanut butter + protein',
            'Greek yogurt with berries and honey'
          ]
        }
      };
    }
    
    if (hoursUntilWorkout <= 1) {
      return {
        recommended: true,
        timing: '30-45 minutes before',
        meal: {
          carbs: '15-25g fast-acting',
          protein: 'optional (whey shake)',
          fat: 'avoid',
          examples: [
            'Banana',
            'Sports drink',
            'Dried fruit',
            'White rice'
          ]
        }
      };
    }
    
    const hoursSinceLast = lastMeal ? this.getHoursSince(lastMeal.time) : 999;
    
    if (hoursSinceLast < 2) {
      return {
        recommended: false,
        reason: 'Recent meal should provide adequate energy',
        suggestion: 'If energy feels low, small amount of fast carbs (15-20g) is acceptable'
      };
    }
    
    return {
      recommended: true,
      timing: 'Now to 1h before',
      meal: {
        carbs: '20-40g',
        protein: '15-25g',
        fat: 'low (<5g)',
        examples: [
          'Protein shake + fruit',
          'Rice cakes + jam',
          'White bread + honey'
        ]
      }
    };
  }

  recommendPostWorkoutNutrition() {
    return {
      timing: 'Within 2 hours post-workout',
      meal: {
        carbs: `${Math.round(this.user.current_weight * 0.8)}-${Math.round(this.user.current_weight * 1.2)}g`,
        protein: `${Math.round(this.user.current_weight * 0.25)}-${Math.round(this.user.current_weight * 0.4)}g`,
        fat: 'moderate',
        rationale: 'Replenish glycogen and support muscle protein synthesis'
      },
      examples: [
        'Chicken + rice + vegetables',
        'Protein shake + banana + oats',
        'Salmon + sweet potato + salad',
        'Greek yogurt + granola + fruit'
      ],
      priority: this.workout.type === 'strength' ? 'Protein + Carbs (equal priority)' : 
                this.workout.type === 'cardio' ? 'Carbs > Protein' :
                'Protein + Carbs'
    };
  }

  // Utility functions
  getHoursSince(timestamp) {
    return (Date.now() - new Date(timestamp).getTime()) / (1000 * 60 * 60);
  }

  getHoursUntil(timestamp) {
    return (new Date(timestamp).getTime() - Date.now()) / (1000 * 60 * 60);
  }

  getDaysUntil(dateString) {
    return Math.ceil((new Date(dateString) - Date.now()) / (1000 * 60 * 60 * 24));
  }

  average(arr) {
    if (!arr || arr.length === 0) return 0;
    return arr.reduce((sum, val) => sum + (val || 0), 0) / arr.length;
  }
}

/**
 * Helper function to use the engine
 */
export async function analyzeWorkoutReadiness(userId, workoutId) {
  // This would be called from your components
  // Fetch nutrition and user data, then analyze
  
  const userProfile = await fetchUserProfile(userId);
  const nutritionData = await fetchNutritionData(userId);
  const workoutData = await fetchWorkoutData(workoutId);
  
  const engine = new NutritionPerformanceEngine(userProfile, nutritionData, workoutData);
  return engine.analyze();
}

// Mock fetch functions (implement with Supabase)
async function fetchUserProfile(userId) {
  // Fetch from profiles table
  return {};
}

async function fetchNutritionData(userId) {
  // Fetch from nutrition_logs and daily_nutrition_summary
  return {
    yesterday: {},
    today: {},
    lastMeal: {},
    last7Days: []
  };
}

async function fetchWorkoutData(workoutId) {
  // Fetch from scheduled_workouts
  return {};
}
