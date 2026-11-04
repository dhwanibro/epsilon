# Nutrition Templates Implementation Guide

## 🎉 What's Been Created

You now have a complete nutrition template system with:
1. **4 Celebrity Nutrition Templates** (Janhvi, Virat, Deepika, Ranveer)
2. **Template Marketplace UI** - Browse and purchase plans
3. **Daily Nutrition View** - Smart meal suggestions with one-tap tracking
4. **Meal Logging Modal** - Quick add or custom entry
5. **Onboarding Integration** - Optional nutrition template selection
6. **Template Activation** - Manage active plans

---

## 📦 Files Created

### Data Layer
```
/src/data/nutritionTemplates.js
- 4 celebrity nutrition templates with complete meal plans
- Helper functions for dynamic adjustments
- Workout-aware meal suggestions
- Macro calculation utilities
```

### UI Components
```
/src/components/nutrition/
├── NutritionTemplateMarketplace.jsx  # Browse & purchase templates
├── DailyNutritionView.jsx            # Today's meals with tracking
├── MealLogModal.jsx                  # Log meals (quick or custom)
└── TemplateActivation.jsx            # Activate/deactivate plans
```

### Onboarding
```
/src/components/onboarding/
├── OnboardingStepNutrition.jsx      # Template selection during onboarding
└── OnboardingFlow.jsx (updated)      # Added nutrition step
```

---

## 🚀 How to Integrate

### Step 1: Add Nutrition Tab to HomeView (5 min)

Update `src/components/views/HomeView.jsx`:

```jsx
import { DailyNutritionView } from '../nutrition/DailyNutritionView';
import { MealLogModal } from '../nutrition/MealLogModal';
import { NutritionTemplateMarketplace } from '../nutrition/NutritionTemplateMarketplace';

export const HomeView = () => {
  const [activeNutritionTemplate, setActiveNutritionTemplate] = useState(null);
  const [todaysMeals, setTodaysMeals] = useState([]);
  const [showMealLog, setShowMealLog] = useState(false);
  const [showTemplateMarketplace, setShowTemplateMarketplace] = useState(false);

  const handleLogMeal = (mealData) => {
    // Save to state and database
    setTodaysMeals([...todaysMeals, mealData]);
    
    // TODO: Save to Supabase
    // await supabase.from('nutrition_logs').insert({
    //   user_id: user.id,
    //   date: new Date().toISOString().split('T')[0],
    //   meal_type: mealData.mealType,
    //   ...mealData
    // });
  };

  return (
    <div>
      {/* Existing workout content */}
      
      {/* Add Nutrition Section */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-light">Nutrition</h2>
          {!activeNutritionTemplate && (
            <button
              onClick={() => setShowTemplateMarketplace(true)}
              className="text-sm text-neutral-600 hover:text-neutral-900"
            >
              Browse Plans
            </button>
          )}
        </div>

        <DailyNutritionView
          activeTemplateId={activeNutritionTemplate}
          todaysMeals={todaysMeals}
          onLogMeal={handleLogMeal}
          onOpenMealLog={(mealType) => setShowMealLog(true)}
          scheduledWorkout={getTodaysWorkout()} // Your existing function
        />
      </section>

      {/* Modals */}
      {showMealLog && (
        <MealLogModal
          isOpen={showMealLog}
          onClose={() => setShowMealLog(false)}
          onLogMeal={handleLogMeal}
          mealType={currentMealType}
        />
      )}

      {showTemplateMarketplace && (
        <NutritionTemplateMarketplace
          isOpen={showTemplateMarketplace}
          onClose={() => setShowTemplateMarketplace(false)}
          onSelectTemplate={(template) => {
            setActiveNutritionTemplate(template.id);
            setShowTemplateMarketplace(false);
          }}
          currentTemplate={activeNutritionTemplate}
        />
      )}
    </div>
  );
};
```

### Step 2: Update Database Schema (10 min)

Run this SQL in Supabase SQL Editor:

```sql
-- Nutrition logs table
CREATE TABLE IF NOT EXISTS nutrition_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  meal_type TEXT NOT NULL, -- breakfast, lunch, dinner, etc.
  meal_name TEXT NOT NULL,
  calories DECIMAL(10,2),
  protein DECIMAL(10,2),
  carbs DECIMAL(10,2),
  fat DECIMAL(10,2),
  is_template BOOLEAN DEFAULT false,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add active nutrition template to profiles
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS active_nutrition_template TEXT;

-- User purchased templates
CREATE TABLE IF NOT EXISTS user_nutrition_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  template_id TEXT NOT NULL,
  purchased_at TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT false,
  UNIQUE(user_id, template_id)
);

-- RLS Policies
ALTER TABLE nutrition_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_nutrition_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own nutrition logs"
  ON nutrition_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own nutrition logs"
  ON nutrition_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own templates"
  ON user_nutrition_templates FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can purchase templates"
  ON user_nutrition_templates FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS nutrition_logs_user_date_idx 
  ON nutrition_logs(user_id, date);

CREATE INDEX IF NOT EXISTS user_templates_user_idx 
  ON user_nutrition_templates(user_id);
```

