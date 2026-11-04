-- COMPETITIVE ATHLETE FEATURES UPDATE
-- Run this in your Supabase SQL Editor to add new tables and columns

-- 1. Add athlete type and competition info to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS athlete_type TEXT DEFAULT 'casual';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS competition_date DATE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS competition_name TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS target_weight NUMERIC;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS weight_unit TEXT DEFAULT 'kg';

-- 2. Body metrics tracking (weight, body fat, measurements)
CREATE TABLE IF NOT EXISTS body_metrics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  weight NUMERIC,
  body_fat_percentage NUMERIC,
  measurements JSONB, -- chest, waist, arms, legs, etc.
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_body_metrics_user_date ON body_metrics(user_id, date);

-- Enable RLS
ALTER TABLE body_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own body metrics" ON body_metrics
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert own body metrics" ON body_metrics
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update own body metrics" ON body_metrics
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own body metrics" ON body_metrics
  FOR DELETE USING (auth.uid() = user_id);

-- 3. Personal Records tracking
CREATE TABLE IF NOT EXISTS personal_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL,
  record_type TEXT NOT NULL, -- '1RM', '5RM', 'Volume', 'Distance', 'Time'
  value NUMERIC NOT NULL,
  unit TEXT NOT NULL, -- 'kg', 'lbs', 'reps', 'km', 'minutes'
  achieved_date DATE NOT NULL,
  previous_value NUMERIC,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_personal_records_user ON personal_records(user_id);
CREATE INDEX IF NOT EXISTS idx_personal_records_user_date ON personal_records(user_id, achieved_date DESC);

-- Enable RLS
ALTER TABLE personal_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own PRs" ON personal_records
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert own PRs" ON personal_records
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update own PRs" ON personal_records
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own PRs" ON personal_records
  FOR DELETE USING (auth.uid() = user_id);

-- 4. Recovery metrics tracking
CREATE TABLE IF NOT EXISTS recovery_metrics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  sleep_hours NUMERIC,
  sleep_quality INTEGER CHECK (sleep_quality >= 1 AND sleep_quality <= 10),
  soreness_level INTEGER CHECK (soreness_level >= 1 AND soreness_level <= 10),
  stress_level INTEGER CHECK (stress_level >= 1 AND stress_level <= 10),
  resting_heart_rate INTEGER,
  heart_rate_variability INTEGER,
  readiness_score INTEGER CHECK (readiness_score >= 1 AND readiness_score <= 10),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_recovery_metrics_user_date ON recovery_metrics(user_id, date);

-- Enable RLS
ALTER TABLE recovery_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own recovery metrics" ON recovery_metrics
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert own recovery metrics" ON recovery_metrics
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update own recovery metrics" ON recovery_metrics
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own recovery metrics" ON recovery_metrics
  FOR DELETE USING (auth.uid() = user_id);

-- 5. Add advanced workout tracking fields to scheduled_workouts
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS rpe INTEGER CHECK (rpe >= 1 AND rpe <= 10);
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS volume_load NUMERIC;
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS duration_minutes INTEGER;
ALTER TABLE scheduled_workouts ADD COLUMN IF NOT EXISTS notes TEXT;

-- 6. Training phases for periodization
CREATE TABLE IF NOT EXISTS training_phases (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phase_type TEXT NOT NULL, -- 'hypertrophy', 'strength', 'peak', 'taper', 'recovery', 'base'
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  goal TEXT,
  target_event TEXT,
  target_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_training_phases_user ON training_phases(user_id);
CREATE INDEX IF NOT EXISTS idx_training_phases_dates ON training_phases(user_id, start_date, end_date);

-- Enable RLS
ALTER TABLE training_phases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own training phases" ON training_phases
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert own training phases" ON training_phases
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update own training phases" ON training_phases
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own training phases" ON training_phases
  FOR DELETE USING (auth.uid() = user_id);
