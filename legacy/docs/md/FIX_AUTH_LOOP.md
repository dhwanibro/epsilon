# Authentication Loop Fix - Complete Guide

## Problem
Users were stuck in an endless onboarding loop on every login. The app was checking if `profile.name` existed to determine if onboarding was complete, but this wasn't a reliable indicator.

## Solution
Added a dedicated `has_completed_onboarding` boolean field to track onboarding completion status.

---

## Step 1: Update Database Schema

Run this SQL migration in your Supabase SQL Editor:

```sql
-- Add has_completed_onboarding field to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS has_completed_onboarding BOOLEAN DEFAULT FALSE;

-- Update existing profiles with name to mark them as completed
UPDATE profiles 
SET has_completed_onboarding = TRUE 
WHERE name IS NOT NULL AND name != '';

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_profiles_onboarding ON profiles(has_completed_onboarding);
```

**Important:** You can find this migration at: `supabase-migration-fix-onboarding-loop.sql`

---

## Step 2: How to Run the Migration

### Option A: Supabase Dashboard (Recommended)
1. Go to your Supabase dashboard
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy and paste the SQL from `supabase-migration-fix-onboarding-loop.sql`
5. Click **Run** (bottom right)
6. Verify success message appears

### Option B: Command Line
```bash
# If you have Supabase CLI installed
supabase db push

# Or connect directly with psql
psql "your-connection-string" < supabase-migration-fix-onboarding-loop.sql
```

---

## Step 3: Verify the Fix

### Check Database
Run this query in Supabase SQL Editor:

```sql
SELECT id, name, has_completed_onboarding 
FROM profiles 
LIMIT 10;
```

You should see the new `has_completed_onboarding` column.

### Test Authentication Flow

1. **For existing users who completed onboarding:**
   - Log out
   - Log back in
   - Should go directly to home screen ✅

2. **For new users:**
   - Sign up with new account
   - Complete onboarding
   - Log out
   - Log back in
   - Should go directly to home screen (NOT onboarding) ✅

3. **For users mid-onboarding:**
   - Should see onboarding as expected
   - After completing, should be marked as `has_completed_onboarding: true`

---

## What Changed in the Code

### App.jsx
**Before:**
```javascript
if (profile && profile.name) {
  // Load profile data...
  setHasCompletedOnboarding(true);
}
```

**After:**
```javascript
if (profile && profile.has_completed_onboarding) {
  // Load profile data...
  setHasCompletedOnboarding(true);
}
```

### handleOnboardingComplete function
**Added:**
```javascript
has_completed_onboarding: true,  // New field!
```

This ensures that when a user completes onboarding, the flag is set in the database.

---

## Troubleshooting

### Issue: Still seeing onboarding after login
**Solution:**
1. Check if migration ran successfully:
   ```sql
   SELECT column_name 
   FROM information_schema.columns 
   WHERE table_name = 'profiles' 
   AND column_name = 'has_completed_onboarding';
   ```
2. Manually set the flag for your test user:
   ```sql
   UPDATE profiles 
   SET has_completed_onboarding = TRUE 
   WHERE id = 'your-user-id';
   ```

### Issue: New users not being marked as completed
**Solution:**
1. Check browser console for errors during onboarding
2. Verify `handleOnboardingComplete` is being called
3. Check Supabase logs for database errors

### Issue: Row Level Security (RLS) errors
**Solution:**
The existing RLS policies should work, but if you get errors, ensure:
```sql
-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
```

---

## Testing Checklist

- [ ] Migration runs without errors
- [ ] Existing users with completed profiles are marked as `has_completed_onboarding: true`
- [ ] New users see onboarding
- [ ] New users complete onboarding successfully
- [ ] After completing onboarding, users can log out and back in without seeing onboarding again
- [ ] Profile data persists across sessions
- [ ] No console errors during authentication

---

## Additional Notes

### Why this fix works:
1. **Explicit flag**: Instead of inferring onboarding completion from whether a name exists, we have a dedicated boolean
2. **Set once**: The flag is only set to `true` when `handleOnboardingComplete` is called
3. **Persistent**: Stored in the database, survives page refreshes and new sessions
4. **Checked first**: The app checks this flag before loading profile data

### Alternative approaches considered:
1. ❌ Checking if `name` exists - unreliable, name could be empty
2. ❌ Using localStorage only - doesn't sync across devices
3. ❌ Checking multiple fields - complex and error-prone
4. ✅ Dedicated boolean field - simple, explicit, reliable

---

## Next Steps

After fixing this issue, you may want to:

1. **Add onboarding restart option** in profile settings for users who want to update their initial choices
2. **Add analytics** to track where users drop off during onboarding
3. **Implement progressive onboarding** that allows skipping steps and completing later
4. **Add email verification reminder** for users who haven't verified their email

---

## Need Help?

If you're still experiencing issues:
1. Check the browser console for errors (F12 → Console)
2. Check Supabase logs (Dashboard → Logs)
3. Verify your `.env` file has correct Supabase credentials
4. Clear browser cache and localStorage: `localStorage.clear()`
