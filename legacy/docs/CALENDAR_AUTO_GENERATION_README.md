# Template-Based Calendar Generation ✨

## Quick Summary
The app now **automatically generates your training calendar** based on your selected sport and strength templates during onboarding!

## How to Use

### 1. During Onboarding
- Choose your sport (e.g., Squash, Tennis, Running)
- Select a sport training template
- Decide if you want to add strength training
- If yes, choose a strength program (Heavy Duty, PPL, etc.)
- Add any other activities (yoga, swimming, etc.)
- **Choose "Auto-Generate Calendar"** when asked about calendar setup

### 2. What Happens Next
✅ The system generates a complete 7-day training schedule  
✅ Workouts are automatically added to your calendar  
✅ Each workout includes specific exercises with sets/reps  
✅ Schedule balances sport, strength, and recovery  

### 3. After Generation
- See a success message with your schedule details
- View today's workouts on your home screen
- Start training immediately!

## Example Schedules

### Squash Player + Strength Training
**Monday**: Squash - Court Movement & Explosiveness (60 min)  
**Tuesday**: Strength - Push Day (60 min)  
**Wednesday**: Squash - Technical Practice (60 min)  
**Thursday**: Strength - Pull Day (60 min)  
**Friday**: Yoga (recovery, 60 min)  
**Saturday**: Squash - Conditioning (45 min)  
**Sunday**: Rest or light activity  

### Running Only
**Monday**: Running - Distance Building (45 min)  
**Tuesday**: Running - Technical Practice (60 min)  
**Wednesday**: Rest  
**Thursday**: Running - Speed Work & Intervals (60 min)  
**Friday**: Rest  
**Saturday**: Running - Long Run (90 min)  
**Sunday**: Running - Easy Recovery Run (30 min)  

### Strength Training Only (Heavy Duty)
**Monday**: Heavy Duty - Upper Body (45 min)  
**Tuesday**: Rest  
**Wednesday**: Heavy Duty - Lower Body (45 min)  
**Thursday**: Rest  
**Friday**: Heavy Duty - Upper Body (45 min)  
**Saturday**: Rest  
**Sunday**: Heavy Duty - Lower Body (45 min)  

## Features

### Sport-Specific Exercises
Each sport gets tailored exercises:
- **Squash**: Court movement drills, ghosting, explosive lunges, match play
- **Tennis**: Serve practice, baseline rallies, agility work, point play
- **Running**: Easy runs, intervals, tempo work, long runs
- **Swimming**: Technique drills, main sets, conditioning
- **Basketball**: Ball handling, shooting, defensive slides, scrimmage

### Strength Programs
Multiple proven methodologies:
- **Heavy Duty (Mike Mentzer)**: 1-2 sets to failure, high intensity
- **Push/Pull/Legs**: 6-day split, volume-based training
- **Upper/Lower**: 4-day split, balanced approach
- **Full Body**: 3x per week, compound movements
- **Arnold's Golden Era**: Classic bodybuilding split
- **Periodized Strength**: Progressive overload cycling

### Smart Scheduling
- Prevents overtraining with proper rest days
- Alternates sport and strength training
- Places recovery activities strategically
- Adapts to competitive vs casual athletes

## Customization

After generation, you can:
- ✏️ Edit any workout
- 🔄 Rearrange the schedule
- ➕ Add more workouts
- ➖ Remove workouts
- 📝 Modify exercises, sets, reps
- ✅ Track completion

## Technical Details

For developers, see:
- `CALENDAR_GENERATION.md` - Complete technical documentation
- `src/utils/templateGenerator.js` - Generation logic
- `src/App.jsx` - Integration point

## Manual Setup Option

Don't want auto-generation? Choose **"Set Up Manually"** during onboarding to:
- Start with a blank calendar
- Add workouts one by one
- Build your own custom schedule
- Browse workout templates anytime

---

**Note**: You can always regenerate or modify your schedule later through the app settings!
