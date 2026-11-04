-- Simple schema for performance app

-- Users table (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  name TEXT,
  age INTEGER,
  sex TEXT,
  selected_sport TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workout templates
CREATE TABLE workout_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- 'Strength', 'Cardio', etc.
  intensity TEXT NOT NULL, -- 'Low', 'Medium', 'High'
  description TEXT,
  exercises JSONB NOT NULL DEFAULT '[]', -- Array of exercise objects
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Scheduled workouts
CREATE TABLE scheduled_workouts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  template_id UUID REFERENCES workout_templates(id) ON DELETE SET NULL,
  date DATE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  intensity TEXT NOT NULL,
  exercises JSONB NOT NULL DEFAULT '[]',
  status TEXT DEFAULT 'planned', -- 'planned', 'completed'
  completed_data JSONB, -- energy, mood, exercise results
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduled_workouts ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);
  
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
  
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Workout templates policies
CREATE POLICY "Users can view own templates" ON workout_templates
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert own templates" ON workout_templates
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update own templates" ON workout_templates
  FOR UPDATE USING (auth.uid() = user_id);
  
CREATE POLICY "Users can delete own templates" ON workout_templates
  FOR DELETE USING (auth.uid() = user_id);

-- Scheduled workouts policies
CREATE POLICY "Users can view own scheduled workouts" ON scheduled_workouts
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert own scheduled workouts" ON scheduled_workouts
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update own scheduled workouts" ON scheduled_workouts
  FOR UPDATE USING (auth.uid() = user_id);
  
CREATE POLICY "Users can delete own scheduled workouts" ON scheduled_workouts
  FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX idx_scheduled_workouts_user_date ON scheduled_workouts(user_id, date);
CREATE INDEX idx_workout_templates_user ON workout_templates(user_id);
