/**
 * Enhanced Nutrition-Performance Engine
 * 
 * Advanced logic for adjusting workout recommendations based on macronutrient intake,
 * particularly carbohydrate and fat manipulation for performance optimization.
 * 
 * Scientific Basis:
 * - Glycogen supercompensation from high-carb days
 * - Fat adaptation and metabolic flexibility
 * - Nutrient timing for performance
 */

import { NutritionPerformanceEngine } from './nutritionPerformanceEngine';

export class EnhancedNutritionEngine extends NutritionPerformanceEngine {
  constructor(userProfile, nutritionData, workoutData) {
    super(userProfile, nutritionData, workoutData);
    
    // Analyze macronutrient patterns
    this.macroProfile = this.analyzeMacronutrientProfile();
  }

  /**
   * Analyze recent macronutrient intake patterns
   */
  analyzeMacronutrientProfile() {
    const yesterday = this.nutrition.yesterday;
    const last3Days = this.nutrition.last7Days?.slice(0, 3) || [];
    
    if (!yesterday) {
      return { type: 'unknown', confidence: 0 };
    }

    const targets = this.targets;
    
    // Yesterday's macro ratios
    const yesterdayCarbRatio = yesterday.carbs / targets.carbs;
    const yesterdayFatRatio = yesterday.fat / targets.fat;
    
    // Average over last 3 days
    const avg3DayCarbs = last3Days.length > 0 
      ? this.average(last3Days.map(d => d.carbs)) 
      : yesterday.carbs;
    const avg3DayFat = last3Days.length > 0 
      ? this.average(last3Days.map(d => d.fat)) 
      : yesterday.fat;
    
    const avg3DayCarbRatio = avg3DayCarbs / targets.carbs;
    const avg3DayFatRatio = avg3DayFat / targets.fat;
    
    // Determine macro profile
    let profile = {
      type: 'balanced',
      yesterdayCarbRatio,
      yesterdayFatRatio,
      avg3DayCarbRatio,
      avg3DayFatRatio,
      confidence: 'medium'
    };

    // High carb day detection
    if (yesterdayCarbRatio >= 1.3) {
      profile.type = 'high_carb';
      profile.confidence = 'high';
      profile.description = 'Glycogen stores loaded from high-carb day';
    }
    // Very high carb (carb loading)
    else if (yesterdayCarbRatio >= 1.5) {
      profile.type = 'carb_loaded';
      profile.confidence = 'very_high';
      profile.description = 'Glycogen supercompensation from carb loading';
    }
    // Low carb day
    else if (yesterdayCarbRatio <= 0.6 && yesterdayFatRatio >= 1.2) {
      profile.type = 'high_fat_low_carb';
      profile.confidence = 'high';
      profile.description = 'Fat-adapted state, glycogen partially depleted';
    }
    // Very low carb (keto-like)
    else if (yesterdayCarbRatio <= 0.4 && yesterdayFatRatio >= 1.5) {
      profile.type = 'very_low_carb';
      profile.confidence = 'very_high';
      profile.description = 'Deep ketogenic state, minimal glycogen';
    }
    // Moderate carb, moderate fat
    else if (yesterdayCarbRatio >= 0.8 && yesterdayCarbRatio <= 1.2) {
      profile.type = 'balanced';
      profile.confidence = 'medium';
      profile.description = 'Standard macronutrient balance';
    }
    // Low carb but not high fat (underfeeding)
    else if (yesterdayCarbRatio <= 0.7 && yesterdayFatRatio <= 0.9) {
      profile.type = 'low_energy';
      profile.confidence = 'high';
      profile.description = 'Overall calorie deficit, depleted energy stores';
    }
    // High fat, moderate carb
    else if (yesterdayFatRatio >= 1.3 && yesterdayCarbRatio >= 0.8) {
      profile.type = 'high_fat_moderate_carb';
      profile.confidence = 'medium';
      profile.description = 'Surplus calories with mixed fuel availability';
    }

    // Check for cyclical patterns
    if (last3Days.length >= 3) {
      const carbVariance = this.calculateVariance(last3Days.map(d => d.carbs / targets.carbs));
      const fatVariance = this.calculateVariance(last3Days.map(d => d.fat / targets.fat));
      
      if (carbVariance > 0.15 || fatVariance > 0.15) {
        profile.pattern = 'cyclical';
        profile.patternNote = 'Macros are being cycled - good for periodization';
      } else {
        profile.pattern = 'consistent';
      }
    }

    return profile;
  }

