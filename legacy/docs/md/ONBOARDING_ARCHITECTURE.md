# Onboarding Flow Architecture

## Component Hierarchy

```
App.jsx
├── AppContent
│   ├── AuthContext (useAuth)
│   ├── useLocalStorage hooks
│   ├── useNutritionState hook
│   ├── AuthScreen (if not authenticated)
│   ├── SplashScreen (if no view selected)
│   └── OnboardingFlow (if onboarding not complete)
│       ├── OnboardingStep1 (Name/Age/Sex)
│       ├── OnboardingStep2 (Athlete Type)
│       ├── OnboardingStep2_5 (Goals)
│       ├── OnboardingStepCompetition (Competition - Conditional)
│       ├── OnboardingStep3 (Primary Sport)
│       ├── OnboardingStep4 (Strength Template)
│       ├── OnboardingStepDoYouLift (Do You Lift? - NEW)
│       ├── OnboardingStepOtherActivities (Other Activities - NEW)
│       ├── OnboardingStepCalendarSetup (Calendar Setup - NEW)
│       ├── OnboardingStep5 (Menstrual Adjustment - Conditional)
│       └── OnboardingStep6 (Summary)
│
└── HomeView (after onboarding)
    ├── Calendar
    ├── Training Schedule
    ├── Progress Tracking
    └── Other Features
```

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INPUT                               │
│                   (Each Onboarding Step)                         │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │   React State Update       │
        │  (setDoYouLift, etc.)      │
        └────────────┬───────────────┘
                     │
        ┌────────────▼───────────────┐
        │  useLocalStorage Hook      │
        │  Auto-saves to localStorage│
        └────────────┬───────────────┘
                     │
    ┌────────────────▼────────────────┐
    │   On Step Completion            │
    │   Check Validation              │
    │   Proceed to Next Step          │
    └────────────────┬────────────────┘
                     │
    ┌────────────────▼────────────────┐
    │  On Final Step (Summary)        │
    │  Call handleOnboardingComplete()│
    └────────────────┬────────────────┘
                     │
    ┌────────────────▼────────────────┐
    │   Save to Supabase              │
    │   profiles.upsert()             │
    └────────────────┬────────────────┘
                     │
    ┌────────────────▼────────────────┐
    │  Navigate to Home View          │
    │  Load Profile from Supabase     │
    └────────────────────────────────┘
```

## State Dependency Graph

```
userData (name, age, sex)
  ├── Used in: Step 1, Step 6 (Summary)
  └── Determines: Female-specific steps

athleteType (casual, fitness, goal, competitive)
  ├── Used in: Step 2, Step 2.5
  └── Determines: Competition step visibility

goals (array)
  ├── Used in: Step 2.5
  └── Influences: Training program recommendations

selectedSport (primary activity)
  ├── Used in: Step 3, Step 6
  └── Determines: Do You Lift? step visibility

strengthTemplate (template ID)
  ├── Used in: Step 4, Step 6
  └── Defines: Base strength program

doYouLift (yes/no) [NEW]
  ├── Used in: Step DoYouLift
  └── Influences: Personalization of strength training

otherActivities (array of activities) [NEW]
  ├── Used in: Step OtherActivities, Step 6
  └── Shows: Additional training commitments

calendarSetup (auto/manual) [NEW]
  ├── Used in: Step CalendarSetup, Step 6
  └── Determines: How calendar is generated

menstrualAdjustment (light/significant/none)
  ├── Used in: Step 5 (Female only)
  └── Influences: Training intensity recommendations

competitionName, competitionDate, targetWeight
  ├── Used in: Competition step, Step 6
  └── Shown only for goal/competitive athletes
```

## Conditional Logic Flowchart

```
START
  │
  ├─→ Step 1: Name, Age, Sex
  │     │
  │     └─→ Step 2: Athlete Type (casual/fitness/goal/competitive)
  │           │
  │           └─→ Step 2.5: Select Goals
  │                 │
  │                 ├─ Is athleteType = 'goal' or 'competitive'?
  │                 │  ├─ YES → Competition Details → Sport Selection
  │                 │  └─ NO  → Sport Selection
  │                 │
  │                 └─→ Step 3: Select Primary Sport
  │                     │
  │                     └─→ Step 4: Select Strength Template
  │                         │
  │                         ├─ Is sport ≠ 'Strength Training Only'?
  │                         │  ├─ YES → Step DoYouLift (Do You Lift?) [NEW]
  │                         │  │         │
  │                         │  │         └─→ Step OtherActivities [NEW]
  │                         │  │
  │                         │  └─ NO  → Step OtherActivities [NEW]
  │                         │
  │                         └─→ Step CalendarSetup [NEW]
  │                             (Choose Auto or Manual)
  │                             │
  │                             ├─ Is sex = 'Female'?
  │                             │  ├─ YES → Step 5: Menstrual Adjustment
  │                             │  └─ NO  → Step 6: Summary
  │                             │
  │                             └─→ (Female) Step 6: Summary
  │
  └─→ Step 6: Summary & Confirmation
      │
      └─→ Save to Supabase
          │
          └─→ HOME VIEW
               (All data persisted and accessible)
