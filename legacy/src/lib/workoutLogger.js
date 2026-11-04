/**
 * workoutLogger.js
 * Supabase-backed service for saving and reading workout sessions.
 * Works in dev-bypass mode (VITE_SKIP_AUTH=true) by using 'dev-user' as the user_id.
 */
import { supabase } from './supabase';

const DEV_USER_ID = 'dev-user';

async function getUserId() {
  if (import.meta.env.VITE_SKIP_AUTH === 'true') return DEV_USER_ID;
  try {
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id ?? DEV_USER_ID;
  } catch {
    return DEV_USER_ID;
  }
}

export const workoutLogger = {
  /**
   * Log a completed workout + all per-set data.
   * @param {Object} params
   * @param {string} params.name        workout name
   * @param {string} params.type        e.g. 'Strength', 'Cardio'
   * @param {string} params.date        'YYYY-MM-DD'
   * @param {number} params.energy      1–5
   * @param {number} params.mood        1–5
   * @param {string} [params.notes]
   * @param {Array}  params.exercises   [{name, skipped, sets:[{setNum,reps,weight,duration,distance}]}]
   * @returns {Object} the created workout_logs row
   */
  async logWorkout({ name, type, date, energy, mood, notes = '', exercises = [] }) {
    const userId = await getUserId();

    // Insert session row
    const { data: log, error: logError } = await supabase
      .from('workout_logs')
      .insert({
        user_id:      userId,
        workout_name: name,
        workout_type: type || 'Strength',
        workout_date: date || new Date().toISOString().split('T')[0],
        energy:       energy ?? null,
        mood:         mood ?? null,
        notes:        notes,
      })
      .select()
      .single();

    if (logError) throw logError;

    // Build set rows
    const rows = [];
    for (const ex of exercises) {
      if (ex.skipped) {
        rows.push({
          log_id:        log.id,
          exercise_name: ex.name,
          set_number:    0,
          skipped:       true,
        });
        continue;
      }
      for (const set of (ex.sets || [])) {
        rows.push({
          log_id:        log.id,
          exercise_name: ex.name,
          set_number:    set.setNum ?? 1,
          reps:          set.reps   ? parseInt(set.reps)      : null,
          weight_kg:     set.weight ? parseFloat(set.weight)  : null,
          duration_text: set.duration  || null,
          distance_text: set.distance  || null,
          skipped:       false,
        });
      }
    }

    if (rows.length > 0) {
      const { error: setsError } = await supabase
        .from('exercise_sets')
        .insert(rows);
      if (setsError) throw setsError;
    }

    return log;
  },

  /**
   * Return the most recent session's sets for a given exercise name.
   * Used to pre-fill weight/reps in the next session.
   */
  async getPreviousSets(exerciseName) {
    const userId = await getUserId();

    // 1. Get the most recent workout_log IDs for this user (last 30 sessions)
    const { data: recentLogs, error: logsError } = await supabase
      .from('workout_logs')
      .select('id, workout_date')
      .eq('user_id', userId)
      .order('workout_date', { ascending: false })
      .limit(30);

    if (logsError || !recentLogs?.length) return [];

    const logIds = recentLogs.map(l => l.id);

    // 2. Find sets for this exercise in those logs
    const { data: sets, error: setsError } = await supabase
      .from('exercise_sets')
      .select('*')
      .in('log_id', logIds)
      .eq('exercise_name', exerciseName)
      .eq('skipped', false)
      .order('logged_at', { ascending: false })
      .limit(30);

    if (setsError || !sets?.length) return [];

    // Return only the sets from the most recent log that had this exercise
    const mostRecentLogId = sets[0].log_id;
    return sets
      .filter(s => s.log_id === mostRecentLogId)
      .sort((a, b) => a.set_number - b.set_number);
  },

  /**
   * Full workout history for the current user (newest first).
   */
  async getHistory(limit = 30) {
    const userId = await getUserId();

    const { data, error } = await supabase
      .from('workout_logs')
      .select(`*, exercise_sets(*)`)
      .eq('user_id', userId)
      .order('workout_date', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  /**
   * Workouts completed in a date range — for calendar highlights.
   */
  async getCompletedInRange(startDate, endDate) {
    const userId = await getUserId();

    const { data, error } = await supabase
      .from('workout_logs')
      .select('id, workout_name, workout_type, workout_date, energy, mood')
      .eq('user_id', userId)
      .gte('workout_date', startDate)
      .lte('workout_date', endDate)
      .order('workout_date');

    if (error) throw error;
    return data || [];
  },
};
