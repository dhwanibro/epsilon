import React, { useState } from 'react';
import { ArrowRight, Plus, Minus, Users, TrendingUp, Calendar, Home, Apple, ChevronDown, ChevronLeft, MessageCircle, Heart, Share2, Search, MapPin, Clock, Check, Move, X, AlertCircle, User, Settings, Edit2, ChevronRight } from 'lucide-react';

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
  const [showWorkoutLog, setShowWorkoutLog] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);


  const workoutSchedule = [
    { id: 1, name: 'Leg Day 1', type: 'Strength', intensity: 'High', lastCompleted: '2 days ago', exercises: ['Back Squat', 'Romanian Deadlift', 'Bulgarian Split Squat', 'Calf Raises'] },
    { id: 2, name: 'Upper Push', type: 'Strength', intensity: 'High', lastCompleted: '3 days ago', exercises: ['Bench Press', 'Overhead Press', 'Incline Dumbbell Press', 'Lateral Raises'] },
    { id: 3, name: 'Court Session', type: selectedSport || 'Sport', intensity: 'Medium', lastCompleted: '1 day ago', exercises: ['Court Ghosting', 'Solo Ball Hitting', 'Drop Shot Drills'] },
    { id: 4, name: 'Upper Pull', type: 'Strength', intensity: 'High', lastCompleted: '4 days ago', exercises: ['Deadlift', 'Barbell Row', 'Pull Ups', 'Face Pulls'] },
    { id: 5, name: 'Leg Day 2', type: 'Strength', intensity: 'Medium', lastCompleted: '5 days ago', exercises: ['Front Squat', 'Leg Press', 'Leg Curl', 'Walking Lunges'] },
    { id: 6, name: 'Cardio & Core', type: 'Conditioning', intensity: 'Low', lastCompleted: 'Yesterday', exercises: ['Running', 'Plank', 'Russian Twists', 'Bicycle Crunches'] }
  ];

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
    { name: 'Sarah M.', activity: 'crushed leg day', time: '2h ago', mood: 4 },
    { name: 'James K.', activity: 'morning run - 5K', time: '5h ago', mood: 4 },
    { name: 'Alex Chen', activity: 'match play session', time: '1d ago', mood: 5 }
  ];

  const NavBar = () => (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 px-6 py-4 z-40">
      <div className="max-w-4xl mx-auto flex justify-around">
        <button 
          onClick={() => setCurrentView('home')}
          className={`flex flex-col items-center gap-1 ${currentView === 'home' ? 'text-neutral-900' : 'text-neutral-400'}`}
        >
          <Home size={22} />
          <span className="text-xs font-light">Home</span>
        </button>
        <button 
          onClick={() => setCurrentView('workouts')}
          className={`flex flex-col items-center gap-1 ${currentView === 'workouts' ? 'text-neutral-900' : 'text-neutral-400'}`}
        >
          <Calendar size={22} />
          <span className="text-xs font-light">Workouts</span>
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

  const WorkoutLogModal = ({ workout, onClose, onComplete }) => {
    const [exercises, setExercises] = useState(
      workout.exercises.map(name => ({
        name,
        sets: 3,
        reps: 8,
        weight: 0,
        previousWeight: 0,
        completed: false,
        muscleGroup: 'Legs'
      }))
    );
    const [showAddExercise, setShowAddExercise] = useState(false);
    const [exerciseCategory, setExerciseCategory] = useState('legs');
    const [selectedExercise, setSelectedExercise] = useState('');
    const [showFinalStep, setShowFinalStep] = useState(false);
    const [energy, setEnergy] = useState(3);
    const [mood, setMood] = useState(3);

    const handleAddExercise = () => {
      if (selectedExercise) {
        setExercises([...exercises, { 
          name: selectedExercise, 
          sets: 3, 
          reps: 8, 
          weight: 0, 
          previousWeight: 0,
          completed: false,
          muscleGroup: exerciseCategory.charAt(0).toUpperCase() + exerciseCategory.slice(1)
        }]);
        setSelectedExercise('');
        setShowAddExercise(false);
      }
    };

    const handleRemoveExercise = (index) => {
      setExercises(exercises.filter((_, i) => i !== index));
    };

    const handleNext = () => {
      setShowFinalStep(true);
    };

    if (showFinalStep) {
      return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-lg p-8 max-w-md w-full space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check size={32} className="text-green-600" />
              </div>
              <h3 className="text-2xl font-light mb-2">Great Session!</h3>
              <p className="text-neutral-500 font-light">How did you feel overall?</p>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-light block">Energy Level: {energy}/5</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={energy}
                  onChange={(e) => setEnergy(parseInt(e.target.value))}
                  className="w-full h-2 bg-neutral-300 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-neutral-500 font-light">
                  <span>Low</span>
                  <span>High</span>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-light block">Mood: {mood}/5</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(m => (
                    <button
                      key={m}
                      onClick={() => setMood(m)}
                      className={`flex-1 py-3 rounded text-2xl transition-colors ${
                        mood === m ? 'bg-neutral-900 text-white' : 'bg-neutral-100 hover:bg-neutral-200'
                      }`}
                    >
                      {['😞', '😐', '🙂', '😊', '🤩'][m - 1]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => onComplete({ exercises, energy, mood })}
              className="w-full py-4 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors"
            >
              Complete & Save
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6 overflow-y-auto">
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full space-y-6 my-8">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
            <div>
              <h3 className="text-2xl font-light">{workout.name}</h3>
              <p className="text-sm text-neutral-500 font-light mt-1">{workout.type} • {workout.intensity} Intensity</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded">
              <X size={20} />
            </button>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {exercises.map((exercise, idx) => (
              <div key={idx} className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-light text-lg">{exercise.name}</h4>
                  <button
                    onClick={() => handleRemoveExercise(idx)}
                    className="p-1 hover:bg-neutral-200 rounded"
                  >
                    <X size={16} className="text-neutral-400" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="text-xs text-neutral-500 font-light block mb-1">Sets</label>
                    <input
                      type="number"
                      value={exercise.sets}
                      onChange={(e) => {
                        const newExercises = [...exercises];
                        newExercises[idx].sets = parseInt(e.target.value) || 0;
                        setExercises(newExercises);
                      }}
                      className="w-full px-3 py-2 border border-neutral-200 rounded font-light text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-neutral-500 font-light block mb-1">Reps</label>
                    <input
                      type="number"
                      value={exercise.reps}
                      onChange={(e) => {
                        const newExercises = [...exercises];
                        newExercises[idx].reps = parseInt(e.target.value) || 0;
                        setExercises(newExercises);
                      }}
                      className="w-full px-3 py-2 border border-neutral-200 rounded font-light text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-neutral-500 font-light block">Weight (lbs)</label>
                  <input
                    type="number"
                    value={exercise.weight}
                    onChange={(e) => {
                      const newExercises = [...exercises];
                      newExercises[idx].weight = parseInt(e.target.value) || 0;
                      setExercises(newExercises);
                    }}
                    className="w-full px-3 py-2 border border-neutral-200 rounded font-light text-sm"
                    placeholder="Enter weight..."
                  />
                </div>

                <label className="flex items-center gap-2 mt-3">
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
                className="w-full py-4 border-2 border-dashed border-neutral-300 rounded-lg hover:border-neutral-400 transition-colors flex items-center justify-center gap-2 text-neutral-500 hover:text-neutral-700 font-light"
              >
                <Plus size={18} />
                Add Exercise
              </button>
            ) : (
              <div className="bg-white border-2 border-neutral-300 rounded-lg p-4 space-y-3">
                <div>
                  <label className="text-xs text-neutral-500 font-light block mb-2">Category</label>
                  <select
                    value={exerciseCategory}
                    onChange={(e) => {
                      setExerciseCategory(e.target.value);
                      setSelectedExercise('');
                    }}
                    className="w-full px-3 py-2 border border-neutral-200 rounded font-light text-sm"
                  >
                    <option value="legs">Legs</option>
                    <option value="push">Push</option>
                    <option value="pull">Pull</option>
                    <option value="core">Core</option>
                    {selectedSport && <option value={selectedSport.toLowerCase()}>{selectedSport}</option>}
                    <option value="cardio">Cardio</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-neutral-500 font-light block mb-2">Exercise</label>
                  <select
                    value={selectedExercise}
                    onChange={(e) => setSelectedExercise(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 rounded font-light text-sm"
                  >
                    <option value="">Select exercise...</option>
                    {exerciseDatabase[exerciseCategory]?.map(ex => (
                      <option key={ex} value={ex}>{ex}</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowAddExercise(false);
                      setSelectedExercise('');
                    }}
                    className="flex-1 py-2 border border-neutral-200 rounded font-light hover:bg-neutral-50 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddExercise}
                    disabled={!selectedExercise}
                    className="flex-1 py-2 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4 border-t border-neutral-200">
            <button
              onClick={onClose}
              className="flex-1 py-3 border border-neutral-200 rounded font-light hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleNext}
              className="flex-1 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    );
  };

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

  const HomeView = () => {
    return (
      <div className="pb-24">
        <div className="mb-8">
          <h1 className="text-3xl font-light mb-2">Welcome back, {userData.name || 'Athlete'}</h1>
          <p className="text-neutral-500 font-light">Ready to train?</p>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <p className="text-3xl font-light mb-2">12</p>
            <p className="text-xs text-neutral-500 font-light">Sessions this week</p>
          </div>
          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <p className="text-3xl font-light mb-2">4.2</p>
            <p className="text-xs text-neutral-500 font-light">Avg mood score</p>
          </div>
          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <p className="text-3xl font-light mb-2">94%</p>
            <p className="text-xs text-neutral-500 font-light">Adherence rate</p>
          </div>
        </div>

        {hasInjury && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-5 mb-6">
            <div className="flex gap-3">
              <AlertCircle size={20} className="text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-light text-orange-900 mb-1">Active Injury Accommodation</h3>
                <p className="text-sm font-light text-orange-800">{injuryDetails}</p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 text-white rounded-lg p-6 mb-6">
          <div className="mb-4">
            <p className="text-sm text-neutral-400 font-light mb-1">Suggested Next Session</p>
            <h2 className="text-2xl font-light mb-2">Leg Day 1</h2>
            <span className="text-xs bg-red-500/20 text-red-200 px-3 py-1 rounded font-light">High Intensity</span>
          </div>
          
          <button
            onClick={() => {
              setSelectedWorkout(workoutSchedule[0]);
              setShowWorkoutLog(true);
            }}
            className="w-full py-3 bg-white text-neutral-900 rounded font-light hover:bg-neutral-100 transition-colors mt-4"
          >
            Start Workout
          </button>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-6">
          <h3 className="font-light mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-neutral-400" />
            Quick Insights
          </h3>
          <div className="space-y-3 text-sm">
            <p className="text-neutral-600 font-light">Your recovery is optimal. Consider adding +5lbs to squat today.</p>
            <p className="text-neutral-600 font-light">You perform best on Tuesday & Thursday mornings.</p>
          </div>
        </div>
      </div>
    );
  };

  const WorkoutsView = () => {
    const [currentWeek, setCurrentWeek] = useState(new Date());
    const [draggedWorkout, setDraggedWorkout] = useState(null);
    const [weekSchedule, setWeekSchedule] = useState({
      0: [], // Sunday
      1: [workoutSchedule[0]], // Monday
      2: [workoutSchedule[1]], // Tuesday
      3: [workoutSchedule[2]], // Wednesday
      4: [workoutSchedule[3]], // Thursday
      5: [workoutSchedule[4]], // Friday
      6: [] // Saturday
    });

    const getWeekDates = (date) => {
      const week = [];
      const startOfWeek = new Date(date);
      startOfWeek.setDate(date.getDate() - date.getDay());
      
      for (let i = 0; i < 7; i++) {
        const day = new Date(startOfWeek);
        day.setDate(startOfWeek.getDate() + i);
        week.push(day);
      }
      return week;
    };

    const weekDates = getWeekDates(currentWeek);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const handleDragStart = (e, workout, fromDay) => {
      setDraggedWorkout({ workout, fromDay });
      e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e, toDay) => {
      e.preventDefault();
      if (!draggedWorkout) return;

      const { workout, fromDay } = draggedWorkout;
      
      if (fromDay === toDay) {
        setDraggedWorkout(null);
        return;
      }

      setWeekSchedule(prev => {
        const newSchedule = { ...prev };
        newSchedule[fromDay] = newSchedule[fromDay].filter(w => w.id !== workout.id);
        newSchedule[toDay] = [...(newSchedule[toDay] || []), workout];
        return newSchedule;
      });

      setDraggedWorkout(null);
    };

    const goToPreviousWeek = () => {
      const newDate = new Date(currentWeek);
      newDate.setDate(newDate.getDate() - 7);
      setCurrentWeek(newDate);
    };

    const goToNextWeek = () => {
      const newDate = new Date(currentWeek);
      newDate.setDate(newDate.getDate() + 7);
      setCurrentWeek(newDate);
    };

    const goToToday = () => {
      setCurrentWeek(new Date());
    };

    return (
      <div className="pb-24">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-light mb-1">Weekly Schedule</h1>
              <p className="text-neutral-500 font-light">Drag workouts to reschedule</p>
            </div>
            <button 
              onClick={goToToday}
              className="text-sm px-4 py-2 bg-neutral-100 hover:bg-neutral-200 rounded font-light transition-colors"
            >
              Today
            </button>
          </div>

          <div className="flex items-center justify-between bg-white border border-neutral-200 rounded-lg p-4 mb-6">
            <button 
              onClick={goToPreviousWeek}
              className="p-2 hover:bg-neutral-100 rounded"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="text-center">
              <p className="font-light">
                {weekDates[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {weekDates[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
            <button 
              onClick={goToNextWeek}
              className="p-2 hover:bg-neutral-100 rounded"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-3 mb-6">
          {weekDates.map((date, dayIndex) => {
            const isToday = date.toDateString() === new Date().toDateString();
            const dayWorkouts = weekSchedule[dayIndex] || [];

            return (
              <div key={dayIndex} className="flex flex-col">
                <div className={`text-center pb-3 mb-3 border-b-2 ${isToday ? 'border-neutral-900' : 'border-neutral-200'}`}>
                  <p className={`text-xs font-light mb-1 ${isToday ? 'text-neutral-900' : 'text-neutral-500'}`}>
                    {dayNames[dayIndex]}
                  </p>
                  <p className={`text-lg font-light ${isToday ? 'text-neutral-900' : 'text-neutral-600'}`}>
                    {date.getDate()}
                  </p>
                </div>

                <div
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, dayIndex)}
                  className={`flex-1 min-h-[400px] bg-white border-2 border-dashed rounded-lg p-3 space-y-2 ${
                    draggedWorkout ? 'border-neutral-400 bg-neutral-50' : 'border-neutral-200'
                  }`}
                >
                  {dayWorkouts.map((workout) => (
                    <div
                      key={workout.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, workout, dayIndex)}
                      className="bg-white border border-neutral-300 rounded-lg p-3 cursor-move hover:shadow-md transition-all active:opacity-50"
                    >
                      <div className="mb-2">
                        <h4 className="text-sm font-light mb-1">{workout.name}</h4>
                        <span className={`text-xs px-2 py-1 rounded font-light inline-block ${
                          workout.intensity === 'High' ? 'bg-red-100 text-red-700' :
                          workout.intensity === 'Medium' ? 'bg-orange-100 text-orange-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {workout.intensity}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedWorkout(workout);
                          setShowWorkoutLog(true);
                        }}
                        className="w-full py-2 bg-neutral-900 text-white rounded text-xs font-light hover:bg-neutral-800 transition-colors"
                      >
                        Start
                      </button>
                    </div>
                  ))}

                  {dayWorkouts.length === 0 && !draggedWorkout && (
                    <div className="flex items-center justify-center h-full text-neutral-400">
                      <p className="text-xs font-light text-center">Rest day</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-6">
          <h3 className="font-light mb-4">Available Workouts</h3>
          <div className="grid grid-cols-2 gap-3">
            {workoutSchedule.map((workout) => (
              <div
                key={workout.id}
                draggable
                onDragStart={(e) => handleDragStart(e, workout, -1)}
                className="bg-neutral-50 border border-neutral-200 rounded-lg p-4 cursor-move hover:border-neutral-400 transition-all"
              >
                <h4 className="font-light mb-2">{workout.name}</h4>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs bg-neutral-200 text-neutral-600 px-2 py-1 rounded font-light">{workout.type}</span>
                  <span className={`text-xs px-2 py-1 rounded font-light ${
                    workout.intensity === 'High' ? 'bg-red-100 text-red-700' :
                    workout.intensity === 'Medium' ? 'bg-orange-100 text-orange-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {workout.intensity}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 font-light">{workout.exercises.length} exercises</p>
              </div>
            ))}
          </div>

          <button className="w-full mt-4 py-3 border-2 border-dashed border-neutral-300 rounded-lg hover:border-neutral-400 transition-colors flex items-center justify-center gap-2 text-neutral-500 hover:text-neutral-700 font-light">
            <Plus size={18} />
            Create New Workout
          </button>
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

  const TemplateSelectionView = () => {
    return (
      <div className="pb-24">
        <div className="mb-6">
          <button 
            onClick={() => setCurrentView('profile')}
            className="text-neutral-400 hover:text-neutral-600 font-light mb-4"
          >
            ← Back to Profile
          </button>
          <h1 className="text-3xl font-light mb-2">Choose Template</h1>
          <p className="text-neutral-500 font-light">Select your strength training program</p>
        </div>

        <div className="space-y-3">
          {strengthTemplates.map(template => (
            <button
              key={template.id}
              onClick={() => {
                setStrengthTemplate(template.id);
                setCurrentView('profile');
              }}
              className={`w-full p-6 rounded-lg border transition-all text-left ${
                strengthTemplate === template.id
                  ? 'bg-neutral-900 border-neutral-900 text-white'
                  : 'bg-white border-neutral-200 hover:border-neutral-400'
              }`}
            >
              <h3 className="font-light text-lg mb-2">{template.name}</h3>
              <p className={`text-sm font-light ${
                strengthTemplate === template.id ? 'text-neutral-300' : 'text-neutral-500'
              }`}>
                {template.desc}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {currentView === 'splash' && <SplashScreen />}
      
      {currentView === 'onboarding' && (
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="mb-12">
            <div className="flex gap-2 mb-4">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div 
                  key={i}
                  className={`h-1 flex-1 rounded ${
                    i <= step ? 'bg-neutral-900' : 'bg-neutral-200'
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-neutral-400 font-light">
              Step {step} of {userData.sex === 'Female' ? '6' : '5'}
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
                
                <div className="relative">
                  <select
                    value={userData.age}
                    onChange={(e) => setUserData({...userData, age: e.target.value})}
                    className="w-full px-6 py-4 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400 appearance-none bg-white"
                  >
                    <option value="">Select age</option>
                    {Array.from({ length: 83 }, (_, i) => i + 18).map(age => (
                      <option key={age} value={age}>{age}</option>
                    ))}
                  </select>
                  <ChevronDown size={20} className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 pointer-events-none" />
                </div>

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
                  Primary activity
                </h2>
                <p className="text-neutral-500 font-light">
                  Choose your main sport or training focus
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {sports.map((sport) => (
                  <button
                    key={sport}
                    onClick={() => setSelectedSport(sport)}
                    className={`p-5 rounded border transition-all ${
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
                  onClick={() => setStep(2)}
                  className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
                >
                  ← Back
                </button>
                
                {selectedSport && (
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

          {step === 4 && (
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
                  onClick={() => setStep(3)}
                  className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
                >
                  ← Back
                </button>
                
                {strengthTemplate && (
                  <button
                    onClick={() => setStep(userData.sex === 'Female' ? 5 : 6)}
                    className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 5 && userData.sex === 'Female' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-light mb-3 text-neutral-800">
                  Cycle-based training
                </h2>
                <p className="text-neutral-500 font-light">
                  Optimize training around your menstrual cycle
                </p>
              </div>

              <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-6">
                <p className="text-sm text-neutral-600 font-light mb-4">
                  Many athletes adjust training intensity around their cycle. We can suggest modifications based on your preferences.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  { id: 'light', label: 'Light adjustment', desc: 'Reduce intensity slightly during period' },
                  { id: 'significant', label: 'Significant adjustment', desc: 'More rest and recovery focus' },
                  { id: 'none', label: 'No adjustment', desc: 'Train through normally' }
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
                  onClick={() => setStep(4)}
                  className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
                >
                  ← Back
                </button>
                
                {menstrualAdjustment && (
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
                  <span className="text-2xl">🎯</span>
                  <div>
                    <h3 className="font-light text-neutral-900">Primary Activity</h3>
                    <p className="text-sm text-neutral-600 font-light">{selectedSport}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-2xl">🏋️</span>
                  <div>
                    <h3 className="font-light text-neutral-900">Strength Program</h3>
                    <p className="text-sm text-neutral-600 font-light">{strengthTemplates.find(t => t.id === strengthTemplate)?.name}</p>
                  </div>
                </div>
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
            {currentView === 'workouts' && <WorkoutsView />}
            {currentView === 'community' && <CommunityView />}
            {currentView === 'nutrition' && <NutritionView />}
            {currentView === 'template-selection' && <TemplateSelectionView />}
          </div>

          {showWorkoutLog && selectedWorkout && (
            <WorkoutLogModal
              workout={selectedWorkout}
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