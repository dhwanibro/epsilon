import { supabase } from './supabase';

// ==================== TEMPLATES ====================

export const templateService = {
  // Get all templates for current user
  async getAll() {
    const { data, error } = await supabase
      .from('workout_templates')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  // Create new template
  async create(template) {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from('workout_templates')
      .insert({
        user_id: user.id,
        name: template.name,
        type: template.type,
        intensity: template.intensity,
        description: template.description || '',
        exercises: template.exercises || []
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update template
  async update(id, updates) {
    const { data, error } = await supabase
      .from('workout_templates')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete template
  async delete(id) {
    const { error } = await supabase
      .from('workout_templates')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};

// ==================== SCHEDULED WORKOUTS ====================

export const workoutService = {
  // Get workouts for a date range
  async getByDateRange(startDate, endDate) {
    const { data, error } = await supabase
      .from('scheduled_workouts')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true });
    
    if (error) throw error;
    return data;
  },

  // Get workouts for a specific date
  async getByDate(date) {
    const { data, error } = await supabase
      .from('scheduled_workouts')
      .select('*')
      .eq('date', date)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data;
  },

  // Schedule a new workout
  async schedule(workout) {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from('scheduled_workouts')
      .insert({
        user_id: user.id,
        template_id: workout.template_id || null,
        date: workout.date,
        name: workout.name,
        type: workout.type,
        intensity: workout.intensity,
        exercises: workout.exercises || [],
        status: 'planned'
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Complete a workout
  async complete(id, completionData) {
    const { data, error } = await supabase
      .from('scheduled_workouts')
      .update({
        status: 'completed',
        completed_data: completionData,
        exercises: completionData.exercises, // Update with logged data
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update workout
  async update(id, updates) {
    const { data, error } = await supabase
      .from('scheduled_workouts')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete workout
  async delete(id) {
    const { error } = await supabase
      .from('scheduled_workouts')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};

// ==================== PROFILE ====================

export const profileService = {
  // Get current user's profile
  async get() {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    
    if (error) throw error;
    return data;
  },

  // Create or update profile
  async upsert(profileData) {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        ...profileData,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};
