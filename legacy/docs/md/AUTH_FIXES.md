# Authentication Setup - App Store Ready ✅

## What's Been Fixed

### 1. **Enhanced AuthContext**
- ✅ Proper error handling with user-friendly messages
- ✅ Token refresh handling
- ✅ Session management
- ✅ Email verification flow
- ✅ Password reset flow
- ✅ Resend verification email functionality
- ✅ Better loading states

### 2. **Improved AuthScreen**
- ✅ Email verification pending screen
- ✅ Password reset flow
- ✅ Resend verification with cooldown (60s)
- ✅ Better error messages
- ✅ Success messages
- ✅ Password visibility toggle
- ✅ Form validation
- ✅ Proper autocomplete attributes

### 3. **App.jsx Improvements**
- ✅ Better auth state handling
- ✅ Profile loading states
- ✅ Automatic profile sync from database
- ✅ Protected routes
- ✅ Graceful auth redirects

## Supabase Setup Required

### Step 1: Apply Database Schema

Run these SQL scripts in your Supabase SQL Editor (in order):

```sql
-- 1. Basic schema (supabase-schema.sql)
-- 2. Enhanced onboarding (supabase-migration-enhanced-onboarding.sql)
-- 3. Nutrition schema if needed (supabase-nutrition-schema.sql)
```

### Step 2: Configure Email Authentication

1. Go to **Authentication** > **Providers** > **Email**
2. Enable **Email provider**
3. Configure email templates:

**Confirmation Email Template:**
```html
<h2>Confirm your email</h2>
<p>Follow this link to confirm your email:</p>
<p><a href="{{ .ConfirmationURL }}">Confirm your email</a></p>
```

**Reset Password Template:**
```html
<h2>Reset Password</h2>
<p>Follow this link to reset your password:</p>
<p><a href="{{ .ConfirmationURL }}">Reset Password</a></p>
```

### Step 3: Configure Email Settings

1. Go to **Authentication** > **Email Auth**
2. Set **Confirmation URL**: `https://yourdomain.com/auth/callback`
3. Set **Password Recovery URL**: `https://yourdomain.com/auth/reset-password`
4. **IMPORTANT**: For development, enable "Confirm email" toggle OFF for testing
5. **For production**: Enable "Confirm email" toggle ON

### Step 4: Configure URL Redirects

1. Go to **Authentication** > **URL Configuration**
2. Add these redirect URLs:
   - `http://localhost:5173/*` (development)
   - `https://yourdomain.com/*` (production)
   - For mobile app, add:
     - `peak://auth/callback`
     - `peak://auth/reset-password`

### Step 5: Test the Flow

#### Sign Up Flow:
1. User fills signup form
2. Submits → Account created
3. If email confirmation enabled:
   - Shows "Check your email" screen
   - User clicks link in email
   - Redirected back to app
   - Shows success message
   - Can now sign in

#### Sign In Flow:
1. User enters credentials
2. Validates email/password
3. If credentials valid → Signed in
4. Loads profile from database
5. If no profile → Shows onboarding
6. If profile exists → Shows home

#### Password Reset Flow:
1. User clicks "Forgot password"
2. Enters email
3. Receives reset email
4. Clicks link → Redirected to app
5. Shows "Create new password" form
6. Updates password
7. Redirected to sign in

## Environment Variables

Make sure your `.env` file has:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Testing Checklist

### Authentication
- [ ] Sign up with new email
- [ ] Receive verification email (if enabled)
- [ ] Click verification link
- [ ] Sign in with verified account
- [ ] Sign in with wrong password (should show error)
- [ ] Sign in with non-existent email (should show error)
- [ ] Password reset request
- [ ] Receive reset email
- [ ] Click reset link
- [ ] Update password
- [ ] Sign in with new password
- [ ] Sign out
- [ ] Resend verification email
- [ ] Check 60s cooldown on resend

### Profile Management
- [ ] Complete onboarding
- [ ] Check profile saved to database
- [ ] Sign out and sign back in
- [ ] Profile data persists
- [ ] Update profile
- [ ] Changes sync to database

### Error Handling
- [ ] Invalid email format
- [ ] Password too short (< 6 chars)
- [ ] Passwords don't match
- [ ] Network error
- [ ] Already registered email
- [ ] Unverified email sign in

### Edge Cases
- [ ] Session expires (wait 1 hour)
- [ ] Token refresh works automatically
- [ ] Multiple browser tabs
- [ ] Browser refresh
- [ ] Back button behavior
- [ ] Deep links work

## Common Issues & Solutions

### Issue: "Missing Supabase environment variables"
**Solution**: Check your `.env` file exists and has correct values

### Issue: "Invalid login credentials"
**Solution**: Either wrong password or email not verified (if enabled)

### Issue: "Failed to fetch"
**Solution**: Check internet connection or Supabase URL

### Issue: User can't receive emails
**Solution**: 
1. Check spam folder
2. Verify email settings in Supabase dashboard
3. Check Supabase email logs

### Issue: Redirect URL not allowed
**Solution**: Add URL to Auth > URL Configuration in Supabase

### Issue: Profile not loading
**Solution**: 
1. Check RLS policies are set up
2. Verify user ID matches
3. Check browser console for errors

## Production Checklist

Before deploying to App Store:

- [ ] Enable email confirmation in Supabase
- [ ] Set up custom email SMTP (optional but recommended)
- [ ] Add production redirect URLs
- [ ] Test on real devices
- [ ] Set up error tracking (Sentry)
- [ ] Add rate limiting
- [ ] Create privacy policy
- [ ] Create terms of service
- [ ] Test all error states
- [ ] Test offline behavior
- [ ] Add loading states everywhere
- [ ] Remove all console.logs
- [ ] Enable production environment variables

## Security Best Practices

✅ **Implemented:**
- Row Level Security (RLS) enabled
- User can only access their own data
- Passwords hashed by Supabase
- Email verification (optional)
- Password reset with expiry
- Session management
- Token refresh

📋 **To Add:**
- Rate limiting on API calls
- Two-factor authentication (future)
- Suspicious activity detection (future)
- Device management (future)

## Mobile App Specific

### iOS Configuration (Capacitor)

In `capacitor.config.json`:
```json
{
  "appId": "com.yourcompany.peak",
  "ios": {
    "scheme": "peak"
  }
}
```

In `Info.plist` add:
```xml
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>peak</string>
    </array>
  </dict>
</array>
```

### Handle Deep Links

Add this to your app:
```javascript
import { App as CapacitorApp } from '@capacitor/app';

CapacitorApp.addListener('appUrlOpen', (data) => {
  // Handle auth callbacks
  const url = new URL(data.url);
  if (url.pathname === '/auth/callback') {
    // Handle email verification
  }
});
```

## Support

If you encounter issues:
1. Check browser console for errors
2. Check Supabase logs
3. Verify RLS policies
4. Check email settings
5. Test with curl/Postman

## Next Steps

1. Apply database schema
2. Configure email settings
3. Test signup/signin flow
4. Test password reset
5. Test on mobile device
6. Add custom branding to emails
7. Set up custom domain (optional)
8. Enable MFA (future enhancement)
