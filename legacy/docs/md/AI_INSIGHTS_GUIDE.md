# AI-Powered Insights Feature - Implementation Guide

## Overview

This feature adds intelligent, data-driven recommendations to your Peak performance app by analyzing workout history, recovery patterns, nutrition data, and training load to provide personalized guidance.

## What It Does

The AI Insights system consolidates data from:
- **Workout Logs**: Completion rates, energy levels, mood scores
- **Recovery State**: Recent performance indicators and fatigue signals
- **Nutrition Tracking**: Calorie and protein adherence
- **Training Load**: Volume and intensity trends over time

It then generates:
- **Smart Recommendations**: Prioritized actions to maximize performance
- **Recovery Insights**: When to push hard vs. when to back off
- **Next Workout Guidance**: Whether to proceed as planned or adjust
- **Weekly Progress Summary**: At-a-glance performance metrics

## Files Added

### 1. `/src/utils/recommendationEngine.js`
**Purpose**: Core logic for analyzing user data and generating insights

**Key Functions**:
- `analyzeWorkoutAdherence()` - Calculates completion rate over last 7 days
- `analyzeRecoveryState()` - Evaluates energy/mood from recent workouts
- `analyzeNutrition()` - Tracks adherence to calorie/protein goals
- `analyzeTrainingLoad()` - Monitors volume changes week-over-week
- `generateSmartRecommendation()` - Prioritizes and returns top action item
- `getOptimalNextWorkout()` - Suggests adjustments to planned workouts

### 2. `/src/components/insights/InsightsPanel.jsx`
**Purpose**: Beautiful UI component displaying all insights

**Features**:
- Main AI recommendation card with emoji icons
- 4-panel quick stats grid (Recovery, Adherence, Load, Nutrition)
- Next workout recommendations with adjustments
- Weekly progress summary

### 3. Updated `/src/components/views/HomeView.jsx`
**Purpose**: Integrates InsightsPanel into the home dashboard

**Changes**:
- Added InsightsPanel component below quick stats
- Calculates weekly stats from daySchedule
- Shows "Getting Started" guide for new users
- Conditional rendering based on data availability

## How to Integrate

### Step 1: Update App.jsx to Pass Data

Your main `App.jsx` needs to pass `daySchedule`, `dailyLogs`, and `nutritionGoals` to HomeView:

```jsx
import { useNutritionState } from './hooks/useNutritionState';
import { useLocalStorage } from './hooks/useLocalStorage';

function App() {
  const [daySchedule] = useLocalStorage('day-schedule', {});
  const { dailyLogs, nutritionGoals } = useNutritionState();
  
  // ... other state ...
  
  return (
    <HomeView
      userData={userData}
      workoutSchedule={workoutSchedule}
      daySchedule={daySchedule}
      dailyLogs={dailyLogs}
      nutritionGoals={nutritionGoals}
      setSelectedWorkout={setSelectedWorkout}
      setShowWorkoutLog={setShowWorkoutLog}
      hasInjury={hasInjury}
      injuryDetails={injuryDetails}
    />
  );
}
```

### Step 2: Test the Feature

1. **No Data State**: Open the app fresh - you'll see a "Getting Started" guide
2. **Log Some Workouts**: Schedule and complete 2-3 workouts with energy/mood scores
3. **Add Nutrition Data**: Log meals for a few days
4. **View Insights**: Return to Home - you'll see the AI Insights panel

### Step 3: Customize Recommendations

You can adjust the recommendation logic in `recommendationEngine.js`:

**Adjust Recovery Thresholds**:
```javascript
// Line ~40 in recommendationEngine.js
if (avgEnergy >= 4 && avgMood >= 4) {  // Change these thresholds
  return { state: 'optimal', ... };
}
```

**Change Training Load Sensitivity**:
```javascript
// Line ~95 in recommendationEngine.js
const loadChange = ...;
trend: loadChange > 20 ? 'ramping_up' : ...  // Adjust from 20% to your preference
```

**Modify Priority Scoring**:
```javascript
// Line ~130-180 in recommendationEngine.js
// Add/remove conditions for what triggers high-priority recommendations
```

## Key User Experience Principles

### 1. **Progressive Disclosure**
- New users see a simple onboarding guide
- As they log data, insights gradually appear
- Advanced users get detailed analytics

### 2. **Actionable Recommendations**
- Every insight includes a specific action
- Clear, jargon-free language
- One primary recommendation at a time

### 3. **Contextual Awareness**
- Considers recovery state before recommending intensity
- Balances adherence with performance goals
- Adapts to user's training patterns

### 4. **Visual Hierarchy**
- Main recommendation gets prominent placement
- Quick stats are scannable at a glance
- Color coding (green/yellow/orange/red) for urgency

## Recommendation Priority System

