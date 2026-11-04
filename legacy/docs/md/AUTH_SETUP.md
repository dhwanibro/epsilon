# Authentication Setup Guide

## ✅ What's Been Added

Full authentication system with:
- ✅ Sign up with email/password
- ✅ Sign in
- ✅ Password reset (email link)
- ✅ Beautiful, mobile-friendly UI
- ✅ Skip option (can try app without account)
- ✅ Automatic session management
- ✅ Secure with Supabase

## Setup Steps

### 1. Install Supabase (if not done)
```bash
npm install @supabase/supabase-js
```

### 2. Configure Supabase Auth

In your Supabase dashboard:

1. Go to **Authentication** → **URL Configuration**
2. Add your site URL:
   - **Site URL**: `http://localhost:5173` (for development)
   - **Redirect URLs**: `http://localhost:5173/**`

3. Go to **Authentication** → **Email Templates**
   - Customize the email templates (optional)

4. Go to **Authentication** → **Providers**
   - Email is enabled by default ✅
   - Can add Google/Apple later

### 3. Update .env File

Make sure your `.env` has:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Test It!

```bash
npm run dev
```

1. Complete onboarding
2. You'll see the auth screen
3. Click "Create account"
4. Enter email + password
5. Check your email for verification link
6. Sign in!

## Features

### Sign Up
- Email validation
- Password must be 6+ characters
- Password confirmation
- Email verification sent automatically

### Sign In
- Remember me (session persists)
- Password visibility toggle
- Forgot password link

### Password Reset
- Enter email
- Receive reset link
- Click link → Update password

### Skip Option
Users can click "Skip for now" to try the app without an account. This is useful for:
- Testing
- Demos
- Users who want to try before committing

**Remove skip later** by removing the `onSkip` prop from `<AuthScreen />` in App.jsx

## How It Works

### 1. AuthContext (`src/contexts/AuthContext.jsx`)
- Manages user session
- Provides auth functions (signUp, signIn, signOut, etc.)
- Listens for auth state changes

### 2. AuthScreen (`src/components/auth/AuthScreen.jsx`)
- Beautiful UI for sign in/up/reset
- Form validation
- Error/success messages
- Mobile responsive

### 3. App Integration (`src/App.jsx`)
- Wrapped in `<AuthProvider>`
- Shows loading while checking auth
- Shows auth screen if not logged in
- Protects app routes

## User Flow

```
Splash Screen
  ↓
Onboarding (create profile)
  ↓
Auth Screen (sign up/in)
  ↓
Main App (home, workouts, etc.)
```

## Next Steps

### 1. Sync Data to Supabase (NEXT)
- Save templates to cloud
- Save workouts to cloud
- Load data from cloud on sign in

### 2. Profile Management
- Update email
- Change password
- Delete account

### 3. Social Auth (Optional)
- Sign in with Google
- Sign in with Apple
- Sign in with Facebook

### 4. Advanced Features
- Email preferences
- Two-factor authentication
- Account recovery

## Testing

### Create Test Account
```
Email: test@example.com
Password: test123
```

### Check If Logged In
Open browser console:
```javascript
// Get current user
const { data: { session } } = await supabase.auth.getSession();
console.log('Current user:', session?.user);
```

### Sign Out
In browser console:
```javascript
window.location.href = '/';
localStorage.clear();
```

Or add a sign out button in ProfileView.

##Troubleshooting

**Error: Invalid login credentials**
→ Check email is verified (check your email inbox)

**Error: Email rate limit exceeded**
→ Supabase limits emails (wait a few minutes)

**Not receiving emails?**
→ Check spam folder
→ Check Supabase email settings
→ Try different email address

**Session not persisting?**
→ Check browser allows cookies
→ Check not in incognito/private mode

**Auth screen shows even when logged in?**
→ Check .env file has correct Supabase keys
→ Restart dev server after changing .env

## Security Notes

✅ **Password Security**
- Passwords are hashed by Supabase
- Never stored in plain text
- Min 6 characters enforced

✅ **Email Verification**
- New users must verify email
- Can't sign in until verified
- Prevents fake accounts

✅ **Session Security**
- JWT tokens used
- Automatic refresh
- Expires after inactivity

✅ **Row Level Security**
- Users can only see their own data
- Enforced at database level
- No way to bypass

## Files Added

```
src/
├── contexts/
│   └── AuthContext.jsx         # Auth state management
├── components/
│   └── auth/
│       └── AuthScreen.jsx       # Sign up/in UI
└── App.jsx                      # Updated with auth
```

## Production Checklist

Before going to App Store:

- [ ] Remove "Skip" button
- [ ] Add proper Terms & Privacy Policy pages
- [ ] Customize email templates in Supabase
- [ ] Add social login (Google/Apple)
- [ ] Test password reset flow
- [ ] Add "Delete Account" option
- [ ] Set up production Supabase project
- [ ] Update redirect URLs for production domain
