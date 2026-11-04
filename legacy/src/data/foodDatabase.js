// Comprehensive food database organized by category
export const foodDatabase = {
  proteins: [
    { id: 'p1', name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fats: 3.6, category: 'proteins' },
    { id: 'p2', name: 'Salmon (100g)', calories: 208, protein: 20, carbs: 0, fats: 13, category: 'proteins' },
    { id: 'p3', name: 'Ground Beef 90/10 (100g)', calories: 176, protein: 20, carbs: 0, fats: 10, category: 'proteins' },
    { id: 'p4', name: 'Eggs (2 large)', calories: 140, protein: 12, carbs: 1, fats: 10, category: 'proteins' },
    { id: 'p5', name: 'Greek Yogurt (1 cup)', calories: 100, protein: 17, carbs: 6, fats: 0, category: 'proteins' },
    { id: 'p6', name: 'Tofu (100g)', calories: 76, protein: 8, carbs: 2, fats: 5, category: 'proteins' },
    { id: 'p7', name: 'Whey Protein (1 scoop)', calories: 120, protein: 24, carbs: 3, fats: 1, category: 'proteins' },
    { id: 'p8', name: 'Tuna (100g)', calories: 132, protein: 28, carbs: 0, fats: 1, category: 'proteins' },
    { id: 'p9', name: 'Turkey Breast (100g)', calories: 135, protein: 30, carbs: 0, fats: 1, category: 'proteins' },
    { id: 'p10', name: 'Cottage Cheese (1 cup)', calories: 163, protein: 28, carbs: 6, fats: 2, category: 'proteins' }
  ],
  
  carbs: [
    { id: 'c1', name: 'White Rice (1 cup cooked)', calories: 205, protein: 4, carbs: 45, fats: 0.4, category: 'carbs' },
    { id: 'c2', name: 'Brown Rice (1 cup cooked)', calories: 216, protein: 5, carbs: 45, fats: 1.8, category: 'carbs' },
    { id: 'c3', name: 'Sweet Potato (1 medium)', calories: 112, protein: 2, carbs: 26, fats: 0, category: 'carbs' },
    { id: 'c4', name: 'Oatmeal (1 cup cooked)', calories: 166, protein: 6, carbs: 28, fats: 3.6, category: 'carbs' },
    { id: 'c5', name: 'Quinoa (1 cup cooked)', calories: 222, protein: 8, carbs: 39, fats: 3.6, category: 'carbs' },
    { id: 'c6', name: 'Whole Wheat Bread (2 slices)', calories: 160, protein: 8, carbs: 28, fats: 2, category: 'carbs' },
    { id: 'c7', name: 'Pasta (1 cup cooked)', calories: 220, protein: 8, carbs: 43, fats: 1.3, category: 'carbs' },
    { id: 'c8', name: 'Banana (1 medium)', calories: 105, protein: 1, carbs: 27, fats: 0, category: 'carbs' },
    { id: 'c9', name: 'Apple (1 medium)', calories: 95, protein: 0, carbs: 25, fats: 0, category: 'carbs' },
    { id: 'c10', name: 'Bagel (1 whole)', calories: 289, protein: 11, carbs: 56, fats: 2, category: 'carbs' }
  ],
  
  vegetables: [
    { id: 'v1', name: 'Broccoli (1 cup)', calories: 31, protein: 2.6, carbs: 6, fats: 0.3, category: 'vegetables' },
    { id: 'v2', name: 'Spinach (1 cup)', calories: 7, protein: 1, carbs: 1, fats: 0, category: 'vegetables' },
    { id: 'v3', name: 'Carrots (1 cup)', calories: 52, protein: 1, carbs: 12, fats: 0, category: 'vegetables' },
    { id: 'v4', name: 'Bell Peppers (1 cup)', calories: 39, protein: 1, carbs: 9, fats: 0, category: 'vegetables' },
    { id: 'v5', name: 'Tomatoes (1 cup)', calories: 32, protein: 1.6, carbs: 7, fats: 0, category: 'vegetables' },
    { id: 'v6', name: 'Cauliflower (1 cup)', calories: 25, protein: 2, carbs: 5, fats: 0, category: 'vegetables' },
    { id: 'v7', name: 'Green Beans (1 cup)', calories: 44, protein: 2, carbs: 10, fats: 0, category: 'vegetables' },
    { id: 'v8', name: 'Kale (1 cup)', calories: 33, protein: 2.2, carbs: 6, fats: 0.6, category: 'vegetables' }
  ],
  
  fats: [
    { id: 'f1', name: 'Avocado (1/2 medium)', calories: 120, protein: 1.5, carbs: 6, fats: 11, category: 'fats' },
    { id: 'f2', name: 'Almonds (1 oz)', calories: 164, protein: 6, carbs: 6, fats: 14, category: 'fats' },
    { id: 'f3', name: 'Peanut Butter (2 tbsp)', calories: 188, protein: 8, carbs: 7, fats: 16, category: 'fats' },
    { id: 'f4', name: 'Olive Oil (1 tbsp)', calories: 119, protein: 0, carbs: 0, fats: 14, category: 'fats' },
    { id: 'f5', name: 'Walnuts (1 oz)', calories: 185, protein: 4, carbs: 4, fats: 18, category: 'fats' },
    { id: 'f6', name: 'Cheese (1 oz)', calories: 114, protein: 7, carbs: 1, fats: 9, category: 'fats' },
    { id: 'f7', name: 'Coconut Oil (1 tbsp)', calories: 117, protein: 0, carbs: 0, fats: 14, category: 'fats' }
  ],
  
  snacks: [
    { id: 's1', name: 'Protein Bar', calories: 200, protein: 20, carbs: 22, fats: 5, category: 'snacks' },
    { id: 's2', name: 'Rice Cakes (2)', calories: 70, protein: 1, carbs: 15, fats: 0, category: 'snacks' },
    { id: 's3', name: 'Trail Mix (1/4 cup)', calories: 173, protein: 5, carbs: 17, fats: 11, category: 'snacks' },
    { id: 's4', name: 'Dark Chocolate (1 oz)', calories: 170, protein: 2, carbs: 13, fats: 12, category: 'snacks' },
    { id: 's5', name: 'Granola Bar', calories: 120, protein: 2, carbs: 20, fats: 4, category: 'snacks' }
  ]
};