### Step 3: Update App.jsx to Save Nutrition Template from Onboarding (3 min)

In `src/App.jsx`, update the `handleOnboardingComplete` function:

```jsx
const handleOnboardingComplete = async (onboardingData) => {
  try {
    const { error } = await supabase
      .from('profiles')
      .update({
        name: onboardingData.name,
        age: onboardingData.age,
        sex: onboardingData.sex,
        sport: onboardingData.selectedSport,
        athlete_type: onboardingData.athleteType,
        active_nutrition_template: onboardingData.nutritionTemplate || null, // ADD THIS
        onboarding_completed: true,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);

    if (error) throw error;

    // If user selected a nutrition template, add to their templates
    if (onboardingData.nutritionTemplate) {
      await supabase
        .from('user_nutrition_templates')
        .insert({
          user_id: user.id,
          template_id: onboardingData.nutritionTemplate,
          is_active: true
        });
    }

    await refreshProfile();
    setHasCompletedOnboarding(true);
  } catch (error) {
    console.error('Error completing onboarding:', error);
    alert('Failed to complete onboarding');
  }
};
```

---

## 🎯 User Flow Examples

### Example 1: New User with Template

```
1. Complete basic onboarding (name, sport, goals)
2. Reach nutrition step
3. Preview Janhvi Kapoor's template
4. Select and continue
5. Complete onboarding
6. Land on HomeView
7. See "Today's Nutrition" section with:
   - Current breakfast recommendation
   - Progress bars (0/1900 calories)
   - [+ Track This] button
8. Click [+ Track This]
9. Breakfast instantly logged
10. Progress bars update
11. Next meal (mid-morning snack) becomes highlighted
```

### Example 2: User Skips, Adds Later

```
1. Complete onboarding, skip nutrition
2. Land on HomeView
3. See "No nutrition plan active" in nutrition section
4. Click "Browse Nutrition Plans"
5. Marketplace opens
6. Preview Virat's template
7. Click "Get This Plan"
8. Template activates
9. Immediately see today's recommendations
```

### Example 3: Dynamic Adjustment

```
Morning:
- Template suggests: Oats (45g carbs)
- User logs: Pancakes (65g carbs) - 20g over

Lunch (system adjusts):
- Original: Chicken & rice (65g carbs)
- Adjusted: "Lower carb option recommended"
- New suggestion: Chicken & cauliflower rice (40g carbs)
- Explanation: "You're 20g over on carbs - balancing lunch"

User sees notification:
"💡 Smart Adjustment: Suggesting lower carb lunch to stay on track"
```

---

## 🎨 UI States

### State 1: No Template Active
```
┌──────────────────────────────────────┐
│ Today's Nutrition                    │
│                                      │
│      [Empty State Icon]              │
│   No nutrition plan active           │
│                                      │
│   [Browse Nutrition Plans]           │
│                                      │
│ ────────────────────────────────────│
│   [Log Meal Manually]                │
└──────────────────────────────────────┘
```

### State 2: Template Active, No Meals Logged
```
┌──────────────────────────────────────┐
│ Active: Janhvi Kapoor's Plan        │
│ Calories: 0 / 1900                   │
│ [Progress bar: 0%]                   │
│ P: 0/140g  C: 0/180g  F: 0/60g      │
│                                      │
│ ⏰ Next Up: Power Oats Bowl          │
│ Oats with chia seeds & berries       │
│ 380 cal | P:25g C:45g F:12g         │
│                                      │
│ [+ Track This] [Log Something Else]  │
│                                      │
│ ────────────────────────────────────│
│ All Meals:                           │
│ ⚪ Breakfast - 380 cal            [+]│
│ ⚪ Mid-Morning - 165 cal          [+]│
│ ⚪ Lunch - 610 cal                [+]│
└──────────────────────────────────────┘
```

### State 3: Some Meals Logged
```
┌──────────────────────────────────────┐
│ Active: Janhvi Kapoor's Plan        │
│ Calories: 760 / 1900                 │
│ [Progress bar: 40%]                  │
│ P: 75/140g  C: 105/180g  F: 24/60g  │
│                                      │
│ ⏰ Next Up: Lean & Green             │
│ Grilled chicken with quinoa          │
│ 610 cal | P:50g C:65g F:18g         │
│                                      │
│ [+ Track This] [Log Something Else]  │
│                                      │
│ ────────────────────────────────────│
│ All Meals:                           │
│ ✓ Breakfast - 380 cal (logged)      │
│ ✓ Mid-Morning - 165 cal (logged)    │
│ ⚪ Lunch - 610 cal                [+]│
└──────────────────────────────────────┘
```

---

## 💡 Smart Features to Highlight

### 1. Workout Integration
```jsx
// In DailyNutritionView.jsx, it already checks for scheduled workout:
{scheduledWorkout && (
  <div className="alert">
    Workout scheduled: Heavy leg day
    💡 Add 20-30g carbs pre-workout
  </div>
)}
```

