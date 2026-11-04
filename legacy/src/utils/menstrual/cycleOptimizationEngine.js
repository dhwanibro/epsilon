/**
 * Menstrual Cycle Optimization Engine
 * 
 * Scientifically-backed workout intensity adjustments based on menstrual cycle phases.
 * 
 * References:
 * - McNulty et al. (2020) - "The Effects of Menstrual Cycle Phase on Exercise Performance"
 * - Carmichael et al. (2021) - "The Impact of Menstrual Cycle Phase on Athletic Performance"
 * - Janse de Jonge (2003) - "Effects of the Menstrual Cycle on Exercise Performance"
 */

export class MenstrualCycleOptimizer {
  constructor(userProfile, cycleData) {
    this.user = userProfile;
    this.cycle = cycleData;
    
    // User's preference from onboarding
    this.adjustmentLevel = userProfile.menstrual_adjustment; // 'light', 'significant', 'none'
    
    // Calculate current phase
    this.currentPhase = this.calculateCurrentPhase();
  }

  /**
   * Calculate which phase of the cycle the user is currently in
   */
  calculateCurrentPhase() {
    if (!this.cycle || !this.cycle.lastPeriodStart || !this.cycle.averageCycleLength) {
      return null;
    }

    const today = new Date();
    const lastPeriodStart = new Date(this.cycle.lastPeriodStart);
    const daysSinceLastPeriod = Math.floor((today - lastPeriodStart) / (1000 * 60 * 60 * 24));
    const cycleDay = (daysSinceLastPeriod % this.cycle.averageCycleLength) + 1;

    // Standard phase breakdown for a 28-day cycle
    // Adjust proportionally for different cycle lengths
    const cycleLengthRatio = this.cycle.averageCycleLength / 28;

    const menstrualEnd = Math.round(5 * cycleLengthRatio);
    const follicularEnd = Math.round(14 * cycleLengthRatio);
    const ovulationEnd = Math.round(16 * cycleLengthRatio);
    const lutealEnd = this.cycle.averageCycleLength;

    if (cycleDay <= menstrualEnd) {
      return {
        phase: 'menstrual',
        cycleDay,
        dayInPhase: cycleDay,
        phaseDuration: menstrualEnd,
        description: 'Menstrual Phase (Period)',
        hormoneProfile: 'Low estrogen and progesterone'
      };
    } else if (cycleDay <= follicularEnd) {
      return {
        phase: 'follicular',
        cycleDay,
        dayInPhase: cycleDay - menstrualEnd,
        phaseDuration: follicularEnd - menstrualEnd,
        description: 'Follicular Phase (Post-Period)',
        hormoneProfile: 'Rising estrogen'
      };
    } else if (cycleDay <= ovulationEnd) {
      return {
        phase: 'ovulation',
        cycleDay,
        dayInPhase: cycleDay - follicularEnd,
        phaseDuration: ovulationEnd - follicularEnd,
        description: 'Ovulation Phase (Peak)',
        hormoneProfile: 'Peak estrogen, LH surge'
      };
    } else {
      return {
        phase: 'luteal',
        cycleDay,
        dayInPhase: cycleDay - ovulationEnd,
        phaseDuration: lutealEnd - ovulationEnd,
        description: 'Luteal Phase (Pre-Period)',
        hormoneProfile: 'High progesterone, declining estrogen'
      };
    }
  }

  /**
   * Get workout modifications for current cycle phase
   */
  getWorkoutModifications(workout) {
    if (!this.currentPhase || this.adjustmentLevel === 'none') {
      return {
        shouldAdjust: false,
        currentPhase: this.currentPhase,
        message: 'No cycle-based adjustments configured'
      };
    }

    const phase = this.currentPhase.phase;
    const isSignificantAdjustment = this.adjustmentLevel === 'significant';
    
    let modifications = {
      shouldAdjust: true,
      currentPhase: this.currentPhase,
      phase,
      suggestions: [],
      intensityModifier: 0,
      volumeModifier: 0,
      recoveryRecommendation: '',
      rationale: ''
    };

    switch (phase) {
      case 'menstrual':
        modifications = this.getMenstrualPhaseModifications(workout, isSignificantAdjustment);
        break;
      case 'follicular':
        modifications = this.getFollicularPhaseModifications(workout, isSignificantAdjustment);
        break;
      case 'ovulation':
        modifications = this.getOvulationPhaseModifications(workout, isSignificantAdjustment);
        break;
      case 'luteal':
        modifications = this.getLutealPhaseModifications(workout, isSignificantAdjustment);
        break;
    }

    modifications.currentPhase = this.currentPhase;
    modifications.adjustmentLevel = this.adjustmentLevel;

    return modifications;
  }

