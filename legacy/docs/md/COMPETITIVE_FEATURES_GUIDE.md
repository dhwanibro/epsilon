# Competitive Athlete Features - Implementation Guide

## 🏆 Overview

This update adds comprehensive features for competitive athletes while keeping the app simple for casual users. The app now adapts based on the user's athlete type selected during onboarding.

## 📊 New Database Schema

### Run this SQL in your Supabase SQL Editor:

```sql
-- Run the file: supabase-schema-update.sql
```

This adds:
- **Athlete type and competition info** to profiles table
- **Body metrics table** (weight, body fat, measurements)
- **Personal records table** (PRs for exercises)
- **Recovery metrics table** (sleep, soreness, readiness)
- **Training phases table** (periodization support)

## 🎯 Athlete Types

Users now select their training level during onboarding:

1. **Casual** - "Staying Active"
   - Simple workout logging
   - Basic progress tracking
   - Minimal UI complexity

2. **Fitness** - "Building Fitness"
   - All casual features
   - PR tracking
   - Progress charts

3. **Goal** - "Training for Something"
   - All fitness features
   - Competition countdown
   - Weight tracking
   - Body metrics

4. **Competitive** - "Competitive Athlete"
   - ALL features unlocked
   - Recovery tracking
   - Advanced analytics
   - Full competition prep tools

## 🆕 New Components

### 1. Competition Countdown (`CompetitionCountdown.jsx`)
- Shows days/weeks until competition
- Color-coded phase indicators
- Peak week warnings
- Only visible for goal/competitive athletes

**Usage:**
```jsx
<CompetitionCountdown 
  competitionDate="2025-12-15"
  competitionName="Boston Marathon"
/>
```

### 2. Weight Tracker (`WeightTracker.jsx`)
- Daily weight logging
- 7-day and 30-day trends
- Target weight tracking
- Weight history view
- Only visible for goal/competitive athletes

**Features:**
- Quick weight entry with Enter key
- Visual trend indicators (↑ ↓)
- Automatic date tracking
- Target weight progress

### 3. PR Tracker (`PRTracker.jsx`)
- Automatic PR detection
- Recent PR highlights
- Total PRs and monthly count
- Exercise-specific records
- Visible for fitness+ athletes

**Features:**
- "New!" badges for recent PRs
- Improvement percentage calculation
- Chronological PR history

### 4. Recovery Tracker (`RecoveryTracker.jsx`)
- Sleep quality and duration
- Muscle soreness levels
- Stress tracking
- Readiness score calculation
- Only for competitive athletes

**Features:**
- Daily recovery logging
- 7-day average readiness
- Color-coded status (good/moderate/low)
- Training recommendations based on readiness

## 🔧 Updated Components

### Onboarding Flow
**New Steps:**
- Step 2: Athlete type selection
- Step 2.5: Goals selection
- Competition Step: Competition details (conditional)

**Files Modified:**
- `OnboardingFlow.jsx` - Flow logic
- `OnboardingStep2.jsx` - Athlete type selection
- `OnboardingStep2_5.jsx` - Goals (moved from Step 2)
- `OnboardingStepCompetition.jsx` - NEW: Competition details

### HomeView
**Conditional Rendering:**
- Competition countdown (goal/competitive)
- Recovery tracker (competitive only)
- Weight tracker (goal/competitive)
- PR tracker (fitness+)

### AuthContext
**New Features:**
- `profile` state with athlete_type and competition data
- `refreshProfile()` method to reload profile
- Automatic profile loading on auth

## 🎨 Feature Flags

The `useAthleteLevel` hook manages feature visibility:

```javascript
const { 
  athleteType,              // 'casual' | 'fitness' | 'goal' | 'competitive'
  isCasual,                 // boolean
  isFitness,                // boolean
  isGoalOriented,           // boolean
  isCompetitive,            // boolean
  showAdvancedMetrics,      // goal + competitive
  showCompetitionTools,     // goal + competitive
  showPhases,               // goal + competitive
  showRecoveryTracking,     // competitive only
  showBodyMetrics,          // goal + competitive
  showPRTracking,           // fitness+
  showDetailedAnalytics     // competitive only
} = useAthleteLevel();
```

## 📱 User Experience