  /**
   * Enhanced analysis with macro-specific recommendations
   */
  analyze() {
    // Get base analysis from parent class
    const baseAnalysis = super.analyze();
    
    // Add macro-specific modifications
    const macroModifications = this.getMacroSpecificModifications();
    
    // Merge suggestions
    baseAnalysis.suggestions = [
      ...macroModifications.suggestions,
      ...baseAnalysis.suggestions
    ];
    
    // Adjust modifiers based on macros
    baseAnalysis.intensityModifier += macroModifications.intensityModifier;
    baseAnalysis.readinessScore = Math.max(0, Math.min(100, 
      baseAnalysis.readinessScore + macroModifications.readinessModifier
    ));
    
    // Add macro profile info
    baseAnalysis.macroProfile = this.macroProfile;
    baseAnalysis.macroRecommendations = macroModifications.workoutRecommendations;
    
    return baseAnalysis;
  }

  /**
   * Get workout modifications based on macro profile
   */
  getMacroSpecificModifications() {
    const profile = this.macroProfile;
    const workout = this.workout;
    
    let suggestions = [];
    let intensityModifier = 0;
    let readinessModifier = 0;
    let workoutRecommendations = {};

    switch (profile.type) {
      case 'high_carb':
        return this.getHighCarbRecommendations(workout);
      case 'carb_loaded':
        return this.getCarbLoadedRecommendations(workout);
      case 'high_fat_low_carb':
        return this.getHighFatLowCarbRecommendations(workout);
      case 'very_low_carb':
        return this.getVeryLowCarbRecommendations(workout);
      case 'low_energy':
        return this.getLowEnergyRecommendations(workout);
      case 'high_fat_moderate_carb':
        return this.getHighFatModerateCarbRecommendations(workout);
      default:
        return {
          suggestions: [],
          intensityModifier: 0,
          readinessModifier: 0,
          workoutRecommendations: {}
        };
    }
  }

  /**
   * High Carb Day Recommendations
   */
  getHighCarbRecommendations(workout) {
    let suggestions = [];
    let intensityModifier = 10;
    let readinessModifier = 15;
    let workoutRecommendations = {};

    suggestions.push({
      type: 'macro_insight',
      message: '🔋 HIGH CARB DAY - Glycogen stores are loaded!',
      priority: 'high'
    });

    if (workout.type === 'Strength' || workout.type === 'strength') {
      intensityModifier += 10;
      
      suggestions.push({
        type: 'weight',
        modification: 'Increase working weight by 5-10%',
        reason: 'Loaded glycogen enhances force production and power output'
      });

      suggestions.push({
        type: 'volume',
        modification: 'Add 1-2 extra sets to main compounds',
        reason: 'Enhanced recovery capacity from carb surplus'
      });

      suggestions.push({
        type: 'exercise_selection',
        modification: 'Perfect day for PR attempts on squat, deadlift, bench',
        reason: 'Glycogen-dependent movements perform best'
      });

      workoutRecommendations = {
        idealExercises: ['Squats', 'Deadlifts', 'Bench Press', 'Overhead Press'],
        volumeAdjustment: '+15-20%',
        intensityAdjustment: '+10-15%',
        restPeriods: 'Standard or slightly reduced',
        sessionLength: 'Can extend by 10-15 minutes'
      };
    }

    if (workout.type === 'Cardio' || workout.type === 'cardio') {
      intensityModifier += 8;
      
      suggestions.push({
        type: 'intensity',
        modification: 'Increase pace/power by 8-12%',
        reason: 'Enhanced glycolytic capacity and endurance'
      });

      suggestions.push({
        type: 'duration',
        modification: 'Can extend session by 20-25%',
        reason: 'Glycogen stores support extended aerobic work'
      });

      suggestions.push({
        type: 'modality',
        modification: 'Great day for tempo runs or threshold work',
        reason: 'Lactate buffering is optimized with high carbs'
      });

      workoutRecommendations = {
        idealWorkouts: ['Tempo runs', 'Threshold intervals', 'Long steady-state'],
        paceIncrease: '8-12%',
        durationIncrease: '20-25%',
        intervalWork: 'Can push into VO2max zone'
      };
    }

    if (workout.type === 'HIIT' || workout.type === 'hiit') {
      intensityModifier += 12;
      
      suggestions.push({
        type: 'intensity',
        modification: 'Go max effort (95-100%) on work intervals',
        reason: 'Glycogen availability determines HIIT performance'
      });

      suggestions.push({
        type: 'volume',
        modification: 'Add 2-3 extra intervals',
        reason: 'Can handle increased training volume'
      });

      suggestions.push({
        type: 'recovery',
        modification: 'Can reduce rest intervals by 10-15%',
        reason: 'Faster glycogen resynthesis between efforts'
      });

      workoutRecommendations = {
        workIntervals: 'Max effort sustainable',
        volumeIncrease: '2-3 extra intervals',
        recoveryReduction: '10-15% shorter rest',
        optimalProtocol: 'Tabata or 30:30 intervals'
      };
    }

    suggestions.push({
      type: 'general',
      modification: '💡 Today is your day to push boundaries',
      reason: 'Carb-loaded state creates optimal performance conditions'
    });

    suggestions.push({
      type: 'timing',
      modification: 'Train within 24-48h of high-carb day for best results',
      reason: 'Glycogen supercompensation peaks at 24-36h post-loading'
    });

    return {
      suggestions,
      intensityModifier,
      readinessModifier,
      workoutRecommendations
    };
  }

