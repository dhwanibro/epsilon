import React, { useState } from 'react';
import { ArrowRight, Plus, Minus, Users, TrendingUp, Calendar, Home, Apple, ChevronLeft, ChevronRight, MessageCircle, Heart, Share2, Search, MapPin, Clock, Check, Move, X, AlertCircle } from 'lucide-react';

const AthletePerformanceApp = () => {
  const [currentView, setCurrentView] = useState('splash');
  const [step, setStep] = useState(1);
  const [userData, setUserData] = useState({
    name: '',
    age: '',
    sex: ''
  });
  const [goals, setGoals] = useState([]);
  const [selectedSport, setSelectedSport] = useState('');
  const [sportLevel, setSportLevel] = useState('');
  const [activities, setActivities] = useState({});
  const [strengthTemplate, setStrengthTemplate] = useState('');
  const [menstrualAdjustment, setMenstrualAdjustment] = useState('');
  const [hasInjury, setHasInjury] = useState(false);
  const [injuryDetails, setInjuryDetails] = useState('');
  const [customActivities, setCustomActivities] = useState([]);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customActivityName, setCustomActivityName] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [calendarView, setCalendarView] = useState('month');
  const [menstrualDays, setMenstrualDays] = useState([1, 2, 3]);
  const [showWorkoutLog, setShowWorkoutLog] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [workoutData, setWorkoutData] = useState({});

  const sports = [
    'Tennis', 'Squash', 'Golf', 'Rowing', 'Cycling', 'Swimming',
    'Running', 'Basketball', 'Football', 'Volleyball', 'Cricket',
    'Boxing', 'CrossFit', 'Climbing', 'Martial Arts'
  ];

  const goalOptions = [
    { id: 'sport', name: 'Sport Performance', icon: '🎾' },
    { id: 'fitness', name: 'General Fitness', icon: '💪' },
    { id: 'weight', name: 'Weight Loss', icon: '⚖️' },
    { id: 'muscle', name: 'Muscle Gain', icon: '🏋️' },
    { id: 'recovery', name: 'Recovery/Injury Prevention', icon: '🧘' }
  ];

  const strengthTemplates = [
    { id: 'mentzer', name: 'Mike Mentzer HIT', desc: 'High intensity, low volume, 1 set to failure' },
    { id: '5x5', name: '5x5 StrongLifts', desc: 'Classic compound lifts, linear progression' },
    { id: 'ppl', name: 'Push/Pull/Legs', desc: '6-day split, muscle group focus' },
    { id: 'upper_lower', name: 'Upper/Lower Split', desc: '4-day program, balanced approach' },
    { id: 'custom', name: 'Custom Program', desc: 'Build your own routine' }
  ];

  const sessionPlans = {
    'Leg Day 1': [
      { name: 'Back Squat', sets: 3, reps: 5, previousWeight: 195, muscleGroup: 'Legs' },
      { name: 'Romanian Deadlift', sets: 3, reps: 8, previousWeight: 185, muscleGroup: 'Legs' },
      { name: 'Bulgarian Split Squat', sets: 3, reps: 10, previousWeight: 135, muscleGroup: 'Legs' }
    ],
    'Leg Day 2': [
      { name: 'Front Squat', sets: 3, reps: 6, previousWeight: 165, muscleGroup: 'Legs' },
      { name: 'Leg Press', sets: 3, reps: 8, previousWeight: 450, muscleGroup: 'Legs' },
      { name: 'Calf Raises', sets: 4, reps: 12, previousWeight: 315, muscleGroup: 'Calves' },
      { name: 'Bulgarian Leg Raise', sets: 3, reps: 12, previousWeight: 0, muscleGroup: 'Core' }
    ],
    'Upper Day': [
      { name: 'Bench Press', sets: 3, reps: 5, previousWeight: 225, muscleGroup: 'Chest' },
      { name: 'Barbell Rows', sets: 3, reps: 5, previousWeight: 245, muscleGroup: 'Back' },
      { name: 'Pull Ups', sets: 3, reps: 8, previousWeight: 0, muscleGroup: 'Back' }
    ]
  };

  const communityEvents = [
    {
      id: 1,
      title: 'Morning Coffee Run',
      sport: 'Running',
      date: 'Oct 15, 8:00 AM',
      location: 'Central Park',
      attendees: 12,
      maxAttendees: 20,
      entryFee: 'Free',
      image: '🏃'
    },
    {
      id: 2,
      title: 'Sunset Yoga Session',
      sport: 'Yoga',
      date: 'Oct 16, 6:30 PM',
      location: 'Beach Club Studio',
      attendees: 8,
      maxAttendees: 15,
      entryFee: '$15',
      image: '🧘'
    },
    {
      id: 3,
      title: 'Squash Tournament',
      sport: 'Squash',
      date: 'Oct 20, 10:00 AM',
      location: 'Elite Sports Complex',
      attendees: 24,
      maxAttendees: 32,
      entryFee: '$50',
      image: '🎾'
    }
  ];

  const friendsActivity = [
    { name: 'Sarah M.', activity: 'crushed leg day', time: '2h ago', mood: 4.5 },
    { name: 'James K.', activity: 'morning run - 5K', time: '5h ago', mood: 4.0 },
    { name: 'Alex Chen', activity: 'match play session', time: '1d ago', mood: 5.0 }
  ];

  const sampleCalendar = {
    1: [{ type: 'Leg Day 1', intensity: 'high', completed: false, mood: null }],
    2: [{ type: 'Solo Ball Hitting', intensity: 'medium', completed: false, mood: null }],
    3: [{ type: 'Core Work', intensity: 'low', completed: false, mood: null }],
    4: [
      { type: 'Match Play', intensity: 'high', completed: false, mood: null },
      { type: 'Recovery Walk', intensity: 'low', completed: false, mood: null }
    ],
    5: [{ type: 'Rest', intensity: 'rest', completed: false, mood: null }],
    6: [{ type: 'Upper Day', intensity: 'high', completed: false, mood: null }],
    7: [{ type: 'Court Ghosting', intensity: 'medium', completed: false, mood: null }],
    8: [{ type: 'Mobility', intensity: 'low', completed: false, mood: null }],
    9: [{ type: 'Leg Day 2', intensity: 'high', completed: false, mood: null }],
    10: [{ type: 'Solo Ball Hitting', intensity: 'medium', completed: false, mood: null }],
    11: [{ type: 'Short Run', intensity: 'medium', completed: false, mood: null }],
    12: [{ type: 'Rest', intensity: 'rest', completed: false, mood: null }],
    13: [{ type: 'Leg Day 1', intensity: 'high', completed: false, mood: null }],
    14: [{ type: 'Match Play', intensity: 'high', completed: false, mood: null }]
  };

  const [calendar, setCalendar] = useState(sampleCalendar);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return { firstDay, daysInMonth };
  };

  const getIntensityColor = (intensity) => {
    const colors = {
      low: 'bg-yellow-100 border-yellow-200 text-yellow-800',
      medium: 'bg-orange-100 border-orange-200 text-orange-800',
      high: 'bg-red-100 border-red-200 text-red-800',
      rest: 'bg-neutral-50 border-neutral-200 text-neutral-500'
    };
    return colors[intensity] || colors.rest;
  };

  const getIntensityBg = (intensity) => {
    const colors = {
      low: 'bg-yellow-50',
      medium: 'bg-orange-50',
      high: 'bg-red-50',
      rest: 'bg-neutral-50'
    };
    return colors[intensity] || colors.rest;
  };

  const NavBar = () => (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 px-6 py-4">
      <div className="max-w-4xl mx-auto flex justify-around">
        <button 
          onClick={() => setCurrentView('home')}
          className={`flex flex-col items-center gap-1 ${currentView === 'home' ? 'text-neutral-900' : 'text-neutral-400'}`}
        >
          <Home size={22} />
          <span className="text-xs font-light">Home</span>
        </button>
        <button 
          onClick={() => setCurrentView('calendar')}
          className={`flex flex-col items-center gap-1 ${currentView === 'calendar' ? 'text-neutral-900' : 'text-neutral-400'}`}
        >
          <Calendar size={22} />
          <span className="text-xs font-light">Calendar</span>
        </button>
        <button 
          onClick={() => setCurrentView('community')}
          className={`flex flex-col items-center gap-1 ${currentView === 'community' ? 'text-neutral-900' : 'text-neutral-400'}`}
        >
          <Users size={22} />
          <span className="text-xs font-light">Community</span>
        </button>
        <button 
          onClick={() => setCurrentView('nutrition')}
          className={`flex flex-col items-center gap-1 ${currentView === 'nutrition' ? 'text-neutral-900' : 'text-neutral-400'}`}
        >
          <Apple size={22} />
          <span className="text-xs font-light">Nutrition</span>
        </button>
      </div>
    </div>
  );

  const SplashScreen = () => (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center space-y-6 animate-fade-in">
        <div className="w-24 h-24 bg-neutral-200 rounded-2xl mx-auto flex items-center justify-center">
          <span className="text-4xl">🎯</span>
        </div>
        <h1 className="text-4xl font-light">Peak</h1>
        <button
          onClick={() => setCurrentView('onboarding')}
          className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors"
        >
          Get Started
        </button>
      </div>
    </div>
  );

  const WorkoutLogModal = ({ workout, date, onClose, onComplete }) => {
    const [exercises, setExercises] = useState(
      sessionPlans[workout.type]
        ? sessionPlans[workout.type].map(ex => ({
            ...ex,
            weight: ex.previousWeight,
            reps: ex.reps,
            completed: false,
            suggestedWeight: ex.previousWeight > 0 ? ex.previousWeight + 5 : 0
          }))
        : []
    );
    const [energy, setEnergy] = useState(3);
    const [mood, setMood] = useState(3);
    const [showAddExercise, setShowAddExercise] = useState(false);
    const [newExercise, setNewExercise] = useState({ name: '', sets: 3, reps: 8, weight: 0 });

    const handleAddExercise = () => {
      if (newExercise.name.trim()) {
        setExercises([...exercises, { ...newExercise, completed: false, suggestedWeight: newExercise.weight }]);
        setNewExercise({ name: '', sets: 3, reps: 8, weight: 0 });
        setShowAddExercise(false);
      }
    };

    const handleRemoveExercise = (index) => {
      setExercises(exercises.filter((_, i) => i !== index));
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6 overflow-y-auto">
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full space-y-6 my-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-light mb-2">{workout.type}</h3>
              <p className="text-sm text-neutral-500 font-light">{date}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded">
              <X size={20} />
            </button>
          </div>

          <div className={`p-4 rounded border-l-4 ${getIntensityBg(workout.intensity)} border-l-red-400`}>
            <p className="text-sm font-light text-neutral-700">💪 Log each exercise and adjust weight as needed</p>
          </div>

          <div className="max-h-96 overflow-y-auto space-y-4 pr-2">
            {exercises.map((exercise, idx) => (
              <div key={idx} className="bg-neutral-50 p-4 rounded border border-neutral-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-light">{exercise.name}</h4>
                  <button
                    onClick={() => handleRemoveExercise(idx)}
                    className="p-1 hover:bg-neutral-200 rounded"
                  >
                    <X size={16} className="text-neutral-400" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-neutral-500 font-light mb-1">Sets</p>
                    <p className="font-light">{exercise.sets}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500 font-light mb-1">Reps</p>
                    <p className="font-light">{exercise.reps}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500 font-light mb-1">Muscle Group</p>
                    <p className="font-light">{exercise.muscleGroup}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-light">Actual Weight (lbs)</label>
                    <span className="text-sm text-neutral-500 font-light">
                      Previous: {exercise.previousWeight} | Suggested: +5 lbs
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max={Math.max(exercise.previousWeight * 1.5, 300)}
                    step="5"
                    value={exercise.weight}
                    onChange={(e) => {
                      const newExercises = [...exercises];
                      newExercises[idx].weight = parseInt(e.target.value);
                      setExercises(newExercises);
                    }}
                    className="w-full h-2 bg-neutral-300 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-neutral-500 font-light">
                    <span>{exercise.weight} lbs</span>
                    <span className={exercise.weight > exercise.previousWeight ? 'text-green-600' : exercise.weight < exercise.previousWeight ? 'text-orange-600' : 'text-neutral-500'}>
                      {exercise.weight > exercise.previousWeight ? `+${exercise.weight - exercise.previousWeight}` : exercise.weight < exercise.previousWeight ? `-${exercise.previousWeight - exercise.weight}` : 'Same'}
                    </span>
                  </div>
                </div>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={exercise.completed}
                    onChange={(e) => {
                      const newExercises = [...exercises];
                      newExercises[idx].completed = e.target.checked;
                      setExercises(newExercises);
                    }}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-light">Completed</span>
                </label>
              </div>
            ))}

            {!showAddExercise ? (
              <button
                onClick={() => setShowAddExercise(true)}
                className="w-full py-3 border-2 border-dashed border-neutral-300 rounded hover:border-neutral-400 transition-colors flex items-center justify-center gap-2 text-neutral-500 hover:text-neutral-700 font-light"
              >
                <Plus size={18} />
                Add Exercise
              </button>
            ) : (
              <div className="bg-neutral-50 p-4 rounded border border-neutral-200 space-y-3">
                <input
                  type="text"
                  placeholder="Exercise name..."
                  value={newExercise.name}
                  onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded font-light text-sm focus:outline-none focus:border-neutral-400"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    placeholder="Sets"
                    value={newExercise.sets}
                    onChange={(e) => setNewExercise({ ...newExercise, sets: parseInt(e.target.value) })}
                    className="px-2 py-2 border border-neutral-200 rounded font-light text-sm focus:outline-none focus:border-neutral-400"
                  />
                  <input
                    type="number"
                    placeholder="Reps"
                    value={newExercise.reps}
                    onChange={(e) => setNewExercise({ ...newExercise, reps: parseInt(e.target.value) })}
                    className="px-2 py-2 border border-neutral-200 rounded font-light text-sm focus:outline-none focus:border-neutral-400"
                  />
                  <input
                    type="number"
                    placeholder="Weight"
                    value={newExercise.weight}
                    onChange={(e) => setNewExercise({ ...newExercise, weight: parseInt(e.target.value) })}
                    className="px-2 py-2 border border-neutral-200 rounded font-light text-sm focus:outline-none focus:border-neutral-400"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowAddExercise(false)}
                    className="flex-1 py-2 border border-neutral-200 rounded font-light hover:bg-neutral-100 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddExercise}
                    className="flex-1 py-2 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 text-sm"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-neutral-200 pt-4 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-light">Energy Level: {energy}/5</label>
              <input
                type="range"
                min="1"
                max="5"
                value={energy}
                onChange={(e) => setEnergy(parseInt(e.target.value))}
                className="w-full h-2 bg-neutral-300 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-light">Overall Mood: {mood}/5</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(m => (
                  <button
                    key={m}
                    onClick={() => setMood(m)}
                    className={`flex-1 py-2 rounded text-lg transition-colors ${
                      mood === m ? 'bg-neutral-900 text-white' : 'bg-neutral-200 hover:bg-neutral-300'
                    }`}
                  >
                    {['😞', '😐', '🙂', '😊', '🤩'][m - 1]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-neutral-200">
            <button
              onClick={onClose}
              className="flex-1 py-3 border border-neutral-200 rounded font-light hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onComplete({ exercises, energy, mood })}
              className="flex-1 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors"
            >
              Complete & Save
            </button>
          </div>
        </div>
      </div>
    );
  };

 const HomeView = () => {
    return (
      <div className="pb-24 space-y-8">
        {/* 1. Profile Section from File 1 */}
        <ProfileSection />

        {/* 2. Events Section from File 2 */}
        <EventsSection />

        {/* 3. Analytics Section - Paid Feature */}
        <div className="bg-white border border-neutral-200 rounded-lg p-5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-neutral-900/5 to-neutral-900/10 backdrop-blur-sm flex items-center justify-center z-10">
            <div className="text-center space-y-3 p-6">
              <div className="inline-block px-3 py-1 bg-neutral-900 text-white text-xs rounded-full font-light mb-2">
                PRO Feature
              </div>
              <h3 className="text-xl font-light text-neutral-900">Unlock Performance Analytics</h3>
              <p className="text-sm text-neutral-600 font-light max-w-xs">
                Track your progress, adherence, and fatigue levels with detailed insights
              </p>
              <button className="mt-4 px-6 py-2.5 bg-neutral-900 text-white rounded font-light text-sm hover:bg-neutral-800 transition-colors">
                Upgrade to Pro
              </button>
            </div>
          </div>
          <div className="opacity-30 pointer-events-none">
            <h3 className="font-light mb-4 text-xl">Performance Analytics</h3>
            <div className="space-y-4">
                <div className="space-y-2">
                    <p className="text-sm font-light flex justify-between"><span>Squat Progress</span> <span className="font-medium text-green-600">+5 lbs</span></p>
                    <div className="w-full bg-neutral-100 rounded-full h-2"><div className="bg-neutral-800 h-2 rounded-full" style={{width: '75%'}}></div></div>
                </div>
                <div className="space-y-2">
                    <p className="text-sm font-light flex justify-between"><span>Adherence Rate</span> <span className="font-medium">92%</span></p>
                    <div className="w-full bg-neutral-100 rounded-full h-2"><div className="bg-neutral-800 h-2 rounded-full" style={{width: '92%'}}></div></div>
                </div>
                <div className="space-y-2">
                    <p className="text-sm font-light flex justify-between"><span>Fatigue Index</span> <span className="font-medium text-orange-500">Moderate</span></p>
                    <div className="w-full bg-neutral-100 rounded-full h-2"><div className="bg-orange-400 h-2 rounded-full" style={{width: '60%'}}></div></div>
                </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const CalendarView = () => {
    const { firstDay, daysInMonth } = getDaysInMonth(currentMonth);

    const WeekView = () => {
      const startOfWeek = new Date(currentMonth);
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

      return (
        <div className="pb-24 space-y-4">
          <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
            {Array.from({ length: 7 }).map((_, i) => {
              const date = new Date(startOfWeek);
              date.setDate(date.getDate() + i);
              const day = date.getDate();
              const dayWorkouts = calendar[day] || [];
              const isMenstrual = menstrualDays.includes(day);

              return (
                <div key={day} className={`border-b border-neutral-200 last:border-b-0 ${isMenstrual ? 'bg-red-50' : 'bg-white'}`}>
                  <div className="p-4 border-b border-neutral-200">
                    <p className="text-sm font-light text-neutral-600">
                      {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </p>
                    {isMenstrual && (
                      <span className="text-xs bg-red-200 text-red-800 px-2 py-1 rounded font-light inline-block mt-1">Period Day</span>
                    )}
                  </div>

                  <div className="p-4 space-y-2">
                    {dayWorkouts.map((workout, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedDate(new Date(date));
                          setShowWorkoutLog(true);
                        }}
                        className={`w-full p-3 rounded border text-left transition-colors ${getIntensityColor(workout.intensity)} hover:shadow-md`}
                      >
                        <p className="text-sm font-light">{workout.type}</p>
                        {workout.mood && (
                          <p className="text-xs text-neutral-500 mt-1">Mood: {['😞', '😐', '🙂', '😊', '🤩'][workout.mood - 1]}</p>
                        )}
                      </button>
                    ))}
                    {dayWorkouts.length === 0 && (
                      <button
                        onClick={() => {
                          setSelectedDate(new Date(date));
                          setShowWorkoutLog(true);
                        }}
                        className="w-full p-3 rounded border-2 border-dashed border-neutral-300 hover:border-neutral-400 text-center text-neutral-500 font-light text-sm transition-colors"
                      >
                        + Add Workout
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    };

    const MonthView = () => {
      return (
        <div className="pb-24">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-6">
              <button 
                onClick={() => {
                  const newDate = new Date(currentMonth);
                  newDate.setMonth(newDate.getMonth() - 1);
                  setCurrentMonth(newDate);
                }}
                className="p-2 hover:bg-neutral-100 rounded"
              >
                <ChevronLeft size={20} />
              </button>
              <h2 className="text-lg font-light">
                {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h2>
              <button 
                onClick={() => {
                  const newDate = new Date(currentMonth);
                  newDate.setMonth(newDate.getMonth() + 1);
                  setCurrentMonth(newDate);
                }}
                className="p-2 hover:bg-neutral-100 rounded"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="bg-white border border-neutral-200 rounded-lg p-4 mb-6">
              <div className="grid grid-cols-7 gap-2 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-xs text-neutral-400 font-light py-2">
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square" />
                ))}
                
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const workouts = calendar[day] || [];
                  const isMenstrual = menstrualDays.includes(day);

                  return (
                    <button
                      key={day}
                      onClick={() => {
                        setSelectedDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day));
                        setShowWorkoutLog(true);
                      }}
                      className={`aspect-square rounded border p-2 flex flex-col items-center justify-center text-xs overflow-hidden transition-all hover:shadow-md ${
                        isMenstrual
                          ? 'bg-red-100 border-red-300'
                          : workouts.length > 0
                          ? getIntensityColor(workouts[0].intensity)
                          : 'border-neutral-200 hover:border-neutral-300 bg-white'
                      }`}
                    >
                      <span className="font-light mb-1">{day}</span>
                      {isMenstrual && (
                        <span className="text-[10px] text-red-700 font-light">●</span>
                      )}
                      {workouts.length > 0 && (
                        <span className="text-[8px] text-center leading-tight line-clamp-2">
                          {workouts.map(w => w.type).join(', ')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-4 text-xs text-neutral-500 font-light mb-6 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-yellow-100 border-yellow-200 border rounded" />
                <span>Low</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-orange-100 border-orange-200 border rounded" />
                <span>Medium</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-100 border-red-200 border rounded" />
                <span>High</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-100 border-red-300 border rounded" />
                <span>Period Day</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-neutral-50 border-neutral-200 border rounded" />
                <span>Rest</span>
              </div>
            </div>

            <div className="bg-white border border-neutral-200 rounded p-5">
              <h3 className="font-light mb-4">Weekly Summary</h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center pb-3 border-b border-neutral-100">
                  <span className="font-light">Total Sessions</span>
                  <span className="text-neutral-600">12</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-neutral-100">
                  <span className="font-light">High Intensity</span>
                  <span className="text-neutral-600">5</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-neutral-100">
                  <span className="font-light">Rest Days</span>
                  <span className="text-neutral-600">2</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-light">Avg Session Mood</span>
                  <span className="text-neutral-600">4.2/5</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    };

    return (
      <div>
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-light">Training Calendar</h1>
            <div className="flex gap-2 bg-neutral-100 rounded p-1">
              <button
                onClick={() => setCalendarView('month')}
                className={`px-4 py-2 rounded text-sm font-light transition-colors ${
                  calendarView === 'month'
                    ? 'bg-white shadow'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Month
              </button>
              <button
                onClick={() => setCalendarView('week')}
                className={`px-4 py-2 rounded text-sm font-light transition-colors ${
                  calendarView === 'week'
                    ? 'bg-white shadow'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Week
              </button>
            </div>
          </div>

          {calendarView === 'month' && <MonthView />}
          {calendarView === 'week' && <WeekView />}
        </div>
      </div>
    );
  };

  const CommunityView = () => {
    const [activeTab, setActiveTab] = useState('events');

    return (
      <div className="pb-24">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="mb-6">
            <h1 className="text-3xl font-light mb-2">Community</h1>
            <p className="text-neutral-500 font-light">Connect with fellow athletes</p>
          </div>

          <div className="flex gap-2 mb-6 border-b border-neutral-200">
            <button
              onClick={() => setActiveTab('events')}
              className={`px-4 py-3 font-light transition-colors ${
                activeTab === 'events'
                  ? 'text-neutral-900 border-b-2 border-neutral-900'
                  : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              Events
            </button>
            <button
              onClick={() => setActiveTab('friends')}
              className={`px-4 py-3 font-light transition-colors ${
                activeTab === 'friends'
                  ? 'text-neutral-900 border-b-2 border-neutral-900'
                  : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              Friends
            </button>
          </div>

          {activeTab === 'events' && (
            <div className="space-y-4">
              {communityEvents.map((event) => (
                <div key={event.id} className="bg-white border border-neutral-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="flex">
                    <div className="w-24 h-24 bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center text-4xl flex-shrink-0">
                      {event.image}
                    </div>
                    <div className="flex-1 p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-light text-lg mb-1">{event.title}</h3>
                          <p className="text-sm text-neutral-500 font-light">{event.sport}</p>
                        </div>
                        <span className="text-sm font-light bg-neutral-100 px-3 py-1 rounded whitespace-nowrap">
                          {event.attendees}/{event.maxAttendees}
                        </span>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm text-neutral-600">
                          <Clock size={14} className="text-neutral-400" />
                          <span className="font-light">{event.date}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-neutral-600">
                          <MapPin size={14} className="text-neutral-400" />
                          <span className="font-light">{event.location}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm font-light text-neutral-700">
                          Entry: <span className="text-neutral-900 font-normal">{event.entryFee}</span>
                        </span>
                        <button className="px-4 py-2 bg-neutral-900 text-white rounded text-sm font-light hover:bg-neutral-800 transition-colors">
                          Register
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'friends' && (
            <div className="space-y-4">
              {friendsActivity.map((friend, i) => (
                <div key={i} className="bg-white border border-neutral-200 rounded-lg p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-neutral-100 to-neutral-300 rounded-full flex-shrink-0" />
                    <div className="flex-1">
                      <h3 className="font-light">{friend.name}</h3>
                      <p className="text-xs text-neutral-500 font-light">{friend.time}</p>
                    </div>
                  </div>
                  <p className="text-neutral-700 font-light mb-4">{friend.activity}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">
                        {['😞', '😐', '🙂', '😊', '🤩'][friend.mood - 1]}
                      </span>
                      <span className="text-sm text-neutral-500 font-light">{friend.mood}/5</span>
                    </div>
                    <button className="text-sm text-neutral-600 hover:text-neutral-900 font-light transition-colors">
                      View Profile →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const NutritionView = () => (
    <div className="pb-24">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-6">
          <h1 className="text-3xl font-light mb-2">Nutrition</h1>
          <p className="text-neutral-500 font-light">Fuel your performance</p>
        </div>

        <div className="bg-neutral-900 text-white rounded-lg p-6 mb-6 relative overflow-hidden">
          <div className="absolute top-4 right-4">
            <span className="text-xs bg-white/20 px-2 py-1 rounded font-light">PRO Feature</span>
          </div>
          <h3 className="font-light mb-4">AI Meal Scanner</h3>
          <p className="text-sm text-neutral-400 font-light mb-6">
            Take a photo of your meal and get instant macro breakdown
          </p>
          <button className="w-full py-3 bg-white text-neutral-900 rounded font-light hover:bg-neutral-100 transition-colors flex items-center justify-center gap-2">
            <span>📸</span>
            Scan Meal
          </button>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5 mb-6">
          <h3 className="font-light mb-4">Today's Progress</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-light">Calories</span>
                <span className="text-neutral-500 font-light">1,980 / 2,650</span>
              </div>
              <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                <div className="h-full bg-neutral-900 rounded-full" style={{ width: '75%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-light">Protein</span>
                <span className="text-neutral-500 font-light">135g / 180g</span>
              </div>
              <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-400 rounded-full" style={{ width: '75%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-light">Carbs</span>
                <span className="text-neutral-500 font-light">245g / 300g</span>
              </div>
              <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                <div className="h-full bg-orange-400 rounded-full" style={{ width: '82%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-light">Fats</span>
                <span className="text-neutral-500 font-light">62g / 75g</span>
              </div>
              <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                <div className="h-full bg-purple-400 rounded-full" style={{ width: '83%' }} />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <h3 className="font-light mb-4">Saved Meals</h3>
          <div className="space-y-3">
            <div className="p-4 border border-neutral-200 rounded">
              <h4 className="font-light mb-2">Chicken & Rice Bowl</h4>
              <div className="flex gap-4 text-xs text-neutral-500 font-light">
                <span>520 cal</span>
                <span>45g protein</span>
                <span>65g carbs</span>
                <span>12g fat</span>
              </div>
            </div>
            <div className="p-4 border border-neutral-200 rounded">
              <h4 className="font-light mb-2">Protein Smoothie</h4>
              <div className="flex gap-4 text-xs text-neutral-500 font-light">
                <span>380 cal</span>
                <span>35g protein</span>
                <span>42g carbs</span>
                <span>8g fat</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-50">
      {currentView === 'splash' && <SplashScreen />}
      
      {currentView === 'onboarding' && (
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="mb-12">
            <div className="flex gap-2 mb-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
                <div 
                  key={i}
                  className={`h-1 flex-1 rounded ${
                    i <= step ? 'bg-neutral-900' : 'bg-neutral-200'
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-neutral-400 font-light">
              Step {step} of 9
            </p>
          </div>

          {step === 1 && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-light mb-3 text-neutral-800">
                  Let's get to know you
                </h2>
                <p className="text-neutral-500 font-light">
                  Tell us a bit about yourself
                </p>
              </div>

              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Your name"
                  value={userData.name}
                  onChange={(e) => setUserData({...userData, name: e.target.value})}
                  className="w-full px-6 py-4 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400"
                />
                <input
                  type="number"
                  placeholder="Age"
                  value={userData.age}
                  onChange={(e) => setUserData({...userData, age: e.target.value})}
                  className="w-full px-6 py-4 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400"
                />
                <div className="grid grid-cols-3 gap-3">
                  {['Male', 'Female', 'Non-binary'].map(sex => (
                    <button
                      key={sex}
                      onClick={() => setUserData({...userData, sex})}
                      className={`py-4 rounded border transition-all ${
                        userData.sex === sex
                          ? 'bg-neutral-900 border-neutral-900 text-white'
                          : 'bg-white border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <span className="font-light">{sex}</span>
                    </button>
                  ))}
                </div>
              </div>

              {userData.name && userData.age && userData.sex && (
                <div className="flex justify-end">
                  <button
                    onClick={() => setStep(2)}
                    className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-light mb-3 text-neutral-800">
                  What are your goals?
                </h2>
                <p className="text-neutral-500 font-light">
                  Select all that apply
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {goalOptions.map(goal => (
                  <button
                    key={goal.id}
                    onClick={() => {
                      setGoals(prev => 
                        prev.includes(goal.id) 
                          ? prev.filter(g => g !== goal.id)
                          : [...prev, goal.id]
                      );
                    }}
                    className={`p-6 rounded border transition-all text-left ${
                      goals.includes(goal.id)
                        ? 'bg-neutral-900 border-neutral-900 text-white'
                        : 'bg-white border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <span className="text-2xl mb-2 block">{goal.icon}</span>
                    <h3 className="font-light">{goal.name}</h3>
                  </button>
                ))}
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
                >
                  ← Back
                </button>
                
                {goals.length > 0 && (
                  <button
                    onClick={() => setStep(3)}
                    className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-light mb-3 text-neutral-800">
                  Do you have any active injuries?
                </h2>
                <p className="text-neutral-500 font-light">
                  We'll adjust your training to prevent further damage
                </p>
              </div>

              <div className="space-y-4">
                <button
                  onClick={() => setHasInjury(false)}
                  className={`w-full p-6 rounded border transition-all text-left ${
                    !hasInjury
                      ? 'bg-neutral-900 border-neutral-900 text-white'
                      : 'bg-white border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <h3 className="text-lg font-light">No injuries</h3>
                  <p className={`text-sm font-light mt-2 ${!hasInjury ? 'text-neutral-300' : 'text-neutral-500'}`}>
                    I'm injury-free and ready to go
                  </p>
                </button>

                <button
                  onClick={() => setHasInjury(true)}
                  className={`w-full p-6 rounded border transition-all text-left ${
                    hasInjury
                      ? 'bg-neutral-900 border-neutral-900 text-white'
                      : 'bg-white border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <h3 className="text-lg font-light">I have an active injury</h3>
                  <p className={`text-sm font-light mt-2 ${hasInjury ? 'text-neutral-300' : 'text-neutral-500'}`}>
                    I need accommodations for recovery
                  </p>
                </button>
              </div>

              {hasInjury && (
                <div className="space-y-3">
                  <label className="text-sm font-light">Describe your injury:</label>
                  <textarea
                    placeholder="e.g., Lower back strain, avoid heavy deadlifts..."
                    value={injuryDetails}
                    onChange={(e) => setInjuryDetails(e.target.value)}
                    className="w-full px-4 py-3 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400 resize-none"
                    rows="3"
                  />
                  <p className="text-xs text-neutral-500 font-light">
                    ⚠️ Reduce volume by 30%, modify intensity, and focus on mobility work
                  </p>
                </div>
              )}

              <div className="flex justify-between">
                <button
                  onClick={() => setStep(2)}
                  className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
                >
                  ← Back
                </button>
                
                {(!hasInjury || injuryDetails.trim()) && (
                  <button
                    onClick={() => setStep(4)}
                    className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 4 && goals.includes('sport') && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-light mb-3 text-neutral-800">
                  What's your primary sport?
                </h2>
                <p className="text-neutral-500 font-light">
                  We'll tailor recommendations to your discipline
                </p>
              </div>

              <div className="relative mb-4">
                <Search size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search sports..."
                  className="w-full pl-12 pr-4 py-3 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                {sports.map((sport) => (
                  <button
                    key={sport}
                    onClick={() => setSelectedSport(sport)}
                    className={`p-6 rounded border transition-all ${
                      selectedSport === sport
                        ? 'bg-neutral-900 border-neutral-900 text-white'
                        : 'bg-white border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <h3 className="text-sm font-light">{sport}</h3>
                  </button>
                ))}
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setStep(3)}
                  className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
                >
                  ← Back
                </button>
                
                {selectedSport && (
                  <button
                    onClick={() => setStep(5)}
                    className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-light mb-3 text-neutral-800">
                  What's your level?
                </h2>
                <p className="text-neutral-500 font-light">
                  For {selectedSport}
                </p>
              </div>

              <div className="space-y-3">
                {['Beginner', 'Intermediate', 'Advanced', 'Professional'].map(level => (
                  <button
                    key={level}
                    onClick={() => setSportLevel(level)}
                    className={`w-full p-6 rounded border transition-all text-left ${
                      sportLevel === level
                        ? 'bg-neutral-900 border-neutral-900 text-white'
                        : 'bg-white border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <h3 className="text-lg font-light">{level}</h3>
                  </button>
                ))}
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setStep(4)}
                  className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
                >
                  ← Back
                </button>
                
                {sportLevel && (
                  <button
                    onClick={() => setStep(6)}
                    className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-light mb-3 text-neutral-800">
                  Choose your strength template
                </h2>
                <p className="text-neutral-500 font-light">
                  Select a proven program or create your own
                </p>
              </div>

              <div className="space-y-3">
                {strengthTemplates.map(template => (
                  <button
                    key={template.id}
                    onClick={() => setStrengthTemplate(template.id)}
                    className={`w-full p-6 rounded border transition-all text-left ${
                      strengthTemplate === template.id
                        ? 'bg-neutral-900 border-neutral-900 text-white'
                        : 'bg-white border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <h3 className="font-light mb-2">{template.name}</h3>
                    <p className={`text-sm font-light ${
                      strengthTemplate === template.id ? 'text-neutral-300' : 'text-neutral-500'
                    }`}>
                      {template.desc}
                    </p>
                  </button>
                ))}
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setStep(5)}
                  className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
                >
                  ← Back
                </button>
                
                {strengthTemplate && (
                  <button
                    onClick={() => setStep(7)}
                    className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 7 && userData.sex === 'Female' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-light mb-3 text-neutral-800">
                  Cycle-based training
                </h2>
                <p className="text-neutral-500 font-light">
                  Track your menstrual cycle for optimized training
                </p>
              </div>

              <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-6 mb-6">
                <p className="text-sm text-neutral-600 font-light mb-3">
                  Many athletes adjust training intensity around their menstrual cycle. We can automatically mark period days on your calendar and suggest intensity adjustments.
                </p>
                <div className="space-y-2 text-sm">
                  <p className="font-light text-neutral-700">📅 Period days will be highlighted in your calendar</p>
                  <p className="font-light text-neutral-700">💡 We'll suggest lighter sessions during your flow</p>
                  <p className="font-light text-neutral-700">📊 Track how you feel across your cycle</p>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { id: 'light', label: 'Yes, light adjustment', desc: 'Reduce intensity slightly during period' },
                  { id: 'significant', label: 'Yes, significant adjustment', desc: 'More rest and recovery focus' },
                  { id: 'none', label: 'No, keep consistent', desc: 'Train through normally' }
                ].map(option => (
                  <button
                    key={option.id}
                    onClick={() => setMenstrualAdjustment(option.id)}
                    className={`w-full p-6 rounded border transition-all text-left ${
                      menstrualAdjustment === option.id
                        ? 'bg-neutral-900 border-neutral-900 text-white'
                        : 'bg-white border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <h3 className="font-light mb-1">{option.label}</h3>
                    <p className={`text-sm font-light ${
                      menstrualAdjustment === option.id ? 'text-neutral-300' : 'text-neutral-500'
                    }`}>
                      {option.desc}
                    </p>
                  </button>
                ))}
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setStep(6)}
                  className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
                >
                  ← Back
                </button>
                
                {menstrualAdjustment && (
                  <button
                    onClick={() => setStep(8)}
                    className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}

          {((step === 7 && userData.sex !== 'Female') || step === 8) && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-light mb-3 text-neutral-800">
                  Set your weekly frequency
                </h2>
                <p className="text-neutral-500 font-light">
                  How many sessions per week for each activity?
                </p>
              </div>

              <div className="space-y-3">
                {Object.keys(activities).map(activity => (
                  <div 
                    key={activity}
                    className="bg-white border border-neutral-200 rounded p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-light">{activity}</h3>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => setActivities(prev => ({
                            ...prev,
                            [activity]: Math.max(0, prev[activity] - 1)
                          }))}
                          className="w-8 h-8 rounded border border-neutral-200 hover:border-neutral-300 flex items-center justify-center"
                        >
                          <Minus size={14} />
                        </button>
                        
                        <span className="w-12 text-center font-light">
                          {activities[activity]}
                        </span>
                        
                        <button
                          onClick={() => setActivities(prev => ({
                            ...prev,
                            [activity]: prev[activity] + 1
                          }))}
                          className="w-8 h-8 rounded border border-neutral-200 hover:border-neutral-300 flex items-center justify-center"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {customActivities.map(activity => (
                  <div 
                    key={activity}
                    className="bg-white border border-neutral-200 rounded p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-light">{activity}</h3>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => setActivities(prev => ({
                            ...prev,
                            [activity]: Math.max(0, (prev[activity] || 2) - 1)
                          }))}
                          className="w-8 h-8 rounded border border-neutral-200 hover:border-neutral-300 flex items-center justify-center"
                        >
                          <Minus size={14} />
                        </button>
                        
                        <span className="w-12 text-center font-light">
                          {activities[activity] || 2}
                        </span>
                        
                        <button
                          onClick={() => setActivities(prev => ({
                            ...prev,
                            [activity]: (prev[activity] || 2) + 1
                          }))}
                          className="w-8 h-8 rounded border border-neutral-200 hover:border-neutral-300 flex items-center justify-center"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {!showCustomInput ? (
                  <button
                    onClick={() => setShowCustomInput(true)}
                    className="w-full p-5 border-2 border-dashed border-neutral-300 rounded hover:border-neutral-400 transition-colors flex items-center justify-center gap-2 text-neutral-500 hover:text-neutral-700"
                  >
                    <Plus size={18} />
                    <span className="font-light">Add custom activity</span>
                  </button>
                ) : (
                  <div className="bg-white border border-neutral-200 rounded p-5">
                    <input
                      type="text"
                      placeholder="Activity name..."
                      value={customActivityName}
                      onChange={(e) => setCustomActivityName(e.target.value)}
                      className="w-full px-4 py-2 border border-neutral-200 rounded font-light mb-3 focus:outline-none focus:border-neutral-400"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setShowCustomInput(false);
                          setCustomActivityName('');
                        }}
                        className="flex-1 py-2 border border-neutral-200 rounded font-light hover:bg-neutral-50"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          if (customActivityName.trim()) {
                            setCustomActivities(prev => [...prev, customActivityName.trim()]);
                            setActivities(prev => ({...prev, [customActivityName.trim()]: 2}));
                            setShowCustomInput(false);
                            setCustomActivityName('');
                          }
                        }}
                        className="flex-1 py-2 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-neutral-100 rounded p-5">
                <p className="text-sm font-light text-neutral-600">
                  Total weekly sessions: <span className="text-neutral-900 font-normal">
                    {Object.values(activities).reduce((sum, val) => sum + val, 0)}
                  </span>
                </p>
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setStep(userData.sex === 'Female' ? 7 : 6)}
                  className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
                >
                  ← Back
                </button>
                
                {Object.values(activities).reduce((sum, val) => sum + val, 0) > 0 && (
                  <button
                    onClick={() => setStep(9)}
                    className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 9 && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-light mb-3 text-neutral-800">
                  You're all set! 🎉
                </h2>
                <p className="text-neutral-500 font-light">
                  Your personalized training plan is ready
                </p>
              </div>

              <div className="bg-gradient-to-br from-neutral-50 to-neutral-100 border border-neutral-200 rounded-lg p-8 space-y-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">📋</span>
                  <div>
                    <h3 className="font-light text-neutral-900">Your Profile</h3>
                    <p className="text-sm text-neutral-600 font-light">{userData.name}, {userData.age} • {userData.sex}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-2xl">🏋️</span>
                  <div>
                    <h3 className="font-light text-neutral-900">Strength Program</h3>
                    <p className="text-sm text-neutral-600 font-light">{strengthTemplates.find(t => t.id === strengthTemplate)?.name}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-2xl">📅</span>
                  <div>
                    <h3 className="font-light text-neutral-900">Weekly Sessions</h3>
                    <p className="text-sm text-neutral-600 font-light">{Object.values(activities).reduce((sum, val) => sum + val, 0)} workouts per week</p>
                  </div>
                </div>

                {hasInjury && (
                  <div className="flex items-start gap-3 pt-4 border-t border-neutral-200">
                    <span className="text-2xl">⚠️</span>
                    <div>
                      <h3 className="font-light text-neutral-900">Injury Accommodation</h3>
                      <p className="text-sm text-neutral-600 font-light">Active - Volume reduced 30%, mobility prioritized</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-neutral-900 text-white rounded-lg p-6">
                <h3 className="font-light mb-3">Getting Started Tips</h3>
                <ul className="space-y-2 text-sm font-light">
                  <li>✓ Log your first workout and track how you feel</li>
                  <li>✓ Use sliders to adjust weights based on your actual capacity</li>
                  <li>✓ Add exercises on the fly if you do extras</li>
                  <li>✓ Check your mood to understand patterns</li>
                  {menstrualAdjustment !== 'none' && <li>✓ Your period days are marked - intensity adjusts automatically</li>}
                </ul>
              </div>

              <button
                onClick={() => {
                  setCurrentView('home');
                  setStep(1);
                }}
                className="w-full px-8 py-4 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors text-lg"
              >
                View My Dashboard
              </button>
            </div>
          )}
        </div>
      )}

      {currentView !== 'splash' && currentView !== 'onboarding' && (
        <>
          <div className="max-w-4xl mx-auto px-6 py-12">
            {currentView === 'home' && <HomeView />}
            {currentView === 'calendar' && <CalendarView />}
            {currentView === 'community' && <CommunityView />}
            {currentView === 'nutrition' && <NutritionView />}
          </div>

          {showWorkoutLog && selectedDate && (
            <WorkoutLogModal
              workout={{ type: 'Leg Day 1', intensity: 'high' }}
              date={selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              onClose={() => setShowWorkoutLog(false)}
              onComplete={(data) => {
                console.log('Workout saved:', data);
                setShowWorkoutLog(false);
              }}
            />
          )}

          <NavBar />
        </>
      )}
    </div>
  );
};

export default AthletePerformanceApp;