  /**
   * Menstrual Phase (Days 1-5): Low energy, increased inflammation
   */
  getMenstrualPhaseModifications(workout, isSignificant) {
    const baseIntensityReduction = isSignificant ? -20 : -10;
    const baseVolumeReduction = isSignificant ? -25 : -15;

    let suggestions = [];
    let intensityModifier = baseIntensityReduction;
    let volumeModifier = baseVolumeReduction;

    const dayInPhase = this.currentPhase.dayInPhase;
    const isEarlyPeriod = dayInPhase <= 2;
    const isLatePeriod = dayInPhase >= 4;

    // Early period (Days 1-2): Most challenging
    if (isEarlyPeriod && isSignificant) {
      intensityModifier = -30;
      volumeModifier = -30;
    }

    // Late period (Days 4-5): Energy returning
    if (isLatePeriod) {
      intensityModifier += 5;
      volumeModifier += 5;
    }

    if (workout.type === 'Strength' || workout.type === 'strength') {
      suggestions.push({
        type: 'weight',
        modification: isSignificant ? 'Reduce weights by 15-20%' : 'Reduce weights by 10-15%',
        reason: 'Lower pain tolerance and reduced force production during menstruation'
      });
      
      suggestions.push({
        type: 'volume',
        modification: isSignificant ? 'Reduce sets by 1-2 or reps by 20-30%' : 'Reduce reps by 10-15% per set',
        reason: 'Decreased glycogen storage and recovery capacity'
      });

      suggestions.push({
        type: 'exercise_selection',
        modification: 'Focus on upper body and avoid heavy spinal loading',
        reason: 'Reduce stress on pelvic floor and core during menstruation'
      });

      if (isSignificant) {
        suggestions.push({
          type: 'rest',
          modification: 'Extend rest periods by 30-60 seconds',
          reason: 'Support recovery with hormones at baseline'
        });
      }
    }

    if (workout.type === 'Cardio' || workout.type === 'cardio') {
      suggestions.push({
        type: 'intensity',
        modification: isSignificant ? 'Reduce pace/power by 15-20%' : 'Reduce pace/power by 10%',
        reason: 'Lower VO2 max and endurance capacity during menstruation'
      });

      suggestions.push({
        type: 'duration',
        modification: isSignificant ? 'Shorten session by 25-30%' : 'Shorten session by 15%',
        reason: 'Maintain frequency but reduce total training load'
      });

      suggestions.push({
        type: 'modality',
        modification: 'Switch to low-impact (cycling, swimming) if experiencing cramping',
        reason: 'Reduce pelvic floor stress and maintain blood flow'
      });
    }

    if (workout.type === 'HIIT' || workout.type === 'hiit') {
      if (isSignificant) {
        suggestions.push({
          type: 'substitution',
          modification: 'Consider switching to moderate steady-state cardio',
          reason: 'HIIT may be too demanding during peak symptoms'
        });
      } else {
        suggestions.push({
          type: 'intensity',
          modification: 'Reduce work intervals by 10-15% or extend recovery by 50%',
          reason: 'Maintain training stimulus with reduced stress'
        });
      }
    }

    // General recommendations
    suggestions.push({
      type: 'general',
      modification: 'Prioritize mobility, stretching, and light yoga',
      reason: 'Support blood flow and reduce cramping'
    });

    if (isEarlyPeriod) {
      suggestions.push({
        type: 'general',
        modification: 'Consider a rest day or active recovery if symptoms are severe',
        reason: 'Listen to your body - training is meant to enhance, not deplete'
      });
    }

    return {
      shouldAdjust: true,
      phase: 'menstrual',
      suggestions,
      intensityModifier,
      volumeModifier,
      recoveryRecommendation: isSignificant 
        ? 'Extended recovery (48-72h for intense sessions)' 
        : 'Standard recovery with extra sleep emphasis',
      rationale: 'Low hormone levels reduce recovery capacity and performance. Focus on maintenance rather than progression.',
      emoji: '🩸',
      color: 'red'
    };
  }