  /**
   * Carb Loaded (Very High Carb) Recommendations
   */
  getCarbLoadedRecommendations(workout) {
    const baseRecs = this.getHighCarbRecommendations(workout);
    
    // Amplify the recommendations
    baseRecs.intensityModifier += 5;
    baseRecs.readinessModifier += 10;
    
    baseRecs.suggestions.unshift({
      type: 'macro_insight',
      message: '⚡ SUPERCOMPENSATION MODE - You\'re at peak glycogen!',
      priority: 'critical'
    });

    baseRecs.suggestions.push({
      type: 'competition',
      modification: '🏆 Ideal day for competition or testing PRs',
      reason: 'Glycogen supercompensation maximizes performance capacity'
    });

    baseRecs.suggestions.push({
      type: 'caution',
      modification: 'Watch for potential GI discomfort if carbs were very high',
      reason: 'Excess carbs can cause bloating in some individuals'
    });

    return baseRecs;
  }

  /**
   * High Fat, Low Carb Recommendations
   */
  getHighFatLowCarbRecommendations(workout) {
    let suggestions = [];
    let intensityModifier = -8;
    let readinessModifier = -10;
    let workoutRecommendations = {};

    suggestions.push({
      type: 'macro_insight',
      message: '🥑 HIGH FAT, LOW CARB - Fat-adapted state',
      priority: 'high'
    });

    if (workout.type === 'Strength' || workout.type === 'strength') {
      intensityModifier -= 12;
      
      suggestions.push({
        type: 'weight',
        modification: 'Reduce working weight by 8-12%',
        reason: 'Glycolytic power is compromised without adequate carbs'
      });

      suggestions.push({
        type: 'volume',
        modification: 'Reduce total sets by 10-15% or reps by 15-20%',
        reason: 'Limited glycogen reduces capacity for high-volume work'
      });

      suggestions.push({
        type: 'rest',
        modification: 'Extend rest periods by 30-60 seconds',
        reason: 'ATP resynthesis is slower without glycogen'
      });

      suggestions.push({
        type: 'exercise_selection',
        modification: 'Focus on lower rep ranges (3-5) with longer rest',
        reason: 'Phosphocreatine system less affected by low carbs'
      });

      workoutRecommendations = {
        idealApproach: 'Lower volume, strength-focused (3-5 reps)',
        volumeReduction: '-15-20%',
        intensityReduction: '-10-15%',
        restPeriods: 'Extended by 30-60s',
        avoidExercises: ['High-rep work', 'Drop sets', 'Supersets']
      };
    }

    if (workout.type === 'Cardio' || workout.type === 'cardio') {
      intensityModifier -= 5; // Less affected than strength
      
      suggestions.push({
        type: 'intensity',
        modification: 'Focus on low-moderate intensity (Zone 2)',
        reason: 'Fat oxidation is optimal at lower intensities'
      });

      suggestions.push({
        type: 'duration',
        modification: 'Can maintain or even extend duration at low intensity',
        reason: 'Fat is abundant fuel for aerobic work'
      });

      suggestions.push({
        type: 'modality',
        modification: 'Perfect for long, slow distance or Zone 2 work',
        reason: 'Building mitochondrial density and fat adaptation'
      });

      suggestions.push({
        type: 'avoid',
        modification: 'Avoid threshold or high-intensity intervals',
        reason: 'These rely heavily on glycogen'
      });

      workoutRecommendations = {
        idealWorkouts: ['Zone 2 steady-state', 'Long easy runs', 'Low-intensity cycling'],
        intensityRange: '60-75% max HR',
        durationAdjustment: 'Can extend by 15-30%',
        avoidWorkouts: ['Tempo runs', 'Intervals', 'Threshold work']
      };
    }

    if (workout.type === 'HIIT' || workout.type === 'hiit') {
      intensityModifier -= 20; // Most affected
      
      suggestions.push({
        type: 'substitution',
        modification: '⚠️ Consider replacing HIIT with steady-state today',
        reason: 'HIIT is heavily glycogen-dependent'
      });

      suggestions.push({
        type: 'alternative',
        modification: 'If doing HIIT, switch to longer intervals (2-3min) at 80-85%',
        reason: 'Longer intervals allow more fat contribution'
      });

      suggestions.push({
        type: 'volume',
        modification: 'Reduce total intervals by 30-40%',
        reason: 'Recovery between intervals is significantly impaired'
      });

      workoutRecommendations = {
        primaryRecommendation: 'Switch to steady-state cardio',
        ifDoingHIIT: 'Longer intervals (2-3min), lower intensity (80-85%)',
        volumeReduction: '-30-40%',
        expectedPerformance: 'Significantly reduced without carbs'
      };
    }

    suggestions.push({
      type: 'general',
      modification: '💡 This is a strategic low-carb day - focus on fat adaptation',
      reason: 'Building metabolic flexibility'
    });

    suggestions.push({
      type: 'nutrition',
      modification: 'Consider a small amount of carbs (15-30g) pre-workout if energy is very low',
      reason: 'Minimal carbs can restore some glycolytic function'
    });

    return {
      suggestions,
      intensityModifier,
      readinessModifier,
      workoutRecommendations
    };
  }

