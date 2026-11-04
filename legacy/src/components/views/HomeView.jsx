import React, { useState, useMemo } from 'react';
import { 
  Calendar, Dumbbell, TrendingUp, Award, Target, Flame, 
  Clock, CheckCircle, Play, ChevronRight, Sparkles, Heart,
  Trophy, Zap, Activity
} from 'lucide-react';
import { InsightsPanel } from '../insights/InsightsPanel';
import { CompetitionCountdown } from '../competitive/CompetitionCountdown';
import { WeightTracker } from '../competitive/WeightTracker';
import { PRTracker } from '../competitive/PRTracker';
import { RecoveryTracker } from '../competitive/RecoveryTracker';
import { NutritionPerformanceCard } from '../nutrition/NutritionPerformanceCard';
import { CyclePhaseWidget } from './CyclePhaseWidget';
import { useAthleteLevel } from '../../hooks/useAthleteLevel';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalStorage } from '../../hooks/useLocalStorage';

export const HomeView = ({ 
  userData, 
  hasInjury, 
  injuryDetails, 
  workoutSchedule,
  setSelectedWorkout,
  setShowWorkoutLog,
  daySchedule,
  dailyLogs,
  nutritionGoals
}) => {
  const { showCompetitionTools, showBodyMetrics, showPRTracking, showRecoveryTracking, showAdvancedMetrics } = useAthleteLevel();
  const { profile } = useAuth();
  const [selectedView, setSelectedView] = useState('overview'); // 'overview', 'analytics'
  const [showCycleTracker, setShowCycleTracker] = useState(false);
  const [cycleData] = useLocalStorage('cycle-tracking', {
    trackingEnabled: false,
    lastPeriodDate: '',
    cycleLength: 28
  });

  // Calculate today's workouts
  const todayWorkouts = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return daySchedule[today] || [];
  }, [daySchedule]);

  // Calculate this week's stats
  const weekStats = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    });

    return last7Days.reduce((acc, dateKey) => {
      const workouts = daySchedule[dateKey] || [];
      const completed = workouts.filter(w => w.status === 'completed');
      
      completed.forEach(w => {
        acc.completed++;
        acc.totalMinutes += 45; // Estimate 45 min per workout
        
        if (w.completedData) {
          acc.energySum += w.completedData.energy || 0;
          acc.energyCount++;
        }
      });
      
      acc.planned += workouts.length;
      
      return acc;
    }, { 
      planned: 0, 
      completed: 0, 
      totalMinutes: 0, 
      energySum: 0, 
      energyCount: 0 
    });
  }, [daySchedule]);

  // Calculate this month's stats
  const monthStats = useMemo(() => {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    const today = new Date();
    
    let total = 0;
    let completed = 0;
    let currentDate = new Date(startOfMonth);
    
    while (currentDate <= today) {
      const dateKey = currentDate.toISOString().split('T')[0];
      const workouts = daySchedule[dateKey] || [];
      total += workouts.length;
      completed += workouts.filter(w => w.status === 'completed').length;
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return { total, completed };
  }, [daySchedule]);

  // Get upcoming events from profile
  const upcomingEvents = profile?.upcoming_events || [];
  const nextEvent = upcomingEvents[0];

  // Calculate streak
  const currentStreak = useMemo(() => {
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];
      const workouts = daySchedule[dateKey] || [];
      const hasCompleted = workouts.some(w => w.status === 'completed');
      
      if (hasCompleted) {
        streak++;
      } else if (i > 0) {
        break; // Stop counting if we hit a day without workouts
      }
    }
    
    return streak;
  }, [daySchedule]);

  const adherenceRate = weekStats.planned > 0 
    ? Math.round((weekStats.completed / weekStats.planned) * 100) 
    : 0;

  const avgEnergy = weekStats.energyCount > 0 
    ? (weekStats.energySum / weekStats.energyCount).toFixed(1) 
    : null;

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-light mb-2">
          {greeting()}, {userData.name || 'Athlete'}
        </h1>
        <p className="text-neutral-500 font-light">
          {todayWorkouts.length > 0 
            ? `${todayWorkouts.filter(w => w.status === 'completed').length} of ${todayWorkouts.length} workouts completed today`
            : 'No workouts scheduled for today'
          }
        </p>
      </div>

      {/* Competition Countdown */}
      {showCompetitionTools && nextEvent && (
        <div className="mb-6">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Trophy size={20} />
                  <span className="text-sm font-light opacity-90">Next Event</span>
                </div>
                <h3 className="text-2xl font-light mb-1">{nextEvent.name}</h3>
                <p className="text-sm opacity-80">
                  {new Date(nextEvent.date).toLocaleDateString('en-US', { 
                    month: 'long', 
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-light mb-1">
                  {Math.ceil((new Date(nextEvent.date) - new Date()) / (1000 * 60 * 60 * 24))}
                </div>
                <div className="text-xs opacity-80">days left</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cycle Tracking Widget - Female Users Only */}
      {userData.sex === 'Female' && cycleData.trackingEnabled && (
        <div className="mb-6">
          <CyclePhaseWidget 
            cycleData={cycleData} 
            onOpenTracker={() => setShowCycleTracker(true)}
          />
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {/* Workout Streak */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <Flame className="text-orange-500" size={24} />
            <span className="text-xs text-neutral-500 font-light">Streak</span>
          </div>
          <p className="text-3xl font-light mb-1">{currentStreak}</p>
          <p className="text-xs text-neutral-500 font-light">days</p>
        </div>

        {/* Weekly Adherence */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <Target className="text-green-500" size={24} />
            <span className="text-xs text-neutral-500 font-light">Adherence</span>
          </div>
          <p className="text-3xl font-light mb-1">{adherenceRate}%</p>
          <p className="text-xs text-neutral-500 font-light">this week</p>
        </div>

        {/* Total Minutes */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <Clock className="text-blue-500" size={24} />
            <span className="text-xs text-neutral-500 font-light">Volume</span>
          </div>
          <p className="text-3xl font-light mb-1">{weekStats.totalMinutes}</p>
          <p className="text-xs text-neutral-500 font-light">min this week</p>
        </div>

        {/* Avg Energy */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <Zap className="text-yellow-500" size={24} />
            <span className="text-xs text-neutral-500 font-light">Energy</span>
          </div>
          <p className="text-3xl font-light mb-1">{avgEnergy || '—'}</p>
          <p className="text-xs text-neutral-500 font-light">avg score</p>
        </div>
      </div>

      {/* Today's Workouts */}
      {todayWorkouts.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-light flex items-center gap-2">
              <Calendar size={20} className="text-neutral-400" />
              Today's Workouts
            </h2>
          </div>
          
          <div className="space-y-3">
            {todayWorkouts.map((workout, idx) => (
              <div
                key={idx}
                onClick={() => {
                  if (workout.status !== 'completed') {
                    setSelectedWorkout(workout);
                    setShowWorkoutLog(true);
                  }
                }}
                className={`bg-white border rounded-xl p-5 transition-all ${
                  workout.status === 'completed'
                    ? 'border-green-200 bg-green-50'
                    : 'border-neutral-200 hover:shadow-md cursor-pointer'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {workout.status === 'completed' ? (
                        <CheckCircle size={20} className="text-green-600" />
                      ) : (
                        <Play size={20} className="text-neutral-400" />
                      )}
                      <h3 className="font-medium text-neutral-900">{workout.name}</h3>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-neutral-600">
                      <span className="flex items-center gap-1">
                        <Dumbbell size={14} />
                        {workout.type}
                      </span>
                      <span className="flex items-center gap-1">
                        <Activity size={14} />
                        {workout.intensity}
                      </span>
                      {workout.exercises && (
                        <span className="text-neutral-500">
                          {workout.exercises.length} exercises
                        </span>
                      )}
                    </div>
                  </div>
                  {workout.status !== 'completed' && (
                    <ChevronRight size={20} className="text-neutral-400" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recovery Tracker */}
      {showRecoveryTracking && <RecoveryTracker />}

      {/* Weight Tracker */}
      {showBodyMetrics && <WeightTracker />}

      {/* Nutrition Performance */}
      {showAdvancedMetrics && todayWorkouts.length > 0 && (
        <NutritionPerformanceCard workout={todayWorkouts[0]} />
      )}

      {/* PR Tracker */}
      {showPRTracking && <PRTracker />}

      {/* AI Insights */}
      {weekStats.completed > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={20} className="text-purple-600" />
            <h2 className="text-xl font-light">AI Insights</h2>
          </div>
          
          <InsightsPanel
            userData={userData}
            daySchedule={daySchedule}
            dailyLogs={dailyLogs}
            nutritionGoals={nutritionGoals}
            onActionClick={() => {}}
          />
        </div>
      )}

      {/* Monthly Progress */}
      <div className="bg-white border border-neutral-200 rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-light text-lg flex items-center gap-2">
            <TrendingUp size={20} className="text-neutral-400" />
            This Month
          </h3>
          <span className="text-sm text-neutral-500 font-light">
            {new Date().toLocaleDateString('en-US', { month: 'long' })}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-3xl font-light mb-1">{monthStats.completed}</p>
            <p className="text-sm text-neutral-500 font-light">Workouts completed</p>
          </div>
          <div>
            <p className="text-3xl font-light mb-1">
              {monthStats.total > 0 ? Math.round((monthStats.completed / monthStats.total) * 100) : 0}%
            </p>
            <p className="text-sm text-neutral-500 font-light">Completion rate</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-neutral-100 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all"
            style={{ 
              width: `${monthStats.total > 0 ? (monthStats.completed / monthStats.total) * 100 : 0}%` 
            }}
          />
        </div>
      </div>

      {/* Quick Actions */}
      {weekStats.completed === 0 && (
        <div className="bg-gradient-to-br from-neutral-50 to-neutral-100 border border-neutral-200 rounded-xl p-6">
          <h3 className="font-light mb-4 text-lg">Get Started</h3>
          <div className="grid gap-3">
            <button
              onClick={() => window.location.hash = 'workouts'}
              className="flex items-center justify-between p-4 bg-white border border-neutral-200 rounded-lg hover:shadow-md transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar size={20} className="text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-neutral-900">Schedule Workouts</p>
                  <p className="text-sm text-neutral-500 font-light">Plan your training week</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-neutral-400" />
            </button>

            <button
              onClick={() => window.location.hash = 'workouts'}
              className="flex items-center justify-between p-4 bg-white border border-neutral-200 rounded-lg hover:shadow-md transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Dumbbell size={20} className="text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-neutral-900">Browse Templates</p>
                  <p className="text-sm text-neutral-500 font-light">Find the perfect workout</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-neutral-400" />
            </button>

            <button
              onClick={() => window.location.hash = 'nutrition'}
              className="flex items-center justify-between p-4 bg-white border border-neutral-200 rounded-lg hover:shadow-md transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Heart size={20} className="text-orange-600" />
                </div>
                <div>
                  <p className="font-medium text-neutral-900">Track Nutrition</p>
                  <p className="text-sm text-neutral-500 font-light">Fuel your performance</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-neutral-400" />
            </button>
          </div>
        </div>
      )}

      {/* Motivational Quote */}
      {currentStreak > 0 && (
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-6 mt-6">
          <div className="flex items-start gap-3">
            <Award size={24} className="text-purple-600 flex-shrink-0" />
            <div>
              <p className="font-light text-purple-900 mb-1">
                {currentStreak >= 7 
                  ? "🔥 On fire! You're crushing it this week!"
                  : currentStreak >= 3
                  ? "💪 Keep the momentum going!"
                  : "⭐ Great start! Consistency is key."
                }
              </p>
              <p className="text-sm text-purple-700 font-light">
                {currentStreak} day streak - every workout counts!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