```

## localStorage Structure

```javascript
{
  // User Profile
  'user-data': {
    name: string,
    age: string | number,
    sex: 'Male' | 'Female' | 'Non-binary'
  },
  
  // Activity Selection
  'selected-sport': string,
  'strength-template': string,
  'athlete-type': 'casual' | 'fitness' | 'goal' | 'competitive',
  
  // Goals and Activities
  'goals': [
    { id: string, name: string, icon: string },
    ...
  ],
  'do-you-lift': 'yes' | 'no' | '', // NEW
  'other-activities': [
    {
      id: string,
      name: string,
      icon: string,
      hours: number
    },
    ...
  ], // NEW
  'calendar-setup': 'auto' | 'manual' | '', // NEW
  
  // Navigation
  'current-view': 'splash' | 'onboarding' | 'home' | ...
}
```

## Supabase profiles Table Schema

```sql
-- Original columns
id UUID PRIMARY KEY
name TEXT
age INTEGER
sex TEXT
selected_sport TEXT
created_at TIMESTAMP
updated_at TIMESTAMP

-- NEW Onboarding columns
athlete_type TEXT DEFAULT 'casual'
do_you_lift TEXT DEFAULT ''
other_activities JSONB DEFAULT '[]'
calendar_setup TEXT DEFAULT ''

-- Existing conditional columns
competition_name TEXT
competition_date TEXT
target_weight NUMERIC
menstrual_adjustment TEXT

-- other_activities structure:
[
  {
    id: string,           // 'cardio', 'yoga', etc.
    name: string,         // 'Cardio', 'Yoga', etc.
    icon: string,         // '🏃', '🧘', etc.
    hours: number         // 3, 5, etc.
  },
  ...
]
```

## Step Counter Logic

```javascript
getTotalSteps() {
  let total = 8; // Base: 1,2,2.5,3,4,DoYouLift,OtherActivities,CalendarSetup
  
  if (['goal', 'competitive'].includes(athleteType)) {
    total += 1; // Add Competition step
  }
  
  if (userData.sex === 'Female') {
    total += 1; // Add Menstrual Adjustment step
  }
  
  total += 1; // Add Summary step (6)
  
  return total;
}

// Examples:
// Casual Male athlete: 8 + 0 + 0 + 1 = 9 steps
// Goal Female athlete: 8 + 1 + 1 + 1 = 11 steps
// Competitive Male athlete: 8 + 1 + 0 + 1 = 10 steps
```

## Error Handling & Validation

```javascript
// OnboardingStepOtherActivities - Add Activity Validation
if (!selectedActivity) return; // Activity required
if (!weeklyHours) return;       // Hours required
if (parseFloat(weeklyHours) <= 0) return; // Positive hours
if (parseFloat(weeklyHours) > 168) return; // Max 168 hours/week

// OnboardingFlow - Save to Supabase Error Handling
try {
  await supabase.from('profiles').upsert({...});
} catch (error) {
  console.error('Error saving profile:', error);
  // User stays on summary, can retry
}

// App.jsx - Profile Fetch Error Handling
try {
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();
} catch (error) {
  console.error('Error fetching profile:', error);
  setHasCompletedOnboarding(false);
  // User redirected to onboarding
}
```

## Performance Optimizations

1. **Conditional Rendering:** Only render visible steps
2. **Lazy State Updates:** No unnecessary re-renders
3. **localStorage Caching:** Data persisted locally
4. **Supabase Upsert:** Single write operation
5. **Error Boundaries:** Graceful error handling
6. **No Memory Leaks:** Proper cleanup in useEffect

## Security Considerations

1. **Row Level Security:** Supabase RLS enabled on profiles
2. **Auth Verification:** All operations require authenticated user
3. **Input Validation:** Type checking and range validation
4. **Data Encryption:** Supabase handles encryption in transit/at rest
5. **CORS Protection:** API requests from authorized domains only

## Scalability Notes

- Architecture supports unlimited additional activities
- Can add more conditional steps without breaking flow
- localStorage + Supabase design handles offline scenarios
- No hardcoded limits on array sizes
- Prepared for future onboarding enhancements