  /**
   * Very Low Carb (Keto-like) Recommendations
   */
  getVeryLowCarbRecommendations(workout) {
    const baseRecs = this.getHighFatLowCarbRecommendations(workout);
    
    // More severe modifications
    baseRecs.intensityModifier -= 7;
    baseRecs.readinessModifier -= 10;
    
    baseRecs.suggestions.unshift({
      type: 'macro_insight',
      message: '🥩 VERY LOW CARB - Deep ketogenic state',
      priority: 'critical'
    });

    baseRecs.suggestions.push({
      type: 'caution',
      modification: '⚠️ High-intensity work will be significantly compromised',
      reason: 'Near-zero glycogen availability'
    });

    baseRecs.suggestions.push({
      type: 'recommendation',
      modification: 'If not intentionally keto, consider adding carbs around training',
      reason: 'Performance benefits of carbs likely outweigh fat adaptation at this level'
    });

    return baseRecs;
  }

  /**
   * Low Energy (Underfed) Recommendations
   */
  getLowEnergyRecommendations(workout) {
    let suggestions = [];
    let intensityModifier = -15;
    let readinessModifier = -20;
    let workoutRecommendations = {};

    suggestions.push({
      type: 'macro_insight',
      message: '⚠️ LOW OVERALL ENERGY - Depleted fuel stores',
      priority: 'critical'
    });

    suggestions.push({
      type: 'concern',
      modification: '🔴 Both carbs and fats were low yesterday',
      reason: 'Overall calorie deficit will impair all training'
    });

    if (workout.type === 'Strength' || workout.type === 'strength') {
      suggestions.push({
        type: 'weight',
        modification: 'Reduce weight by 15-20%',
        reason: 'Limited energy availability reduces strength'
      });

      suggestions.push({
        type: 'volume',
        modification: 'Cut volume by 25-30%',
        reason: 'Recovery capacity is severely limited'
      });

      suggestions.push({
        type: 'recommendation',
        modification: 'Consider making this a technique/deload day',
        reason: 'Hard training in a depleted state increases injury risk'
      });

      workoutRecommendations = {
        primaryRecommendation: 'Light technique work or rest day',
        ifTraining: 'Minimal volume, focus on form',
        volumeReduction: '-25-30%',
        intensityReduction: '-15-20%'
      };
    }

    if (workout.type === 'Cardio' || workout.type === 'cardio') {
      suggestions.push({
        type: 'intensity',
        modification: 'Very light intensity only (RPE 3-5)',
        reason: 'Avoid additional energy deficit'
      });

      suggestions.push({
        type: 'duration',
        modification: 'Shorten session by 30-40%',
        reason: 'Risk of overtraining in energy deficit'
      });

      workoutRecommendations = {
        primaryRecommendation: 'Active recovery or rest',
        maxIntensity: 'Zone 1-2 only',
        durationReduction: '-30-40%'
      };
    }

    if (workout.type === 'HIIT' || workout.type === 'hiit') {
      suggestions.push({
        type: 'substitution',
        modification: '🛑 SKIP HIIT TODAY - Replace with gentle movement',
        reason: 'HIIT in depleted state is counterproductive and risky'
      });

      workoutRecommendations = {
        primaryRecommendation: 'Rest day or very light activity',
        explanation: 'HIIT requires adequate fuel to be beneficial'
      };
    }

    suggestions.push({
      type: 'nutrition',
      modification: '🍽️ PRIORITY: Increase food intake today',
      reason: 'Chronic underfueling will lead to overtraining and injury'
    });

    suggestions.push({
      type: 'recovery',
      modification: 'Focus on eating well and sleeping more',
      reason: 'Recovery is more important than training when depleted'
    });

    return {
      suggestions,
      intensityModifier,
      readinessModifier,
      workoutRecommendations
    };
  }