  /**
   * Follicular Phase (Days 6-14): Rising energy, optimal for progression
   */
  getFollicularPhaseModifications(workout, isSignificant) {
    const baseIntensityBoost = isSignificant ? 10 : 5;
    const baseVolumeBoost = isSignificant ? 15 : 8;

    let suggestions = [];
    let intensityModifier = baseIntensityBoost;
    let volumeModifier = baseVolumeBoost;

    const dayInPhase = this.currentPhase.dayInPhase;
    const isLateFollicular = dayInPhase >= 7;

    // Late follicular: approaching ovulation, peak performance
    if (isLateFollicular) {
      intensityModifier += 5;
      volumeModifier += 5;
    }

    if (workout.type === 'Strength' || workout.type === 'strength') {
      suggestions.push({
        type: 'weight',
        modification: isSignificant ? 'Increase weights by 5-10% or attempt PRs' : 'Progress as planned, confidence is high',
        reason: 'Estrogen supports muscle protein synthesis and reduces perceived exertion'
      });

      suggestions.push({
        type: 'volume',
        modification: isSignificant ? 'Add 1-2 extra sets or increase reps by 10-15%' : 'Standard volume, push towards upper range',
        reason: 'Enhanced recovery and anabolic environment'
      });

      if (isLateFollicular) {
        suggestions.push({
          type: 'progression',
          modification: 'Ideal time for progressive overload and PRs',
          reason: 'Peak strength and power output coincide with estrogen peak'
        });
      }

      suggestions.push({
        type: 'exercise_selection',
        modification: 'Compound lifts and explosive movements are optimal',
        reason: 'Neuromuscular efficiency is enhanced'
      });
    }

    if (workout.type === 'Cardio' || workout.type === 'cardio') {
      suggestions.push({
        type: 'intensity',
        modification: isSignificant ? 'Increase pace/power by 5-10%' : 'Progress as planned',
        reason: 'Improved cardiovascular efficiency and oxygen utilization'
      });

      suggestions.push({
        type: 'duration',
        modification: 'Can extend session by 10-15% if desired',
        reason: 'Enhanced fat oxidation and endurance'
      });

      suggestions.push({
        type: 'modality',
        modification: 'Great time for interval training and tempo work',
        reason: 'High lactate tolerance during this phase'
      });
    }

    if (workout.type === 'HIIT' || workout.type === 'hiit') {
      suggestions.push({
        type: 'intensity',
        modification: isSignificant ? 'Push to 95-100% max effort' : 'Standard HIIT intensity',
        reason: 'Peak anaerobic capacity and recovery between intervals'
      });

      suggestions.push({
        type: 'volume',
        modification: 'Can add 1-2 extra intervals',
        reason: 'Superior recovery and adaptation'
      });
    }

    // General recommendations
    suggestions.push({
      type: 'general',
      modification: 'Prioritize skill development and technical work',
      reason: 'Enhanced motor learning and coordination'
    });

    suggestions.push({
      type: 'general',
      modification: 'Optimal phase for competing or testing maxes',
      reason: 'Performance metrics are elevated'
    });

    return {
      shouldAdjust: true,
      phase: 'follicular',
      suggestions,
      intensityModifier,
      volumeModifier,
      recoveryRecommendation: 'Standard recovery - body is primed for adaptation',
      rationale: 'Rising estrogen enhances strength, power, and recovery. Ideal time to push boundaries and set PRs.',
      emoji: '📈',
      color: 'green'
    };
  }

