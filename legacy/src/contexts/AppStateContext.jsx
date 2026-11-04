import React, { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { friendsScheduledEvents } from '../data/mockData';

const AppStateContext = createContext();

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return context;
};

export const AppStateProvider = ({ children }) => {
  // Joined events state
  const [joinedEvents, setJoinedEvents] = useLocalStorage(
    'joined-events',
    friendsScheduledEvents.filter(e => e.joined).map(e => e.id)
  );

  // Friends list
  const [friends, setFriends] = useLocalStorage('friends', [
    { id: 1, name: 'Sarah M.', avatar: '👩', status: 'active' },
    { id: 2, name: 'James K.', avatar: '👨', status: 'active' },
    { id: 3, name: 'Alex Chen', avatar: '🧑', status: 'active' },
    { id: 4, name: 'Mike P.', avatar: '👨‍🦰', status: 'active' }
  ]);

  // Custom events created by friends
  const [customFriendEvents, setCustomFriendEvents] = useLocalStorage('custom-friend-events', []);

  // Nutrition tracking
  const [nutritionLog, setNutritionLog] = useLocalStorage('nutrition-log', {});
  const [savedMeals, setSavedMeals] = useLocalStorage('saved-meals', [
    {
      id: 'meal-1',
      name: 'Chicken & Rice Bowl',
      calories: 520,
      protein: 45,
      carbs: 65,
      fats: 12,
      category: 'lunch'
    },
    {
      id: 'meal-2',
      name: 'Protein Smoothie',
      calories: 380,
      protein: 35,
      carbs: 42,
      fats: 8,
      category: 'snack'
    }
  ]);

  // Daily nutrition goals
  const [nutritionGoals, setNutritionGoals] = useLocalStorage('nutrition-goals', {
    calories: 2650,
    protein: 180,
    carbs: 300,
    fats: 75
  });

  const value = {
    joinedEvents,
    setJoinedEvents,
    friends,
    setFriends,
    customFriendEvents,
    setCustomFriendEvents,
    nutritionLog,
    setNutritionLog,
    savedMeals,
    setSavedMeals,
    nutritionGoals,
    setNutritionGoals
  };

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
};
