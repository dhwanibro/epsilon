-- Add has_completed_onboarding field to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS has_completed_onboarding BOOLEAN DEFAULT FALSE;

-- Update existing profiles with name to mark them as completed
UPDATE profiles 
SET has_completed_onboarding = TRUE 
WHERE name IS NOT NULL AND name != '';

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_profiles_onboarding ON profiles(has_completed_onboarding);
