# 🏃‍♂️ Peak Performance - Athletic Training App

<div align="center">

![Peak Performance](https://img.shields.io/badge/Version-1.0.0-blue)
![React](https://img.shields.io/badge/React-19.1.1-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-7.1.7-646CFF?logo=vite)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4.18-38B2AC?logo=tailwind-css)
![Supabase](https://img.shields.io/badge/Supabase-2.75.0-3ECF8E?logo=supabase)

**A comprehensive athletic performance tracking and training platform**

[Features](#-features) • [Installation](#-installation) • [Usage](#-usage) • [Architecture](#-architecture) • [Contributing](#-contributing)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage](#-usage)
- [Project Structure](#-project-structure)
- [Architecture](#-architecture)
- [Key Components](#-key-components)
- [Recent Fixes](#-recent-fixes)
- [Mobile Apps](#-mobile-apps)
- [Database Schema](#-database-schema)
- [API Reference](#-api-reference)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

**Peak Performance** is a modern, intelligent athletic training platform designed for athletes of all levels—from casual fitness enthusiasts to professional competitors. The app combines personalized workout scheduling, nutrition tracking, recovery monitoring, and AI-powered insights to help athletes optimize their training and achieve peak performance.

### Why Peak Performance?

- **🎨 Beautiful, Intuitive Design**: Clean, minimalist interface focused on usability
- **🤖 AI-Powered Insights**: Smart recommendations based on your training data
- **📊 Comprehensive Tracking**: Workouts, nutrition, recovery, body metrics, and PRs
- **🏆 Sport-Specific Training**: Templates for 10+ sports including tennis, basketball, running, and more
- **👥 Social Features**: Train with friends, share workouts, and stay motivated
- **📱 Cross-Platform**: Web and native mobile apps (iOS & Android via Capacitor)
- **🔒 Privacy-First**: Your data stays secure with Supabase backend

---

## ✨ Features

### 🏋️ Workout Management
- **Smart Workout Scheduling**: Auto-generated weekly schedules based on your sport and goals
- **Template Library**: 
  - Sport-specific templates (Tennis, Basketball, Running, Swimming, etc.)
  - Strength training programs (PPL, Upper/Lower, Heavy Duty, Arnold Split)
  - Custom workout builder with drag-and-drop exercises
- **Workout Logging**: Track sets, reps, weight, duration, energy levels, and notes
- **Browse & Search**: Find templates from onboarding, recent workouts, or create new ones

### 📅 Calendar & Planning
- **Visual Calendar**: Week/month views with color-coded workouts
- **Intelligent Distribution**: Automatically prevents scheduling conflicts and overtraining
- **Recurring Workouts**: Set up weekly patterns that repeat intelligently
- **Friend Workouts**: See and join workouts shared by your network

### 🍎 Nutrition Tracking
- **Macro Tracking**: Log calories, protein, carbs, fats, and water intake
- **Smart Recommendations**: Goal-based nutrition suggestions (weight loss, muscle gain, performance)
- **Meal Logging**: Quick meal entry with custom foods
- **Performance Correlation**: See how nutrition affects workout quality

### 💪 Progress Tracking
- **Body Metrics**: Track weight, body fat %, muscle mass over time
- **PR Tracking**: Record personal records for key lifts and exercises
- **Recovery Monitoring**: Log sleep quality, soreness, stress levels
- **Streak Tracking**: Maintain workout consistency with visual streak indicators

### 🎯 Athlete-Specific Features

**Competitive/Professional Athletes:**
- Competition countdown timers
- Advanced analytics and trend visualization
- Periodization support
- Detailed recovery metrics

**Female Athletes:**
- Menstrual cycle tracking integration
- Cycle-aware training recommendations
- Phase-specific nutrition guidance

### 👥 Social & Community
- **Friend System**: Connect with training partners
- **Shared Workouts**: Invite friends to join your sessions
- **Leaderboards**: Compete on streaks and achievements
- **Activity Feed**: See what friends are training

### 🤖 AI Insights
- Personalized training recommendations
- Recovery suggestions based on workout intensity
- Nutrition optimization tips
- Performance trend analysis

---

## 🛠 Tech Stack

### Frontend
- **React 19.1.1**: Modern UI library with latest features
- **Vite 7.1.7**: Lightning-fast build tool and dev server
- **TailwindCSS 3.4**: Utility-first CSS framework
- **Lucide React**: Beautiful, consistent icon library
- **Recharts 3.2**: Data visualization and charts

### Backend & Database
- **Supabase**: 
  - PostgreSQL database
  - Authentication (email/password, OAuth)
  - Real-time subscriptions
  - Row-level security
  - Storage for media files

### Mobile
- **Capacitor 7.4**: Cross-platform mobile runtime
- **iOS**: Native iOS app support
- **Android**: Native Android app support

### Development Tools
- **ESLint**: Code linting and standards
- **PostCSS & Autoprefixer**: CSS processing
- **Git**: Version control

---

## 🚀 Installation

### Prerequisites

- **Node.js** 18+ and npm/yarn
- **Git** for version control
- **Supabase Account** (free tier available)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/peak-performance-app.git
   cd peak-performance-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your-project-url-here
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

4. **Set up the database**
   
   Run the SQL migration files in your Supabase SQL editor in this order:
   ```
   1. supabase-schema.sql
   2. supabase-migration-onboarding.sql
   3. supabase-migration-enhanced-onboarding.sql
   4. supabase-nutrition-schema.sql
   5. supabase-migration-cycle-nutrition.sql
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   ```
   http://localhost:5173
   ```

---

## ⚙️ Configuration

### Supabase Setup

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Click "New Project"
   - Note your project URL and anon key

2. **Configure Authentication**
   - Enable Email authentication in Supabase Dashboard
   - (Optional) Enable OAuth providers (Google, GitHub, etc.)

3. **Run Database Migrations**
   - Copy contents of migration files
   - Paste into Supabase SQL Editor
   - Execute in order

4. **Enable Row Level Security (RLS)**
   - RLS policies are included in migration files
   - Verify they're active in your database

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | Yes |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous key | Yes |

---

## 📖 Usage

### Getting Started

1. **Create an Account**
   - Sign up with email/password
   - Or use OAuth provider

2. **Complete Onboarding**
   - Enter basic info (name, age, sex)
   - Select your primary sport
   - Choose athlete level (casual, competitive, professional)
   - Pick sport-specific templates
   - Select strength training program (optional)
   - Add other activities (yoga, swimming, etc.)
   - Choose calendar setup:
     - **Auto-generate**: AI creates your weekly schedule
     - **Manual**: Build your own schedule

3. **Explore Your Dashboard**
   - View today's workouts
   - Check your weekly stats
   - Monitor your training streak
   - Review AI insights

### Core Workflows

#### Logging a Workout
1. Click on a scheduled workout
2. Track exercises (sets/reps/weight)
3. Rate energy levels (1-10)
4. Add notes
5. Mark as complete

#### Planning Workouts
1. Go to Workouts tab
2. Click on any day
3. Click "+ Add Workout"
4. Browse templates:
   - **Your Templates**: Saved custom workouts
   - **Sport Templates**: From your sport selection
   - **Strength Templates**: From your strength program
   - **Recent Workouts**: Previously completed
5. Adjust intensity if needed
6. Set repeat pattern
7. (Optional) Invite friends
8. Add to calendar

#### Tracking Nutrition
1. Go to Nutrition tab
2. Log meals throughout the day
3. Track macros and calories
4. Monitor water intake
5. Review daily/weekly trends

#### Monitoring Progress
1. **Body Metrics**: Track weight changes
2. **PRs**: Record new personal records
3. **Recovery**: Log sleep and soreness
4. **Insights**: Review AI recommendations

---

## 📁 Project Structure

```
peak-performance-app/
├── public/                    # Static assets
├── src/
│   ├── components/
│   │   ├── auth/             # Authentication components
│   │   ├── competitive/      # Competition & tracking features
│   │   ├── insights/         # AI insights panel
│   │   ├── modals/           # All modal dialogs
│   │   │   ├── PlanWorkoutModal.jsx      # Enhanced workout planner
│   │   │   ├── WorkoutLogModal.jsx       # Workout logging
│   │   │   ├── EnhancedWorkoutLogModal.jsx
│   │   │   └── ...
│   │   ├── navigation/       # Navigation bar
│   │   ├── nutrition/        # Nutrition tracking components
│   │   ├── onboarding/       # Onboarding flow
│   │   └── views/            # Main view components
│   │       ├── HomeView.jsx
│   │       ├── WorkoutsView.jsx
│   │       ├── NutritionView.jsx
│   │       ├── CommunityView.jsx
│   │       └── ProfileView.jsx
│   ├── contexts/
│   │   └── AuthContext.jsx   # Authentication state
│   ├── data/
│   │   ├── sportTemplates.js # Sport & strength templates
│   │   └── mockData.js       # Sample data
│   ├── hooks/
│   │   ├── useLocalStorage.js
│   │   ├── useAthleteLevel.js
│   │   ├── useCommunityState.js
│   │   ├── useFriendWorkouts.js
│   │   └── useNutritionState.js
│   ├── lib/
│   │   └── supabase.js       # Supabase client
│   ├── utils/
│   │   ├── templateGenerator.js    # ⭐ Core scheduling logic
│   │   ├── scheduleManager.js
│   │   ├── dateHelpers.js
│   │   ├── nutritionPerformanceEngine.js
│   │   └── storage.js
│   ├── App.jsx               # Main app component
│   └── main.jsx              # Entry point
├── .env.example              # Environment template
├── capacitor.config.json     # Mobile app config
├── package.json
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## 🏗 Architecture

### Data Flow

```
User Interaction
      ↓
React Components
      ↓
Custom Hooks (useLocalStorage, useAuth, etc.)
      ↓
Supabase Client / Local Storage
      ↓
Database / Browser Storage
```

### State Management

- **Authentication**: React Context (`AuthContext`)
- **Local Data**: Custom `useLocalStorage` hook
- **Server Data**: Supabase real-time subscriptions
- **Component State**: React hooks (`useState`, `useEffect`, `useMemo`)

### Storage Strategy

1. **Supabase (Server)**:
   - User profiles
   - Authentication
   - Shared data (friends, workouts)

2. **LocalStorage (Client)**:
   - Workout schedules
   - Templates
   - User preferences
   - Cached data

3. **Hybrid Approach**:
   - Sync local changes to server on auth
   - Offline-first for better UX
   - Background sync when online

---

## 🔑 Key Components

### 1. Template Generator (`utils/templateGenerator.js`)

**Purpose**: Core scheduling algorithm that generates intelligent workout schedules

**Key Functions**:
- `generateWeeklySchedule(config)`: Creates 4-week schedules from onboarding data
- `assignWorkoutsToDays()`: Distributes workouts without conflicts
- `getOnboardingTemplates()`: Retrieves sport/strength templates for modal
- `getTemplateById()`: Converts template IDs to full workout objects

**Features**:
- ✅ 1:1 workout-to-day mapping (no duplicates)
- ✅ Intelligent conflict detection
- ✅ Recovery day optimization
- ✅ Intensity distribution balancing

### 2. Plan Workout Modal (`components/modals/PlanWorkoutModal.jsx`)

**Purpose**: Enhanced interface for scheduling workouts

**Modes**:
- **Browse Templates**: 
  - Your saved templates
  - Sport-specific templates from onboarding
  - Strength templates from onboarding
  - Recently completed workouts
- **Create New**: Build custom workouts from scratch

**Features**:
- Template search and filtering
- Intensity adjustment
- Repeat patterns (once, weekly)
- Friend invitations
- Exercise builder with sets/reps/duration

### 3. Workout Log Modal (`components/modals/EnhancedWorkoutLogModal.jsx`)

**Purpose**: Track workout performance in real-time

**Features**:
- Exercise-by-exercise logging
- Set completion tracking
- Weight/reps/duration entry
- Energy level rating
- Notes and observations
- Auto-save to history

### 4. Auth Context (`contexts/AuthContext.jsx`)

**Purpose**: Manages authentication state and user data

**Provides**:
- Current user object
- Profile data
- Login/logout functions
- Profile refresh
- Loading states

### 5. Home View (`components/views/HomeView.jsx`)

**Purpose**: Main dashboard with overview and insights

**Sections**:
- Greeting and daily summary
- Competition countdown (for competitive athletes)
- Cycle tracking widget (for female athletes)
- Key metrics cards (streak, adherence, volume, energy)
- Today's workouts
- Monthly progress
- AI insights
- Quick actions

---

## 🔧 Recent Fixes

### Scheduling Algorithm Overhaul (January 2026)

**Problems Solved**:
1. ❌ Workout duplication bug (modulo distribution issue)
2. ❌ Other activities not being added to calendar
3. ❌ Missing onboarding templates in workout planner
4. ❌ No conflict detection for high-intensity days

**Solutions Implemented**:
1. ✅ Complete rewrite of `distributeWorkoutsAcrossWeek()`
2. ✅ New `assignWorkoutsToDays()` with 1:1 mapping
3. ✅ Enhanced `PlanWorkoutModal` with template browsing
4. ✅ Smart recovery day distribution for activities
5. ✅ Template integration from onboarding data

**See**: `SCHEDULING_FIXES_COMPLETE.md` for full details

---

## 📱 Mobile Apps

### Building Mobile Apps

**iOS**:
```bash
npm run cap:ios
```

**Android**:
```bash
npm run cap:android
```

### Requirements

- **iOS**: Xcode 14+ (macOS only)
- **Android**: Android Studio 2022+

### Capacitor Configuration

See `capacitor.config.json` for platform-specific settings.

---

## 🗄 Database Schema

### Core Tables

#### `profiles`
```sql
- id (uuid, pk)
- name (text)
- age (int)
- sex (text)
- selected_sport (text)
- athlete_type (text)
- sport_template (text)
- strength_template (text)
- goals (jsonb)
- upcoming_events (jsonb)
- injury_history (jsonb)
- has_completed_onboarding (boolean)
- created_at (timestamp)
- updated_at (timestamp)
```

#### `nutrition_logs`
```sql
- id (uuid, pk)
- user_id (uuid, fk)
- date (date)
- meal_type (text)
- calories (int)
- protein (decimal)
- carbs (decimal)
- fats (decimal)
- notes (text)
- created_at (timestamp)
```

#### `cycle_tracking`
```sql
- id (uuid, pk)
- user_id (uuid, fk)
- tracking_enabled (boolean)
- cycle_length (int)
- period_logs (jsonb)
- created_at (timestamp)
- updated_at (timestamp)
```

### Row Level Security (RLS)

All tables have RLS enabled with policies:
- Users can only read/write their own data
- Authenticated users required
- No anonymous access

---

## 🔌 API Reference

### Supabase Client

```javascript
import { supabase } from './lib/supabase';

// Authentication
await supabase.auth.signUp({ email, password });
await supabase.auth.signIn({ email, password });
await supabase.auth.signOut();

// Database queries
const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', userId)
  .single();

// Real-time subscriptions
supabase
  .channel('workouts')
  .on('postgres_changes', 
    { event: 'INSERT', schema: 'public', table: 'workouts' },
    (payload) => console.log(payload)
  )
  .subscribe();
```

### Local Storage Helper

```javascript
import { useLocalStorage } from './hooks/useLocalStorage';

const [value, setValue] = useLocalStorage('key', defaultValue);
```

---

## 🤝 Contributing

We welcome contributions! Here's how to get started:

### Development Workflow

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes**
4. **Test thoroughly**
5. **Commit with clear messages**
   ```bash
   git commit -m "feat: add new feature"
   ```
6. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```
7. **Create a Pull Request**

### Commit Convention

We use conventional commits:
- `feat:` New features
- `fix:` Bug fixes
- `docs:` Documentation changes
- `style:` Code style changes (formatting)
- `refactor:` Code refactoring
- `test:` Test additions/changes
- `chore:` Build process or auxiliary tool changes

### Code Style

- Use ESLint configuration provided
- Follow React best practices
- Use functional components and hooks
- Keep components small and focused
- Write meaningful variable names
- Comment complex logic

---

## 📄 License

This project is licensed under the MIT License. See `LICENSE` file for details.

---

## 🙏 Acknowledgments

- **Sport Templates**: Based on professional training methodologies
- **Strength Programs**: Inspired by Mike Mentzer, Arnold Schwarzenegger, and others
- **Icons**: [Lucide Icons](https://lucide.dev)
- **UI Components**: Custom-built with Tailwind CSS
- **Backend**: Powered by [Supabase](https://supabase.com)

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/peak-performance-app/issues)
- **Email**: support@peakperformance.app
- **Documentation**: [Wiki](https://github.com/yourusername/peak-performance-app/wiki)

---

## 🗺 Roadmap

### Q1 2026
- [ ] AI workout generation from prompts
- [ ] Video exercise library
- [ ] Wearable device integration (Apple Watch, Garmin)
- [ ] Advanced analytics dashboard

### Q2 2026
- [ ] Coach accounts and athlete management
- [ ] Team features for group training
- [ ] Marketplace for templates and programs
- [ ] Progressive web app (PWA) support

### Q3 2026
- [ ] Voice-guided workouts
- [ ] AR form checking
- [ ] Meal planning and recipes
- [ ] Integration with nutrition databases

---

<div align="center">

**Built with ❤️ by athletes, for athletes**

[⬆ Back to top](#-peak-performance---athletic-training-app)

</div>