  /**
   * Ovulation Phase (Days 14-16): Peak performance window
   */
  getOvulationPhaseModifications(workout, isSignificant) {
    const baseIntensityBoost = isSignificant ? 15 : 8;
    const baseVolumeBoost = isSignificant ? 20 : 10;

    let suggestions = [];
    let intensityModifier = baseIntensityBoost;
    let volumeModifier = baseVolumeBoost;

    if (workout.type === 'Strength' || workout.type === 'strength') {
      suggestions.push({
        type: 'weight',
        modification: 'GO FOR PRs! Peak strength and power output',
        reason: 'Maximum testosterone and estrogen create optimal anabolic environment'
      });

      suggestions.push({
        type: 'volume',
        modification: isSignificant ? 'Can handle 15-20% more volume' : '10-15% volume increase is safe',
        reason: 'Pain tolerance at peak, recovery is maximized'
      });

      suggestions.push({
        type: 'exercise_selection',
        modification: 'Perfect time for 1RM testing or heavy triples',
        reason: 'Neuromuscular recruitment is optimal'
      });

      suggestions.push({
        type: 'rest',
        modification: 'Can reduce rest periods by 15-20%',
        reason: 'Enhanced cardiovascular efficiency and recovery'
      });
    }

    if (workout.type === 'Cardio' || workout.type === 'cardio') {
      suggestions.push({
        type: 'intensity',
        modification: 'Push pace by 10-15%, attempt time trials',
        reason: 'VO2 max and lactate threshold are elevated'
      });

      suggestions.push({
        type: 'duration',
        modification: 'Can extend by 15-20% without excess fatigue',
        reason: 'Fat oxidation and glycogen utilization are optimal'
      });

      suggestions.push({
        type: 'modality',
        modification: 'Perfect for race simulations or benchmark workouts',
        reason: 'All systems firing optimally'
      });
    }

    if (workout.type === 'HIIT' || workout.type === 'hiit') {
      suggestions.push({
        type: 'intensity',
        modification: 'Max effort (100%) is sustainable and beneficial',
        reason: 'Peak anaerobic and aerobic capacity'
      });

      suggestions.push({
        type: 'volume',
        modification: 'Add 2-3 extra intervals if feeling strong',
        reason: 'Recovery between sets is maximized'
      });

      suggestions.push({
        type: 'technique',
        modification: 'Focus on explosive power and speed',
        reason: 'Power output is at monthly peak'
      });
    }

    // General recommendations
    suggestions.push({
      type: 'general',
      modification: '⭐ PEAK PERFORMANCE WINDOW - Schedule important competitions now',
      reason: 'This is your physiological peak'
    });

    suggestions.push({
      type: 'general',
      modification: 'Confidence and mood are elevated - trust your body',
      reason: 'Hormonal profile supports assertiveness and risk-taking'
    });

    suggestions.push({
      type: 'caution',
      modification: 'Be mindful of injury risk with increased joint laxity',
      reason: 'Elevated estrogen can affect ligament tension'
    });

    return {
      shouldAdjust: true,
      phase: 'ovulation',
      suggestions,
      intensityModifier,
      volumeModifier,
      recoveryRecommendation: 'Fast recovery - take advantage but don\'t overdo it',
      rationale: 'Peak hormonal state creates optimal conditions for performance. This is your time to shine!',
      emoji: '⭐',
      color: 'yellow'
    };
  }

