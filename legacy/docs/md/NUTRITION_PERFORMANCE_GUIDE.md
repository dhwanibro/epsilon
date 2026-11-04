# 🍎 Nutrition-Based Performance Predictions - Implementation Guide

## Overview

This feature analyzes a user's nutrition data to predict workout readiness and provide intelligent, science-based suggestions for optimizing performance.

---

## 🧠 How It Works

### The Algorithm

The system analyzes:
1. **Yesterday's macros** (24-48hr glycogen window)
2. **Today's nutrition so far**
3. **Last meal timing and composition**
4. **7-day nutrition trends**
5. **Workout type** (strength/cardio/HIIT)
6. **Training phase** (bulk/cut/maintenance/prep)
7. **User's athlete type**
8. **Competition proximity** (if applicable)

### Output

- **Readiness Score** (0-100)
- **Intensity Modifier** (-30% to +30%)
- **Specific Suggestions** (actionable advice)
- **Pre-workout nutrition recommendations**
- **Post-workout nutrition recommendations**

---

## 📊 Database Schema

### New Tables Added

Run `supabase-nutrition-schema.sql` to add:

1. **nutrition_logs** - Individual meal tracking
2. **daily_nutrition_summary** - Aggregated daily totals
3. **nutrition_targets** - User's daily goals
4. **performance_predictions** - ML training data
5. **Enhanced scheduled_workouts** - Performance tracking

---

## 🎯 Science-Based Rules

### 1. Carbohydrate Impact (Glycogen → Strength & Power)

**Timeframe:** 24-48 hours

| Yesterday's Carbs | Impact on Today | Suggestion |
|-------------------|-----------------|------------|
| ≥120% of target | +15 readiness, +10% intensity | "Go for PRs!" |
| 90-120% | +5 readiness | "Standard energy" |
| 70-90% | -10 readiness, -10% intensity | "Reduce volume 10%" |
| <70% | -20 readiness, -15% intensity | "Recovery day recommended" |

### 2. Meal Timing Impact

| Time Since Last Meal | Impact | Suggestion |
|----------------------|--------|------------|
| <1 hour | -10 readiness | "May feel sluggish" |
| 1-3 hours | +10 readiness, +5% intensity | "Perfect timing!" |
| 3-5 hours | -5 readiness | "Consider small snack" |
| >5 hours | -15 readiness, -10% intensity | "Blood sugar low, eat 20-30g carbs" |

### 3. Workout-Type Specific

**Strength Training:**
- Heavily glycogen-dependent
- High carbs yesterday → +10% intensity
- Low carbs yesterday → -15% intensity

**Endurance (Cardio):**
- Needs multi-day carb loading
- 3-day avg carbs >110% → +15% intensity
- 3-day avg carbs <80% → -20% endurance capacity

**HIIT:**
- Needs BOTH immediate + stored energy
- Good yesterday carbs + good last meal → +12% intensity

---

## 🚀 Setup Instructions

### Step 1: Run Database Migration

```bash
# Open Supabase Dashboard → SQL Editor
# Copy and paste: supabase-nutrition-schema.sql
# Click "Run"
```

This adds:
- nutrition_logs table
- daily_nutrition_summary table
- nutrition_targets table
- performance_predictions table
- Helper function: calculate_daily_nutrition_summary()

### Step 2: Set User's Nutrition Targets

Users need their daily targets set. The algorithm auto-calculates based on:
- Body weight
- Height
- Age
- Sex
- Activity level
- Training phase (bulk/cut/maintenance)
- Athlete type

**Auto-calculated targets:**
```javascript
// Calories: BMR × Activity Multiplier × Phase Adjustment
// Protein: 1.6-2.2g per kg bodyweight
// Fat: 20-30% of calories
// Carbs: Remaining calories
```

### Step 3: Add Component to Your Views

```jsx
import { NutritionPerformanceCard } from '../components/nutrition/NutritionPerformanceCard';

// In HomeView or WorkoutView
<NutritionPerformanceCard workout={nextWorkout} />
```

### Step 4: Users Log Nutrition

Users need to log meals for the system to work. Options:

**Option A: Simple daily summary**
- Just log yesterday's totals manually

**Option B: Meal-by-meal logging**
- Log each meal with timestamps
- System auto-aggregates

**Option C: Import from MyFitnessPal/other apps**
- Future integration

---

## 💡 Usage Examples

### Example 1: Bodybuilder Cutting for Show

**Profile:**
- Athlete type: Competitive
- Phase: Prep (cutting)
- Competition: 6 weeks out
- Target: 2000 cal, 200g protein, 150g carbs, 55g fat

**Yesterday:**
- Calories: 1900 (-5% deficit, good)
- Protein: 210g (+5%, excellent)
- Carbs: 180g (+20%, carb loading)
- Fat: 45g (-18%, cutting strategy)

