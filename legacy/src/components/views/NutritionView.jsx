import React, { useState, useMemo } from 'react';
import { 
  Plus, X, Edit2, Trash2, ChevronLeft, ChevronRight, 
  Flame, Droplet, Dumbbell, TrendingUp, ChevronDown, Camera, Lock
} from 'lucide-react';
import { useNutritionState } from '../../hooks/useNutritionState';
import { useLocalStorage } from '../../hooks/useLocalStorage';

const commonFoods = [
  { name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fats: 3.6 },
  { name: 'Brown Rice (100g cooked)', calories: 112, protein: 2.6, carbs: 24, fats: 0.9 },
  { name: 'Broccoli (100g)', calories: 34, protein: 2.8, carbs: 7, fats: 0.4 },
  { name: 'Eggs (1 large)', calories: 78, protein: 6, carbs: 0.6, fats: 5.3 },
  { name: 'Salmon (100g)', calories: 206, protein: 22, carbs: 0, fats: 13 },
  { name: 'Banana (medium)', calories: 105, protein: 1.3, carbs: 27, fats: 0.3 },
  { name: 'Greek Yogurt (100g)', calories: 59, protein: 10, carbs: 3.3, fats: 0.4 },
  { name: 'Oats (100g dry)', calories: 389, protein: 17, carbs: 66, fats: 6.9 },
  { name: 'Almonds (28g)', calories: 161, protein: 6, carbs: 6, fats: 14 },
  { name: 'Peanut Butter (2 tbsp)', calories: 188, protein: 8, carbs: 7, fats: 16 },
  { name: 'Tuna (100g canned)', calories: 132, protein: 29, carbs: 0, fats: 0.6 },
  { name: 'Sweet Potato (100g)', calories: 86, protein: 1.6, carbs: 20, fats: 0.1 },
];

const mealCategories = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

