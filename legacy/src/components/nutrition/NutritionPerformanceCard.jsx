import React, { useState, useEffect } from 'react';
import { Battery, TrendingUp, AlertCircle, Flame, Apple, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import { NutritionPerformanceEngine } from '../../utils/nutritionPerformanceEngine';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export const NutritionPerformanceCard = ({ workout }) => {
  const { user, profile } = useAuth();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (user && profile) {
      analyzePerformance();
    }
  }, [user, profile, workout]);

  const analyzePerformance = async () => {
    setLoading(true);
    
    try {
      const nutritionData = await fetchNutritionData(user.id);
      
      const engine = new NutritionPerformanceEngine(
        {
          ...profile,
          current_weight: profile.current_weight || 70,
          height_cm: profile.height_cm || 170,
          age: profile.age || 30,
          sex: profile.sex || 'Male',
          activity_level: profile.activity_level || 'moderate',
          current_phase: profile.current_phase || 'maintenance',
          athlete_type: profile.athlete_type || 'casual',
          competition_date: profile.competition_date
        },
        nutritionData,
        {
          type: workout?.type || 'strength',
          scheduledTime: workout?.date || new Date().toISOString()
        }
      );
      
      const result = engine.analyze();
      setAnalysis(result);
      
      if (workout?.id) {
        await savePrediction(user.id, workout.id, result, nutritionData);
      }
    } catch (error) {
      console.error('Error analyzing performance:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchNutritionData = async (userId) => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const { data: yesterdayData } = await supabase
      .from('daily_nutrition_summary')
      .select('*')
      .eq('user_id', userId)
      .eq('date', yesterday)
      .maybeSingle();
    
    const { data: todayData } = await supabase
      .from('daily_nutrition_summary')
      .select('*')
      .eq('user_id', userId)
      .eq('date', today)
      .maybeSingle();
    
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const { data: last7DaysData } = await supabase
      .from('daily_nutrition_summary')
      .select('*')
      .eq('user_id', userId)
      .gte('date', sevenDaysAgo)
      .order('date', { ascending: false });
    
    const { data: lastMealData } = await supabase
      .from('nutrition_logs')
      .select('*')
      .eq('user_id', userId)
      .order('meal_time', { ascending: false })
      .limit(1)
      .maybeSingle();
    
    return {
      yesterday: yesterdayData ? {
        calories: yesterdayData.total_calories,
        protein: yesterdayData.total_protein,
        carbs: yesterdayData.total_carbs,
        fat: yesterdayData.total_fat,
        fiber: yesterdayData.total_fiber
      } : null,
      today: todayData ? {
        calories: todayData.total_calories,
        protein: todayData.total_protein,
        carbs: todayData.total_carbs,
        fat: todayData.total_fat
      } : null,
      lastMeal: lastMealData ? {
        time: lastMealData.meal_time,
        carbs: lastMealData.carbs,
        protein: lastMealData.protein,
        fat: lastMealData.fat
      } : null,
      last7Days: last7DaysData ? last7DaysData.map(d => ({
        calories: d.total_calories,
        protein: d.total_protein,
        carbs: d.total_carbs,
        fat: d.total_fat
      })) : []
    };
  };

  const savePrediction = async (userId, workoutId, analysis, nutritionData) => {
    try {
      await supabase.from('performance_predictions').insert({
        user_id: userId,
        workout_id: workoutId,
        predicted_readiness: analysis.readinessScore,
        predicted_intensity_modifier: analysis.intensityModifier,
        glycogen_score: getStatusScore(analysis.metrics.glycogenStatus),
        recovery_score: getStatusScore(analysis.metrics.recoveryStatus),
        yesterday_carbs: nutritionData.yesterday?.carbs,
        yesterday_protein: nutritionData.yesterday?.protein,
        yesterday_fat: nutritionData.yesterday?.fat,
        yesterday_calories: nutritionData.yesterday?.calories,
        last_meal_time: nutritionData.lastMeal?.time,
        last_meal_carbs: nutritionData.lastMeal?.carbs,
        last_meal_protein: nutritionData.lastMeal?.protein,
        primary_suggestion: analysis.primarySuggestion,
        suggestions: analysis.suggestions
      });
    } catch (error) {
      console.error('Error saving prediction:', error);
    }
  };

  const getStatusScore = (status) => {
    const scores = {
      'loaded': 100, 'optimal': 100, 'high': 100,
      'normal': 75, 'adequate': 75,
      'suboptimal': 50, 'low': 50,
      'depleted': 25, 'poor': 25, 'very_low': 25,
      'unknown': 50
    };
    return scores[status] || 50;
  };

  const getReadinessColor = (score) => {
    if (score >= 80) return 'bg-green-50 border-green-200 text-green-900';
    if (score >= 60) return 'bg-blue-50 border-blue-200 text-blue-900';
    if (score >= 40) return 'bg-yellow-50 border-yellow-200 text-yellow-900';
    return 'bg-red-50 border-red-200 text-red-900';
  };

  const getReadinessIcon = (score) => {
    if (score >= 80) return <Flame className="w-5 h-5 text-green-600" />;
    if (score >= 60) return <Battery className="w-5 h-5 text-blue-600" />;
    if (score >= 40) return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    return <AlertCircle className="w-5 h-5 text-red-600" />;
  };

  const getIntensityText = (modifier) => {
    if (modifier > 10) return `Increase intensity by ${modifier}%`;
    if (modifier > 0) return `Slightly increase intensity (+${modifier}%)`;
    if (modifier === 0) return 'Standard intensity';
    if (modifier > -10) return `Slightly reduce intensity (${modifier}%)`;
    return `Reduce intensity by ${Math.abs(modifier)}%`;
  };

  if (loading) {
    return (
      <div className="bg-white border border-neutral-200 rounded-lg p-4 mb-6">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
          <div className="h-4 bg-neutral-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return null;
  }

  return (
    <div className={`border-2 rounded-lg p-5 mb-6 transition-all ${getReadinessColor(analysis.readinessScore)}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {getReadinessIcon(analysis.readinessScore)}
          <div>
            <h3 className="font-medium text-lg">Nutrition-Based Readiness</h3>
            <p className="text-xs opacity-75">Based on your recent nutrition</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-light">{analysis.readinessScore}</div>
          <div className="text-xs opacity-75">/ 100</div>
        </div>
      </div>

      {/* Primary Suggestion */}
      <div className="mb-4 p-3 bg-white/50 rounded border border-current/20">
        <p className="font-medium text-sm">{analysis.primarySuggestion}</p>
      </div>

      {/* Intensity Modifier */}
      {analysis.intensityModifier !== 0 && (
        <div className="mb-4 flex items-center gap-2 text-sm">
          <Zap className="w-4 h-4" />
          <span className="font-medium">{getIntensityText(analysis.intensityModifier)}</span>
        </div>
      )}

      {/* Status Badges */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="text-center p-2 bg-white/50 rounded">
          <div className="text-xs opacity-75 mb-1">Glycogen</div>
          <div className="text-sm font-medium capitalize">{analysis.metrics.glycogenStatus}</div>
        </div>
        <div className="text-center p-2 bg-white/50 rounded">
          <div className="text-xs opacity-75 mb-1">Recovery</div>
          <div className="text-sm font-medium capitalize">{analysis.metrics.recoveryStatus}</div>
        </div>
        <div className="text-center p-2 bg-white/50 rounded">
          <div className="text-xs opacity-75 mb-1">Energy</div>
          <div className="text-sm font-medium capitalize">{analysis.metrics.energyStatus}</div>
        </div>
      </div>

      {/* Expandable Suggestions */}
      {analysis.suggestions.length > 0 && (
        <>
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-between p-2 hover:bg-white/30 rounded transition-colors"
          >
            <span className="text-sm font-medium">
              {expanded ? 'Hide' : 'Show'} Detailed Suggestions ({analysis.suggestions.length})
            </span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {expanded && (
            <div className="mt-3 space-y-2">
              {analysis.suggestions.map((suggestion, index) => (
                <div key={index} className="text-sm p-2 bg-white/50 rounded border border-current/10">
                  {suggestion}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Pre-Workout Nutrition */}
      {expanded && analysis.preWorkoutNutrition.recommended && (
        <div className="mt-4 p-3 bg-white/50 rounded border border-current/20">
          <div className="flex items-center gap-2 mb-2">
            <Apple className="w-4 h-4" />
            <span className="text-sm font-medium">Pre-Workout Nutrition</span>
          </div>
          <div className="text-xs space-y-1">
            <p><strong>Timing:</strong> {analysis.preWorkoutNutrition.timing}</p>
            {analysis.preWorkoutNutrition.meal && (
              <>
                <p><strong>Carbs:</strong> {analysis.preWorkoutNutrition.meal.carbs}</p>
                <p><strong>Protein:</strong> {analysis.preWorkoutNutrition.meal.protein}</p>
                <p><strong>Examples:</strong></p>
                <ul className="list-disc list-inside pl-2">
                  {analysis.preWorkoutNutrition.meal.examples.slice(0, 2).map((ex, i) => (
                    <li key={i}>{ex}</li>
                  ))}
                </ul>
              </>
            )}
            {analysis.preWorkoutNutrition.reason && (
              <p className="italic">{analysis.preWorkoutNutrition.reason}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