  /**
   * Luteal Phase (Days 17-28): Declining energy, increased fatigue
   */
  getLutealPhaseModifications(workout, isSignificant) {
    const dayInPhase = this.currentPhase.dayInPhase;
    const isEarlyLuteal = dayInPhase <= 5;
    const isMidLuteal = dayInPhase > 5 && dayInPhase <= 10;
    const isLateLuteal = dayInPhase > 10; // PMS phase

    let baseIntensityReduction = 0;
    let baseVolumeReduction = 0;

    // Early luteal: still decent
    if (isEarlyLuteal) {
      baseIntensityReduction = isSignificant ? -5 : 0;
      baseVolumeReduction = isSignificant ? -8 : -5;
    }
    // Mid luteal: declining
    else if (isMidLuteal) {
      baseIntensityReduction = isSignificant ? -12 : -8;
      baseVolumeReduction = isSignificant ? -15 : -10;
    }
    // Late luteal (PMS): most challenging
    else {
      baseIntensityReduction = isSignificant ? -18 : -12;
      baseVolumeReduction = isSignificant ? -20 : -15;
    }

    let suggestions = [];
    let intensityModifier = baseIntensityReduction;
    let volumeModifier = baseVolumeReduction;

    if (workout.type === 'Strength' || workout.type === 'strength') {
      if (isLateLuteal) {
        suggestions.push({
          type: 'weight',
          modification: isSignificant ? 'Reduce weights by 10-15%' : 'Reduce weights by 8-10%',
          reason: 'Decreased strength and power output during late luteal phase'
        });

        suggestions.push({
          type: 'volume',
          modification: isSignificant ? 'Cut 1-2 sets or reduce reps by 15-20%' : 'Reduce reps by 10-15%',
          reason: 'Fatigue accumulates faster due to hormonal shifts'
        });
      } else if (isMidLuteal) {
        suggestions.push({
          type: 'weight',
          modification: 'Maintain current weights but focus on form',
          reason: 'Performance is declining but still workable'
        });

        suggestions.push({
          type: 'volume',
          modification: isSignificant ? 'Reduce sets by 1 or reps by 10%' : 'Standard volume, avoid pushing beyond',
          reason: 'Progesterone increases core temperature and perceived exertion'
        });
      } else {
        suggestions.push({
          type: 'volume',
          modification: 'Standard volume, but listen to your body',
          reason: 'Early luteal is still manageable'
        });
      }

      suggestions.push({
        type: 'rest',
        modification: isLateLuteal ? 'Extend rest by 30-45 seconds' : 'Standard rest periods',
        reason: 'Recovery between sets is slower'
      });

      suggestions.push({
        type: 'exercise_selection',
        modification: 'Prefer compound movements over isolation, avoid testing maxes',
        reason: 'Efficiency over volume in this phase'
      });
    }

    if (workout.type === 'Cardio' || workout.type === 'cardio') {
      if (isLateLuteal) {
        suggestions.push({
          type: 'intensity',
          modification: isSignificant ? 'Reduce pace by 12-15%' : 'Reduce pace by 8-10%',
          reason: 'Elevated core temperature and increased perceived exertion'
        });

        suggestions.push({
          type: 'duration',
          modification: isSignificant ? 'Shorten by 20-25%' : 'Shorten by 15%',
          reason: 'Fatigue resistance is lower'
        });
      } else {
        suggestions.push({
          type: 'intensity',
          modification: 'Maintain steady state, avoid intervals',
          reason: 'Lactate clearance is reduced'
        });
      }

      suggestions.push({
        type: 'modality',
        modification: 'Low-impact options (cycling, swimming) may feel better',
        reason: 'Reduced joint stability and increased water retention'
      });
    }

    if (workout.type === 'HIIT' || workout.type === 'hiit') {
      if (isLateLuteal) {
        if (isSignificant) {
          suggestions.push({
            type: 'substitution',
            modification: 'Consider switching to steady-state or tempo work',
            reason: 'HIIT may be too taxing during PMS phase'
          });
        } else {
          suggestions.push({
            type: 'intensity',
            modification: 'Reduce work intervals by 15% and extend recovery by 50%',
            reason: 'Maintain training frequency with reduced stress'
          });
        }
      } else {
        suggestions.push({
          type: 'intensity',
          modification: 'Moderate intervals (80-85%) rather than max effort',
          reason: 'Recovery between intervals is compromised'
        });
      }
    }

    // General recommendations
    if (isLateLuteal) {
      suggestions.push({
        type: 'general',
        modification: 'Focus on technique, mobility, and lighter "deload" style training',
        reason: 'Body needs recovery before next cycle begins'
      });

      suggestions.push({
        type: 'general',
        modification: 'Extra carbs and salt may help with cravings and energy',
        reason: 'Metabolic rate is elevated, body needs more fuel'
      });

      suggestions.push({
        type: 'mindset',
        modification: 'Be compassionate with yourself - reduced performance is biological, not mental',
        reason: 'PMS affects motivation and perception of effort'
      });
    } else if (isMidLuteal) {
      suggestions.push({
        type: 'general',
        modification: 'Maintain training consistency but avoid pushing PRs',
        reason: 'Progesterone phase is about maintenance'
      });
    }

    return {
      shouldAdjust: true,
      phase: 'luteal',
      subPhase: isEarlyLuteal ? 'early' : isMidLuteal ? 'mid' : 'late',
      suggestions,
      intensityModifier,
      volumeModifier,
      recoveryRecommendation: isLateLuteal 
        ? 'Extended recovery (48-72h minimum)' 
        : isMidLuteal 
        ? 'Standard to slightly extended recovery'
        : 'Standard recovery',
      rationale: isLateLuteal 
        ? 'Late luteal/PMS: Progesterone dominance increases fatigue and core temperature. Prioritize consistency over intensity.'
        : isMidLuteal
        ? 'Mid-luteal: Progesterone rising reduces performance. Focus on maintenance and form.'
        : 'Early luteal: Still manageable training conditions, but monitor fatigue.',
      emoji: isLateLuteal ? '😴' : '📉',
      color: isLateLuteal ? 'orange' : 'yellow'
    };
  }