### Casual User Flow
1. Onboarding: Selects "Staying Active"
2. Home: Sees simple workout calendar, basic stats
3. No competition tools, no advanced metrics
4. Clean, minimal interface

### Competitive Athlete Flow
1. Onboarding: Selects "Competitive Athlete"
2. Optional: Enters competition details
3. Home: Sees ALL features:
   - Competition countdown
   - Recovery tracking
   - Weight tracking with trends
   - PR tracker
   - Advanced workout metrics
4. Full power-user experience

## 🚀 Testing

### Test Scenario 1: Casual User
1. Sign up > Select "Staying Active"
2. Complete onboarding
3. Verify: No competition countdown, no weight tracker, no recovery tracker
4. Should see: Simple workout logging only

### Test Scenario 2: Competitive Athlete
1. Sign up > Select "Competitive Athlete"
2. Enter competition: "Powerlifting Meet" on future date
3. Enter target weight
4. Complete onboarding
5. Verify: Competition countdown visible, weight tracker, recovery tracker, PR tracker all visible

### Test Scenario 3: Profile Updates
1. User starts as "Casual"
2. User upgrades to "Competitive" in settings
3. Features should appear dynamically
4. Competition details should be editable

## 🗄️ Database Operations

### Save Profile with Athlete Type
```javascript
await supabase
  .from('profiles')
  .upsert({
    id: user.id,
    athlete_type: 'competitive',
    competition_name: 'Boston Marathon',
    competition_date: '2025-04-21',
    target_weight: 75.0,
    weight_unit: 'kg'
  });
```

### Log Body Weight
```javascript
await supabase
  .from('body_metrics')
  .upsert({
    user_id: user.id,
    date: '2025-01-15',
    weight: 82.3
  });
```

### Track PR
```javascript
await supabase
  .from('personal_records')
  .insert({
    user_id: user.id,
    exercise_name: 'Squat',
    record_type: '1RM',
    value: 180,
    unit: 'kg',
    achieved_date: '2025-01-15',
    previous_value: 175
  });
```

### Log Recovery Metrics
```javascript
await supabase
  .from('recovery_metrics')
  .upsert({
    user_id: user.id,
    date: '2025-01-15',
    sleep_hours: 8,
    sleep_quality: 8,
    soreness_level: 3,
    stress_level: 4,
    readiness_score: 8
  });
```

## 🎯 Future Enhancements

### Phase 2 Features
- [ ] Training phases/periodization
- [ ] Volume tracking per muscle group
- [ ] RPE tracking in workouts
- [ ] Meet day planner
- [ ] Race pace calculator

### Phase 3 Features
- [ ] Coach sharing/integration
- [ ] Progress photos
- [ ] Body measurements tracking
- [ ] Advanced analytics dashboard
- [ ] Predicted 1RM calculator

## 🐛 Troubleshooting

### Features Not Showing
1. Check `athlete_type` in profiles table
2. Verify `useAthleteLevel()` hook is imported
3. Check console for `profile` data
4. Ensure database RLS policies are correct

### Competition Countdown Not Visible
1. Verify `competition_date` is set in profile
2. Check date is in future
3. Verify `athlete_type` is 'goal' or 'competitive'

### Weight Tracker Not Saving
1. Check `body_metrics` table exists
2. Verify RLS policies allow INSERT
3. Check network tab for errors
4. Ensure `user.id` is valid

## 📝 Migration Notes

### For Existing Users
- Default `athlete_type` is 'casual'
- Existing users can update in Profile settings (to be implemented)
- No data loss - all existing workouts preserved
- New features opt-in via athlete type change

### Database Migration
1. Run `supabase-schema-update.sql` in SQL Editor
2. No data modification needed
3. New columns have default values
4. Backward compatible

## 🎉 Summary

This update transforms your app into a comprehensive training platform that serves both casual gym-goers and serious competitive athletes, all while maintaining a clean, simple UX for everyone. Features appear progressively based on user needs, ensuring no one feels overwhelmed.

**Key Benefits:**
✅ One codebase, multiple experiences
✅ Progressive disclosure of complexity
✅ Competitive athlete tools without bloat
✅ Easy to maintain and extend
✅ Scalable architecture

---

**Next Steps:**
1. Run database migration
2. Test onboarding flow
3. Verify feature visibility
4. Add profile settings to change athlete type
5. Implement training phases (Phase 2)
