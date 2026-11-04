-- Migration: Add Multi-Sport Selection with Time Commitments
-- This migration adds support for multiple sports with individual time commitments

-- Add new columns for multi-sport selection (only if they don't exist)
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS selected_sports TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS time_commitments JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS sport_templates_selection JSONB DEFAULT '{}';

-- Add documentation comments
COMMENT ON COLUMN profiles.selected_sports IS 'Array of selected sports/activities including Strength Training Only';
COMMENT ON COLUMN profiles.time_commitments IS 'Object mapping sport names to weekly hours, e.g., {"Tennis": 4, "Strength Training Only": 6}';
COMMENT ON COLUMN profiles.sport_templates_selection IS 'Object mapping sport names to template IDs, e.g., {"Tennis": "tennis-novak", "Squash": "squash-1"}';

-- Example data structures:
-- selected_sports: ['Tennis', 'Strength Training Only', 'Yoga']
-- time_commitments: { "Tennis": 4, "Strength Training Only": 6, "Yoga": 2 }
-- sport_templates_selection: { "Tennis": "tennis-novak", "Strength Training Only": null }