  /**
   * Generate user-friendly summary for display
   */
  getSummary() {
    if (!this.currentPhase) {
      return null;
    }

    const modifications = this.getWorkoutModifications({ type: 'general' });

    return {
      phase: this.currentPhase,
      cycleDay: this.currentPhase.cycleDay,
      daysUntilNextPeriod: this.getDaysUntilNextPeriod(),
      adjustmentLevel: this.adjustmentLevel,
      emoji: modifications.emoji,
      color: modifications.color,
      shortSummary: this.getShortPhaseSummary(),
      recommendations: modifications.suggestions.slice(0, 3) // Top 3 recommendations
    };
  }

  getShortPhaseSummary() {
    if (!this.currentPhase) return '';

    const phase = this.currentPhase.phase;

    switch (phase) {
      case 'menstrual':
        return 'Lower intensity, prioritize recovery';
      case 'follicular':
        return 'Great energy, push for PRs';
      case 'ovulation':
        return 'PEAK PERFORMANCE - Go all out!';
      case 'luteal':
        const dayInPhase = this.currentPhase.dayInPhase;
        if (dayInPhase > 10) return 'PMS phase - be gentle with yourself';
        if (dayInPhase > 5) return 'Energy declining, maintain consistency';
        return 'Still good energy, avoid pushing limits';
      default:
        return '';
    }
  }

  getDaysUntilNextPeriod() {
    if (!this.cycle || !this.cycle.averageCycleLength || !this.currentPhase) {
      return null;
    }

    return this.cycle.averageCycleLength - this.currentPhase.cycleDay;
  }
}

/**
 * Helper function to apply modifications to a workout
 */
export function applyMenstrualModifications(workout, modifications) {
  if (!modifications.shouldAdjust) {
    return workout;
  }

  const modifiedWorkout = { ...workout };

  // Apply intensity modifier to workout intensity
  if (modifications.intensityModifier !== 0) {
    // Store original intensity for reference
    modifiedWorkout.originalIntensity = workout.intensity;
    
    // Adjust based on modifier
    if (modifications.intensityModifier > 0) {
      // Boost intensity
      if (workout.intensity === 'Low') modifiedWorkout.intensity = 'Medium';
      else if (workout.intensity === 'Medium') modifiedWorkout.intensity = 'High';
    } else if (modifications.intensityModifier < -10) {
      // Significant reduction
      if (workout.intensity === 'High') modifiedWorkout.intensity = 'Medium';
      else if (workout.intensity === 'Medium') modifiedWorkout.intensity = 'Low';
    } else if (modifications.intensityModifier < 0) {
      // Moderate reduction - add note but don't change category
      modifiedWorkout.intensityNote = `Reduced from planned ${workout.intensity}`;
    }
  }

  // Apply volume modifier to exercises
  if (modifications.volumeModifier !== 0 && workout.exercises) {
    modifiedWorkout.exercises = workout.exercises.map(exercise => {
      const modifiedExercise = { ...exercise };
      
      // Adjust sets/reps based on volume modifier
      if (exercise.sets && exercise.reps) {
        const volumeMultiplier = 1 + (modifications.volumeModifier / 100);
        
        // Store originals
        modifiedExercise.originalSets = exercise.sets;
        modifiedExercise.originalReps = exercise.reps;
        
        // Apply modifications
        if (modifications.volumeModifier < 0) {
          // Reduce volume - prefer reducing reps over sets
          modifiedExercise.reps = Math.max(1, Math.round(exercise.reps * volumeMultiplier));
        } else {
          // Increase volume - add sets or reps
          if (exercise.sets < 5) {
            modifiedExercise.sets = Math.min(6, exercise.sets + 1);
          } else {
            modifiedExercise.reps = Math.round(exercise.reps * volumeMultiplier);
          }
        }
      }
      
      return modifiedExercise;
    });
  }

  // Add cycle-specific notes
  modifiedWorkout.cycleModifications = {
    phase: modifications.phase,
    adjustmentLevel: modifications.adjustmentLevel,
    rationale: modifications.rationale,
    topSuggestions: modifications.suggestions.slice(0, 3)
  };

  return modifiedWorkout;
}
