import React, { useState, useEffect } from 'react';
import { NavBar } from './components/navigation/NavBar';
import { SplashScreen } from './components/views/SplashScreen';
import { HomeView } from './components/views/HomeView';
import { WorkoutsView } from './components/views/WorkoutsView';
import { CommunityView } from './components/views/CommunityView';
import { NutritionView } from './components/views/NutritionView';
import { ProfileView } from './components/views/ProfileView';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { WorkoutLogModal } from './components/modals/WorkoutLogModal';
import { AuthScreen } from './components/auth/AuthScreen';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { workoutSchedule } from './data/mockData';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useNutritionState } from './hooks/useNutritionState';
import { supabase } from './lib/supabase';
import { ProUpgradeModal } from './components/modals/ProUpgradeModal';
import { generateWeeklySchedule } from './utils/templateGenerator';
import { strengthTemplates } from './data/sportTemplates';
import './utils/storage';

// Dev-only bypass: mirrors the flag in AuthContext.jsx. When VITE_SKIP_AUTH=true,
// skip onboarding too and drop straight into the Home view with sensible defaults.
const SKIP_AUTH = import.meta.env.VITE_SKIP_AUTH === 'true';

const AppContent = () => {
  const { user, loading: authLoading, profile, refreshProfile } = useAuth();
  const { dailyLogs, nutritionGoals } = useNutritionState();
  const [daySchedule] = useLocalStorage('day-schedule', {});
  const [currentView, setCurrentView] = useLocalStorage('current-view', 'splash');
  const [scheduleGenerated, setScheduleGenerated] = useState(false);
  const [userData, setUserData] = useLocalStorage('user-data', {
    name: '',
    age: '',
    sex: ''
  });
  const [selectedSport, setSelectedSport] = useLocalStorage('selected-sport', '');
  const [selectedSports, setSelectedSports] = useLocalStorage('selected-sports', []);
  const [timeCommitments, setTimeCommitments] = useLocalStorage('time-commitments', {});
  const [sportTemplatesSelection, setSportTemplatesSelection] = useLocalStorage('sport-templates-selection', {});
  const [athleteType, setAthleteType] = useLocalStorage('athlete-type', 'casual');
  const [sportTemplate, setSportTemplate] = useLocalStorage('sport-template', '');
  const [strengthTemplate, setStrengthTemplate] = useLocalStorage('strength-template', '');
  const [goals, setGoals] = useLocalStorage('goals', []);
  const [upcomingEvents, setUpcomingEvents] = useLocalStorage('upcoming-events', []);
  const [injuryHistory, setInjuryHistory] = useLocalStorage('injury-history', []);
  const [hasInjury, setHasInjury] = useLocalStorage('has-injury', false);
  const [injuryDetails, setInjuryDetails] = useLocalStorage('injury-details', '');

  const [calendarSetup, setCalendarSetup] = useLocalStorage('calendar-setup', '');
  const [showWorkoutLog, setShowWorkoutLog] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [showProModal, setShowProModal] = useState(false);
  const [hasSeenProPrompt, setHasSeenProPrompt] = useLocalStorage('has-seen-pro-prompt', false);

  // Clear localStorage for new users on first login
  useEffect(() => {
    if (!user) return;

    const lastUserId = localStorage.getItem('last-user-id');
    
    if (lastUserId !== user.id) {
      console.log('New user detected, clearing old localStorage data');
      const keysToRemove = [
        'current-view',
        'user-data',
        'selected-sport',
        'selected-sports',
        'time-commitments',
        'sport-templates-selection',
        'athlete-type',
        'sport-template',
        'strength-template',
        'goals',
        'has-injury',
        'injury-details',
        'workout-templates',
        'day-schedule',
        'calendar-setup',
        'upcoming-events',
        'injury-history'
      ];
      
      keysToRemove.forEach(key => localStorage.removeItem(key));
      localStorage.setItem('last-user-id', user.id);
      
      // Reset state
      setCurrentView('splash');
      setUserData({ name: '', age: '', sex: '' });
      setSelectedSport('');
      setSelectedSports([]);
      setTimeCommitments({});
      setSportTemplatesSelection({});
      setAthleteType('casual');
      setSportTemplate('');
      setStrengthTemplate('');
      setGoals([]);
      setUpcomingEvents([]);
      setInjuryHistory([]);
      setCalendarSetup('');
      setHasCompletedOnboarding(false);
    }
  }, [user?.id]);

  // Load profile when user changes
  useEffect(() => {
    if (!user) {
      setHasCompletedOnboarding(false);
      return;
    }

    const loadProfile = async () => {
      setProfileLoading(true);
      try {
        // Dev bypass: skip Supabase entirely and go straight to Home with defaults
        if (SKIP_AUTH) {
          setUserData({ name: 'Dhwani', age: '', sex: '' });
          setSelectedSport('Strength Training');
          setSelectedSports(['Strength Training', 'Squash']);
          setAthleteType('dedicated');
          setHasCompletedOnboarding(true);
          if (currentView === 'splash' || currentView === 'onboarding') {
            setCurrentView('home');
          }
          setProfileLoading(false);
          return;
        }

        // First try to get from context
        if (profile && profile.has_completed_onboarding) {
          setUserData({
            name: profile.name || '',
            age: profile.age || '',
            sex: profile.sex || ''
          });
          setSelectedSport(profile.selected_sport || '');
          setSelectedSports(profile.selected_sports || []);
          setTimeCommitments(profile.time_commitments || {});
          setSportTemplatesSelection(profile.sport_templates_selection || {});
          setAthleteType(profile.athlete_type || 'casual');
          setSportTemplate(profile.sport_template || '');
          setStrengthTemplate(profile.strength_template || '');
          setGoals(profile.goals || []);
          setUpcomingEvents(profile.upcoming_events || []);
          setInjuryHistory(profile.injury_history || []);
          setCalendarSetup(profile.calendar_setup || '');
          setHasCompletedOnboarding(true);
          // Automatically go to home if we have a completed profile
          if (currentView === 'splash' || currentView === 'onboarding') {
            setCurrentView('home');
          }
        } else {
          // Fallback to direct query
          const { data: profileData, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .maybeSingle();

          if (!error && profileData && profileData.has_completed_onboarding) {
            setUserData({
              name: profileData.name || '',
              age: profileData.age || '',
              sex: profileData.sex || ''
            });
            setSelectedSport(profileData.selected_sport || '');
            setSelectedSports(profileData.selected_sports || []);
            setTimeCommitments(profileData.time_commitments || {});
            setSportTemplatesSelection(profileData.sport_templates_selection || {});
            setAthleteType(profileData.athlete_type || 'casual');
            setSportTemplate(profileData.sport_template || '');
            setStrengthTemplate(profileData.strength_template || '');
            setGoals(profileData.goals || []);
            setUpcomingEvents(profileData.upcoming_events || []);
            setInjuryHistory(profileData.injury_history || []);
            setCalendarSetup(profileData.calendar_setup || '');
            setHasCompletedOnboarding(true);
            // Automatically go to home if we have a completed profile
            if (currentView === 'splash' || currentView === 'onboarding') {
              setCurrentView('home');
            }
          } else {
            setHasCompletedOnboarding(false);
            // If no profile, go to onboarding
            if (currentView === 'splash') {
              setCurrentView('onboarding');
            }
          }
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        setHasCompletedOnboarding(false);
        // If error, go to onboarding
        if (currentView === 'splash') {
          setCurrentView('onboarding');
        }
      } finally {
        setProfileLoading(false);
      }
    };

    loadProfile();
  }, [user?.id, profile]);

  const handleGetStarted = () => {
    if (user) {
      if (hasCompletedOnboarding) {
        setCurrentView('home');
      } else {
        setCurrentView('onboarding');
      }
    } else {
      setShowAuth(true);
    }
  };

  const handleAuthSuccess = () => {
    console.log('Auth success, closing auth screen');
    setShowAuth(false);
    // Don't manually set view here - let the profile loading effect handle it
  };

  const handleOnboardingComplete = async (profileData) => {
    // Update local state
    setUserData({
      name: profileData.name,
      age: profileData.age,
      sex: profileData.sex
    });
    setSelectedSport(profileData.selectedSports?.[0] || '');
    setSelectedSports(profileData.selectedSports);
    setTimeCommitments(profileData.timeCommitments);
    setSportTemplatesSelection(profileData.sportTemplatesSelection);
    setAthleteType(profileData.athleteType);
    setSportTemplate(profileData.sportTemplatesSelection?.[profileData.selectedSports?.[0]] || '');
    setStrengthTemplate(profileData.strengthTemplate);
    setGoals(profileData.goals);
    setUpcomingEvents(profileData.upcomingEvents);
    setInjuryHistory(profileData.injuryHistory);
    setCalendarSetup(profileData.calendarSetup);
    setHasCompletedOnboarding(true);

    // CLEAR OLD CALENDAR DATA - Only keep workouts for selected sports
    const currentSchedule = localStorage.getItem('day-schedule');
    if (currentSchedule) {
      try {
        const existingSchedule = JSON.parse(currentSchedule);
        const cleanedSchedule = {};
        
        // Filter workouts to only include selected sports
        Object.keys(existingSchedule).forEach(dateKey => {
          const workouts = existingSchedule[dateKey];
          const filteredWorkouts = workouts.filter(workout => {
            // Keep workout if its sport is in selectedSports
            if (workout.sport && profileData.selectedSports.includes(workout.sport)) {
              return true;
            }
            // Also check by type for backwards compatibility
            if (workout.type === 'Strength' && profileData.selectedSports.includes('Strength Training')) {
              return true;
            }
            return false;
          });
          
          // Only add date if it has workouts
          if (filteredWorkouts.length > 0) {
            cleanedSchedule[dateKey] = filteredWorkouts;
          }
        });
        
        localStorage.setItem('day-schedule', JSON.stringify(cleanedSchedule));
        console.log('✅ Cleaned old workouts from calendar');
      } catch (error) {
        console.error('Error cleaning calendar:', error);
      }
    }

    // Generate and apply workout schedule if user chose auto-generate
    if (profileData.calendarSetup === 'auto') {
      const generatedSchedule = generateWeeklySchedule({
        selectedSports: profileData.selectedSports,
        timeCommitments: profileData.timeCommitments,
        sportTemplatesSelection: profileData.sportTemplatesSelection,
        strengthTemplate: profileData.strengthTemplate,
        athleteType: profileData.athleteType
      });
      
      // Merge with existing schedule
      const currentSchedule = localStorage.getItem('day-schedule');
      const existingSchedule = currentSchedule ? JSON.parse(currentSchedule) : {};
      const mergedSchedule = { ...existingSchedule, ...generatedSchedule };
      localStorage.setItem('day-schedule', JSON.stringify(mergedSchedule));
      
      console.log('✅ Auto-generated weekly schedule applied to calendar');
      setScheduleGenerated(true);
    }
    
    // Removed automatic Pro modal after onboarding
    
    // Save to database if user is logged in
    if (user) {
      try {
        const { error } = await supabase
          .from('profiles')
          .upsert({
            id: user.id,
            name: profileData.name,
            age: profileData.age ? parseInt(profileData.age) : null,
            sex: profileData.sex,
            selected_sport: profileData.selectedSports?.[0] || '',
            selected_sports: profileData.selectedSports || [],
            time_commitments: profileData.timeCommitments || {},
            sport_templates_selection: profileData.sportTemplatesSelection || {},
            athlete_type: profileData.athleteType || 'casual',
            sport_template: profileData.sportTemplatesSelection?.[profileData.selectedSports?.[0]] || '',
            strength_template: profileData.strengthTemplate || '',
            goals: profileData.goals || [],
            upcoming_events: profileData.upcomingEvents || [],
            injury_history: profileData.injuryHistory || [],
            calendar_setup: profileData.calendarSetup || '',
            has_completed_onboarding: true,
            updated_at: new Date().toISOString()
          });
        
        if (error) {
          console.error('Error saving profile:', error);
        } else {
          // Refresh profile in context
          await refreshProfile();
        }
      } catch (error) {
        console.error('Error saving profile:', error);
      }
    }
    
    setCurrentView('home');
  };

  const handleWorkoutComplete = () => {
    setShowWorkoutLog(false);
    setSelectedWorkout(null);
  };

  // Loading state while checking auth
  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-neutral-200 rounded-2xl mx-auto flex items-center justify-center mb-4 animate-pulse">
            <span className="text-3xl">🎯</span>
          </div>
          <p className="text-neutral-500 font-light">Loading...</p>
        </div>
      </div>
    );
  }

  // Show auth screen if explicitly requested
  if (showAuth) {
    return (
      <AuthScreen 
        onSuccess={handleAuthSuccess}
        onSkip={() => {
          setShowAuth(false);
          setCurrentView('splash');
        }}
      />
    );
  }

  // Show splash screen for non-authenticated users
  if (!user) {
    return <SplashScreen onGetStarted={handleGetStarted} />;
  }

  // Show onboarding if user hasn't completed it
  if (!hasCompletedOnboarding) {
    return (
      <OnboardingFlow
        userData={userData}
        setUserData={setUserData}
        selectedSport={selectedSport}
        setSelectedSport={setSelectedSport}
        selectedSports={selectedSports}
        setSelectedSports={setSelectedSports}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  // Main app content
  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {scheduleGenerated && currentView === 'home' && (
          <div className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-5 animate-fadeIn">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xl">✓</span>
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-green-900 mb-1">Your Schedule is Ready!</h3>
                <p className="text-sm text-green-800 font-light">
                  We've automatically created a personalized training schedule based on your selected activities and time commitments.
                  Check out "Today's Workouts" below to get started!
                </p>
              </div>
              <button
                onClick={() => setScheduleGenerated(false)}
                className="text-green-600 hover:text-green-800 transition-colors"
              >
                ×
              </button>
            </div>
          </div>
        )}
        {currentView === 'home' && (
          <HomeView
            userData={userData}
            hasInjury={hasInjury}
            injuryDetails={injuryDetails}
            workoutSchedule={workoutSchedule}
            daySchedule={daySchedule}
            dailyLogs={dailyLogs}
            nutritionGoals={nutritionGoals}
            setSelectedWorkout={setSelectedWorkout}
            setShowWorkoutLog={setShowWorkoutLog}
          />
        )}
        {currentView === 'workouts' && (
          <WorkoutsView
            workoutSchedule={workoutSchedule}
            selectedSport={selectedSport}
          />
        )}
        {currentView === 'community' && <CommunityView />}
        {currentView === 'nutrition' && <NutritionView onShowProModal={() => setShowProModal(true)} />}
      </div>

      <ProUpgradeModal 
        isOpen={showProModal} 
        onClose={() => setShowProModal(false)}
        onUpgrade={() => {
          // TODO: Implement upgrade flow
          alert('Upgrade flow coming soon!');
          setShowProModal(false);
        }}
      />

      {showWorkoutLog && selectedWorkout && (
        <WorkoutLogModal
          workout={selectedWorkout}
          selectedSport={selectedSport}
          onClose={() => setShowWorkoutLog(false)}
          onComplete={handleWorkoutComplete}
        />
      )}

      {showProfile && (
        <ProfileView
          userData={userData}
          setUserData={setUserData}
          selectedSport={selectedSport}
          setSelectedSport={setSelectedSport}
          strengthTemplate={strengthTemplate}
          setStrengthTemplate={setStrengthTemplate}
          goals={goals}
          setGoals={setGoals}
          onClose={() => setShowProfile(false)}
        />
      )}

      <NavBar 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        onProfileClick={() => setShowProfile(true)} 
      />
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
