import { useAuth } from '../contexts/AuthContext';

/**
 * Hook to manage athlete level and feature flags
 * Returns athlete type and flags for showing/hiding features
 */
export const useAthleteLevel = () => {
  const { profile } = useAuth();
  
  const athleteType = profile?.athlete_type || 'casual';
  
  return {
    athleteType,
    
    // Athlete type checks
    isCasual: athleteType === 'casual',
    isFitness: athleteType === 'fitness',
    isGoalOriented: athleteType === 'goal',
    isCompetitive: athleteType === 'competitive',
    
    // Feature flags - what should be visible
    showAdvancedMetrics: ['goal', 'competitive'].includes(athleteType),
    showCompetitionTools: ['goal', 'competitive'].includes(athleteType),
    showPhases: ['goal', 'competitive'].includes(athleteType),
    showRecoveryTracking: athleteType === 'competitive',
    showBodyMetrics: ['goal', 'competitive'].includes(athleteType),
    showPRTracking: ['fitness', 'goal', 'competitive'].includes(athleteType),
    showDetailedAnalytics: athleteType === 'competitive',
  };
};
