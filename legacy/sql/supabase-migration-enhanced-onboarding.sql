-- Migration: Enhanced Onboarding with Sport Templates, Injury Prevention, and Events
-- This adds comprehensive fields for the improved onboarding flow

ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS athlete_type TEXT DEFAULT 'casual',
ADD COLUMN IF NOT EXISTS sport_template TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS strength_template TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS goals JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS upcoming_events JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS injury_history JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS do_you_lift TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS other_activities JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS calendar_setup TEXT DEFAULT '';

-- Add documentation comments
COMMENT ON COLUMN profiles.athlete_type IS 'Athlete type: casual (Recreational) or competitive (Competitive)';
COMMENT ON COLUMN profiles.sport_template IS 'Selected sport-specific training template ID';
COMMENT ON COLUMN profiles.strength_template IS 'Selected strength training program ID (e.g., Heavy Duty, PPL, Upper/Lower)';
COMMENT ON COLUMN profiles.goals IS 'Array of selected goals: sport, strength, fitness, weight, muscle, recovery';
COMMENT ON COLUMN profiles.upcoming_events IS 'Array of upcoming events user is training for';
COMMENT ON COLUMN profiles.injury_history IS 'Array of past/current injuries with severity and body part';
COMMENT ON COLUMN profiles.do_you_lift IS 'Whether user does strength training: yes or no';
COMMENT ON COLUMN profiles.other_activities IS 'Array of complementary activities with hours per week';
COMMENT ON COLUMN profiles.calendar_setup IS 'Calendar preference: auto (AI-generated) or manual (user-built)';

-- Example data structures in comments:
-- upcoming_events: [{ id, name: string, date: string }]
-- injury_history: [{ id, severity: "mild|moderate|severe", bodyPart: string, bodyPartName: string, notes: string }]
-- other_activities: [{ id, name: string, icon: string, hours: number }]
