-- Migration: Menstrual Cycle Tracking and Enhanced Nutrition Integration
-- Add menstrual cycle tracking and enhanced nutrition-performance features

-- Add menstrual cycle fields to profiles
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS menstrual_adjustment TEXT DEFAULT 'none',
ADD COLUMN IF NOT EXISTS menstrual_cycle_data JSONB DEFAULT NULL;

-- Create menstrual_cycle_logs table for detailed tracking
CREATE TABLE IF NOT EXISTS menstrual_cycle_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  period_start_date DATE NOT NULL,
  period_end_date DATE,
  cycle_length INTEGER,
  flow_intensity TEXT, -- 'light', 'moderate', 'heavy'
  symptoms JSONB DEFAULT '[]', -- Array of symptoms experienced
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create workout_modifications table to track applied adjustments
CREATE TABLE IF NOT EXISTS workout_modifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  workout_id UUID REFERENCES scheduled_workouts(id) ON DELETE CASCADE NOT NULL,
  modification_type TEXT NOT NULL, -- 'cycle', 'nutrition', 'combined'
  original_intensity TEXT,
  modified_intensity TEXT,
  intensity_modifier INTEGER, -- percentage change
  volume_modifier INTEGER, -- percentage change
  cycle_phase TEXT, -- 'menstrual', 'follicular', 'ovulation', 'luteal'
  nutrition_profile TEXT, -- 'high_carb', 'low_carb', etc.
  suggestions JSONB DEFAULT '[]',
  user_accepted BOOLEAN DEFAULT false,
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE menstrual_cycle_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_modifications ENABLE ROW LEVEL SECURITY;

-- Menstrual cycle logs policies
CREATE POLICY "Users can view own cycle logs" ON menstrual_cycle_logs
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert own cycle logs" ON menstrual_cycle_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update own cycle logs" ON menstrual_cycle_logs
  FOR UPDATE USING (auth.uid() = user_id);
  
CREATE POLICY "Users can delete own cycle logs" ON menstrual_cycle_logs
  FOR DELETE USING (auth.uid() = user_id);

-- Workout modifications policies
CREATE POLICY "Users can view own modifications" ON workout_modifications
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert own modifications" ON workout_modifications
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update own modifications" ON workout_modifications
  FOR UPDATE USING (auth.uid() = user_id);
  
CREATE POLICY "Users can delete own modifications" ON workout_modifications
  FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_cycle_logs_user_date ON menstrual_cycle_logs(user_id, period_start_date DESC);
CREATE INDEX IF NOT EXISTS idx_workout_mods_user_workout ON workout_modifications(user_id, workout_id);
CREATE INDEX IF NOT EXISTS idx_workout_mods_applied ON workout_modifications(user_id, applied_at DESC);

-- Add comments for documentation
COMMENT ON TABLE menstrual_cycle_logs IS 'Tracks menstrual cycle data for female athletes to optimize training';
COMMENT ON TABLE workout_modifications IS 'Logs workout adjustments based on cycle phase and nutrition';

COMMENT ON COLUMN profiles.menstrual_adjustment IS 'User preference for cycle-based adjustments: light, significant, or none';
COMMENT ON COLUMN profiles.menstrual_cycle_data IS 'Current cycle tracking data: last period, cycle length, average duration';

COMMENT ON COLUMN menstrual_cycle_logs.symptoms IS 'Array of symptoms: cramps, fatigue, headaches, mood changes, bloating, etc.';
COMMENT ON COLUMN workout_modifications.suggestions IS 'Array of specific suggestions for the workout';

-- Function to get current cycle phase
CREATE OR REPLACE FUNCTION get_current_cycle_phase(
  p_user_id UUID,
  p_date DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  phase TEXT,
  cycle_day INTEGER,
  day_in_phase INTEGER,
  days_until_next_period INTEGER
) AS $$
DECLARE
  v_cycle_data JSONB;
  v_last_period_start DATE;
  v_avg_cycle_length INTEGER;
  v_days_since_period INTEGER;
  v_current_cycle_day INTEGER;
  v_cycle_length_ratio DECIMAL;
  v_menstrual_end INTEGER;
  v_follicular_end INTEGER;
  v_ovulation_end INTEGER;