// Get all foods as a flat array
export const getAllFoods = () => {
  return Object.values(foodDatabase).flat();
};

// Search foods by name
export const searchFoods = (query) => {
  const allFoods = getAllFoods();
  const lowerQuery = query.toLowerCase();
  return allFoods.filter(food => 
    food.name.toLowerCase().includes(lowerQuery)
  );
};

// Get foods by category
export const getFoodsByCategory = (category) => {
  return foodDatabase[category] || [];
};

// Quick meal templates
export const mealTemplates = {
  bulking: [
    {
      id: 'bulk-1',
      name: 'High Protein Breakfast',
      foods: ['p4', 'c4', 'f1'],
      portions: [2, 1, 1]
    },
    {
      id: 'bulk-2',
      name: 'Post-Workout Mass Gainer',
      foods: ['p7', 'c1', 'c8'],
      portions: [2, 1.5, 2]
    }
  ],
  cutting: [
    {
      id: 'cut-1',
      name: 'Lean Protein Bowl',
      foods: ['p1', 'v1', 'v2'],
      portions: [1.5, 1, 2]
    },
    {
      id: 'cut-2',
      name: 'Light Lunch',
      foods: ['p8', 'v4', 'c9'],
      portions: [1, 1, 1]
    }
  ],
  athlete: [
    {
      id: 'athlete-1',
      name: 'Performance Lunch',
      foods: ['p1', 'c2', 'v1', 'f1'],
      portions: [1.5, 1, 1, 0.5]
    },
    {
      id: 'athlete-2',
      name: 'Recovery Dinner',
      foods: ['p2', 'c3', 'v3', 'f4'],
      portions: [1, 2, 1, 0.5]
    }
  ]
};