const MealEntryModal = ({ isOpen, onClose, onSave, meal = null }) => {
  const [name, setName] = useState(meal?.name || '');
  const [calories, setCalories] = useState(meal?.calories || '');
  const [protein, setProtein] = useState(meal?.protein || '');
  const [carbs, setCarbs] = useState(meal?.carbs || '');
  const [fats, setFats] = useState(meal?.fats || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const filteredFoods = commonFoods.filter(food =>
    food.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectFood = (food) => {
    setName(food.name);
    setCalories(food.calories);
    setProtein(food.protein);
    setCarbs(food.carbs);
    setFats(food.fats);
    setShowSearch(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name && calories) {
      onSave({
        name,
        calories: parseFloat(calories),
        protein: parseFloat(protein) || 0,
        carbs: parseFloat(carbs) || 0,
        fats: parseFloat(fats) || 0
      });
      setName('');
      setCalories('');
      setProtein('');
      setCarbs('');
      setFats('');
      setSearchTerm('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end md:items-center justify-center">
      <div className="bg-white rounded-t-lg md:rounded-lg w-full md:w-full max-w-md md:max-w-md max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-neutral-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-light">Log Meal</h2>
          <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Quick Search */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSearch(!showSearch)}
              className="w-full px-4 py-3 border border-neutral-200 rounded flex items-center justify-between hover:bg-neutral-50"
            >
              <span className="text-sm font-light text-neutral-500">Quick add from common foods</span>
              <ChevronDown size={18} />
            </button>
            
            {showSearch && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-neutral-200 rounded shadow-lg z-10">
                <input
                  type="text"
                  placeholder="Search foods..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border-b border-neutral-200 font-light"
                  autoFocus
                />
                <div className="max-h-64 overflow-y-auto">
                  {filteredFoods.map((food, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectFood(food)}
                      className="w-full text-left px-4 py-2 hover:bg-neutral-50 font-light text-sm"
                    >
                      <p className="text-neutral-900">{food.name}</p>
                      <p className="text-xs text-neutral-500">{food.calories} cal</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-neutral-200 pt-4">
            <label className="block text-sm font-light text-neutral-700 mb-2">Food Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-neutral-200 rounded font-light"
              placeholder="e.g., Chicken and Rice"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-light text-neutral-700 mb-2">Calories *</label>
            <input
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className="w-full px-4 py-2 border border-neutral-200 rounded font-light"
              placeholder="0"
              required
              step="0.1"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-sm font-light text-neutral-700 mb-2">Protein (g)</label>
              <input
                type="number"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="w-full px-4 py-2 border border-neutral-200 rounded font-light text-sm"
                placeholder="0"
                step="0.1"
              />
            </div>
            <div>
              <label className="block text-sm font-light text-neutral-700 mb-2">Carbs (g)</label>
              <input
                type="number"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="w-full px-4 py-2 border border-neutral-200 rounded font-light text-sm"
                placeholder="0"
                step="0.1"
              />
            </div>
            <div>
              <label className="block text-sm font-light text-neutral-700 mb-2">Fats (g)</label>
              <input
                type="number"
                value={fats}
                onChange={(e) => setFats(e.target.value)}
                className="w-full px-4 py-2 border border-neutral-200 rounded font-light text-sm"
                placeholder="0"
                step="0.1"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-neutral-200 rounded font-light hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800"
            >
              Add Meal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const NutritionGoalsModal = ({ isOpen, onClose, goals, onSave }) => {
  const [calorieGoal, setCalorieGoal] = useState(goals.calories);
  const [proteinGoal, setProteinGoal] = useState(goals.protein);
  const [carbsGoal, setCarbsGoal] = useState(goals.carbs);
  const [fatsGoal, setFatsGoal] = useState(goals.fats);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      calories: parseFloat(calorieGoal),
      protein: parseFloat(proteinGoal),
      carbs: parseFloat(carbsGoal),
      fats: parseFloat(fatsGoal)
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="border-b border-neutral-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-light">Set Nutrition Goals</h2>
          <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-light text-neutral-700 mb-2">Daily Calorie Goal</label>
            <input
              type="number"
              value={calorieGoal}
              onChange={(e) => setCalorieGoal(e.target.value)}
              className="w-full px-4 py-2 border border-neutral-200 rounded font-light"
              step="50"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-sm font-light text-neutral-700 mb-2">Protein (g)</label>
              <input
                type="number"
                value={proteinGoal}
                onChange={(e) => setProteinGoal(e.target.value)}
                className="w-full px-4 py-2 border border-neutral-200 rounded font-light text-sm"
                step="5"
              />
            </div>
            <div>
              <label className="block text-sm font-light text-neutral-700 mb-2">Carbs (g)</label>
              <input
                type="number"
                value={carbsGoal}
                onChange={(e) => setCarbsGoal(e.target.value)}
                className="w-full px-4 py-2 border border-neutral-200 rounded font-light text-sm"
                step="5"
              />
            </div>
            <div>
              <label className="block text-sm font-light text-neutral-700 mb-2">Fats (g)</label>
              <input
                type="number"
                value={fatsGoal}
                onChange={(e) => setFatsGoal(e.target.value)}
                className="w-full px-4 py-2 border border-neutral-200 rounded font-light text-sm"
                step="5"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-neutral-200 rounded font-light hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800"
            >
              Save Goals
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const NutritionView = ({ onShowProModal }) => {
  const {
    dailyLogs,
    savedMeals,
    nutritionGoals,
    getTodayTotals,
    getLogsForDate,
    logMeal,
    removeMealLog,
    saveMeal,
    deleteSavedMeal,
    updateGoals
  } = useNutritionState();

  const [selectedDate, setSelectedDate] = useLocalStorage('nutrition-date', new Date().toISOString().split('T')[0]);
  const [showMealModal, setShowMealModal] = useState(false);
  const [showGoalsModal, setShowGoalsModal] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState('Breakfast');
  const [editingMeal, setEditingMeal] = useState(null);
  const [isProUser] = useState(false); // TODO: Get from user profile

  const todayLogs = useMemo(() => {
    const logs = getLogsForDate(selectedDate) || [];
    return {
      breakfast: logs.filter(l => l.category === 'Breakfast'),
      lunch: logs.filter(l => l.category === 'Lunch'),
      dinner: logs.filter(l => l.category === 'Dinner'),
      snack: logs.filter(l => l.category === 'Snack')
    };
  }, [selectedDate, dailyLogs, getLogsForDate]);

  const totals = useMemo(() => {
    const logs = getLogsForDate(selectedDate);
    return logs.reduce((acc, log) => ({
      calories: acc.calories + (log.calories || 0),
      protein: acc.protein + (log.protein || 0),
      carbs: acc.carbs + (log.carbs || 0),
      fats: acc.fats + (log.fats || 0)
    }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
  }, [selectedDate, dailyLogs]);

  const remaining = {
    calories: nutritionGoals.calories - totals.calories,
    protein: nutritionGoals.protein - totals.protein,
    carbs: nutritionGoals.carbs - totals.carbs,
    fats: nutritionGoals.fats - totals.fats
  };

  const getProgressPercentage = (current, goal) => {
    return Math.min((current / goal) * 100, 100);
  };

  const getMacroColor = (macro) => {
    if (macro === 'protein') return 'from-green-500 to-emerald-600';
    if (macro === 'carbs') return 'from-orange-500 to-amber-600';
    if (macro === 'fats') return 'from-purple-500 to-pink-600';
    return 'from-blue-500 to-cyan-600';
  };

  const handleMealSave = (mealData) => {
    const meal = {
      ...mealData,
      category: expandedCategory
    };
    logMeal(meal, selectedDate);
    setShowMealModal(false);
    setEditingMeal(null);
  };

  const handleDateChange = (days) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const goToToday = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  const handleDeleteMeal = (mealId) => {
    if (window.confirm('Delete this meal?')) {
      removeMealLog(mealId, selectedDate);
    }
  };

  const handleScannerClick = () => {
    if (!isProUser && onShowProModal) {
      onShowProModal();
    } else {
      // TODO: Open AI scanner
      alert('AI Scanner feature coming soon!');
    }
  };

  return (
    <div className="pb-24">
      {/* AI Meal Scanner - Pro Feature */}
      <div className="mb-6 relative">
        <button
          onClick={handleScannerClick}
          className="w-full bg-gradient-to-r from-neutral-900 to-neutral-800 text-white rounded-lg p-6 hover:from-neutral-800 hover:to-neutral-700 transition-all relative overflow-hidden"
        >
          {!isProUser && (
            <div className="absolute top-3 right-3 bg-yellow-400 text-yellow-900 text-xs font-semibold px-2 py-1 rounded flex items-center gap-1">
              <Lock size={12} />
              PRO
            </div>
          )}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Camera size={24} />
            </div>
            <div className="text-left">
              <h3 className="font-light text-lg mb-1">AI Meal Scanner</h3>
              <p className="text-sm text-neutral-300 font-light">
                {isProUser 
                  ? 'Snap a photo for instant macro breakdown'
                  : 'Upgrade to Pro for AI-powered meal scanning'}
              </p>
            </div>
          </div>
        </button>
      </div>

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-light mb-2">Nutrition</h1>
            <p className="text-neutral-500 font-light">Fuel your performance</p>
          </div>
          <button
            onClick={() => setShowGoalsModal(true)}
            className="p-2 hover:bg-neutral-100 rounded"
          >
            <Edit2 size={20} />
          </button>
        </div>

        {/* Date Navigation */}
        <div className="flex items-center justify-between gap-3 bg-white border border-neutral-200 rounded-lg p-3">
          <button
            onClick={() => handleDateChange(-1)}
            className="p-2 hover:bg-neutral-100 rounded"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            onClick={goToToday}
            className="flex-1 text-center py-2 font-light hover:bg-neutral-50 rounded"
          >
            {new Date(selectedDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </button>

          <button
            onClick={() => handleDateChange(1)}
            className="p-2 hover:bg-neutral-100 rounded"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Main Stats Summary */}
      <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 text-white rounded-lg p-6 mb-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400 mb-2">Calories</p>
            <p className="text-3xl font-light mb-1">{Math.round(totals.calories)}</p>
            <p className="text-sm font-light text-neutral-300">
              {Math.round(remaining.calories)} left
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400 mb-2">Protein</p>
            <p className="text-3xl font-light mb-1">{Math.round(totals.protein)}g</p>
            <p className="text-sm font-light text-neutral-300">
              {Math.round(nutritionGoals.protein - totals.protein)}g left
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400 mb-2">Carbs</p>
            <p className="text-3xl font-light mb-1">{Math.round(totals.carbs)}g</p>
            <p className="text-sm font-light text-neutral-300">
              {Math.round(nutritionGoals.carbs - totals.carbs)}g left
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400 mb-2">Fats</p>
            <p className="text-3xl font-light mb-1">{Math.round(totals.fats)}g</p>
            <p className="text-sm font-light text-neutral-300">
              {Math.round(nutritionGoals.fats - totals.fats)}g left
            </p>
          </div>
        </div>
      </div>

      {/* Macro Breakdown with Progress */}
      <div className="space-y-3 mb-6">
        {[
          { label: 'Calories', current: totals.calories, goal: nutritionGoals.calories, unit: 'kcal', icon: Flame },
          { label: 'Protein', current: totals.protein, goal: nutritionGoals.protein, unit: 'g', icon: Dumbbell },
          { label: 'Carbs', current: totals.carbs, goal: nutritionGoals.carbs, unit: 'g', icon: TrendingUp },
          { label: 'Fats', current: totals.fats, goal: nutritionGoals.fats, unit: 'g', icon: Droplet }
        ].map((macro, idx) => {
          const Icon = macro.icon;
          const percentage = getProgressPercentage(macro.current, macro.goal);
          return (
            <div key={idx} className="bg-white border border-neutral-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Icon size={18} className="text-neutral-600" />
                  <span className="font-light text-neutral-900">{macro.label}</span>
                </div>
                <span className="text-sm font-light text-neutral-600">
                  {Math.round(macro.current)} / {Math.round(macro.goal)} {macro.unit}
                </span>
              </div>
              <div className="h-3 bg-neutral-100 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${getMacroColor(macro.label.toLowerCase())} rounded-full transition-all`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Meals by Category */}
      <div className="space-y-3 mb-6">
        {mealCategories.map(category => (
          <div key={category} className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
            {/* Category Header */}
            <button
              onClick={() => setExpandedCategory(expandedCategory === category ? null : category)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-neutral-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">
                  {category === 'Breakfast' && '🌅'}
                  {category === 'Lunch' && '🍽️'}
                  {category === 'Dinner' && '🌙'}
                  {category === 'Snack' && '🍎'}
                </span>
                <div className="text-left">
                  <h3 className="font-light text-neutral-900">{category}</h3>
                  <p className="text-xs text-neutral-500 font-light">
                    {(() => {
                      const meals = todayLogs[category.toLowerCase()] || [];
                      const categoryTotal = (meals || []).reduce((sum, m) => sum + m.calories, 0);
                      return `${Math.round(categoryTotal)} cal`;
                    })()}
                  </p>
                </div>
              </div>
              <ChevronDown
                size={20}
                className={`transition-transform ${expandedCategory === category ? 'rotate-180' : ''}`}
              />
            </button>

            {/* Meals List */}
            {expandedCategory === category && (
              <>
                <div className="border-t border-neutral-200 divide-y divide-neutral-200">
                  {(todayLogs[category.toLowerCase()] || []).map(meal => (
                    <div key={meal.id} className="p-4 hover:bg-neutral-50 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-light text-neutral-900">{meal.name}</h4>
                          <p className="text-xs text-neutral-500 font-light">
                            {Math.round(meal.calories)} cal
                            {meal.protein > 0 && ` • ${Math.round(meal.protein)}g protein`}
                            {meal.carbs > 0 && ` • ${Math.round(meal.carbs)}g carbs`}
                            {meal.fats > 0 && ` • ${Math.round(meal.fats)}g fat`}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteMeal(meal.id)}
                          className="p-2 hover:bg-red-50 rounded text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}

                  {!(todayLogs[category.toLowerCase()] || []).length && (
                    <div className="p-4 text-center">
                      <p className="text-sm text-neutral-500 font-light mb-3">No meals logged</p>
                      <button
                        onClick={() => {
                          setExpandedCategory(category);
                          setShowMealModal(true);
                        }}
                        className="text-sm font-light text-neutral-900 hover:text-neutral-600"
                      >
                        + Add meal
                      </button>
                    </div>
                  )}
                </div>

                {/* Add Meal Button */}
                {(todayLogs[category.toLowerCase()] || []).length > 0 && (
                  <button
                    onClick={() => {
                      setExpandedCategory(category);
                      setShowMealModal(true);
                    }}
                    className="w-full py-3 border-t border-neutral-200 text-neutral-600 font-light hover:bg-neutral-50 flex items-center justify-center gap-2"
                  >
                    <Plus size={18} />
                    Add another meal
                  </button>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      {/* Quick Add Button */}
      <button
        onClick={() => setShowMealModal(true)}
        className="w-full py-4 bg-neutral-900 text-white rounded-lg font-light hover:bg-neutral-800 flex items-center justify-center gap-2 mb-6"
      >
        <Plus size={20} />
        Log Meal
      </button>

      {/* Saved Meals */}
      {savedMeals.length > 0 && (
        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <h3 className="font-light text-lg mb-4">Your Saved Meals</h3>
          <div className="space-y-2">
            {savedMeals.map(meal => (
              <button
                key={meal.id}
                onClick={() => {
                  logMeal(meal, selectedDate);
                }}
                className="w-full p-3 text-left border border-neutral-200 rounded hover:bg-neutral-50 transition-colors group"
              >
                <h4 className="font-light text-neutral-900">{meal.name}</h4>
                <p className="text-xs text-neutral-500 font-light group-hover:text-neutral-600">
                  {Math.round(meal.calories)} cal • {Math.round(meal.protein)}g protein
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <MealEntryModal
        isOpen={showMealModal}
        onClose={() => setShowMealModal(false)}
        onSave={handleMealSave}
        meal={editingMeal}
      />

      <NutritionGoalsModal
        isOpen={showGoalsModal}
        onClose={() => setShowGoalsModal(false)}
        goals={nutritionGoals}
        onSave={updateGoals}
      />
    </div>
  );
};