BEGIN
  -- Get cycle data from profile
  SELECT menstrual_cycle_data INTO v_cycle_data
  FROM profiles
  WHERE id = p_user_id;
  
  IF v_cycle_data IS NULL THEN
    RETURN;
  END IF;
  
  v_last_period_start := (v_cycle_data->>'lastPeriodStart')::DATE;
  v_avg_cycle_length := (v_cycle_data->>'averageCycleLength')::INTEGER;
  
  IF v_last_period_start IS NULL OR v_avg_cycle_length IS NULL THEN
    RETURN;
  END IF;
  
  -- Calculate days since last period
  v_days_since_period := p_date - v_last_period_start;
  v_current_cycle_day := (v_days_since_period % v_avg_cycle_length) + 1;
  
  -- Calculate phase boundaries (scaled to cycle length)
  v_cycle_length_ratio := v_avg_cycle_length::DECIMAL / 28.0;
  v_menstrual_end := ROUND(5 * v_cycle_length_ratio);
  v_follicular_end := ROUND(14 * v_cycle_length_ratio);
  v_ovulation_end := ROUND(16 * v_cycle_length_ratio);
  
  -- Determine phase
  IF v_current_cycle_day <= v_menstrual_end THEN
    RETURN QUERY SELECT 
      'menstrual'::TEXT,
      v_current_cycle_day,
      v_current_cycle_day,
      v_avg_cycle_length - v_current_cycle_day;
  ELSIF v_current_cycle_day <= v_follicular_end THEN
    RETURN QUERY SELECT 
      'follicular'::TEXT,
      v_current_cycle_day,
      v_current_cycle_day - v_menstrual_end,
      v_avg_cycle_length - v_current_cycle_day;
  ELSIF v_current_cycle_day <= v_ovulation_end THEN
    RETURN QUERY SELECT 
      'ovulation'::TEXT,
      v_current_cycle_day,
      v_current_cycle_day - v_follicular_end,
      v_avg_cycle_length - v_current_cycle_day;
  ELSE
    RETURN QUERY SELECT 
      'luteal'::TEXT,
      v_current_cycle_day,
      v_current_cycle_day - v_ovulation_end,
      v_avg_cycle_length - v_current_cycle_day;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to log period start (helper for apps)
CREATE OR REPLACE FUNCTION log_period_start(
  p_user_id UUID,
  p_start_date DATE,
  p_symptoms JSONB DEFAULT '[]'::JSONB,
  p_notes TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_log_id UUID;
  v_previous_log_id UUID;
  v_previous_start DATE;
  v_cycle_length INTEGER;
BEGIN
  -- Get the previous period log
  SELECT id, period_start_date INTO v_previous_log_id, v_previous_start
  FROM menstrual_cycle_logs
  WHERE user_id = p_user_id
  ORDER BY period_start_date DESC
  LIMIT 1;
  
  -- Calculate cycle length if there's a previous log
  IF v_previous_start IS NOT NULL THEN
    v_cycle_length := p_start_date - v_previous_start;
    
    -- Update previous log with cycle length
    UPDATE menstrual_cycle_logs
    SET cycle_length = v_cycle_length,
        updated_at = NOW()
    WHERE id = v_previous_log_id;
  END IF;
  
  -- Insert new log
  INSERT INTO menstrual_cycle_logs (
    user_id,
    period_start_date,
    symptoms,
    notes
  ) VALUES (
    p_user_id,
    p_start_date,
    p_symptoms,
    p_notes
  ) RETURNING id INTO v_log_id;
  
  -- Update profile with latest cycle data
  UPDATE profiles
  SET menstrual_cycle_data = jsonb_build_object(
    'lastPeriodStart', p_start_date,
    'averageCycleLength', COALESCE(
      (SELECT AVG(cycle_length)::INTEGER 
       FROM menstrual_cycle_logs 
       WHERE user_id = p_user_id 
       AND cycle_length IS NOT NULL
       ORDER BY period_start_date DESC
       LIMIT 6),
      28
    ),
    'lastUpdated', NOW()
  ),
  updated_at = NOW()
  WHERE id = p_user_id;
  
  RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get workout modification suggestions
CREATE OR REPLACE FUNCTION get_workout_suggestions(
  p_user_id UUID,
  p_workout_id UUID,
  p_workout_date DATE DEFAULT CURRENT_DATE
)
RETURNS JSONB AS $$
DECLARE
  v_result JSONB;
  v_cycle_phase RECORD;
  v_profile RECORD;
BEGIN
  -- Get user profile
  SELECT sex, menstrual_adjustment INTO v_profile
  FROM profiles
  WHERE id = p_user_id;
  
  -- Initialize result
  v_result := jsonb_build_object(
    'hasCycleAdjustments', false,
    'hasNutritionAdjustments', false
  );
  
  -- Check if cycle adjustments should be applied
  IF v_profile.sex = 'Female' AND v_profile.menstrual_adjustment != 'none' THEN
    -- Get current cycle phase
    SELECT * INTO v_cycle_phase
    FROM get_current_cycle_phase(p_user_id, p_workout_date);
    
    IF v_cycle_phase IS NOT NULL THEN
      v_result := v_result || jsonb_build_object(
        'hasCycleAdjustments', true,
        'cyclePhase', v_cycle_phase.phase,
        'cycleDay', v_cycle_phase.cycle_day,
        'adjustmentLevel', v_profile.menstrual_adjustment
      );
    END IF;
  END IF;
  
  -- Nutrition adjustments would be calculated in application layer
  -- This function primarily handles cycle data
  
  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