### 2. Dynamic Suggestions
```jsx
// Template suggests one thing, user logs another
// System automatically recalculates remaining macros
// Next meal suggestions adjust accordingly
```

### 3. One-Tap Tracking
```jsx
// User sees: "Oats with chia seeds"
// Clicks [+ Track This]
// Instantly logged - no forms, no fuss
```

### 4. Alternatives
```jsx
// Every meal has 3 alternatives
// User can expand to see options
// Still one-tap to log any alternative
```

---

## 🔧 Optional Enhancements

### Enhancement 1: Food Database Integration
- Integrate with USDA food database
- Add barcode scanning
- Search thousands of foods
- Automatic macro calculation

### Enhancement 2: Recipe Builder
- Users can create custom recipes
- Save frequently eaten meals
- Share recipes with community
- Clone celebrity meals and modify

### Enhancement 3: Meal Prep Helper
- Generate shopping lists from template
- Calculate portions for meal prep
- Track prep containers
- Reminders for meal prep days

### Enhancement 4: Progress Photos
- Upload weekly photos
- AI body composition estimation
- Side-by-side comparisons
- Correlate with nutrition adherence

### Enhancement 5: Coach Integration
- Coaches can assign templates
- Custom macro targets
- Real-time adjustments
- Weekly check-ins

---

## 📊 Analytics to Track

### User Engagement
- % of users who select nutrition template in onboarding
- % who skip but add later
- Most popular templates
- Average meals logged per day
- Template adherence rate (logged vs recommended)

### Conversion Metrics
- Template preview → purchase rate
- Free trial → paid conversion
- Template switching frequency
- Upsell to coaching

### Quality Metrics
- Macro adherence (how close to targets)
- Meal logging consistency
- User satisfaction (NPS)
- Feature discovery rate

---

## 🐛 Edge Cases Handled

1. **No template active**: Shows empty state with CTA
2. **Template but no meals logged**: Highlights current meal
3. **All meals logged**: Shows completion state
4. **User logs different food**: Dynamically adjusts next meal
5. **Past meal times**: Still shows with [+] button
6. **Multiple meals at once**: Each tracked separately
7. **Template change mid-day**: Smoothly transitions
8. **Offline**: Stores locally, syncs when online

---

## 🎯 Marketing Copy Ideas

### For Casual Users
"Get meal ideas from celebrity athletes. No stress, just suggestions."

### For Fitness Enthusiasts
"Unlock elite nutrition plans. Track macros in seconds, not minutes."

### For Competitive Athletes
"Janhvi eats 180g carbs. Virat eats 320g. What should YOU eat? Find out."

### Feature Highlights
- "From their kitchen to yours"
- "One tap. Meal tracked. That's it."
- "Smart suggestions that adapt to you"
- "Eat like the pros (without the personal chef)"

---

## ✅ Testing Checklist

### Onboarding
- [ ] Can preview all 4 templates
- [ ] Can select a template
- [ ] Can skip nutrition step
- [ ] Template saves to database
- [ ] No errors if skipped

### Daily View
- [ ] Shows empty state if no template
- [ ] Loads active template correctly
- [ ] Current meal highlighted
- [ ] Progress bars update on log
- [ ] All meals show correct macros

### Meal Logging
- [ ] Quick add works
- [ ] Custom entry works
- [ ] Macros calculate correctly
- [ ] Template meals log correctly
- [ ] Custom meals log correctly

### Template Management
- [ ] Can activate template
- [ ] Can deactivate template
- [ ] Can switch templates
- [ ] Only one active at a time
- [ ] Purchased templates persist

---

## 🚀 Launch Plan

### Week 1: Soft Launch
- Enable for 10% of users
- Monitor for bugs
- Gather feedback
- Track engagement

### Week 2: Feature Refinement
- Fix any bugs
- Add most-requested features
- Optimize performance
- Improve onboarding flow

### Week 3: Full Launch
- Enable for all users
- Marketing push
- Email campaign
- Social media announcement

### Week 4: Monetization
- Add payment integration
- Launch premium templates
- Offer bundles
- Track conversions

---

## 📞 Support

If users ask:

**"How do I activate a nutrition plan?"**
→ Go to Nutrition tab → Browse Plans → Select a plan → Activate

**"Can I change my plan?"**
→ Yes! Go to Nutrition tab → Browse Plans → Select a new one

**"What if I eat something different?"**
→ No problem! Log what you actually ate. The plan will adjust future meals.

**"Do I have to follow it exactly?"**
→ Not at all. It's guidance, not rules. Track what works for YOU.

**"Can I use my own recipes?"**
→ Absolutely. Use "Log Custom Meal" anytime.

---

**You're all set! 🎉**

The nutrition template system is ready to launch. Users can browse celebrity plans, get meal-by-meal suggestions, and track with one tap. The system dynamically adjusts to their actual choices and workout schedule.

Next step: Run the database migration and start testing!
