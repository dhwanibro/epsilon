import React from 'react';
import { Check, X, Clock, Sparkles } from 'lucide-react';
import { getNutritionTemplateById } from '../../data/nutritionTemplates';

export const TemplateActivation = ({ 
  templateId, 
  isActive, 
  onActivate, 
  onDeactivate,
  onClose 
}) => {
  const template = getNutritionTemplateById(templateId);

  if (!template) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-6 max-w-md">
          <p className="text-neutral-600">Template not found.</p>
          <button
            onClick={onClose}
            className="w-full mt-4 py-2 bg-neutral-900 text-white rounded"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 text-white p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{template.authorImage}</span>
              <div>
                <h3 className="text-lg font-light">{template.name}</h3>
                <p className="text-sm opacity-75">by {template.author}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded">
              <X size={20} />
            </button>
          </div>
          
          {isActive && (
            <div className="flex items-center gap-2 bg-green-600/20 border border-green-500 rounded px-3 py-2">
              <Check size={16} className="text-green-300" />
              <span className="text-sm">Currently Active</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {!isActive ? (
            <>
              <div className="mb-6">
                <h4 className="text-sm font-medium text-neutral-900 mb-3">
                  What happens when you activate this plan?
                </h4>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 text-sm">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Clock size={14} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900 mb-1">Meal-by-meal suggestions</p>
                      <p className="text-xs text-neutral-600">
                        Get recommendations for breakfast, lunch, dinner, and snacks throughout your day
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-sm">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check size={14} className="text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900 mb-1">One-tap tracking</p>
                      <p className="text-xs text-neutral-600">
                        Click the + button to instantly log recommended meals, or customize as needed
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-sm">
                    <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Sparkles size={14} className="text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900 mb-1">Smart adjustments</p>
                      <p className="text-xs text-neutral-600">
                        Plan adapts based on your actual food choices and workout schedule
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Daily Targets Preview */}
              <div className="bg-neutral-50 rounded-lg p-4 mb-6">
                <p className="text-sm font-medium text-neutral-900 mb-3">Daily Targets</p>
                <div className="grid grid-cols-4 gap-2">
                  <div className="text-center">
                    <p className="text-lg font-light text-neutral-900">{template.macros.calories}</p>
                    <p className="text-xs text-neutral-600">Calories</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-light text-blue-900">{template.macros.protein}g</p>
                    <p className="text-xs text-blue-600">Protein</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-light text-orange-900">{template.macros.carbs}g</p>
                    <p className="text-xs text-orange-600">Carbs</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-light text-yellow-900">{template.macros.fat}g</p>
                    <p className="text-xs text-yellow-600">Fat</p>
                  </div>
                </div>
              </div>

              {/* Important Note */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-xs text-blue-900">
                  <strong>Note:</strong> These are suggestions, not strict rules. You can always log 
                  different meals and the plan will adjust dynamically to keep you on track.
                </p>
              </div>

              {/* Activate Button */}
              <button
                onClick={onActivate}
                className="w-full py-3 bg-neutral-900 text-white rounded hover:bg-neutral-800 flex items-center justify-center gap-2"
              >
                <Check size={18} />
                Activate This Plan
              </button>
            </>
          ) : (
            <>
              <div className="mb-6">
                <h4 className="text-sm font-medium text-neutral-900 mb-3">
                  Plan is currently active
                </h4>
                <p className="text-sm text-neutral-600 mb-4">
                  You're getting meal recommendations from this plan. Go to the Nutrition tab 
                  to see today's suggestions.
                </p>

                {/* Stats */}
                <div className="bg-neutral-50 rounded-lg p-4">
                  <p className="text-xs font-medium text-neutral-600 mb-3">Plan Details</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Meals per day:</span>
                      <span className="font-medium">{Object.keys(template.mealPlan).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Difficulty:</span>
                      <span className="font-medium capitalize">{template.difficulty}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Flexibility:</span>
                      <span className="font-medium capitalize">{template.flexibility}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Deactivate Button */}
              <button
                onClick={onDeactivate}
                className="w-full py-3 border border-red-300 text-red-600 rounded hover:bg-red-50 flex items-center justify-center gap-2"
              >
                <X size={18} />
                Deactivate Plan
              </button>

              <p className="text-xs text-neutral-500 text-center mt-3">
                You can activate a different plan anytime
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
