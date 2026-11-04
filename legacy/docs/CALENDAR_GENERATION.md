# Auto-Generated Calendar Feature

## Overview
The app now automatically generates a personalized weekly training schedule based on the templates selected during onboarding. When users choose "Auto-Generate Calendar" during setup, the system will create workouts and apply them directly to their calendar.

## How It Works

### 1. Onboarding Flow
During onboarding, users provide:
- **Sport Selection**: Their primary sport (e.g., Squash, Tennis, Running)
- **Sport Template**: Specific training methodology for their sport
- **Strength Training**: Whether they lift weights (Yes/No)
- **Strength Template**: If yes, which strength program (e.g., Heavy Duty, PPL, Upper/Lower)
- **Other Activities**: Additional activities like yoga, swimming, cycling
- **Calendar Setup**: Choice between "Auto-Generate" or "Manual Setup"

### 2. Template Generation
When the user completes onboarding with "Auto-Generate" selected:

**File**: `src/utils/templateGenerator.js`

The `generateWeeklySchedule()` function creates a 7-day workout plan by:

#### For Sport-Only Athletes:
- Distributes 4-5 sport-specific workouts across the week
- Includes main training sessions, technical work, and conditioning
- Places workouts on Mon, Tue, Thu, Sat, Sun (with rest days)

#### For Sport + Strength Athletes:
- Alternates sport and strength days
- Sport sessions: Mon, Wed, Sat
- Strength sessions: Tue, Thu
- Prevents overtraining by spacing workouts appropriately

#### For Strength Training Only:
- Creates 3-4 strength sessions per week
- Places on Mon, Wed, Fri, Sun
- Uses selected template (Heavy Duty, PPL, etc.)

#### Additional Features:
- Adds "Other Activities" as low-intensity recovery sessions on Friday/Sunday
- Each workout includes specific exercises with sets, reps, and notes
- Workouts are marked as "scheduled" status

### 3. Schedule Application
**File**: `src/App.jsx` - `handleOnboardingComplete()`

When onboarding completes:
```javascript
if (profileData.calendarSetup === 'auto') {
  const generatedSchedule = generateWeeklySchedule({
    selectedSport: profileData.selectedSport,
    sportTemplate: profileData.sportTemplate,
    strengthTemplate: profileData.strengthTemplate,
    doYouLift: profileData.doYouLift,
    otherActivities: profileData.otherActivities,
    athleteType: profileData.athleteType
  });
  
  // Merge with any existing schedule
  const mergedSchedule = { ...existingSchedule, ...generatedSchedule };
  localStorage.setItem('day-schedule', JSON.stringify(mergedSchedule));
}
```

The schedule is immediately saved to localStorage under the key `'day-schedule'` with date-based keys (YYYY-MM-DD format).

### 4. User Feedback
After schedule generation, users see:
- ✅ A green success banner on the home screen
- Information about their applied templates
- Direct access to "Today's Workouts" section
- All generated workouts visible in their calendar

## Workout Structure

### Sport Workouts
Each sport gets customized exercises:

**Example: Squash**
- Court Movement Drills (15 mins)
- Ghosting (10 mins)
- Explosive Lunges (3 sets x 12 reps)
- Match Play (30 mins)

**Example: Tennis**
- Serve Practice (20 mins)
- Baseline Rallies (20 mins)
- Agility Ladder (3 sets x 2 mins)
- Point Play (30 mins)

### Strength Workouts
Based on selected template:

**Heavy Duty Training (Mike Mentzer)**
- Upper Body: Bench Press, Barbell Row, Overhead Press, Chin Ups
- Lower Body: Squat, Deadlift, Leg Press, Leg Curl
- 1-2 sets to failure, high intensity

**Push/Pull/Legs (PPL)**
- Push Day: Bench, OHP, Incline Press, Laterals, Dips
- Pull Day: Deadlift, Pull Ups, Rows, Face Pulls, Curls
- Leg Day: Squat, RDL, Leg Press, Leg Curl, Calves

**Upper/Lower Split**
- Upper: Bench, Row, OHP, Pull Ups, Dips
- Lower: Squat, RDL, Split Squat, Leg Curl, Calves

**Full Body (3x/week)**
- Squat, Bench, Row, OHP, RDL, Face Pulls
- Same workout repeated 3x per week

## Technical Details

### Data Structures

**Workout Object:**
```javascript
{
  id: 'unique-workout-id',
  name: 'Workout Name',
  type: 'Sport Training' | 'Strength' | 'Conditioning' | 'Technical' | 'Recovery',
  intensity: 'Low' | 'Medium' | 'High',
  description: 'Brief description',
  duration: 60, // minutes
  exercises: [
    {
      id: 1,
      name: 'Exercise Name',
      sets: 3,
      reps: 10,
      duration: '15 mins', // for cardio/timed exercises
      notes: 'Additional instructions'
    }
  ],
  status: 'scheduled' | 'completed'
}
```

**Schedule Object (in localStorage):**
```javascript
{
  '2025-11-07': [workout1, workout2],
  '2025-11-08': [workout3],
  '2025-11-09': [workout4, workout5],
  // ... more dates
}
```

### Customization Points

Users can customize generated workouts after creation:
- Edit exercises, sets, reps
- Change workout order
- Add/remove workouts
- Adjust intensity
- Mark workouts as completed

## Future Enhancements

Potential improvements:
1. **Periodization**: Vary intensity across weeks (e.g., 3 weeks hard, 1 week deload)
2. **Competition Taper**: Automatically reduce volume leading up to events
3. **Progressive Overload**: Increase weights/reps automatically over time
4. **Injury Adaptation**: Modify workouts based on injury history
5. **Recovery Optimization**: Factor in sleep, nutrition, and recovery metrics
6. **AI Recommendations**: Suggest adjustments based on performance data

## User Benefits

✅ **Instant Training Plan**: No need to plan workouts manually  
✅ **Sport-Specific**: Tailored to their chosen sport and level  
✅ **Balanced Schedule**: Prevents overtraining with proper rest days  
✅ **Professional Templates**: Based on proven training methodologies  
✅ **Easy to Follow**: Clear exercises with sets, reps, and instructions  
✅ **Flexible**: Can be edited after generation  

## Developer Notes

### Adding New Sports
To add a new sport, update:
1. `src/data/sportTemplates.js` - Add sport templates
2. `src/utils/templateGenerator.js` - Add to `generateSportExercises()`

### Adding New Strength Templates
To add a new strength program:
1. `src/data/sportTemplates.js` - Add to `strengthTemplates` array
2. `src/utils/templateGenerator.js` - Add case in `generateStrengthWorkouts()`

### Testing
Test the feature by:
1. Complete onboarding with different combinations
2. Select "Auto-Generate Calendar"
3. Verify workouts appear on home screen
4. Check localStorage `day-schedule` for correct structure
5. Test with sport-only, strength-only, and combined setups
