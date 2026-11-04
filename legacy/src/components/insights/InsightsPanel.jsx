import React from 'react';
import {
  generateSmartRecommendation,
  analyzeRecoveryState,
  analyzeWorkoutAdherence,
  analyzeTrainingLoad,
  analyzeNutrition,
  getOptimalNextWorkout,
  getWeeklySummary
} from '../../utils/recommendationEngine';

export const InsightsPanel = ({ daySchedule, dailyLogs, nutritionGoals }) => {
  // Generate all insights
  const mainRecommendation = generateSmartRecommendation(daySchedule, dailyLogs, nutritionGoals);
  const recovery = analyzeRecoveryState(daySchedule);
  const adherence = analyzeWorkoutAdherence(daySchedule);
  const trainingLoad = analyzeTrainingLoad(daySchedule);
  const nutrition = analyzeNutrition(dailyLogs, nutritionGoals);
  const nextWorkout = getOptimalNextWorkout(daySchedule, dailyLogs, nutritionGoals);
  const weeklySummary = getWeeklySummary(daySchedule, dailyLogs, nutritionGoals);

  // Check if user has any data
  const hasData = adherence.total > 0 || (dailyLogs && Object.keys(dailyLogs).length > 0);

  // Getting Started Guide for new users
  if (!hasData) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-neutral-100 mb-8">
        <div className="text-center max-w-2xl mx-auto">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-3xl mx-auto mb-6 flex items-center justify-center transform -rotate-6">
            <span className="text-4xl">🧠</span>
          </div>
          <h2 className="text-2xl font-semibold text-neutral-900 mb-3">
            AI-Powered Insights Coming Soon
          </h2>
          <p className="text-neutral-600 mb-6 text-lg">
            Start logging your workouts and nutrition to unlock personalized recommendations 
            based on your recovery, training load, and performance patterns.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
            <div className="bg-neutral-50 rounded-xl p-4">
              <div className="text-2xl mb-2">💪</div>
              <h3 className="font-medium text-neutral-900 mb-1">Log Workouts</h3>
              <p className="text-sm text-neutral-600">
                Complete workouts and rate your energy & mood
              </p>
            </div>
            <div className="bg-neutral-50 rounded-xl p-4">
              <div className="text-2xl mb-2">🥗</div>
              <h3 className="font-medium text-neutral-900 mb-1">Track Nutrition</h3>
              <p className="text-sm text-neutral-600">
                Log your meals to monitor calorie and protein intake
              </p>
            </div>
            <div className="bg-neutral-50 rounded-xl p-4">
              <div className="text-2xl mb-2">📊</div>
              <h3 className="font-medium text-neutral-900 mb-1">Get Insights</h3>
              <p className="text-sm text-neutral-600">
                Receive AI-powered recommendations to maximize performance
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Color mapping
  const colorClasses = {
    green: 'bg-green-50 border-green-200 text-green-900',
    blue: 'bg-blue-50 border-blue-200 text-blue-900',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-900',
    orange: 'bg-orange-50 border-orange-200 text-orange-900',
    red: 'bg-red-50 border-red-200 text-red-900'
  };

  const recoveryColor = {
    optimal: 'text-green-600',
    good: 'text-blue-600',
    moderate: 'text-yellow-600',
    fatigued: 'text-red-600',
    unknown: 'text-neutral-400'
  };

  const recoveryEmoji = {
    optimal: '🟢',
    good: '🔵',
    moderate: '🟡',
    fatigued: '🔴',
    unknown: '⚪'
  };

  return (
    <div className="space-y-6 mb-8">
      {/* Main AI Recommendation */}
      <div className={`rounded-2xl p-6 border-2 ${colorClasses[mainRecommendation.color]}`}>
        <div className="flex items-start gap-4">
          <div className="text-4xl flex-shrink-0">{mainRecommendation.icon}</div>
          <div className="flex-1">
            <h3 className="text-xl font-semibold mb-2">{mainRecommendation.title}</h3>
            <p className="text-sm mb-3 opacity-90">{mainRecommendation.message}</p>
            <div className="flex items-center gap-2 text-sm font-medium">
              <span>→</span>
              <span>{mainRecommendation.action}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Recovery State */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-neutral-100">
          <div className="text-xs font-medium text-neutral-500 uppercase tracking-wide mb-2">
            Recovery
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">{recoveryEmoji[recovery.state]}</span>
            <span className={`text-lg font-semibold capitalize ${recoveryColor[recovery.state]}`}>
              {recovery.state}
            </span>
          </div>
          {recovery.avgEnergy !== null && (
            <div className="text-xs text-neutral-500 mt-2">
              Energy: {recovery.avgEnergy.toFixed(1)}/5 • Mood: {recovery.avgMood.toFixed(1)}/5
            </div>
          )}
        </div>

        {/* Adherence */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-neutral-100">
          <div className="text-xs font-medium text-neutral-500 uppercase tracking-wide mb-2">
            Adherence
          </div>
          <div className="text-2xl font-bold text-neutral-900">
            {adherence.total > 0 ? Math.round(adherence.rate) : '—'}%
          </div>
          <div className="text-xs text-neutral-500 mt-2">
            {adherence.completed} of {adherence.total} workouts
          </div>
        </div>

        {/* Training Load */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-neutral-100">
          <div className="text-xs font-medium text-neutral-500 uppercase tracking-wide mb-2">
            Training Load
          </div>
          <div className="flex items-center gap-2">
            {trainingLoad.trend === 'ramping_up' && (
              <>
                <span className="text-2xl">📈</span>
                <span className="text-lg font-semibold text-orange-600">+{Math.round(trainingLoad.changePercent)}%</span>
              </>
            )}
            {trainingLoad.trend === 'deloading' && (
              <>
                <span className="text-2xl">📉</span>
                <span className="text-lg font-semibold text-blue-600">{Math.round(trainingLoad.changePercent)}%</span>
              </>
            )}
            {trainingLoad.trend === 'stable' && (
              <>
                <span className="text-2xl">➡️</span>
                <span className="text-lg font-semibold text-neutral-600">Stable</span>
              </>
            )}
          </div>
          <div className="text-xs text-neutral-500 mt-2">
            vs. last week
          </div>
        </div>

        {/* Nutrition */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-neutral-100">
          <div className="text-xs font-medium text-neutral-500 uppercase tracking-wide mb-2">
            Nutrition
          </div>
          {nutrition.daysLogged > 0 ? (
            <>
              <div className="text-2xl font-bold text-neutral-900">
                {Math.round(nutrition.proteinAdherence)}%
              </div>
              <div className="text-xs text-neutral-500 mt-2">
                Protein adherence
              </div>
            </>
          ) : (
            <>
              <div className="text-2xl font-bold text-neutral-400">—</div>
              <div className="text-xs text-neutral-500 mt-2">
                No data logged
              </div>
            </>
          )}
        </div>
      </div>

      {/* Next Workout Recommendation */}
      {adherence.total > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-1">
                Next Workout Guidance
              </h3>
              <p className="text-sm text-neutral-600">{nextWorkout.message}</p>
            </div>
            <div className="bg-neutral-100 px-3 py-1 rounded-lg text-sm font-medium text-neutral-700">
              {nextWorkout.intensity}
            </div>
          </div>
          <div className="space-y-2">
            {nextWorkout.adjustments.map((adjustment, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm text-neutral-700">
                <span className="text-neutral-400 mt-0.5">•</span>
                <span>{adjustment}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weekly Summary */}
      {adherence.total > 0 && (
        <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 rounded-xl p-6 text-white">
          <h3 className="text-lg font-semibold mb-4">This Week's Summary</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <div className="text-2xl font-bold">{weeklySummary.workoutsCompleted}</div>
              <div className="text-xs text-neutral-400 mt-1">Workouts Completed</div>
            </div>
            {weeklySummary.avgEnergy && (
              <div>
                <div className="text-2xl font-bold">{weeklySummary.avgEnergy.toFixed(1)}/5</div>
                <div className="text-xs text-neutral-400 mt-1">Avg Energy</div>
              </div>
            )}
            {nutrition.daysLogged > 0 && (
              <div>
                <div className="text-2xl font-bold">{Math.round(weeklySummary.proteinAdherence)}%</div>
                <div className="text-xs text-neutral-400 mt-1">Protein Goal</div>
              </div>
            )}
            <div>
              <div className="text-2xl font-bold capitalize">{weeklySummary.recoveryState}</div>
              <div className="text-xs text-neutral-400 mt-1">Recovery State</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
