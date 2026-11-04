# Backend Setup Guide

## Quick Start (5 minutes!)

### 1. Create Supabase Account
- Go to https://supabase.com
- Sign up (it's free!)
- Click "New Project"
- Enter:
  - **Name**: `performance-app`
  - **Database Password**: (save this!)
  - **Region**: Choose closest to you
- Wait 2 minutes for setup

### 2. Run Database Schema
- In Supabase dashboard, go to **SQL Editor** (left sidebar)
- Click **New Query**
- Copy all contents from `supabase-schema.sql`
- Paste and click **Run**
- You should see "Success. No rows returned"

### 3. Get Your API Keys
- In Supabase, go to **Settings > API**
- Copy these two values:
  1. **Project URL**
  2. **anon/public key**

### 4. Add Keys to .env File
- Open `.env` file in project root
- Replace the placeholder values:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-long-anon-key-here
```

### 5. Install Dependencies
```bash
npm install @supabase/supabase-js
```

### 6. Restart Dev Server
```bash
npm run dev
```

## What You Get

✅ **PostgreSQL Database** - All your data stored securely
✅ **Row Level Security** - Users can only see their own data
✅ **Real-time capabilities** - (can enable later)
✅ **Authentication** - Ready when you need it
✅ **Automatic backups** - Supabase handles it

## Database Tables Created

1. **profiles** - User profile data (name, age, sex, sport)
2. **workout_templates** - Reusable workout templates
3. **scheduled_workouts** - Workouts planned/completed on specific dates

## Services Available

All in `src/lib/database.js`:

### Template Service
- `templateService.getAll()` - Get all templates
- `templateService.create(template)` - Create new template
- `templateService.update(id, updates)` - Update template
- `templateService.delete(id)` - Delete template

### Workout Service
- `workoutService.getByDate(date)` - Get workouts for a date
- `workoutService.getByDateRange(start, end)` - Get workouts for date range
- `workoutService.schedule(workout)` - Schedule a workout
- `workoutService.complete(id, data)` - Mark workout as completed
- `workoutService.update(id, updates)` - Update workout
- `workoutService.delete(id)` - Delete workout

### Profile Service
- `profileService.get()` - Get user profile
- `profileService.upsert(data)` - Create/update profile

## Testing Your Setup

Try this in your browser console after starting the app:

```javascript
import { supabase } from './src/lib/supabase';

// Test connection
const { data, error } = await supabase.from('profiles').select('*');
console.log('Connection test:', data, error);
```

## Next Steps

1. Add authentication (email/password or Google)
2. Connect WorkoutsView to database
3. Sync templates with backend
4. Save completed workouts

## Troubleshooting

**Error: Missing Supabase environment variables**
→ Check your `.env` file has both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

**Error: relation "profiles" does not exist**
→ Run the SQL schema in Supabase SQL Editor

**Error: 401 Unauthorized**
→ Check your anon key is correct in `.env`

**Can't see data**
→ Row Level Security is enabled - you need to be authenticated to see your data

## Free Tier Limits

- 500 MB database
- 1 GB file storage
- 2 GB bandwidth/month
- 50,000 monthly active users

More than enough to get started! 🚀