**Today's Workout:** Heavy leg day (squats)

**Algorithm Output:**
```
Readiness: 82/100
Intensity Modifier: +8%
Primary Suggestion: "🔥 Excellent readiness! Glycogen loaded despite cut. Push hard and go for PRs."

Suggestions:
- "🔋 Glycogen stores well-loaded from yesterday. Energy should be high."
- "💪 Perfect for heavy lifting. Consider pushing for PRs on compounds."
- "📉 Cutting phase: Slight performance reduction expected."
- "✓ Carbs adequate despite deficit. Strength should be maintained."

Glycogen: Loaded
Recovery: Optimal
Energy: Normal

Pre-workout: Banana + coffee (30g carbs) 45min before
```

---

### Example 2: Marathon Runner 2 Weeks Out

**Profile:**
- Athlete type: Goal
- Training for: Boston Marathon (14 days out)
- Target: 2800 cal, 140g protein, 420g carbs, 75g fat

**Last 3 Days Avg:**
- Carbs: 450g (+7%, carb loading)
- Protein: 135g (-4%, acceptable)
- Calories: 2900 (+3%, slight surplus)

**Today's Workout:** 18-mile long run

**Algorithm Output:**
```
Readiness: 88/100
Intensity Modifier: +15%
Primary Suggestion: "🔥 Excellent readiness! Well carb-loaded. Can sustain higher pace for longer duration."

Suggestions:
- "✅ Excellent nutrition consistency this week. Recovery optimal."
- "🏃 Well carb-loaded. Can sustain higher pace for longer duration."
- "🎯 Competition in 14 days - maintain current nutrition strategy"

Glycogen: Loaded
Recovery: Optimal
Energy: High

Pre-workout: Oatmeal + banana (80g carbs) 2h before
```

---

### Example 3: Casual User, Low Energy

**Profile:**
- Athlete type: Casual
- Phase: Maintenance
- Target: 2200 cal, 110g protein, 250g carbs, 70g fat

**Yesterday:**
- Calories: 1600 (-27% deficit)
- Protein: 85g (-23% deficit)
- Carbs: 180g (-28% deficit)
- Last meal: 6 hours ago

**Today's Workout:** Upper body strength

**Algorithm Output:**
```
Readiness: 35/100
Intensity Modifier: -18%
Primary Suggestion: "🔴 Low readiness. Consider a recovery day or light technique work."

Suggestions:
- "⚠️ Significantly low carbs yesterday. Glycogen likely depleted."
- "This may be a good recovery/technique day rather than high-intensity."
- "🔴 Long gap since last meal (>5h). Blood sugar likely low."
- "Recommend 20-30g quick carbs before starting workout."
- "🔴 Severe calorie deficit (27% below target). Performance will be impacted."

Glycogen: Depleted
Recovery: Suboptimal
Energy: Very Low

Pre-workout: URGENT - Eat 30g quick carbs NOW before training
```

---

## 📱 UI/UX Flow

### 1. Home Screen Integration

Show the nutrition performance card when:
- User has logged nutrition (yesterday at minimum)
- User has upcoming workout
- User is fitness/goal/competitive athlete type

Don't show for:
- Casual users with no nutrition data
- Users who haven't set targets

### 2. Color Coding

| Readiness | Color | Icon |
|-----------|-------|------|
| 80-100 | Green | 🔥 Flame |
| 60-79 | Blue | 🔋 Battery |
| 40-59 | Yellow | ⚠️ Warning |
| 0-39 | Red | 🔴 Alert |

### 3. Expandable Details

By default: Show readiness score + primary suggestion

On expand: Show all suggestions + pre-workout nutrition

### 4. Before Workout Modal

When user clicks "Start Workout", optionally show:
```
Your Readiness: 75/100

Based on nutrition, we recommend:
✓ Standard intensity
✓ Pre-workout: Banana + coffee

Feeling different? You can always adjust during workout.

[Start Workout]  [View Full Analysis]
```

---

## 🧪 Testing Scenarios

### Test 1: High Carb Day → Strong Performance
```
Yesterday: 350g carbs (125% of target)
Expected: Readiness 75-85, Intensity +8-10%
Suggestions: "Go for PRs", "Add extra set"
```

### Test 2: Low Carb Day → Reduced Performance
```
Yesterday: 100g carbs (40% of target)
Expected: Readiness 30-40, Intensity -15-20%
Suggestions: "Reduce volume", "Recovery day"
```

### Test 3: Perfect Pre-Workout Timing
```
Last meal: 2h ago, 50g carbs, 30g protein
Expected: +10 readiness, +5% intensity
Suggestions: "Perfect timing!"
```

### Test 4: Fasted Training (5+ hours)
```
Last meal: 6h ago
Expected: -15 readiness, -10% intensity
Suggestions: "Eat 20-30g quick carbs now"
```