  /**
   * High Fat, Moderate Carb Recommendations
   */
  getHighFatModerateCarbRecommendations(workout) {
    let suggestions = [];
    let intensityModifier = 5;
    let readinessModifier = 8;
    let workoutRecommendations = {};

    suggestions.push({
      type: 'macro_insight',
      message: '🥑 HIGH FAT + MODERATE CARB - Surplus with mixed fuels',
      priority: 'medium'
    });

    suggestions.push({
      type: 'insight',
      modification: 'Good energy availability from calorie surplus',
      reason: 'Both fuel systems are supported'
    });

    if (workout.type === 'Strength' || workout.type === 'strength') {
      suggestions.push({
        type: 'performance',
        modification: 'Standard to slightly enhanced strength performance',
        reason: 'Adequate carbs + calorie surplus supports training'
      });

      suggestions.push({
        type: 'volume',
        modification: 'Can add 5-10% extra volume',
        reason: 'Surplus supports recovery'
      });

      workoutRecommendations = {
        approach: 'Standard training with slight volume increase',
        volumeAdjustment: '+5-10%',
        intensityAdjustment: 'Normal',
        note: 'Not as optimal as high-carb but still good'
      };
    }

    if (workout.type === 'Cardio' || workout.type === 'cardio') {
      suggestions.push({
        type: 'performance',
        modification: 'Good for mixed-intensity work',
        reason: 'Both aerobic and glycolytic systems are fueled'
      });

      suggestions.push({
        type: 'modality',
        modification: 'Can do moderate intervals or steady-state',
        reason: 'Metabolic flexibility from mixed fuel availability'
      });

      workoutRecommendations = {
        idealWorkouts: ['Mixed intervals', 'Fartlek', 'Tempo with recovery'],
        flexibility: 'High - various workout types suitable'
      };
    }

    suggestions.push({
      type: 'general',
      modification: '✓ Versatile training day - most workout types are supported',
      reason: 'Balanced fuel availability'
    });

    return {
      suggestions,
      intensityModifier,
      readinessModifier,
      workoutRecommendations
    };
  }

  /**
   * Calculate variance for pattern detection
   */
  calculateVariance(values) {
    if (values.length < 2) return 0;
    const mean = this.average(values);
    const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
    return Math.sqrt(this.average(squaredDiffs));
  }
}

/**
 * Helper to generate workout adjustments based on nutrition
 */
export function generateNutritionBasedWorkoutAdjustments(userProfile, nutritionData, workout) {
  const engine = new EnhancedNutritionEngine(userProfile, nutritionData, { ...workout, scheduledTime: new Date() });
  const analysis = engine.analyze();
  
  return {
    shouldAdjust: analysis.macroProfile.type !== 'balanced' && analysis.macroProfile.type !== 'unknown',
    macroProfile: analysis.macroProfile,
    suggestions: analysis.macroRecommendations || {},
    intensityAdjustment: analysis.intensityModifier,
    readinessScore: analysis.readinessScore,
    topSuggestions: analysis.suggestions.filter(s => s.priority === 'high' || s.priority === 'critical')
  };
}
