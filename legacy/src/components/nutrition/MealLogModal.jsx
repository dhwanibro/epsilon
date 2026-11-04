import React, { useState } from 'react';
import { X, Search, Plus, Clock } from 'lucide-react';

export const MealLogModal = ({ 
  isOpen, 
  onClose, 
  onLogMeal, 
  mealType = 'breakfast',
  templateSuggestion = null 
}) => {
  const [logType, setLogType] = useState('quick'); // 'quick' or 'detailed'
  const [mealName, setMealName] = useState(templateSuggestion?.name || '');
  const [calories, setCalories] = useState(templateSuggestion?.calories || '');
  const [protein, setProtein] = useState(templateSuggestion?.protein || '');
  const [carbs, setCarbs] = useState(templateSuggestion?.carbs || '');
  const [fat, setFat] = useState(templateSuggestion?.fat || '');
  const [searchQuery, setSearchQuery] = useState('');

  const mealTypeLabels = {
    breakfast: 'Breakfast',
    midMorning: 'Mid-Morning Snack',
    lunch: 'Lunch',
    afternoon: 'Afternoon Snack',
    evening: 'Evening Snack',
    dinner: 'Dinner',
    other: 'Other'
  };

  // Quick log presets
  const quickPresets = [
    { name: 'Protein Shake', calories: 250, protein: 30, carbs: 20, fat: 5 },
    { name: 'Oats with Protein', calories: 380, protein: 25, carbs: 50, fat: 8 },
    { name: 'Chicken & Rice', calories: 500, protein: 45, carbs: 60, fat: 10 },
    { name: 'Greek Yogurt Bowl', calories: 300, protein: 25, carbs: 35, fat: 8 },
    { name: 'Eggs & Toast', calories: 350, protein: 20, carbs: 35, fat: 15 },
    { name: 'Protein Bar', calories: 200, protein: 20, carbs: 20, fat: 7 },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const mealData = {
      mealType,
      name: mealName,
      calories: parseFloat(calories) || 0,
      protein: parseFloat(protein) || 0,
      carbs: parseFloat(carbs) || 0,
      fat: parseFloat(fat) || 0,
      timestamp: new Date().toISOString(),
      isTemplate: false
    };

    onLogMeal(mealData);
    onClose();
    
    // Reset form
    setMealName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
  };

  const handleQuickLog = (preset) => {
    const mealData = {
      mealType,
      name: preset.name,
      calories: preset.calories,
      protein: preset.protein,
      carbs: preset.carbs,
      fat: preset.fat,
      timestamp: new Date().toISOString(),
      isTemplate: false
    };

    onLogMeal(mealData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="border-b border-neutral-200 p-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-light">Log Meal</h3>
            <p className="text-xs text-neutral-500 mt-1">
              {mealTypeLabels[mealType] || 'Meal'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded">
            <X size={20} />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-neutral-200">
          <button
            onClick={() => setLogType('quick')}
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
              logType === 'quick'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-700'
            }`}
          >
            Quick Add
          </button>
          <button
            onClick={() => setLogType('detailed')}
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
              logType === 'detailed'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-700'
            }`}
          >
            Custom Entry
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {logType === 'quick' ? (
            <div className="space-y-3">
              {/* Search */}
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search foods..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
              </div>

              {/* Template Suggestion */}
              {templateSuggestion && (
                <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-300 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={14} className="text-green-700" />
                    <p className="text-xs font-medium text-green-900">From Your Plan</p>
                  </div>
                  <p className="text-sm text-green-900 mb-2">{templateSuggestion.name}</p>
                  <div className="flex gap-2 text-xs mb-3">
                    <span className="text-green-700">{templateSuggestion.calories} cal</span>
                    <span className="text-blue-700">P: {templateSuggestion.protein}g</span>
                    <span className="text-orange-700">C: {templateSuggestion.carbs}g</span>
                    <span className="text-yellow-700">F: {templateSuggestion.fat}g</span>
                  </div>
                  <button
                    onClick={() => handleQuickLog(templateSuggestion)}
                    className="w-full py-2 bg-green-700 text-white rounded text-sm hover:bg-green-800"
                  >
                    Log This
                  </button>
                </div>
              )}

              {/* Quick Presets */}
              <div>
                <p className="text-xs font-medium text-neutral-600 mb-2">Quick Add</p>
                <div className="space-y-2">
                  {quickPresets
                    .filter(preset => 
                      !searchQuery || 
                      preset.name.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((preset, index) => (
                      <button
                        key={index}
                        onClick={() => handleQuickLog(preset)}
                        className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-lg hover:bg-neutral-100 text-left transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium text-neutral-900">{preset.name}</p>
                          <Plus size={16} className="text-neutral-400" />
                        </div>
                        <div className="flex gap-3 text-xs text-neutral-600">
                          <span>{preset.calories} cal</span>
                          <span className="text-blue-600">P: {preset.protein}g</span>
                          <span className="text-orange-600">C: {preset.carbs}g</span>
                          <span className="text-yellow-600">F: {preset.fat}g</span>
                        </div>
                      </button>
                    ))}
                </div>
              </div>

              {searchQuery && quickPresets.filter(p => 
                p.name.toLowerCase().includes(searchQuery.toLowerCase())
              ).length === 0 && (
                <div className="text-center py-8">
                  <p className="text-sm text-neutral-500 mb-3">No matching foods found</p>
                  <button
                    onClick={() => setLogType('detailed')}
                    className="text-sm text-neutral-900 underline"
                  >
                    Enter manually instead
                  </button>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Meal Name
                </label>
                <input
                  type="text"
                  value={mealName}
                  onChange={(e) => setMealName(e.target.value)}
                  placeholder="e.g., Chicken breast with rice"
                  className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Calories
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    placeholder="500"
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Protein (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={protein}
                    onChange={(e) => setProtein(e.target.value)}
                    placeholder="45"
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Carbs (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={carbs}
                    onChange={(e) => setCarbs(e.target.value)}
                    placeholder="60"
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Fat (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={fat}
                    onChange={(e) => setFat(e.target.value)}
                    placeholder="12"
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    required
                  />
                </div>
              </div>

              {/* Macro Preview */}
              {(protein || carbs || fat) && (
                <div className="bg-neutral-50 rounded-lg p-3">
                  <p className="text-xs text-neutral-600 mb-2">Macro Breakdown</p>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <p className="text-xs text-blue-600 mb-1">Protein</p>
                      <p className="text-sm font-medium text-neutral-900">
                        {protein ? `${protein}g` : '-'}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {protein ? `${(parseFloat(protein) * 4).toFixed(0)} cal` : ''}
                      </p>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-orange-600 mb-1">Carbs</p>
                      <p className="text-sm font-medium text-neutral-900">
                        {carbs ? `${carbs}g` : '-'}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {carbs ? `${(parseFloat(carbs) * 4).toFixed(0)} cal` : ''}
                      </p>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-yellow-600 mb-1">Fat</p>
                      <p className="text-sm font-medium text-neutral-900">
                        {fat ? `${fat}g` : '-'}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {fat ? `${(parseFloat(fat) * 9).toFixed(0)} cal` : ''}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-neutral-900 text-white rounded text-sm hover:bg-neutral-800"
              >
                Log Meal
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
