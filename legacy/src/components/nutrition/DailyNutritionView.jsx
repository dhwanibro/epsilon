import React, { useState } from 'react';
import { Plus, TrendingUp, Clock, Flame, Check, ChevronRight } from 'lucide-react';
import { getNutritionTemplateById, getDynamicMealSuggestion } from '../../data/nutritionTemplates';

export const DailyNutritionView = ({ 
  activeTemplateId, 
  todaysMeals = [], 
  onLogMeal,
  onOpenMealLog,
  scheduledWorkout 
}) => {
  const [expandedMeal, setExpandedMeal] = useState(null);
  
  const template = activeTemplateId ? getNutritionTemplateById(activeTemplateId) : null;
  
  // Calculate what user has eaten today
  const macrosEatenToday = todaysMeals.reduce((acc, meal) => ({
    protein: acc.protein + (meal.protein || 0),
    carbs: acc.carbs + (meal.carbs || 0),
    fat: acc.fat + (meal.fat || 0),
    calories: acc.calories + (meal.calories || 0)
  }), { protein: 0, carbs: 0, fat: 0, calories: 0 });

  // Get current time to determine which meal
  const getCurrentMealType = () => {
    const hour = new Date().getHours();
    if (hour < 10) return 'breakfast';
    if (hour < 12) return 'midMorning';
    if (hour < 15) return 'lunch';
    if (hour < 18) return 'afternoon';
    if (hour < 20) return 'evening';
    return 'dinner';
  };

  const currentMealType = getCurrentMealType();

  // If no template, show basic tracking
  if (!template) {
    return (
      <div className="bg-white border border-neutral-200 rounded-lg p-6">
        <h3 className="text-lg font-light mb-4">Today's Nutrition</h3>
        
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Flame size={32} className="text-neutral-400" />
          </div>
          <p className="text-sm text-neutral-600 mb-4">
            No nutrition plan active
          </p>
          <button
            onClick={() => {/* Open template marketplace */}}
            className="px-6 py-2 bg-neutral-900 text-white rounded text-sm hover:bg-neutral-800"
          >
            Browse Nutrition Plans
          </button>
        </div>

        {/* Manual Tracking */}
        <div className="mt-6 pt-6 border-t border-neutral-200">
          <button
            onClick={() => onOpenMealLog()}
            className="w-full py-3 border border-neutral-300 rounded flex items-center justify-center gap-2 hover:bg-neutral-50"
          >
            <Plus size={18} />
            <span className="text-sm">Log Meal Manually</span>
          </button>
        </div>
      </div>
    );
  }

  // Calculate progress percentages
  const progressPercentages = {
    protein: Math.min((macrosEatenToday.protein / template.macros.protein) * 100, 100),
    carbs: Math.min((macrosEatenToday.carbs / template.macros.carbs) * 100, 100),
    fat: Math.min((macrosEatenToday.fat / template.macros.fat) * 100, 100),
    calories: Math.min((macrosEatenToday.calories / template.macros.calories) * 100, 100)
  };

  const mealTypes = ['breakfast', 'midMorning', 'lunch', 'afternoon', 'evening', 'dinner'];
  const hasMealData = (mealType) => todaysMeals.some(m => m.mealType === mealType);

  return (
    <div className="space-y-4">
      {/* Header with Template Info */}
      <div className="bg-gradient-to-r from-neutral-900 to-neutral-800 text-white rounded-lg p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs opacity-75 mb-1">Active Plan</p>
            <h3 className="font-light text-lg">{template.name}</h3>
            <p className="text-xs opacity-75">by {template.author}</p>
          </div>
          <span className="text-2xl">{template.authorImage}</span>
        </div>

        {/* Daily Progress Bars */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs mb-1">
            <span>Calories</span>
            <span>{macrosEatenToday.calories} / {template.macros.calories}</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-white h-full transition-all duration-500"
              style={{ width: `${progressPercentages.calories}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 mt-3">
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-blue-300">Protein</span>
                <span>{macrosEatenToday.protein}g</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-blue-400 h-full transition-all duration-500"
                  style={{ width: `${progressPercentages.protein}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-orange-300">Carbs</span>
                <span>{macrosEatenToday.carbs}g</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-orange-400 h-full transition-all duration-500"
                  style={{ width: `${progressPercentages.carbs}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-yellow-300">Fat</span>
                <span>{macrosEatenToday.fat}g</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-yellow-400 h-full transition-all duration-500"
                  style={{ width: `${progressPercentages.fat}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Workout Alert if scheduled */}
      {scheduledWorkout && (
        <div className="bg-gradient-to-r from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-orange-200 rounded-full flex items-center justify-center flex-shrink-0">
              <TrendingUp size={16} className="text-orange-700" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-orange-900 mb-1">
                Workout scheduled today: {scheduledWorkout.name}
              </p>
              <p className="text-xs text-orange-700">
                {scheduledWorkout.intensity === 'high' 
                  ? 'Consider adding 20-30g carbs pre-workout for energy'
                  : 'Stay hydrated and eat 1-2 hours before training'
                }
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Current Meal Suggestion */}
      {template.mealPlan[currentMealType] && !hasMealData(currentMealType) && (
        <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-300 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Clock size={16} className="text-green-700" />
            <p className="text-sm font-medium text-green-900">
              Next Up: {template.mealPlan[currentMealType].name}
            </p>
          </div>
          <p className="text-xs text-green-800 mb-3">
            {template.mealPlan[currentMealType].suggestion}
          </p>
          
          <div className="flex gap-2 text-xs mb-3">
            <span className="bg-white/50 px-2 py-1 rounded text-green-900">
              {template.mealPlan[currentMealType].macros.calories} cal
            </span>
            <span className="bg-white/50 px-2 py-1 rounded text-green-900">
              P: {template.mealPlan[currentMealType].macros.protein}g
            </span>
            <span className="bg-white/50 px-2 py-1 rounded text-green-900">
              C: {template.mealPlan[currentMealType].macros.carbs}g
            </span>
            <span className="bg-white/50 px-2 py-1 rounded text-green-900">
              F: {template.mealPlan[currentMealType].macros.fat}g
            </span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onLogMeal({
                mealType: currentMealType,
                ...template.mealPlan[currentMealType].macros,
                name: template.mealPlan[currentMealType].suggestion,
                isTemplate: true
              })}
              className="flex-1 py-2 bg-green-700 text-white rounded text-sm hover:bg-green-800 flex items-center justify-center gap-2"
            >
              <Plus size={16} />
              Track This
            </button>
            <button
              onClick={() => onOpenMealLog(currentMealType)}
              className="flex-1 py-2 bg-white border border-green-700 text-green-700 rounded text-sm hover:bg-green-50"
            >
              Log Something Else
            </button>
          </div>
        </div>
      )}

      {/* All Meals List */}
      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        <div className="bg-neutral-50 px-4 py-3 border-b border-neutral-200">
          <h3 className="text-sm font-medium">Today's Meals</h3>
        </div>
        
        <div className="divide-y divide-neutral-200">
          {mealTypes.map((mealType) => {
            const meal = template.mealPlan[mealType];
            if (!meal) return null;

            const isLogged = hasMealData(mealType);
            const isExpanded = expandedMeal === mealType;
            const loggedMeal = todaysMeals.find(m => m.mealType === mealType);

            return (
              <div key={mealType} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {isLogged && (
                        <div className="w-5 h-5 bg-green-600 rounded-full flex items-center justify-center">
                          <Check size={12} className="text-white" />
                        </div>
                      )}
                      <h4 className={`text-sm font-medium ${isLogged ? 'text-neutral-900' : 'text-neutral-500'}`}>
                        {meal.name}
                      </h4>
                    </div>
                    
                    <p className={`text-xs mb-2 ${isLogged ? 'text-neutral-600' : 'text-neutral-400'}`}>
                      {isLogged ? loggedMeal.name : meal.suggestion}
                    </p>

                    {/* Macros */}
                    <div className="flex gap-2 text-xs">
                      <span className={isLogged ? 'text-neutral-600' : 'text-neutral-400'}>
                        {isLogged ? loggedMeal.calories : meal.macros.calories} cal
                      </span>
                      <span className={isLogged ? 'text-blue-600' : 'text-blue-400'}>
                        P: {isLogged ? loggedMeal.protein : meal.macros.protein}g
                      </span>
                      <span className={isLogged ? 'text-orange-600' : 'text-orange-400'}>
                        C: {isLogged ? loggedMeal.carbs : meal.macros.carbs}g
                      </span>
                      <span className={isLogged ? 'text-yellow-600' : 'text-yellow-400'}>
                        F: {isLogged ? loggedMeal.fat : meal.macros.fat}g
                      </span>
                    </div>

                    {/* Show alternatives if expanded */}
                    {isExpanded && !isLogged && meal.alternatives && (
                      <div className="mt-3 pt-3 border-t border-neutral-200">
                        <p className="text-xs text-neutral-600 mb-2">Alternatives:</p>
                        <div className="space-y-1">
                          {meal.alternatives.slice(0, 3).map((alt, idx) => (
                            <p key={idx} className="text-xs text-neutral-500 pl-3">
                              • {alt}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {!isLogged && (
                      <button
                        onClick={() => onLogMeal({
                          mealType,
                          ...meal.macros,
                          name: meal.suggestion,
                          isTemplate: true
                        })}
                        className="p-1.5 bg-neutral-900 text-white rounded hover:bg-neutral-800"
                      >
                        <Plus size={14} />
                      </button>
                    )}
                    
                    {!isLogged && meal.alternatives && (
                      <button
                        onClick={() => setExpandedMeal(isExpanded ? null : mealType)}
                        className="p-1.5 hover:bg-neutral-100 rounded"
                      >
                        <ChevronRight 
                          size={14} 
                          className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                        />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Manual Log Button */}
      <button
        onClick={() => onOpenMealLog()}
        className="w-full py-3 border-2 border-dashed border-neutral-300 rounded-lg text-sm text-neutral-600 hover:border-neutral-400 hover:bg-neutral-50 flex items-center justify-center gap-2"
      >
        <Plus size={16} />
        Log Custom Meal
      </button>
    </div>
  );
};
