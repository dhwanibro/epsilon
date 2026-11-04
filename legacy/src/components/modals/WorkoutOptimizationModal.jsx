import React, { useState } from 'react';
import { X, Activity, TrendingUp, TrendingDown, AlertCircle, CheckCircle } from 'lucide-react';

export const WorkoutOptimizationModal = ({ 
  isOpen, 
  onClose, 
  onAccept, 
  onDecline,
  workout,
  cycleModifications,
  nutritionModifications 
}) => {
  const [selectedTab, setSelectedTab] = useState('overview');

  if (!isOpen) return null;

  const hasCycleAdjustments = cycleModifications?.shouldAdjust && cycleModifications?.suggestions?.length > 0;
  const hasNutritionAdjustments = nutritionModifications?.shouldAdjust && nutritionModifications?.suggestions?.length > 0;
  
  const totalIntensityChange = (cycleModifications?.intensityModifier || 0) + (nutritionModifications?.intensityAdjustment || 0);
  const shouldReduce = totalIntensityChange < -5;
  const shouldIncrease = totalIntensityChange > 5;

  const getIntensityIcon = () => {
    if (shouldIncrease) return <TrendingUp className="text-green-600" size={20} />;
    if (shouldReduce) return <TrendingDown className="text-orange-600" size={20} />;
    return <Activity className="text-blue-600" size={20} />;
  };

  const getIntensityColor = () => {
    if (shouldIncrease) return 'from-green-50 to-emerald-50 border-green-200';
    if (shouldReduce) return 'from-orange-50 to-red-50 border-orange-200';
    return 'from-blue-50 to-indigo-50 border-blue-200';
  };

  const getSummaryMessage = () => {
    if (shouldIncrease) {
      return 'Your body is primed for a great workout! Consider pushing harder today.';
    }
    if (shouldReduce) {
      return 'Your body may benefit from reduced intensity today. Adjust to optimize recovery.';
    }
    return 'Standard workout intensity recommended based on your current status.';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black bg-opacity-50"></div>
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full relative max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-neutral-200">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 bg-gradient-to-br ${getIntensityColor()} rounded-lg flex items-center justify-center`}>
              {getIntensityIcon()}
            </div>
            <div>
              <h3 className="text-xl font-light">Workout Optimization</h3>
              <p className="text-xs text-neutral-500 font-light mt-0.5">
                {workout.name} • {workout.type}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-neutral-200 px-6">
          <button
            onClick={() => setSelectedTab('overview')}
            className={`px-4 py-3 font-light text-sm transition-colors border-b-2 ${
              selectedTab === 'overview'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-700'
            }`}
          >
            Overview
          </button>
          {hasCycleAdjustments && (
            <button
              onClick={() => setSelectedTab('cycle')}
              className={`px-4 py-3 font-light text-sm transition-colors border-b-2 ${
                selectedTab === 'cycle'
                  ? 'border-neutral-900 text-neutral-900'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Cycle Insights
            </button>
          )}
          {hasNutritionAdjustments && (
            <button
              onClick={() => setSelectedTab('nutrition')}
              className={`px-4 py-3 font-light text-sm transition-colors border-b-2 ${
                selectedTab === 'nutrition'
                  ? 'border-neutral-900 text-neutral-900'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Nutrition Insights
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          
          {/* Overview Tab */}
          {selectedTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Summary Card */}
              <div className={`p-5 bg-gradient-to-br ${getIntensityColor()} border rounded-lg`}>
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <h4 className="font-medium text-neutral-900 mb-2">
                      {shouldIncrease && '🔥 Great conditions for training!'}
                      {shouldReduce && '⚠️ Consider adjusting intensity'}
                      {!shouldIncrease && !shouldReduce && '✓ Standard training conditions'}
                    </h4>
                    <p className="text-sm text-neutral-700 font-light">
                      {getSummaryMessage()}
                    </p>
                  </div>
                </div>
                
                {totalIntensityChange !== 0 && (
                  <div className="mt-4 pt-4 border-t border-neutral-200">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-light text-neutral-700">Suggested intensity adjustment</span>
                      <span className={`font-medium ${
                        totalIntensityChange > 0 ? 'text-green-700' : 'text-orange-700'
                      }`}>
                        {totalIntensityChange > 0 ? '+' : ''}{totalIntensityChange}%
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Contributing Factors */}
              <div>
                <h4 className="text-sm font-medium text-neutral-800 mb-3">Contributing Factors</h4>
                <div className="space-y-3">
                  
                  {hasCycleAdjustments && (
                    <div className="flex items-start gap-3 p-4 bg-pink-50 border border-pink-200 rounded-lg">
                      <div className="w-8 h-8 bg-pink-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-lg">{cycleModifications.currentPhase?.emoji || '🩸'}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm text-neutral-900 mb-1">
                          Menstrual Cycle: {cycleModifications.currentPhase?.description || 'Tracked'}
                        </p>
                        <p className="text-xs text-neutral-600 font-light">
                          {cycleModifications.rationale || 'Adjustments based on cycle phase'}
                        </p>
                        <button
                          onClick={() => setSelectedTab('cycle')}
                          className="text-xs text-pink-600 hover:text-pink-700 font-medium mt-2"
                        >
                          View details →
                        </button>
                      </div>
                    </div>
                  )}

                  {hasNutritionAdjustments && (
                    <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-lg">🍽️</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm text-neutral-900 mb-1">
                          Nutrition: {nutritionModifications.macroProfile?.description || 'Analyzed'}
                        </p>
                        <p className="text-xs text-neutral-600 font-light">
                          Recent macronutrient intake suggests adjustments
                        </p>
                        <button
                          onClick={() => setSelectedTab('nutrition')}
                          className="text-xs text-blue-600 hover:text-blue-700 font-medium mt-2"
                        >
                          View details →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Specific Workout Adjustments */}
              {(hasCycleAdjustments || hasNutritionAdjustments) && (
                <div>
                  <h4 className="text-sm font-medium text-neutral-800 mb-3">Recommended Adjustments</h4>
                  <div className="space-y-2">
                    {workout.type === 'Strength' && (
                      <>
                        <div className="flex items-start gap-2 text-sm">
                          <CheckCircle size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <span className="font-medium">Weights: </span>
                            <span className="font-light text-neutral-700">
                              {shouldIncrease ? 'Increase by 5-10%' : shouldReduce ? 'Reduce by 10-15%' : 'Maintain current loads'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 text-sm">
                          <CheckCircle size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <span className="font-medium">Volume: </span>
                            <span className="font-light text-neutral-700">
                              {shouldIncrease ? 'Add 1-2 extra sets' : shouldReduce ? 'Reduce reps by 10-20%' : 'Standard volume'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 text-sm">
                          <CheckCircle size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <span className="font-medium">Rest: </span>
                            <span className="font-light text-neutral-700">
                              {shouldReduce ? 'Extend rest by 30-60s' : 'Standard rest periods'}
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                    
                    {workout.type === 'Cardio' && (
                      <>
                        <div className="flex items-start gap-2 text-sm">
                          <CheckCircle size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <span className="font-medium">Intensity: </span>
                            <span className="font-light text-neutral-700">
                              {shouldIncrease ? 'Increase pace by 8-12%' : shouldReduce ? 'Reduce pace by 10-15%' : 'Maintain planned pace'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 text-sm">
                          <CheckCircle size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <span className="font-medium">Duration: </span>
                            <span className="font-light text-neutral-700">
                              {shouldIncrease ? 'Can extend by 15-20%' : shouldReduce ? 'Shorten by 20-25%' : 'Standard duration'}
                            </span>
                          </div>
                        </div>
                      </>
                    )}

                    {workout.type === 'HIIT' && (
                      <>
                        <div className="flex items-start gap-2 text-sm">
                          <CheckCircle size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <span className="font-medium">Work Intervals: </span>
                            <span className="font-light text-neutral-700">
                              {shouldIncrease ? 'Max effort (95-100%)' : shouldReduce ? 'Reduce to 80-85%' : 'Standard intensity'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 text-sm">
                          <CheckCircle size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <span className="font-medium">Volume: </span>
                            <span className="font-light text-neutral-700">
                              {shouldIncrease ? 'Add 2-3 intervals' : shouldReduce ? 'Reduce by 30-40%' : 'Standard intervals'}
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Cycle Tab */}
          {selectedTab === 'cycle' && hasCycleAdjustments && (
            <div className="space-y-6">
              
              {/* Phase Overview */}
              <div className="p-5 bg-pink-50 border border-pink-200 rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">{cycleModifications.emoji}</span>
                  <div>
                    <h4 className="font-medium text-neutral-900">
                      {cycleModifications.currentPhase?.description}
                    </h4>
                    <p className="text-xs text-neutral-600 font-light mt-1">
                      Day {cycleModifications.currentPhase?.cycleDay} • {cycleModifications.currentPhase?.hormoneProfile}
                    </p>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-pink-200">
                  <p className="text-sm text-neutral-700 font-light">
                    {cycleModifications.rationale}
                  </p>
                </div>
              </div>

              {/* Detailed Suggestions */}
              <div>
                <h4 className="text-sm font-medium text-neutral-800 mb-3">Phase-Specific Recommendations</h4>
                <div className="space-y-3">
                  {cycleModifications.suggestions?.slice(0, 6).map((suggestion, index) => (
                    <div key={index} className="p-4 bg-white border border-neutral-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-pink-100 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs font-medium text-pink-700">
                            {index + 1}
                          </span>
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm text-neutral-900 mb-1">
                            {suggestion.type?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </p>
                          <p className="text-sm text-neutral-700 font-light mb-2">
                            {suggestion.modification}
                          </p>
                          <p className="text-xs text-neutral-500 font-light">
                            {suggestion.reason}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recovery Recommendation */}
              {cycleModifications.recoveryRecommendation && (
                <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <p className="text-xs font-medium text-purple-900 mb-1">Recovery Recommendation</p>
                  <p className="text-sm text-purple-800 font-light">
                    {cycleModifications.recoveryRecommendation}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Nutrition Tab */}
          {selectedTab === 'nutrition' && hasNutritionAdjustments && (
            <div className="space-y-6">
              
              {/* Macro Profile */}
              <div className="p-5 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-neutral-900 mb-2">
                  {nutritionModifications.macroProfile?.description}
                </h4>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <p className="text-xs text-neutral-600 font-light mb-1">Yesterday's Carbs</p>
                    <p className="text-lg font-medium text-neutral-900">
                      {Math.round((nutritionModifications.macroProfile?.yesterdayCarbRatio || 0) * 100)}%
                    </p>
                    <p className="text-xs text-neutral-500 font-light">of target</p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-600 font-light mb-1">Yesterday's Fat</p>
                    <p className="text-lg font-medium text-neutral-900">
                      {Math.round((nutritionModifications.macroProfile?.yesterdayFatRatio || 0) * 100)}%
                    </p>
                    <p className="text-xs text-neutral-500 font-light">of target</p>
                  </div>
                </div>
              </div>

              {/* Nutrition Suggestions */}
              <div>
                <h4 className="text-sm font-medium text-neutral-800 mb-3">Nutrition-Based Adjustments</h4>
                <div className="space-y-3">
                  {nutritionModifications.topSuggestions?.slice(0, 5).map((suggestion, index) => (
                    <div key={index} className="p-4 bg-white border border-neutral-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs font-medium text-blue-700">
                            {index + 1}
                          </span>
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm text-neutral-900 mb-1">
                            {suggestion.type?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </p>
                          <p className="text-sm text-neutral-700 font-light mb-2">
                            {suggestion.modification || suggestion.message}
                          </p>
                          {suggestion.reason && (
                            <p className="text-xs text-neutral-500 font-light">
                              {suggestion.reason}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Workout Recommendations */}
              {nutritionModifications.suggestions?.workoutRecommendations && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-xs font-medium text-green-900 mb-2">Optimal Workout Approach</p>
                  <div className="space-y-2 text-sm text-green-800 font-light">
                    {Object.entries(nutritionModifications.suggestions.workoutRecommendations).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                        <span className="font-medium">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 pt-4 border-t border-neutral-200 bg-neutral-50">
          <button
            type="button"
            onClick={() => {
              onDecline();
              onClose();
            }}
            className="flex-1 py-3 border border-neutral-300 rounded-lg font-light text-sm hover:bg-white transition-colors"
          >
            Keep Original Plan
          </button>
          <button
            type="button"
            onClick={() => {
              onAccept({
                cycleModifications,
                nutritionModifications,
                totalIntensityChange
              });
              onClose();
            }}
            className="flex-1 py-3 bg-neutral-900 text-white rounded-lg font-light text-sm hover:bg-neutral-800 transition-colors"
          >
            Apply Adjustments
          </button>
        </div>
      </div>
    </div>
  );
};
