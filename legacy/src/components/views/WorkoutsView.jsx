import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Settings, Calendar, Zap } from 'lucide-react';
import { DayWorkoutsModal } from '../modals/DayWorkoutsModal';
import { PlanWorkoutModal } from '../modals/PlanWorkoutModal';
import { EnhancedWorkoutLogModal } from '../modals/EnhancedWorkoutLogModal';
import { TemplateManagementModal } from '../modals/TemplateManagementModal';

import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useFriendWorkouts } from '../../hooks/useFriendWorkouts';

import { appTemplates } from '../../data/mockData';

export const WorkoutsView = ({ workoutSchedule: initialSchedule, selectedSport }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [showDayModal, setShowDayModal] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showWorkoutLog, setShowWorkoutLog] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [viewMode, setViewMode] = useState('week-day'); // 'week-day', 'week', 'month'
  const [selectedWeekDay, setSelectedWeekDay] = useState(new Date().getDay());
  const [quickWorkout, setQuickWorkout] = useState(false);
  
  // User templates from localStorage
  const [userTemplates, setUserTemplates] = useLocalStorage('workout-templates', []);
  
  // Friend workouts
  const {
    allFriendWorkouts,
    joinFriendWorkout,
    leaveFriendWorkout,
    isFriendWorkoutJoined,
    getFriendWorkoutsForDate
  } = useFriendWorkouts();
  
  // Combine app templates (always shown) + user templates
  const templates = [...appTemplates, ...userTemplates];
  const [daySchedule, setDaySchedule] = useLocalStorage('day-schedule', {});

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const monthDays = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getIntensityColor = (intensity) => {
    if (intensity === 'High') return 'bg-red-600';
    if (intensity === 'Medium') return 'bg-orange-600';
    return 'bg-yellow-600';
  };

  const getWorkoutsForDay = (day) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateKey = date.toISOString().split('T')[0];
    
    // Get personal workouts
    const personalWorkouts = daySchedule[dateKey] || [];
    
    // Get joined friend workouts for this date
    const friendWorkoutsForDay = getFriendWorkoutsForDate(dateKey)
      .filter(fw => isFriendWorkoutJoined(fw.id))
      .map(fw => ({
        id: `friend-${fw.id}`,
        name: fw.workout.name,
        type: fw.workout.type,
        intensity: fw.workout.intensity,
        status: 'planned',
        isFriendWorkout: true,
        friendName: fw.friendName,
        friendAvatar: fw.friendAvatar,
        time: fw.time,
        location: fw.location,
        exercises: fw.workout.exercises || []
      }));
    
    return [...personalWorkouts, ...friendWorkoutsForDay];
  };

  const getWorkoutsForDate = (date) => {
    const dateKey = date.toISOString().split('T')[0];
    
    // Get personal workouts
    const personalWorkouts = daySchedule[dateKey] || [];
    
    // Get joined friend workouts for this date
    const friendWorkoutsForDay = getFriendWorkoutsForDate(dateKey)
      .filter(fw => isFriendWorkoutJoined(fw.id))
      .map(fw => ({
        id: `friend-${fw.id}`,
        name: fw.workout.name,
        type: fw.workout.type,
        intensity: fw.workout.intensity,
        status: 'planned',
        isFriendWorkout: true,
        friendName: fw.friendName,
        friendAvatar: fw.friendAvatar,
        time: fw.time,
        location: fw.location,
        exercises: fw.workout.exercises || []
      }));
    
    return [...personalWorkouts, ...friendWorkoutsForDay];
  };

  const getCurrentWeekDates = () => {
    const startOfWeek = new Date(currentDate);
    const dayOfWeek = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);
    
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(date.getDate() + i);
      weekDates.push(date);
    }
    return weekDates;
  };

  const handlePrevious = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setDate(newDate.getDate() - 7);
    }
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else {
      newDate.setDate(newDate.getDate() + 7);
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedWeekDay(today.getDay());
    if (viewMode === 'month') {
      setSelectedDay(today.getDate());
      setShowDayModal(true);
    }
  };

  const handleDayClick = (day) => {
    setSelectedDay(day);
    setShowDayModal(true);
  };

  const handleWeekDayClick = (date) => {
    setSelectedWeekDay(date.getDay());
    setCurrentDate(date);
  };

  const handleAddWorkout = (date) => {
    setSelectedDay(date.getDate());
    setCurrentDate(date);
    setShowPlanModal(true);
  };

  const handleStartWorkout = (workout) => {
    setSelectedWorkout(workout);
    setShowWorkoutLog(true);
  };

  const handleDeleteWorkout = (workoutId) => {
    if (window.confirm('Delete this workout?')) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDay);
      const dateKey = date.toISOString().split('T')[0];
      
      setDaySchedule(prev => ({
        ...prev,
        [dateKey]: (prev[dateKey] || []).filter(w => w.id !== workoutId)
      }));
    }
  };

  const handleAddNewWorkout = () => {
    setShowDayModal(false);
    setShowPlanModal(true);
  };

  const handlePlanWorkout = (planData) => {
    if (!selectedDay || !currentDate) {
      console.error('No day selected for workout scheduling');
      return;
    }

    // Create the base date from currentDate and selectedDay
    const baseDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDay);
    baseDate.setHours(0, 0, 0, 0);
    const dayOfWeek = baseDate.getDay();
    const dateKey = baseDate.toISOString().split('T')[0];

    // Create workout with unique ID
    const newWorkout = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Truly unique ID
      ...planData.template,
      intensity: planData.intensity,
      status: 'planned',
      recurring: planData.repeatOption === 'weekly',
      dayOfWeek: dayOfWeek,
      scheduledDate: dateKey,
      invitedFriends: planData.invitedFriends || []
    };

    console.log('Scheduling workout:', {
      workout: newWorkout.name,
      date: dateKey,
      repeatOption: planData.repeatOption
    });

    // Save as template if requested
    if (planData.saveAsTemplate && !userTemplates.find(t => t.id === planData.template.id)) {
      setUserTemplates(prev => [...prev, planData.template]);
    }

    if (planData.repeatOption === 'once') {
      // Add to single day only
      setDaySchedule(prev => ({
        ...prev,
        [dateKey]: [...(prev[dateKey] || []), newWorkout]
      }));
      console.log(`✅ Scheduled "${newWorkout.name}" for ${dateKey}`);
    } else {
      // Add to all matching days of week for next year
      const allDates = getAllDatesForDayOfWeek(dayOfWeek, baseDate);
      setDaySchedule(prev => {
        const updated = { ...prev };
        allDates.forEach(date => {
          const key = date.toISOString().split('T')[0];
          updated[key] = [...(updated[key] || []), { 
            ...newWorkout,
            id: `${newWorkout.id}-${key}` // Unique ID per occurrence
          }];
        });
        return updated;
      });
      console.log(`✅ Scheduled "${newWorkout.name}" weekly for ${allDates.length} occurrences`);
    }

    // Close modal and DON'T reset selectedDay - let the modal close handle it
    setShowPlanModal(false);
    
    // Optional: Show success message
    // You could add a toast notification here
  };

  const getAllDatesForDayOfWeek = (dayOfWeek, startDate) => {
    const dates = [];
    const endDate = new Date(startDate);
    endDate.setFullYear(endDate.getFullYear() + 1);
    
    const current = new Date(startDate);
    while (current <= endDate) {
      if (current.getDay() === dayOfWeek) {
        dates.push(new Date(current));
      }
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

  const handleCompleteWorkout = (completionData) => {
    if (!selectedWorkout) return;

    let workoutDate = null;
    for (const [dateKey, workouts] of Object.entries(daySchedule)) {
      if (workouts.find(w => w.id === selectedWorkout.id)) {
        workoutDate = dateKey;
        break;
      }
    }

    if (!workoutDate) return;

    setDaySchedule(prev => {
      const dayWorkouts = prev[workoutDate] || [];
      const updatedWorkouts = dayWorkouts.map(w => 
        w.id === selectedWorkout.id 
          ? {
              ...w,
              status: 'completed',
              completedData: {
                energy: completionData.energy,
                mood: completionData.mood,
                exercises: completionData.exercises
              },
              exercises: completionData.exercises
            }
          : w
      );
      return { ...prev, [workoutDate]: updatedWorkouts };
    });

    if (completionData.progressionApplied) {
      const templateToUpdate = userTemplates.find(t => t.name === selectedWorkout.name);
      if (templateToUpdate && !templateToUpdate.isAppTemplate) {
        setUserTemplates(prev => prev.map(t => 
          t.id === templateToUpdate.id
            ? {
                ...t,
                exercises: completionData.exercises.map(ex => ({
                  ...ex,
                  previousWeight: ex.weight,
                  weight: ex.suggestedWeight || ex.weight
                }))
              }
            : t
        ));

        setDaySchedule(prev => {
          const updated = { ...prev };
          Object.keys(updated).forEach(dateKey => {
            updated[dateKey] = updated[dateKey].map(w => {
              if (w.name === selectedWorkout.name && w.status === 'planned' && new Date(dateKey) > new Date(workoutDate)) {
                return {
                  ...w,
                  exercises: completionData.exercises.map(ex => ({
                    ...ex,
                    previousWeight: ex.weight,
                    weight: ex.suggestedWeight || ex.weight
                  }))
                };
              }
              return w;
            });
          });
          return updated;
        });
      }
    }

    setShowWorkoutLog(false);
    setSelectedWorkout(null);
  };

  const handleSaveTemplate = (template) => {
    if (template.isAppTemplate) {
      return;
    }
    
    setUserTemplates(prev => {
      const existingIndex = prev.findIndex(t => t.id === template.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = template;
        return updated;
      }
      return [...prev, template];
    });
  };

  const handleDeleteTemplate = (templateId) => {
    setUserTemplates(prev => prev.filter(t => t.id !== templateId));
  };

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }
  for (let day = 1; day <= monthDays; day++) {
    calendarDays.push(day);
  }

  const renderMonthCalendarDay = (day) => {
    if (!day) {
      return <div className="bg-neutral-50 p-2 md:p-3 min-h-20 md:min-h-24"></div>;
    }

    const isToday = 
      day === new Date().getDate() && 
      currentDate.getMonth() === new Date().getMonth() && 
      currentDate.getFullYear() === new Date().getFullYear();

    const workouts = getWorkoutsForDay(day);
    const hasCompletedWorkout = workouts.some(w => w.status === 'completed');

    return (
      <div
        onClick={() => handleDayClick(day)}
        className={`p-2 md:p-3 min-h-20 md:min-h-24 border cursor-pointer transition-all hover:bg-neutral-50 ${
          isToday 
            ? 'bg-blue-50 border-blue-300' 
            : hasCompletedWorkout
            ? 'bg-teal-50 border-teal-200'
            : 'bg-white border-neutral-200'
        }`}
      >
        <p className={`text-xs md:text-sm font-light mb-1 ${
          isToday ? 'text-blue-600 font-semibold' : 
          hasCompletedWorkout ? 'text-teal-700' :
          'text-neutral-600'
        }`}>
          {day}
        </p>
        
        <div className="space-y-0.5">
          {workouts.slice(0, 2).map((workout, idx) => (
            <div
              key={idx}
              className={`text-xs font-light px-1.5 py-0.5 rounded text-white truncate flex items-center gap-1 ${
                workout.isFriendWorkout
                  ? 'bg-purple-600'
                  : workout.status === 'completed' 
                  ? 'bg-teal-600' 
                  : getIntensityColor(workout.intensity)
              }`}
            >
              {workout.isFriendWorkout && <span>{workout.friendAvatar}</span>}
              <span className="truncate">{workout.name}</span>
            </div>
          ))}
          {workouts.length > 2 && (
            <div className="text-xs text-neutral-500 px-1.5 font-light">
              +{workouts.length - 2}
            </div>
          )}
        </div>
      </div>
    );
  };

  const weekDates = getCurrentWeekDates();
  const selectedDate = weekDates[selectedWeekDay];
  const selectedDateWorkouts = selectedDate ? getWorkoutsForDate(selectedDate) : [];

  return (
    <div className="pb-24">
      <div className="mb-6">
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-light mb-1">Schedule</h1>
              <p className="text-sm text-neutral-500 font-light">View and manage your workouts</p>
            </div>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-2 p-1 bg-neutral-100 rounded-lg w-fit">
            <button
              onClick={() => setViewMode('week-day')}
              className={`px-4 py-2 rounded text-sm font-light transition-colors ${
                viewMode === 'week-day'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-4 py-2 rounded text-sm font-light transition-colors ${
                viewMode === 'week'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Week Grid
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`px-4 py-2 rounded text-sm font-light transition-colors ${
                viewMode === 'month'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Month
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <button 
                onClick={handlePrevious}
                className="p-2 hover:bg-neutral-100 rounded transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                onClick={handleNext}
                className="p-2 hover:bg-neutral-100 rounded transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <h2 className="text-lg md:text-xl font-light text-neutral-800">
              {viewMode === 'month' 
                ? currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                : `${weekDates[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekDates[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
              }
            </h2>

            <button 
              onClick={goToToday}
              className="px-3 py-2 bg-neutral-900 text-white hover:bg-neutral-800 rounded font-light transition-colors text-sm"
            >
              Today
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 text-xs font-light mb-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-600"></div>
            <span className="text-neutral-600">Low</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-600"></div>
            <span className="text-neutral-600">Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-600"></div>
            <span className="text-neutral-600">High</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-teal-600"></div>
            <span className="text-neutral-600">Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-purple-600"></div>
            <span className="text-neutral-600">Friend's Workout</span>
          </div>
        </div>
      </div>

      {/* Week-Day View (LEAN-style) */}
      {viewMode === 'week-day' && (
        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden mb-6">
          {/* Week Days Header */}
          <div className="grid grid-cols-7 bg-neutral-100 border-b border-neutral-200">
            {weekDates.map((date, idx) => {
              const isToday = 
                date.getDate() === new Date().getDate() && 
                date.getMonth() === new Date().getMonth() && 
                date.getFullYear() === new Date().getFullYear();
              const isSelected = idx === selectedWeekDay;
              const hasWorkouts = getWorkoutsForDate(date).length > 0;

              return (
                <div
                  key={idx}
                  onClick={() => handleWeekDayClick(date)}
                  className={`p-3 text-center cursor-pointer transition-all border-r border-neutral-200 last:border-r-0 ${
                    isSelected 
                      ? 'bg-white shadow-sm' 
                      : 'hover:bg-neutral-50'
                  }`}
                >
                  <p className="text-xs font-semibold text-neutral-500 mb-1">
                    {dayNames[date.getDay()]}
                  </p>
                  <p className={`text-lg font-light ${
                    isToday ? 'text-blue-600 font-semibold' : 
                    isSelected ? 'text-neutral-900' :
                    'text-neutral-600'
                  }`}>
                    {date.getDate()}
                  </p>
                  {hasWorkouts && (
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mx-auto mt-1"></div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Selected Day's Workouts */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-light text-neutral-800">
                {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </h3>
              <button
                onClick={() => handleAddWorkout(selectedDate)}
                className="px-4 py-2 bg-neutral-900 text-white rounded hover:bg-neutral-800 transition-colors text-sm font-light"
              >
                + Add Workout
              </button>
            </div>

            {selectedDateWorkouts.length === 0 ? (
              <div className="text-center py-12 text-neutral-500">
                <Calendar size={48} className="mx-auto mb-3 opacity-30" />
                <p className="font-light">No workouts scheduled</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDateWorkouts.map((workout) => (
                  <div
                    key={workout.id}
                    className={`p-4 border rounded-lg hover:shadow-sm transition-all cursor-pointer ${
                      workout.status === 'completed'
                        ? 'bg-teal-50 border-teal-200'
                        : workout.isFriendWorkout
                        ? 'bg-purple-50 border-purple-200'
                        : 'bg-white border-neutral-200'
                    }`}
                    onClick={() => handleStartWorkout(workout)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-neutral-900">{workout.name}</h4>
                          {workout.isFriendWorkout && (
                            <span className="text-xs bg-purple-600 text-white px-2 py-0.5 rounded">
                              {workout.friendAvatar} {workout.friendName}
                            </span>
                          )}
                          {workout.status === 'completed' && (
                            <span className="text-xs bg-teal-600 text-white px-2 py-0.5 rounded">
                              Completed
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-neutral-600 font-light">
                          {workout.type} • {workout.intensity} Intensity
                        </p>
                        {workout.exercises && (
                          <p className="text-xs text-neutral-500 mt-1 font-light">
                            {workout.exercises.length} exercises
                          </p>
                        )}
                      </div>
                      <div className={`w-3 h-3 rounded-full ${
                        workout.status === 'completed' 
                          ? 'bg-teal-600' 
                          : workout.isFriendWorkout
                          ? 'bg-purple-600'
                          : getIntensityColor(workout.intensity)
                      }`}></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Week Grid View */}
      {viewMode === 'week' && (
        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden mb-6">
          <div className="grid grid-cols-7 bg-neutral-100 border-b border-neutral-200">
            {dayNames.map(day => (
              <div key={day} className="p-3 text-center border-r border-neutral-200 last:border-r-0">
                <p className="text-sm font-semibold text-neutral-700">{day}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-neutral-200">
            {weekDates.map((date, idx) => {
              const isToday = 
                date.getDate() === new Date().getDate() && 
                date.getMonth() === new Date().getMonth() && 
                date.getFullYear() === new Date().getFullYear();
              const workouts = getWorkoutsForDate(date);
              const hasCompletedWorkout = workouts.some(w => w.status === 'completed');

              return (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedDay(date.getDate());
                    setCurrentDate(date);
                    setShowDayModal(true);
                  }}
                  className={`p-3 min-h-32 border cursor-pointer transition-all hover:bg-neutral-50 ${
                    isToday 
                      ? 'bg-blue-50 border-blue-300' 
                      : hasCompletedWorkout
                      ? 'bg-teal-50 border-teal-200'
                      : 'bg-white border-neutral-200'
                  }`}
                >
                  <p className={`text-sm font-light mb-2 ${
                    isToday ? 'text-blue-600 font-semibold' : 
                    hasCompletedWorkout ? 'text-teal-700' :
                    'text-neutral-600'
                  }`}>
                    {date.getDate()}
                  </p>
                  
                  <div className="space-y-1">
                    {workouts.slice(0, 3).map((workout, wIdx) => (
                      <div
                        key={wIdx}
                        className={`text-xs font-light px-2 py-1 rounded text-white truncate flex items-center gap-1 ${
                          workout.isFriendWorkout
                            ? 'bg-purple-600'
                            : workout.status === 'completed' 
                            ? 'bg-teal-600' 
                            : getIntensityColor(workout.intensity)
                        }`}
                      >
                        {workout.isFriendWorkout && <span>{workout.friendAvatar}</span>}
                        <span className="truncate">{workout.name}</span>
                      </div>
                    ))}
                    {workouts.length > 3 && (
                      <div className="text-xs text-neutral-500 px-2 font-light">
                        +{workouts.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Month View */}
      {viewMode === 'month' && (
        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden mb-6">
          {/* Day Headers */}
          <div className="grid grid-cols-7 bg-neutral-100 border-b border-neutral-200">
            {dayNames.map(day => (
              <div key={day} className="p-2 md:p-3 text-center border-r border-neutral-200 last:border-r-0">
                <p className="text-xs md:text-sm font-semibold text-neutral-700">{day}</p>
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 divide-x divide-y divide-neutral-200">
            {calendarDays.map((day, idx) => (
              <div key={idx} className="divide-neutral-200">
                {renderMonthCalendarDay(day)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => {
            setSelectedWorkout({
              id: `quick-${Date.now()}`,
              name: 'Quick Workout',
              type: 'Strength',
              intensity: 'Medium',
              exercises: [],
              status: 'planned',
            });
            setQuickWorkout(true);
            setShowWorkoutLog(true);
          }}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors text-sm font-light"
        >
          <Zap size={18} />
          Quick Workout
        </button>
        <button
          onClick={() => setShowTemplateModal(true)}
          className="flex items-center justify-center gap-2 px-6 py-3 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors text-sm font-light"
        >
          <Settings size={18} />
          Templates
        </button>
      </div>

      {/* Day Workouts Modal */}
      <DayWorkoutsModal
        isOpen={showDayModal}
        onClose={() => {
          setShowDayModal(false);
          setSelectedDay(null);
        }}
        selectedDay={selectedDay}
        currentDate={currentDate}
        workouts={selectedDay ? getWorkoutsForDay(selectedDay) : []}
        onStartWorkout={handleStartWorkout}
        onDeleteWorkout={handleDeleteWorkout}
        onAddNewWorkout={handleAddNewWorkout}
      />

      {/* Plan Workout Modal */}
      <PlanWorkoutModal
        isOpen={showPlanModal}
        onClose={() => {
          setShowPlanModal(false);
          setSelectedDay(null);
        }}
        onPlan={handlePlanWorkout}
        selectedDay={selectedDay}
        currentDate={currentDate}
        templates={templates}
      />

      {/* Template Management Modal */}
      <TemplateManagementModal
        isOpen={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        templates={templates}
        appTemplates={appTemplates}
        onSaveTemplate={handleSaveTemplate}
        onDeleteTemplate={handleDeleteTemplate}
      />

      {/* Enhanced Workout Log Modal */}
      {showWorkoutLog && selectedWorkout && (
        <EnhancedWorkoutLogModal
          workout={selectedWorkout}
          onClose={() => {
            setShowWorkoutLog(false);
            setSelectedWorkout(null);
            setQuickWorkout(false);
          }}
          onComplete={(completionData) => {
            if (quickWorkout) {
              // For quick workouts, save today's date in schedule too
              const todayKey = new Date().toISOString().split('T')[0];
              setDaySchedule(prev => ({
                ...prev,
                [todayKey]: [...(prev[todayKey] || []), {
                  ...selectedWorkout,
                  status: 'completed',
                  completedData: completionData,
                }],
              }));
              setShowWorkoutLog(false);
              setSelectedWorkout(null);
              setQuickWorkout(false);
            } else {
              handleCompleteWorkout(completionData);
            }
          }}
          selectedSport={selectedSport}
        />
      )}
    </div>
  );
};