### Test 5: Competition Week (Cutting)
```
Phase: Prep, 5 days out
Yesterday: Carbs 200g (on target for cut)
Expected: -10 readiness (cutting), but +5 if carbs adequate
Suggestions: "Energy lower but manageable"
```

---

## 🎨 Customization Options

### For Different User Types

**Casual Users:**
- Simple on/off toggle: "Get nutrition-based suggestions?"
- Basic suggestions only
- No intensity modifiers (too technical)

**Fitness Enthusiasts:**
- Show readiness score
- Basic suggestions
- Simple intensity guidance ("increase" vs "decrease")

**Goal-Oriented Athletes:**
- Full readiness score
- Detailed suggestions
- Intensity percentages
- Pre/post-workout nutrition

**Competitive Athletes:**
- Everything above
- Training phase integration
- Competition countdown integration
- Historical prediction accuracy

### Customizable Thresholds

In `nutritionPerformanceEngine.js`, you can adjust:

```javascript
// Glycogen thresholds
const carbRatioThresholds = {
  loaded: 1.2,      // 120% of target
  normal: 0.9,      // 90% of target
  suboptimal: 0.7,  // 70% of target
  depleted: 0.0     // Below 70%
};

// Meal timing thresholds
const mealTimingThresholds = {
  tooRecent: 1,     // <1 hour ago
  perfect: [1, 3],  // 1-3 hours ago
  needsSnack: 5,    // >5 hours ago
};
```

---

## 🔮 Future Enhancements

### Phase 2: ML Personalization

Track actual vs predicted performance:

```javascript
// After workout
await supabase
  .from('performance_predictions')
  .update({
    actual_performance_score: 85, // User rates workout
    actual_completed: true
  })
  .eq('id', predictionId);

// Over time, learn:
// - User's individual response to nutrition
// - Adjust thresholds based on outcomes
// - Personalized recommendations
```

### Phase 3: Advanced Features

- [ ] Supplement tracking (creatine, caffeine, etc.)
- [ ] Hydration tracking
- [ ] Sleep quality integration (from recovery tracker)
- [ ] Menstrual cycle adjustments (for female athletes)
- [ ] Altitude/travel adjustments
- [ ] Weather impact (heat/cold)

### Phase 4: Social Features

- [ ] Share nutrition strategies
- [ ] Compare with similar athletes
- [ ] Nutrition coach integration
- [ ] Meal prep recommendations

---

## 📊 Key Metrics to Track

For product analytics:

```javascript
// Engagement
- % of users who log nutrition
- Avg meals logged per day
- Nutrition card view rate
- Suggestion click-through rate

// Accuracy
- Predicted vs actual performance correlation
- User satisfaction with suggestions
- Feature usage by athlete type

// Impact
- Workout completion rate (with vs without nutrition data)
- User retention (nutrition trackers vs non-trackers)
- PRs achieved (correlated with nutrition adherence)
```

---

## 🐛 Troubleshooting

### "No suggestions showing"
**Check:**
1. User has logged nutrition for yesterday
2. User has set nutrition targets
3. Database migration ran successfully
4. User's athlete_type is not 'casual' (or feature is enabled)

### "Readiness score seems wrong"
**Debug:**
1. Console log the nutrition data being passed to engine
2. Check targets calculation (BMR formula)
3. Verify yesterday's data exists
4. Check for null/undefined values

### "Pre-workout suggestions not appearing"
**Check:**
1. Workout has scheduled time
2. scheduledTime is valid timestamp
3. Component expanded state
4. preWorkoutNutrition.recommended is true

---

## 🎉 Summary

This feature provides:

✅ **Science-based performance predictions**
✅ **Personalized nutrition recommendations**
✅ **Real-time workout readiness assessment**
✅ **Actionable, specific suggestions**
✅ **Integration with training phases & competition prep**
✅ **ML-ready for future personalization**

**Users benefit from:**
- Better workout timing
- Optimized performance
- Reduced risk of overtraining
- Educated nutrition choices
- Competitive edge

**Your app gains:**
- Unique differentiator
- Increased engagement (nutrition logging)
- Higher retention (valuable insights)
- Premium feature opportunity
- Data for ML improvements

---

## 📝 Next Steps

1. ✅ Run `supabase-nutrition-schema.sql`
2. ✅ Test nutrition logging flow
3. ✅ Add NutritionPerformanceCard to HomeView
4. ✅ Test with different nutrition scenarios
5. ✅ Collect user feedback
6. ✅ Iterate on suggestions based on actual outcomes

---

**Your app now has professional-grade nutrition-performance integration! 🚀**

Questions? Check the code comments in `nutritionPerformanceEngine.js` for detailed explanations of each calculation.
