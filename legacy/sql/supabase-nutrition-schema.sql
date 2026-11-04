-- NUTRITION-BASED PERFORMANCE TRACKING
-- Add these to your existing supabase-schema-update.sql

-- 1. Enhanced nutrition tracking with all metrics
CREATE TABLE IF NOT EXISTS nutrition_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  meal_type TEXT, -- 'breakfast', 'lunch', 'dinner', 'snack', 'pre-workout', 'post-workout'
  meal_name TEXT,
  
  -- Macros
  calories NUMERIC NOT NULL DEFAULT 0,
  protein NUMERIC NOT NULL DEFAULT 0,
  carbs NUMERIC NOT NULL DEFAULT 0,
  fat NUMERIC NOT NULL DEFAULT 0,
  fiber NUMERIC DEFAULT 0,
  sugar NUMERIC DEFAULT 0,
  
  -- Micros (optional but helpful)
  sodium NUMERIC DEFAULT 0,
  potassium NUMERIC DEFAULT 0,
  
  -- Timing
  meal_time TIMESTAMP WITH TIME ZONE,
  
  -- Notes
  notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_nutrition_logs_user_date ON nutrition_logs(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_nutrition_logs_user_time ON nutrition_logs(user_id, meal_time DESC);

-- Enable RLS
ALTER TABLE nutrition_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own nutrition logs" ON nutrition_logs
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert own nutrition logs" ON nutrition_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update own nutrition logs" ON nutrition_logs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own nutrition logs" ON nutrition_logs
  FOR DELETE USING (auth.uid() = user_id);

-- 2. Daily nutrition summary (aggregated view)
CREATE TABLE IF NOT EXISTS daily_nutrition_summary (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  
  -- Daily totals
  total_calories NUMERIC DEFAULT 0,
  total_protein NUMERIC DEFAULT 0,
  total_carbs NUMERIC DEFAULT 0,
  total_fat NUMERIC DEFAULT 0,
  total_fiber NUMERIC DEFAULT 0,
  
  -- Targets (user's goals for that day)
  target_calories NUMERIC,
  target_protein NUMERIC,
  target_carbs NUMERIC,
  target_fat NUMERIC,
  
  -- Adherence
  calories_adherence NUMERIC, -- percentage
  protein_adherence NUMERIC,
  carbs_adherence NUMERIC,
  fat_adherence NUMERIC,
  
  -- Performance predictions
  glycogen_status TEXT, -- 'depleted', 'normal', 'loaded'
  recovery_status TEXT, -- 'poor', 'adequate', 'optimal'
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_daily_nutrition_summary_user_date 
  ON daily_nutrition_summary(user_id, date);

-- Enable RLS
ALTER TABLE daily_nutrition_summary ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own daily summaries" ON daily_nutrition_summary
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert own daily summaries" ON daily_nutrition_summary
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update own daily summaries" ON daily_nutrition_summary
  FOR UPDATE USING (auth.uid() = user_id);

-- 3. Workout performance tracking (enhanced)
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS performance_score INTEGER; -- 0-100
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS perceived_energy INTEGER CHECK (perceived_energy >= 1 AND perceived_energy <= 10);
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS actual_intensity TEXT; -- 'low', 'medium', 'high'
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS sets_completed INTEGER;
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS reps_completed INTEGER;
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS weight_used NUMERIC;
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS distance NUMERIC; -- for cardio
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS duration_minutes INTEGER;
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS calories_burned NUMERIC;

-- 4. Nutrition targets (user's daily goals)
CREATE TABLE IF NOT EXISTS nutrition_targets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Daily targets
  daily_calories NUMERIC NOT NULL,
  daily_protein NUMERIC NOT NULL,
  daily_carbs NUMERIC NOT NULL,
  daily_fat NUMERIC NOT NULL,
  daily_fiber NUMERIC DEFAULT 25,
  
  -- Calculated fields
  protein_per_kg NUMERIC, -- g/kg bodyweight
  carbs_per_kg NUMERIC,
  fat_percentage NUMERIC, -- % of total calories
  
  -- Training phase adjustments
  training_day_multiplier NUMERIC DEFAULT 1.0, -- e.g., 1.2 for training days
  rest_day_multiplier NUMERIC DEFAULT 0.9,
  
  -- Active date range
  start_date DATE NOT NULL,
  end_date DATE,
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_nutrition_targets_user ON nutrition_targets(user_id);

-- Enable RLS
ALTER TABLE nutrition_targets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own nutrition targets" ON nutrition_targets
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert own nutrition targets" ON nutrition_targets
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update own nutrition targets" ON nutrition_targets
  FOR UPDATE USING (auth.uid() = user_id);

-- 5. Performance predictions (AI/ML tracking)
CREATE TABLE IF NOT EXISTS performance_predictions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  workout_id UUID REFERENCES scheduled_workouts(id) ON DELETE CASCADE,
  
  -- Prediction data
  predicted_readiness INTEGER, -- 0-100
  predicted_intensity_modifier INTEGER, -- -30 to +30 (percentage)
  
  -- Factors
  glycogen_score INTEGER, -- based on carb intake
  recovery_score INTEGER, -- based on protein + sleep
  timing_score INTEGER, -- based on meal timing
  phase_modifier INTEGER, -- based on training phase
  
  -- Nutrition data snapshot
  yesterday_carbs NUMERIC,
  yesterday_protein NUMERIC,
  yesterday_fat NUMERIC,
  yesterday_calories NUMERIC,
  
  last_meal_time TIMESTAMP WITH TIME ZONE,
  last_meal_carbs NUMERIC,
  last_meal_protein NUMERIC,
  
  -- Suggestions
  primary_suggestion TEXT,
  suggestions JSONB, -- array of suggestion strings
  
  -- Actual outcome (for ML learning)
  actual_performance_score INTEGER, -- user rates 0-100 after workout
  actual_completed BOOLEAN,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_performance_predictions_user ON performance_predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_performance_predictions_workout ON performance_predictions(workout_id);

-- Enable RLS
ALTER TABLE performance_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own predictions" ON performance_predictions
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert own predictions" ON performance_predictions
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update own predictions" ON performance_predictions
  FOR UPDATE USING (auth.uid() = user_id);

-- 6. Add nutrition goals to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS current_weight NUMERIC;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS height_cm NUMERIC;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS activity_level TEXT DEFAULT 'moderate'; -- sedentary, light, moderate, active, very_active
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS training_days_per_week INTEGER DEFAULT 4;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS current_phase TEXT DEFAULT 'maintenance'; -- bulk, cut, maintenance, prep

-- 7. Function to calculate daily nutrition summary
CREATE OR REPLACE FUNCTION calculate_daily_nutrition_summary(p_user_id UUID, p_date DATE)
RETURNS void AS $$
DECLARE
  v_total_calories NUMERIC;
  v_total_protein NUMERIC;
  v_total_carbs NUMERIC;
  v_total_fat NUMERIC;
  v_total_fiber NUMERIC;
  v_target_calories NUMERIC;
  v_target_protein NUMERIC;
  v_target_carbs NUMERIC;
  v_target_fat NUMERIC;
BEGIN
  -- Calculate totals
  SELECT 
    COALESCE(SUM(calories), 0),
    COALESCE(SUM(protein), 0),
    COALESCE(SUM(carbs), 0),
    COALESCE(SUM(fat), 0),
    COALESCE(SUM(fiber), 0)
  INTO 
    v_total_calories,
    v_total_protein,
    v_total_carbs,
    v_total_fat,
    v_total_fiber
  FROM nutrition_logs
  WHERE user_id = p_user_id AND date = p_date;
  
  -- Get targets
  SELECT 
    daily_calories,
    daily_protein,
    daily_carbs,
    daily_fat
  INTO
    v_target_calories,
    v_target_protein,
    v_target_carbs,
    v_target_fat
  FROM nutrition_targets
  WHERE user_id = p_user_id AND is_active = true
  LIMIT 1;
  
  -- Upsert summary
  INSERT INTO daily_nutrition_summary (
    user_id,
    date,
    total_calories,
    total_protein,
    total_carbs,
    total_fat,
    total_fiber,
    target_calories,
    target_protein,
    target_carbs,
    target_fat,
    calories_adherence,
    protein_adherence,
    carbs_adherence,
    fat_adherence
  ) VALUES (
    p_user_id,
    p_date,
    v_total_calories,
    v_total_protein,
    v_total_carbs,
    v_total_fat,
    v_total_fiber,
    v_target_calories,
    v_target_protein,
    v_target_carbs,
    v_target_fat,
    CASE WHEN v_target_calories > 0 THEN (v_total_calories / v_target_calories * 100) ELSE 0 END,
    CASE WHEN v_target_protein > 0 THEN (v_total_protein / v_target_protein * 100) ELSE 0 END,
    CASE WHEN v_target_carbs > 0 THEN (v_total_carbs / v_target_carbs * 100) ELSE 0 END,
    CASE WHEN v_target_fat > 0 THEN (v_total_fat / v_target_fat * 100) ELSE 0 END
  )
  ON CONFLICT (user_id, date) 
  DO UPDATE SET
    total_calories = EXCLUDED.total_calories,
    total_protein = EXCLUDED.total_protein,
    total_carbs = EXCLUDED.total_carbs,
    total_fat = EXCLUDED.total_fat,
    total_fiber = EXCLUDED.total_fiber,
    calories_adherence = EXCLUDED.calories_adherence,
    protein_adherence = EXCLUDED.protein_adherence,
    carbs_adherence = EXCLUDED.carbs_adherence,
    fat_adherence = EXCLUDED.fat_adherence,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;