The system uses a priority scoring approach:

**HIGH PRIORITY** (Red/Orange):
- Fatigue detected (energy/mood < 2)
- Training load spike > 30%
- Risk of overtraining

**MEDIUM PRIORITY** (Yellow/Blue):
- Low nutrition adherence (< 70%)
- Inconsistent workout completion (< 60%)
- Protein intake below target

**LOW PRIORITY** (Green):
- Everything on track
- Positive reinforcement
- Progressive overload suggestions

## Example Recommendations

### Scenario 1: Fatigued Athlete
```
😴 Prioritize Recovery
Your recent energy (2.1/5) and mood (2.3/5) indicate fatigue. 
Consider a deload or active recovery session.
→ Schedule a low-intensity workout or rest day
```

### Scenario 2: High Training Load
```
⚠️ High Training Load Detected
Your training volume increased 42% this week. 
Consider a deload to prevent overtraining.
→ Plan 1-2 lighter sessions this week
```

### Scenario 3: Low Protein
```
🥩 Low Protein Intake
You're averaging 62% of your protein goal. 
Protein is crucial for recovery and gains.
→ Add protein-rich foods to each meal
```

### Scenario 4: Crushing It
```
🔥 Crushing It! 💪
Your consistency, recovery, and nutrition are all on point. 
You're primed for a breakthrough.
→ Consider progressive overload in your next session
```

## Extending the Feature

### Add More Data Sources

**Sleep Tracking**:
```javascript
export const analyzeSleep = (sleepLogs) => {
  const avgSleep = average(sleepLogs.map(l => l.hours));
  return {
    avgHours: avgSleep,
    quality: avgSleep >= 7 ? 'good' : 'poor'
  };
};
```

**Injury Risk Detection**:
```javascript
export const detectInjuryRisk = (workoutLogs) => {
  const recentIntensity = getLastNWorkouts(workoutLogs, 3);
  const allHighIntensity = recentIntensity.every(w => w.intensity === 'High');
  return {
    risk: allHighIntensity ? 'elevated' : 'normal',
    recommendation: allHighIntensity ? 'Add recovery day' : null
  };
};
```

### Add Machine Learning

For more sophisticated recommendations, you could:

1. **Track patterns over time** - Store historical recommendations and outcomes
2. **Personalize thresholds** - Learn what "fatigued" means for each user
3. **Predict performance** - Forecast readiness based on past data
4. **Optimize timing** - Suggest best days/times for different workout types

### Create Notification System

Trigger alerts when:
- Recovery state drops to "fatigued" for 3+ days
- Training load increases > 40% in one week
- Protein intake below 50% for 3+ days
- Adherence drops below 40%

## Data Privacy & Performance

### Privacy Considerations
- All data stays local (localStorage)
- No external API calls
- User controls their data completely
- Can export/delete all data easily

### Performance Optimization
- Calculations run on-demand (not continuous)
- Memoized with React hooks where appropriate
- Minimal re-renders with proper state management
- Fast even with 12+ months of data

## Testing Checklist

- [ ] New user sees onboarding guide
- [ ] Insights appear after logging first workout
- [ ] Recovery state updates based on energy/mood
- [ ] Training load calculates correctly
- [ ] Nutrition adherence tracks properly
- [ ] Main recommendation prioritizes correctly
- [ ] Next workout suggestions show adjustments
- [ ] Weekly summary displays accurate stats
- [ ] Works with no nutrition data
- [ ] Works with no workout data
- [ ] Handles edge cases (0 workouts planned, etc.)

## Common Issues & Solutions

### Issue: Insights not appearing
**Solution**: Check that you're passing `daySchedule`, `dailyLogs`, and `nutritionGoals` props to HomeView

### Issue: Stats showing 0/0 or —
**Solution**: Log at least one workout with completion data (energy/mood scores)

### Issue: Recommendations seem off
**Solution**: Adjust thresholds in `recommendationEngine.js` based on your sport/goals

### Issue: Performance feels slow
**Solution**: Limit analysis to last 90 days instead of all-time data

## Future Enhancements

- [ ] Goal setting wizard (strength, endurance, weight loss)
- [ ] Trend charts (4-week rolling averages)
- [ ] Comparison to similar athletes
- [ ] Exercise-specific progression tracking
- [ ] Deload week auto-scheduling
- [ ] Integration with wearables (heart rate, HRV)
- [ ] Coach mode (share insights with trainer)
- [ ] Export insights as PDF reports

## Support

For questions or customizations:
1. Review the inline comments in `recommendationEngine.js`
2. Check example scenarios in this doc
3. Experiment with threshold values for your needs

---

**Remember**: The goal is to make users feel understood and supported, not overwhelmed with data. Keep recommendations simple, specific, and actionable.
