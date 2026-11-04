import { useLocalStorage } from './useLocalStorage';

/**
 * Nutrition tracking state management
 */
export const useNutritionState = () => {
  const [dailyLogs, setDailyLogs] = useLocalStorage('nutrition-logs', {});
  const [savedMeals, setSavedMeals] = useLocalStorage('saved-meals', []);
  const [nutritionGoals, setNutritionGoals] = useLocalStorage('nutrition-goals', {
    calories: 2650,
    protein: 180,
    carbs: 300,
    fats: 75
  });

  // Get today's key
  const getTodayKey = () => {
    return new Date().toISOString().split('T')[0];
  };

  // Get logs for a specific date
  const getLogsForDate = (date) => {
    const dateKey = date || getTodayKey();
    return dailyLogs[dateKey] || [];
  };

  // Get today's totals
  const getTodayTotals = () => {
    const todayLogs = getLogsForDate();
    return todayLogs.reduce((totals, log) => ({
      calories: totals.calories + (log.calories || 0),
      protein: totals.protein + (log.protein || 0),
      carbs: totals.carbs + (log.carbs || 0),
      fats: totals.fats + (log.fats || 0)
    }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
  };

  // Log a meal
  const logMeal = (meal, date) => {
    const dateKey = date || getTodayKey();
    const mealEntry = {
      id: Date.now(),
      ...meal,
      loggedAt: new Date().toISOString()
    };
    
    setDailyLogs(prev => ({
      ...prev,
      [dateKey]: [...(prev[dateKey] || []), mealEntry]
    }));
  };

  // Remove a meal log
  const removeMealLog = (mealId, date) => {
    const dateKey = date || getTodayKey();
    setDailyLogs(prev => ({
      ...prev,
      [dateKey]: (prev[dateKey] || []).filter(m => m.id !== mealId)
    }));
  };

  // Save a meal for quick logging
  const saveMeal = (meal) => {
    const savedMeal = {
      id: Date.now(),
      ...meal,
      savedAt: new Date().toISOString()
    };
    setSavedMeals([...savedMeals, savedMeal]);
    return savedMeal;
  };

  // Delete a saved meal
  const deleteSavedMeal = (mealId) => {
    setSavedMeals(savedMeals.filter(m => m.id !== mealId));
  };

  // Update nutrition goals
  const updateGoals = (goals) => {
    setNutritionGoals({ ...nutritionGoals, ...goals });
  };

  return {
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
  };
};
