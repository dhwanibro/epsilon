import React, { useState } from 'react';
import { X, Check, Star, Clock, TrendingUp, Heart, Zap } from 'lucide-react';
import { nutritionTemplates } from '../../data/nutritionTemplates';

export const NutritionTemplateMarketplace = ({ onClose, onSelectTemplate, currentTemplate }) => {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const categoryColors = {
    balanced: 'bg-blue-50 border-blue-200 text-blue-900',
    performance: 'bg-orange-50 border-orange-200 text-orange-900',
    wellness: 'bg-green-50 border-green-200 text-green-900',
    bulking: 'bg-purple-50 border-purple-200 text-purple-900'
  };

  const categoryIcons = {
    balanced: <Heart size={16} />,
    performance: <Zap size={16} />,
    wellness: <Star size={16} />,
    bulking: <TrendingUp size={16} />
  };

  const difficultyBadges = {
    beginner: { color: 'bg-green-100 text-green-700', label: 'Beginner Friendly' },
    intermediate: { color: 'bg-yellow-100 text-yellow-700', label: 'Intermediate' },
    advanced: { color: 'bg-red-100 text-red-700', label: 'Advanced' }
  };

  const handlePreview = (template) => {
    setSelectedTemplate(template);
    setShowPreview(true);
  };

  const handleApply = (template) => {
    onSelectTemplate(template);
    onClose();
  };

  if (showPreview && selectedTemplate) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 overflow-y-auto">
        <div className="min-h-screen px-4 py-8 flex items-start justify-center">
          <div className="bg-white rounded-lg w-full max-w-3xl">
            {/* Preview Header */}
            <div className="border-b border-neutral-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-3xl">{selectedTemplate.authorImage}</span>
                    <div>
                      <h2 className="text-xl font-light">{selectedTemplate.name}</h2>
                      <p className="text-sm text-neutral-500">by {selectedTemplate.author}</p>
                    </div>
                  </div>
                  <p className="text-sm text-neutral-600">{selectedTemplate.longDescription}</p>
                </div>
                <button onClick={() => setShowPreview(false)} className="p-2 hover:bg-neutral-100 rounded">
                  <X size={20} />
                </button>
              </div>

              {/* Macros Overview */}
              <div className="grid grid-cols-4 gap-3">
                <div className="bg-blue-50 rounded p-3 text-center">
                  <p className="text-2xl font-light text-blue-900">{selectedTemplate.macros.protein}g</p>
                  <p className="text-xs text-blue-600">Protein</p>
                </div>
                <div className="bg-orange-50 rounded p-3 text-center">
                  <p className="text-2xl font-light text-orange-900">{selectedTemplate.macros.carbs}g</p>
                  <p className="text-xs text-orange-600">Carbs</p>
                </div>
                <div className="bg-yellow-50 rounded p-3 text-center">
                  <p className="text-2xl font-light text-yellow-900">{selectedTemplate.macros.fat}g</p>
                  <p className="text-xs text-yellow-600">Fat</p>
                </div>
                <div className="bg-green-50 rounded p-3 text-center">
                  <p className="text-2xl font-light text-green-900">{selectedTemplate.macros.calories}</p>
                  <p className="text-xs text-green-600">Calories</p>
                </div>
              </div>
            </div>

            {/* Meal Plan Preview */}
            <div className="p-6 max-h-96 overflow-y-auto">
              <h3 className="font-light text-lg mb-4">Daily Meal Plan</h3>
              <div className="space-y-4">
                {Object.entries(selectedTemplate.mealPlan).map(([mealType, meal]) => (
                  <div key={mealType} className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-medium text-neutral-900">{meal.name}</h4>
                        <p className="text-xs text-neutral-500 flex items-center gap-1 mt-1">
                          <Clock size={12} />
                          {meal.timing}
                        </p>
                      </div>
                      <div className="text-xs text-neutral-600">
                        {meal.macros.calories} cal
                      </div>
                    </div>
                    <p className="text-sm text-neutral-700 mb-2">{meal.suggestion}</p>
                    <p className="text-xs text-neutral-500 italic">{meal.description}</p>
                    <div className="flex gap-3 mt-3 text-xs">
                      <span className="text-blue-600">P: {meal.macros.protein}g</span>
                      <span className="text-orange-600">C: {meal.macros.carbs}g</span>
                      <span className="text-yellow-600">F: {meal.macros.fat}g</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Features */}
              <div className="mt-6">
                <h3 className="font-light text-lg mb-3">What's Included</h3>
                <div className="space-y-2">
                  {selectedTemplate.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-2 text-sm">
                      <Check size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-neutral-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Supplements */}
              {selectedTemplate.supplements && selectedTemplate.supplements.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-light text-lg mb-3">Recommended Supplements</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTemplate.supplements.map((supplement, index) => (
                      <span key={index} className="text-xs bg-neutral-100 px-3 py-1 rounded-full">
                        {supplement}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="border-t border-neutral-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-2xl font-light">₹{selectedTemplate.price}</p>
                  <p className="text-xs text-neutral-500">One-time purchase</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowPreview(false)}
                    className="px-6 py-2 border border-neutral-300 rounded text-sm hover:bg-neutral-50"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => handleApply(selectedTemplate)}
                    className="px-6 py-2 bg-neutral-900 text-white rounded text-sm hover:bg-neutral-800"
                  >
                    Get This Plan
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 overflow-y-auto">
      <div className="min-h-screen px-4 py-8 flex items-start justify-center">
        <div className="bg-white rounded-lg w-full max-w-4xl">
          {/* Header */}
          <div className="border-b border-neutral-200 p-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-light">Nutrition Templates</h2>
              <p className="text-sm text-neutral-500 mt-1">
                Celebrity-designed meal plans for your goals
              </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded">
              <X size={20} />
            </button>
          </div>

          {/* Current Template Banner */}
          {currentTemplate && (
            <div className="bg-gradient-to-r from-green-50 to-green-100 border-b border-green-200 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white">
                    <Check size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-green-900">Active Plan</p>
                    <p className="text-sm text-green-700">
                      {nutritionTemplates.find(t => t.id === currentTemplate)?.name || 'Unknown plan'}
                    </p>
                  </div>
                </div>
                <button className="text-sm text-green-700 hover:text-green-900">
                  View Details
                </button>
              </div>
            </div>
          )}

          {/* Templates Grid */}
          <div className="p-6">
            <div className="grid md:grid-cols-2 gap-4">
              {nutritionTemplates.map((template) => {
                const isActive = currentTemplate === template.id;
                const categoryColor = categoryColors[template.category];
                const difficultyBadge = difficultyBadges[template.difficulty];

                return (
                  <div
                    key={template.id}
                    className={`border rounded-lg overflow-hidden hover:shadow-lg transition-shadow ${
                      isActive ? 'border-green-500 ring-2 ring-green-200' : 'border-neutral-200'
                    }`}
                  >
                    {/* Template Header */}
                    <div className={`p-4 border-b ${categoryColor}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{template.authorImage}</span>
                          <div>
                            <h3 className="font-medium">{template.name}</h3>
                            <p className="text-xs opacity-75">by {template.author}</p>
                          </div>
                        </div>
                        {isActive && (
                          <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full">
                            Active
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Template Content */}
                    <div className="p-4">
                      <p className="text-sm text-neutral-600 mb-3">{template.description}</p>

                      {/* Badges */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className={`text-xs px-2 py-1 rounded ${difficultyBadge.color}`}>
                          {difficultyBadge.label}
                        </span>
                        <span className="text-xs bg-neutral-100 px-2 py-1 rounded capitalize flex items-center gap-1">
                          {categoryIcons[template.category]}
                          {template.category}
                        </span>
                      </div>

                      {/* Quick Macros */}
                      <div className="flex gap-2 text-xs mb-4">
                        <div className="flex-1 bg-blue-50 rounded p-2 text-center">
                          <p className="font-medium text-blue-900">{template.macros.protein}g</p>
                          <p className="text-blue-600">Protein</p>
                        </div>
                        <div className="flex-1 bg-orange-50 rounded p-2 text-center">
                          <p className="font-medium text-orange-900">{template.macros.carbs}g</p>
                          <p className="text-orange-600">Carbs</p>
                        </div>
                        <div className="flex-1 bg-yellow-50 rounded p-2 text-center">
                          <p className="font-medium text-yellow-900">{template.macros.fat}g</p>
                          <p className="text-yellow-600">Fat</p>
                        </div>
                      </div>

                      {/* Price & Actions */}
                      <div className="flex items-center justify-between pt-3 border-t border-neutral-200">
                        <div>
                          <p className="text-lg font-light">₹{template.price}</p>
                          <p className="text-xs text-neutral-500">One-time</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handlePreview(template)}
                            className="px-4 py-2 border border-neutral-300 rounded text-sm hover:bg-neutral-50"
                          >
                            Preview
                          </button>
                          {!isActive && (
                            <button
                              onClick={() => handleApply(template)}
                              className="px-4 py-2 bg-neutral-900 text-white rounded text-sm hover:bg-neutral-800"
                            >
                              Get Plan
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Info Footer */}
          <div className="border-t border-neutral-200 bg-neutral-50 p-6">
            <div className="grid md:grid-cols-3 gap-4 text-center">
              <div>
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Star size={20} className="text-blue-600" />
                </div>
                <p className="text-sm font-medium mb-1">Celebrity Designed</p>
                <p className="text-xs text-neutral-600">Real plans from top athletes</p>
              </div>
              <div>
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Zap size={20} className="text-green-600" />
                </div>
                <p className="text-sm font-medium mb-1">Smart Adjustments</p>
                <p className="text-xs text-neutral-600">Adapts to your workouts</p>
              </div>
              <div>
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Heart size={20} className="text-purple-600" />
                </div>
                <p className="text-sm font-medium mb-1">Easy to Follow</p>
                <p className="text-xs text-neutral-600">One-tap meal logging</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
