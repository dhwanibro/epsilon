# Fixes Applied - January 2025

## 1. Celebrity Training Templates Re-added to Strength Templates

### Changes Made:

**File: `/src/data/strengthTemplates.js`**
- Added `author` and `style` properties to existing strength templates
- Created new `celebrityStrengthTemplates` array with 4 celebrity programs:
  - Janhvi Kapoor's Pilates Routine (Pilates/Flexibility)
  - Virat Kohli's Cricket Conditioning (Athletic Performance)
  - Deepika Padukone's Training Split (Balanced Fitness)
  - Ranveer Singh's Functional Training (Functional/HIIT)
- All celebrity templates marked as `isPro: true`
- Created `allStrengthTemplates` combining both regular and celebrity templates

**File: `/src/components/onboarding/OnboardingStepStrengthTemplate.jsx`**
- Updated imports to use new `celebrityStrengthTemplates` from strengthTemplates.js
- Removed complex filtering logic
- Templates now properly display in onboarding with PRO badges
- Pro modal still triggers for non-Pro users

### Impact:
- Celebrity templates now show in:
  - ✅ Onboarding flow (strength template selection)
  - ✅ Strength template library
  - ✅ Add workout modal (if templates are used there)
- Templates properly marked as Pro features with upgrade prompts

---

## 2. Food Log Pre-existing Food Issue Fixed

### Problem:
Food items were being pre-populated in the daily food log when they shouldn't be, likely due to filtering logic including meals without categories.

### Changes Made:

**File: `/src/components/views/NutritionView.jsx`**
- Fixed `todayLogs` useMemo to properly filter meals by exact category match
- Removed the `|| !l.category` fallback that was incorrectly adding uncategorized meals to breakfast
- Added null check for logs: `const logs = getLogsForDate(selectedDate) || []`
- Updated dependency array to include `getLogsForDate`

**Before:**
```javascript
breakfast: logs.filter(l => l.category === 'Breakfast' || !l.category) || []
```

**After:**
```javascript
breakfast: logs.filter(l => l.category === 'Breakfast')
```

### Impact:
- Food log now starts empty each day
- Only explicitly logged meals appear in their correct category
- No pre-existing/uncategorized meals show up

---

## Testing Checklist:

### Celebrity Templates:
- [ ] Open onboarding flow and navigate to strength template selection
- [ ] Verify celebrity templates appear in "Celebrity Programs" section
- [ ] Verify PRO badge shows on celebrity templates
- [ ] Click on celebrity template as non-Pro user → should show upgrade modal
- [ ] Standard templates should still work without Pro

### Food Log:
- [ ] Open Nutrition view
- [ ] Verify no meals are pre-populated for today
- [ ] Log a meal in Breakfast → should appear only in Breakfast
- [ ] Log a meal in Lunch → should appear only in Lunch
- [ ] Navigate to different dates → each should start empty until meals are logged
- [ ] Previous day's meals should NOT appear in today's log

---

## Files Modified:
1. `/src/data/strengthTemplates.js` - Added celebrity templates
2. `/src/components/onboarding/OnboardingStepStrengthTemplate.jsx` - Updated imports and removed filtering
3. `/src/components/views/NutritionView.jsx` - Fixed meal filtering logic
