import { useState } from 'react';

export const useWorkoutSchedule = (initialWorkouts) => {
  const [weekSchedule, setWeekSchedule] = useState({
    0: [], // Sunday
    1: [initialWorkouts[0]], // Monday
    2: [initialWorkouts[1]], // Tuesday
    3: [initialWorkouts[2]], // Wednesday
    4: [initialWorkouts[3]], // Thursday
    5: [initialWorkouts[4]], // Friday
    6: [] // Saturday
  });

  const addWorkoutToDay = (workout, dayIndex) => {
    setWeekSchedule(prev => ({
      ...prev,
      [dayIndex]: [...(prev[dayIndex] || []), workout]
    }));
  };

  const removeWorkoutFromDay = (workoutId, dayIndex) => {
    setWeekSchedule(prev => ({
      ...prev,
      [dayIndex]: prev[dayIndex].filter(w => w.id !== workoutId)
    }));
  };

  const moveWorkout = (workout, fromDay, toDay) => {
    if (fromDay === toDay) return;

    setWeekSchedule(prev => {
      const newSchedule = { ...prev };
      newSchedule[fromDay] = newSchedule[fromDay].filter(w => w.id !== workout.id);
      newSchedule[toDay] = [...(newSchedule[toDay] || []), workout];
      return newSchedule;
    });
  };

  return {
    weekSchedule,
    setWeekSchedule,
    addWorkoutToDay,
    removeWorkoutFromDay,
    moveWorkout
  };
};