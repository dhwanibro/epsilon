# Remaining Features Implementation Plan

## Phase 1: UI/UX Polish ✅ (Priority 1)

### Issue #10: Fix Colorful Onboarding Final Step
**Problem**: OnboardingStep6.jsx uses too many gradient colors (blue, orange, green, purple, red, indigo, teal) making it overwhelming

**Solution**: Simplify to neutral palette with subtle accents
- Use mostly neutral gradients (from-neutral-50 to-neutral-100)
- Add colored left border or icon for visual hierarchy
- Keep only 2-3 accent colors max
- File: `/src/components/onboarding/OnboardingStep6.jsx`

**Status**: ⏳ Ready to implement

---

## Phase 2: Pro Features & Monetization (Priority 2)

### Feature #13: Nutrition Scanner Lock (Free vs Pro)
**Implementation**:
1. Add "PRO" badge to meal scanner card
2. Add lock icon 🔒
3. Show upgrade modal when free users click
4. Keep manual logging free
5. File: `/src/components/views/NutritionView.jsx`

**Status**: ⏳ Ready to implement

---

### Feature #14: Pro Version Prompt & Upgrade Modal
**Implementation**:
1. Create ProUpgradeModal component
2. Show after onboarding completion (once per user)
3. Display before entering main app
4. Features list:
   - 🔒 AI Meal Scanner
   - 🔒 Celebrity Workout Templates
   - 🔒 Advanced Analytics
   - 🔒 Priority Support
   - 🔒 Custom Workout Builder
5. Two CTAs: "Try Pro Free" and "Maybe Later"

**Status**: ⏳ Ready to implement

---

### Feature #15: Celebrity Templates with Lock
**Implementation**:
1. Add celebrity templates to sport/strength templates
2. Add `isPro: true` flag to celebrity templates
3. Show lock icon on pro templates
4. Click = upgrade modal (if free user)
5. Examples:
   - Janhvi Kapoor's Pilates Routine
   - Virat Kohli's Cricket Conditioning
   - Deepika Padukone's Training Split

**Status**: ⏳ Ready to implement

---

## Phase 3: Advanced Features (Priority 3)

### Feature #16: Hormone-Aware Fitness (Menstrual Cycle Tracking)
**Implementation**:
1. Add to female users' profile
2. Track cycle phases:
   - Follicular (Days 1-14): Higher intensity, strength focus
   - Ovulatory (Days 14-16): Peak performance window
   - Luteal (Days 17-28): Moderate intensity, more recovery
   - Menstrual (Days 1-5): Light activity, flexibility
3. Auto-adjust training intensity recommendations
4. Nutrition adjustments per phase
5. Could be a Pro feature

**Components to create**:
- CycleTracker.jsx (modal/view)
- CyclePhaseIndicator.jsx (widget for home)
- Add to ProfileView

**Status**: ⏳ Ready to implement

---

## Phase 4: Template → Calendar Integration (Priority 4)

### Issue #9: Template to Calendar Needs Work
**Problem**: Templates don't automatically populate calendar

**Solution**:
1. When user selects template in onboarding → auto-create workouts
2. Add "Apply Template to Calendar" button in WorkoutsView
3. Smart scheduling:
   - Ask for training days per week
   - Distribute workouts intelligently
   - Avoid back-to-back high-intensity days
4. Option to customize before applying

**Status**: ⏳ Needs more work

---

## Implementation Order

### Day 1: UI Polish (2 hours)
1. ✅ Fix OnboardingStep6.jsx colorful page
2. ✅ Test onboarding flow end-to-end

### Day 2: Pro Features (4 hours)
1. ✅ Add nutrition scanner lock
2. ✅ Create ProUpgradeModal
3. ✅ Add celebrity templates with locks
4. ✅ Test upgrade flow

### Day 3: Hormone Tracking (4 hours)
1. ✅ Create CycleTracker component
2. ✅ Add to profile/home view
3. ✅ Implement phase-based recommendations
4. ✅ Test with female test account

### Day 4: Template Calendar Integration (4 hours)
1. ✅ Add template application logic
2. ✅ Smart scheduling algorithm
3. ✅ Test with various templates
4. ✅ End-to-end testing

---

## Files to Create

### New Components
- `/src/components/modals/ProUpgradeModal.jsx`
- `/src/components/modals/CycleTrackerModal.jsx`
- `/src/components/views/CyclePhaseWidget.jsx`
- `/src/data/celebrityTemplates.js`

### Files to Modify
- `/src/components/onboarding/OnboardingStep6.jsx` (simplify colors)
- `/src/components/views/NutritionView.jsx` (add scanner lock)
- `/src/components/views/WorkoutsView.jsx` (template to calendar)
- `/src/components/views/ProfileView.jsx` (add cycle tracking option)
- `/src/App.jsx` (show pro prompt after onboarding)
- `/src/data/sportTemplates.js` (add celebrity templates)

---

## Database Changes Needed

### Add to profiles table:
```sql
-- Pro features
is_pro_user BOOLEAN DEFAULT FALSE
pro_trial_ends_at TIMESTAMP

-- Cycle tracking (for female users)
cycle_tracking_enabled BOOLEAN DEFAULT FALSE
last_period_start_date DATE
cycle_length INTEGER DEFAULT 28
```

---

## Testing Checklist

### UI/UX
- [ ] Onboarding step 6 has clean, minimal colors
- [ ] All text is readable
- [ ] No overwhelming gradients

### Pro Features
- [ ] Nutrition scanner shows lock for free users
- [ ] Pro upgrade modal shows on click
- [ ] Celebrity templates show lock icon
- [ ] Upgrade modal has all feature list
- [ ] "Maybe Later" dismisses modal
- [ ] Pro users see all features unlocked

### Hormone Tracking
- [ ] Cycle tracker modal works
- [ ] Phase indicator shows on home
- [ ] Recommendations adjust by phase
- [ ] Only visible for female users
- [ ] Can be enabled/disabled in profile

### Template to Calendar
- [ ] Templates auto-populate calendar
- [ ] Smart scheduling works
- [ ] User can customize before applying
- [ ] Existing workouts aren't overwritten
- [ ] Works for all template types

---

## Current Status Summary

### ✅ Completed Features:
1. Authentication loop fixed
2. Template → calendar (partial)
3. Removed redundant strength training question
4. Simplified onboarding (removed blue box)
5. Added tennis, squash, basketball templates
6. "Other" option for custom sports
7. Upcoming events for competitive athletes only
8. Injury optimization with auto-modifications
9. Skipped "do you lift?" for strength-only users
10. Jump to strength templates for strength users
11. Swapped Nutrition ↔ Community in navbar

### ⏳ In Progress:
- Onboarding step 6 color simplification
- Nutrition scanner lock
- Pro version prompt
- Celebrity templates with locks
- Hormone-aware fitness
- Template to calendar improvements

### 📝 Notes:
- Authentication already has username/password ✅
- App is using Supabase for backend
- All state management uses local storage + Supabase
- Mobile-first responsive design
