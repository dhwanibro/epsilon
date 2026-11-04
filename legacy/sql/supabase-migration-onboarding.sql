-- Migration: Add new onboarding fields to profiles table
-- This adds support for the expanded onboarding flow

-- Add new columns to profiles table if they don't exist
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS athlete_type TEXT DEFAULT 'casual',
ADD COLUMN IF NOT EXISTS do_you_lift TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS other_activities JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS calendar_setup TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS competition_name TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS competition_date TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS target_weight NUMERIC DEFAULT NULL,
ADD COLUMN IF NOT EXISTS menstrual_adjustment TEXT DEFAULT NULL;

-- Add comment to document new fields
COMMENT ON COLUMN profiles.athlete_type IS 'Athlete type: casual, fitness, goal, or competitive';
COMMENT ON COLUMN profiles.do_you_lift IS 'Whether user does strength training: yes or no';
COMMENT ON COLUMN profiles.other_activities IS 'Array of other activities with hours per week';
COMMENT ON COLUMN profiles.calendar_setup IS 'Calendar setup preference: auto or manual';
COMMENT ON COLUMN profiles.competition_name IS 'Name of competition if training for one';
COMMENT ON COLUMN profiles.competition_date IS 'Date of competition';
COMMENT ON COLUMN profiles.target_weight IS 'Target weight if applicable';
COMMENT ON COLUMN profiles.menstrual_adjustment IS 'Menstrual cycle adjustment preference';
