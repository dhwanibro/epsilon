# Quick Start: New Onboarding Implementation

## What Changed?

3 new onboarding steps have been added to your flow:
1. **"Do You Lift?"** - Asks if user does strength training
2. **"Other Activities & Weekly Hours"** - Add complementary activities  
3. **"Calendar Setup"** - Choose auto-generate or manual calendar

Plus enhanced data persistence and Supabase integration!

## Files Changed

### New Files (4)
- ✅ `src/components/onboarding/OnboardingStepDoYouLift.jsx`
- ✅ `src/components/onboarding/OnboardingStepOtherActivities.jsx`
- ✅ `src/components/onboarding/OnboardingStepCalendarSetup.jsx`
- ✅ `supabase-migration-onboarding.sql`

### Modified Files (3)
- ✅ `src/components/onboarding/OnboardingFlow.jsx` 
- ✅ `src/components/onboarding/OnboardingStep6.jsx`
- ✅ `src/App.jsx`

### Documentation (2)
- 📄 `ONBOARDING_FLOW_GUIDE.md` - Complete implementation guide
- 📄 `ONBOARDING_ARCHITECTURE.md` - Technical architecture details

## Setup Instructions

### Step 1: Apply Supabase Migration

Run the SQL migration to add new columns to your profiles table:

```sql
-- In Supabase Dashboard → SQL Editor → New Query
-- Copy and paste content of: supabase-migration-onboarding.sql
-- Click "RUN"
```

Or paste this directly:

```sql
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS athlete_type TEXT DEFAULT 'casual',
ADD COLUMN IF NOT EXISTS do_you_lift TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS other_activities JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS calendar_setup TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS competition_name TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS competition_date TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS target_weight NUMERIC DEFAULT NULL,
ADD COLUMN IF NOT EXISTS menstrual_adjustment TEXT DEFAULT NULL;
```

### Step 2: Install Dependencies (if needed)

```bash
npm install
# or
yarn install
```

### Step 3: Rebuild/Restart

```bash
npm run dev
# or
yarn dev
```

### Step 4: Test the Flow

1. Sign up as a new user
2. Complete onboarding:
   - Enter name, age, sex
   - Select athlete type
   - Select goals
   - If applicable, enter competition details
   - Select primary sport
   - Choose strength template
   - **NEW:** Answer "Do You Lift?" (if sport ≠ strength training)
   - **NEW:** Add other activities (cardio, yoga, etc.)
   - **NEW:** Choose calendar setup (auto or manual)
   - If female: Select menstrual adjustment
   - Review summary
   - Verify all data saves to Supabase

## Feature Overview

### "Do You Lift?" Step
- **When:** After strength template, if primary sport isn't strength training
- **Input:** Yes/No
- **Saved to:** `profiles.do_you_lift`

### "Other Activities & Weekly Hours" Step  
- **When:** After "Do You Lift?" decision
- **Input:** Add activities with hours/week
- **Activities:** Cardio, Yoga, Mobility, Recovery, Pilates, Swimming, Cycling, Running, CrossFit, Climbing
- **Hours:** 0.5 to 168 per week
- **Optional:** Can skip with 0 activities
- **Saved to:** `profiles.other_activities` (JSONB array)

### "Calendar Setup" Step
- **When:** After other activities  
- **Input:** Choose auto-generate or manual
- **Auto-Generate:** AI creates optimized schedule
- **Manual:** User builds schedule themselves
- **Saved to:** `profiles.calendar_setup`

## Data Persistence

### localStorage (Automatic)
- Data auto-saves to browser storage at each step
- Survives page refresh during onboarding
- Cleared automatically for new user login

### Supabase (On Complete)
- All data saved to `profiles` table when onboarding finishes
- Associated with user ID for multi-device sync
- Available after user logs back in

## Conditional Steps Explained

**Do You Lift? shows if:**
```
selectedSport !== 'Strength Training Only'
```

**Menstrual Adjustment shows if:**
```
userData.sex === 'Female'
```

**Competition Details shows if:**
```
athleteType === 'goal' || athleteType === 'competitive'
```

## Troubleshooting

### Issue: "Do You Lift?" step not showing
- Check that you selected a sport that isn't "Strength Training Only"
- Verify the step name is correctly referenced in OnboardingFlow

### Issue: Other activities not saving
- Check browser console for errors
- Verify JSONB column was added to Supabase
- Ensure hours value is a valid number

### Issue: Calendar setup not persisting
- Check that `calendar_setup` column exists in Supabase
- Verify the column type is TEXT
- Check that the value ('auto' or 'manual') is being passed

### Issue: New columns missing error
- Run the migration SQL file
- Verify the ALTER TABLE query succeeded in Supabase
- Check that all 8 columns were added

## API Changes

### New Supabase Columns
```javascript
athlete_type         // NEW - text
do_you_lift         // NEW - text ('yes'/'no')
other_activities    // NEW - jsonb array
calendar_setup      // NEW - text ('auto'/'manual')
competition_name    // EXISTING - updated handling
competition_date    // EXISTING - updated handling
target_weight       // EXISTING - updated handling
menstrual_adjustment // EXISTING - updated handling
```

### New localStorage Keys
```javascript
'athlete-type'        // NEW
'do-you-lift'         // NEW
'other-activities'    // NEW
'calendar-setup'      // NEW
```

## Testing Scenarios

### Scenario 1: Add Multiple Activities
1. Select a sport (not strength training only)
2. Choose "Yes" for do you lift
3. Add 3 activities:
   - Cardio - 2 hours
   - Yoga - 1.5 hours
   - Swimming - 3 hours
4. Verify all show in summary
5. Verify all save to Supabase

### Scenario 2: Female Athlete Path
1. Select Female as sex
2. Complete all steps
3. Verify menstrual adjustment step appears
4. Verify correct step count in progress bar
5. Verify all data in final summary

### Scenario 3: Strength Training Only
1. Select "Strength Training Only" as sport
2. Verify "Do You Lift?" step is SKIPPED
3. Verify go directly to "Other Activities"
4. Add activities
5. Verify flow continues correctly

## Performance Notes

- Each step renders only the visible component
- localStorage updates are synchronous
- Supabase save happens once at completion
- No continuous syncing (efficient)
- Typical onboarding takes 3-5 minutes

## Browser Support

- Chrome 90+
- Firefox 88+  
- Safari 14+
- Edge 90+

## Questions?

Refer to:
- `ONBOARDING_FLOW_GUIDE.md` - Step-by-step details
- `ONBOARDING_ARCHITECTURE.md` - Technical architecture
- Component JSX files - Implementation details
- `supabase-migration-onboarding.sql` - Database schema
