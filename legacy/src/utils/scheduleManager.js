/**
 * Schedule management utilities
 * Functions to help users manage and regenerate their training schedules
 */

import { generateWeeklySchedule } from './templateGenerator';

/**
 * Regenerates the schedule for the next N weeks
 * Useful for creating a longer-term training plan
 */
export const regenerateSchedule = (userProfile, weeksToGenerate = 4) => {
  const allSchedules = {};
  const today = new Date();

  for (let week = 0; week < weeksToGenerate; week++) {
    const weekSchedule = generateWeeklySchedule(userProfile);
    
    // Adjust dates for each week
    Object.entries(weekSchedule).forEach(([date, workouts]) => {
      const originalDate = new Date(date);
      const adjustedDate = new Date(originalDate);
      adjustedDate.setDate(adjustedDate.getDate() + (week * 7));
      
      const adjustedDateKey = adjustedDate.toISOString().split('T')[0];
      allSchedules[adjustedDateKey] = workouts.map(workout => ({
        ...workout,
        id: `${workout.id}-week${week + 1}`
      }));
    });
  }

  return allSchedules;
};

/**
 * Clears all scheduled (non-completed) workouts
 */
export const clearScheduledWorkouts = (schedule) => {
  const clearedSchedule = {};
  
  Object.entries(schedule).forEach(([date, workouts]) => {
    const completedWorkouts = workouts.filter(w => w.status === 'completed');
    if (completedWorkouts.length > 0) {
      clearedSchedule[date] = completedWorkouts;
    }
  });
  
  return clearedSchedule;
};

/**
 * Merges new schedule with existing, preserving completed workouts
 */
export const mergeSchedules = (existingSchedule, newSchedule) => {
  const merged = { ...existingSchedule };
  
  Object.entries(newSchedule).forEach(([date, newWorkouts]) => {
    if (merged[date]) {
      // Keep completed workouts, add new scheduled ones
      const completed = merged[date].filter(w => w.status === 'completed');
      merged[date] = [...completed, ...newWorkouts];
    } else {
      merged[date] = newWorkouts;
    }
  });
  
  return merged;
};

/**
 * Gets schedule statistics
 */
export const getScheduleStats = (schedule) => {
  const stats = {
    totalWorkouts: 0,
    completed: 0,
    scheduled: 0,
    byType: {},
    byIntensity: {},
    totalDuration: 0,
    daysWithWorkouts: 0
  };

  const daysSet = new Set();

  Object.values(schedule).forEach(workouts => {
    if (workouts.length > 0) {
      daysSet.add(true);
    }

    workouts.forEach(workout => {
      stats.totalWorkouts++;
      
      if (workout.status === 'completed') {
        stats.completed++;
      } else {
        stats.scheduled++;
      }

      // Track by type
      stats.byType[workout.type] = (stats.byType[workout.type] || 0) + 1;

      // Track by intensity
      stats.byIntensity[workout.intensity] = (stats.byIntensity[workout.intensity] || 0) + 1;

      // Sum duration
      if (workout.duration) {
        stats.totalDuration += workout.duration;
      }
    });
  });

  stats.daysWithWorkouts = daysSet.size;
  stats.completionRate = stats.totalWorkouts > 0 
    ? Math.round((stats.completed / stats.totalWorkouts) * 100) 
    : 0;

  return stats;
};

/**
 * Exports schedule to a shareable format
 */
export const exportSchedule = (schedule, format = 'json') => {
  if (format === 'json') {
    return JSON.stringify(schedule, null, 2);
  }

  if (format === 'text') {
    let output = 'MY TRAINING SCHEDULE\n';
    output += '='.repeat(50) + '\n\n';

    const sortedDates = Object.keys(schedule).sort();
    
    sortedDates.forEach(date => {
      const workouts = schedule[date];
      if (workouts.length === 0) return;

      const dateObj = new Date(date);
      output += `📅 ${dateObj.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })}\n`;
      output += '-'.repeat(50) + '\n';

      workouts.forEach((workout, idx) => {
        output += `${idx + 1}. ${workout.name}\n`;
        output += `   Type: ${workout.type} | Intensity: ${workout.intensity}\n`;
        output += `   Duration: ${workout.duration} mins\n`;
        
        if (workout.exercises && workout.exercises.length > 0) {
          output += '   Exercises:\n';
          workout.exercises.slice(0, 3).forEach(ex => {
            if (ex.sets && ex.reps) {
              output += `   - ${ex.name}: ${ex.sets}x${ex.reps}\n`;
            } else if (ex.duration) {
              output += `   - ${ex.name}: ${ex.duration}\n`;
            } else {
              output += `   - ${ex.name}\n`;
            }
          });
          if (workout.exercises.length > 3) {
            output += `   - ... and ${workout.exercises.length - 3} more\n`;
          }
        }
        output += '\n';
      });
      output += '\n';
    });

    return output;
  }

  if (format === 'csv') {
    let csv = 'Date,Day,Workout,Type,Intensity,Duration\n';
    
    Object.entries(schedule).forEach(([date, workouts]) => {
      const dateObj = new Date(date);
      const day = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
      
      workouts.forEach(workout => {
        csv += `${date},${day},"${workout.name}",${workout.type},${workout.intensity},${workout.duration}\n`;
      });
    });

    return csv;
  }

  throw new Error(`Unsupported format: ${format}`);
};

/**
 * Filters schedule by date range
 */
export const filterScheduleByDateRange = (schedule, startDate, endDate) => {
  const filtered = {};
  const start = new Date(startDate);
  const end = new Date(endDate);

  Object.entries(schedule).forEach(([date, workouts]) => {
    const current = new Date(date);
    if (current >= start && current <= end) {
      filtered[date] = workouts;
    }
  });

  return filtered;
};

/**
 * Gets next N workouts
 */
export const getUpcomingWorkouts = (schedule, count = 5) => {
  const today = new Date().toISOString().split('T')[0];
  const upcoming = [];

  const sortedDates = Object.keys(schedule)
    .filter(date => date >= today)
    .sort();

  for (const date of sortedDates) {
    const workouts = schedule[date].filter(w => w.status !== 'completed');
    
    for (const workout of workouts) {
      upcoming.push({ date, ...workout });
      if (upcoming.length >= count) break;
    }
    
    if (upcoming.length >= count) break;
  }

  return upcoming;
};

/**
 * Checks if user needs to regenerate schedule
 */
export const needsScheduleUpdate = (schedule) => {
  const today = new Date();
  const oneWeekFromNow = new Date();
  oneWeekFromNow.setDate(today.getDate() + 7);

  const futureWorkouts = Object.keys(schedule)
    .filter(date => {
      const d = new Date(date);
      return d > today && d <= oneWeekFromNow;
    })
    .reduce((count, date) => {
      return count + schedule[date].filter(w => w.status !== 'completed').length;
    }, 0);

  // If less than 3 workouts scheduled in the next week, suggest update
  return futureWorkouts < 3;
};

export default {
  regenerateSchedule,
  clearScheduledWorkouts,
  mergeSchedules,
  getScheduleStats,
  exportSchedule,
  filterScheduleByDateRange,
  getUpcomingWorkouts,
  needsScheduleUpdate
};
