# 🚀 Quick Auth Testing Guide

## Test These Flows Before App Store Submission

### ✅ Sign Up Flow
```
1. Click "Sign up"
2. Enter email: test@example.com
3. Enter password: test123
4. Confirm password: test123
5. Click "Create Account"

Expected: 
- If email verification ON: "Check your email" screen
- If email verification OFF: Automatically signed in → Onboarding
```

### ✅ Email Verification (if enabled)
```
1. After signup, check email inbox
2. Click verification link
3. Redirected back to app

Expected:
- "Email verified successfully!" message
- Can now sign in
```

### ✅ Sign In Flow
```
1. Enter verified email
2. Enter password
3. Click "Sign In"

Expected:
- Signed in successfully
- If no profile: Shows onboarding
- If profile exists: Shows home screen
```

### ✅ Forgot Password Flow
```
1. Click "Forgot?" on sign in screen
2. Enter email address
3. Click "Send Reset Link"
4. Check email inbox
5. Click reset link
6. Enter new password
7. Confirm new password
8. Click "Update Password"

Expected:
- "Password updated successfully!" message
- Redirected to sign in
- Can sign in with new password
```

### ✅ Sign Out Flow
```
1. Open profile
2. Click "Sign Out"

Expected:
- Redirected to splash screen
- LocalStorage cleared
- Profile data removed
```

### ✅ Profile Persistence
```
1. Complete onboarding
2. Sign out
3. Sign back in

Expected:
- Profile data still exists
- No need to complete onboarding again
```

## Error States to Test

### ❌ Invalid Email
```
Input: "notanemail"
Expected: "Please enter a valid email address"
```

### ❌ Password Too Short
```
Input: "12345"
Expected: "Password must be at least 6 characters"
```

### ❌ Passwords Don't Match
```
Password: "test123"
Confirm: "test456"
Expected: "Passwords do not match"
```

### ❌ Wrong Password
```
Email: test@example.com
Password: wrongpassword
Expected: "Invalid email or password"
```

### ❌ Unverified Email (if verification enabled)
```
Try to sign in before verifying email
Expected: "Please verify your email address before signing in"
```

### ❌ Email Already Exists
```
Try to sign up with existing email
Expected: "User already registered"
```

## Loading States to Verify

- [ ] Sign up button shows spinner
- [ ] Sign in button shows spinner
- [ ] Reset password button shows spinner
- [ ] Initial auth check shows loading screen
- [ ] Profile loading shows loading screen

## Success Messages to Verify

- [ ] "Account created successfully!"
- [ ] "Signed in successfully!"
- [ ] "Password updated successfully!"
- [ ] "Email verified successfully!"
- [ ] "Verification email sent!"

## Mobile-Specific Tests

### Deep Links
```
1. Click email verification link on mobile
Expected: Opens app, not browser

2. Click password reset link on mobile
Expected: Opens app, not browser
```

### Background/Foreground
```
1. Sign in
2. Background the app
3. Wait 5 minutes
4. Bring app to foreground
Expected: Still signed in, token refreshed
```

### No Internet
```
1. Turn off wifi/data
2. Try to sign in
Expected: Clear error message about network
```

## Quick Debug Commands

### Check if user is authenticated
```javascript
// In browser console
supabase.auth.getSession()
```

### Check profile in database
```javascript
// In browser console
supabase.from('profiles').select('*')
```

### Clear all data
```javascript
// In browser console
localStorage.clear()
location.reload()
```

## Red Flags 🚩

Stop and fix if you see:

- ❌ Console errors in production
- ❌ Blank screens with no loading indicator
- ❌ "Something went wrong" without details
- ❌ User can access app without authentication
- ❌ Profile data doesn't persist after reload
- ❌ Password reset link doesn't work
- ❌ Email verification link doesn't work
- ❌ Can't sign out
- ❌ Session expires immediately
- ❌ Multiple sign-in prompts

## Performance Checks

- [ ] Initial load < 3 seconds
- [ ] Sign in < 2 seconds
- [ ] Profile load < 1 second
- [ ] No memory leaks
- [ ] No unnecessary re-renders

## Before Submission

- [ ] All tests passing
- [ ] No console errors
- [ ] All error states handled
- [ ] All loading states shown
- [ ] All success messages shown
- [ ] Email templates look good
- [ ] Mobile deep links work
- [ ] Offline behavior graceful
- [ ] Privacy policy linked
- [ ] Terms of service linked

## Test Accounts

Create these for testing:

```
test1@example.com / Test123!
test2@example.com / Test123!
test3@example.com / Test123!
```

Use them to test:
- Multiple users
- Sign out/sign in different accounts
- Profile isolation (user 1 can't see user 2's data)
