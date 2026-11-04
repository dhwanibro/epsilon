// Celebrity nutrition templates
export const nutritionTemplates = [
  {
    id: 'janhvi-balanced',
    name: 'Janhvi Kapoor\'s Balanced Diet',
    author: 'Janhvi Kapoor',
    authorImage: '👩‍🎤', // Replace with actual image URL
    price: 499,
    currency: 'INR',
    isPro: true,
    category: 'balanced',
    difficulty: 'beginner',
    description: 'Bollywood star\'s go-to nutrition for staying fit, energized, and camera-ready',
    longDescription: 'This balanced approach focuses on whole foods, lean proteins, and smart carbs. Perfect for maintaining energy throughout busy days while keeping your physique in check.',
    features: [
      'High in protein for muscle maintenance',
      'Moderate carbs for sustained energy',
      'Healthy fats for hormone balance',
      'Flexible meal timing',
      'Easy to follow'
    ],
    targetCalories: 1900,
    macros: {
      protein: 140,
      carbs: 180,
      fat: 60,
      calories: 1900
    },
    mealPlan: {
      breakfast: {
        name: 'Power Oats Bowl',
        suggestion: 'Oats with chia seeds, berries, and almond butter',
        description: 'Start your day with slow-digesting carbs and antioxidants',
        macros: { protein: 25, carbs: 45, fat: 12, calories: 380 },
        timing: '7:00 AM - 9:00 AM',
        alternatives: [
          'Greek yogurt parfait with granola',
          'Whole grain toast with eggs and avocado',
          'Protein smoothie with banana and spinach'
        ]
      },
      midMorning: {
        name: 'Energizing Snack',
        suggestion: 'Apple slices with almond butter',
        description: 'Keep energy stable between meals',
        macros: { protein: 5, carbs: 20, fat: 8, calories: 165 },
        timing: '10:30 AM - 11:00 AM',
        alternatives: [
          'Protein bar',
          'Handful of nuts',
          'Rice cakes with hummus'
        ]
      },
      lunch: {
        name: 'Lean & Green',
        suggestion: 'Grilled chicken breast with quinoa and roasted vegetables',
        description: 'Protein-packed meal to fuel your afternoon',
        macros: { protein: 50, carbs: 65, fat: 18, calories: 610 },
        timing: '1:00 PM - 2:00 PM',
        alternatives: [
          'Salmon with brown rice and broccoli',
          'Turkey wrap with sweet potato',
          'Tofu stir-fry with vegetables'
        ]
      },
      afternoon: {
        name: 'Pre-Workout Fuel',
        suggestion: 'Greek yogurt with honey and berries',
        description: 'Light protein and quick carbs before training',
        macros: { protein: 20, carbs: 25, fat: 8, calories: 255 },
        timing: '4:00 PM - 5:00 PM',
        alternatives: [
          'Protein shake with banana',
          'Rice cakes with jam',
          'Trail mix'
        ]
      },
      dinner: {
        name: 'Recovery Meal',
        suggestion: 'Grilled salmon with sweet potato and sautéed spinach',
        description: 'Omega-3s and complex carbs for recovery',
        macros: { protein: 40, carbs: 25, fat: 14, calories: 390 },
        timing: '7:00 PM - 8:00 PM',
        alternatives: [
          'Lean beef with quinoa and asparagus',
          'White fish with couscous and vegetables',
          'Chicken thighs with roasted Brussels sprouts'
        ]
      }
    },
    adaptiveRecommendations: true,
    flexibility: 'moderate',
    dietaryRestrictions: ['vegetarian-adaptable'],
    supplements: [
      'Multivitamin',
      'Omega-3 (if not eating fish)',
      'Vitamin D'
    ],
    hydration: '3-4 liters daily',
    notes: 'Adjust portions based on hunger and activity level. Pre-workout meal timing depends on your training schedule.'
  },
  
  {
    id: 'virat-performance',
    name: 'Virat Kohli\'s Performance Nutrition',
    author: 'Virat Kohli',
    authorImage: '🏏',
    price: 599,
    currency: 'INR',
    isPro: true,
    category: 'performance',
    difficulty: 'intermediate',
    description: 'Elite cricket athlete\'s high-performance nutrition for peak athletic output',
    longDescription: 'Designed for serious athletes who demand peak performance. High protein, strategic carb timing, and optimal nutrient timing around training.',
    features: [
      'High protein for muscle recovery',
      'Strategic carb timing around workouts',
      'Anti-inflammatory foods',
      'Optimized for athletic performance',
      'Meal timing precision'
    ],
    targetCalories: 2800,
    macros: {
      protein: 210,
      carbs: 320,
      fat: 80,
      calories: 2800
    },
    mealPlan: {
      breakfast: {
        name: 'Champion\'s Start',
        suggestion: 'Egg white omelette with whole grain toast, avocado, and fruit',
        description: 'High protein, complex carbs to fuel morning training',
        macros: { protein: 45, carbs: 70, fat: 18, calories: 610 },
        timing: '6:30 AM',
        alternatives: [
          'Protein pancakes with berries',
          'Smoothie bowl with protein powder',
          'Scrambled eggs with quinoa'
        ]
      },
      midMorning: {
        name: 'Recovery Boost',
        suggestion: 'Protein shake with banana and peanut butter',
        description: 'Post-training recovery window',
        macros: { protein: 35, carbs: 40, fat: 12, calories: 400 },
        timing: '9:30 AM (Post-workout)',
        alternatives: [
          'Greek yogurt with granola',
          'Protein bar and fruit',
          'Chocolate milk and almonds'
        ]
      },
      lunch: {
        name: 'Power Lunch',
        suggestion: 'Grilled chicken breast, brown rice, mixed vegetables, and side salad',
        description: 'Balanced macros to sustain afternoon energy',
        macros: { protein: 60, carbs: 90, fat: 20, calories: 780 },
        timing: '1:00 PM',
        alternatives: [
          'Lean beef with sweet potato and broccoli',
          'Turkey breast with jasmine rice',
          'Grilled fish with couscous'
        ]
      },
      afternoon: {
        name: 'Pre-Training Fuel',
        suggestion: 'Rice cakes with honey and banana',
        description: 'Quick-digesting carbs before training',
        macros: { protein: 8, carbs: 60, fat: 2, calories: 285 },
        timing: '4:00 PM (1h before training)',
        alternatives: [
          'White rice with lean protein',
          'Sports drink and pretzels',
          'Bagel with jam'
        ]
      },
      dinner: {
        name: 'Recovery & Rebuild',
        suggestion: 'Grilled salmon, quinoa, roasted vegetables, and leafy greens',
        description: 'High protein, anti-inflammatory, nutrient-dense',
        macros: { protein: 62, carbs: 60, fat: 28, calories: 725 },
        timing: '8:00 PM',
        alternatives: [
          'Chicken breast with brown rice',
          'Lean steak with sweet potato',
          'Tuna with whole grain pasta'
        ]
      }
    },
    adaptiveRecommendations: true,
    flexibility: 'strict',
    dietaryRestrictions: ['non-vegetarian'],
    supplements: [
      'Whey protein',
      'Creatine monohydrate',
      'BCAAs',
      'Omega-3',
      'Vitamin D3',
      'Magnesium',
      'Multivitamin'
    ],
    hydration: '4-5 liters daily + electrolytes during training',
    notes: 'Carb intake varies with training intensity. On rest days, reduce carbs by 20-30%.'
  },

  {
    id: 'deepika-wellness',
    name: 'Deepika Padukone\'s Wellness Plan',
    author: 'Deepika Padukone',
    authorImage: '💃',
    price: 449,
    currency: 'INR',
    isPro: true,
    category: 'wellness',
    difficulty: 'beginner',
    description: 'Actress\'s balanced approach to fitness nutrition and overall wellness',
    longDescription: 'Focus on whole foods, mindful eating, and sustainable habits. Perfect for busy lifestyles while maintaining a fit physique.',
    features: [
      'Whole food focused',
      'Mindful eating principles',
      'Sustainable habits',
      'Energy balance',
      'Easy meal prep'
    ],
    targetCalories: 2000,
    macros: {
      protein: 130,
      carbs: 200,
      fat: 65,
      calories: 2000
    },
    mealPlan: {
      breakfast: {
        name: 'Nourishing Morning',
        suggestion: 'Smoothie bowl with protein, fruits, nuts, and seeds',
        description: 'Nutrient-dense start with antioxidants',
        macros: { protein: 25, carbs: 50, fat: 15, calories: 425 },
        timing: '8:00 AM',
        alternatives: [
          'Avocado toast with poached eggs',
          'Yogurt parfait with granola',
          'Protein oats with berries'
        ]
      },
      midMorning: {
        name: 'Light Snack',
        suggestion: 'Mixed nuts and fresh fruit',
        description: 'Healthy fats and natural sugars',
        macros: { protein: 8, carbs: 20, fat: 12, calories: 215 },
        timing: '11:00 AM',
        alternatives: [
          'Hummus with veggie sticks',
          'Protein smoothie',
          'Rice cakes with nut butter'
        ]
      },
      lunch: {
        name: 'Balanced Plate',
        suggestion: 'Grilled paneer or chicken with multigrain roti and dal',
        description: 'Traditional Indian-inspired balanced meal',
        macros: { protein: 40, carbs: 65, fat: 18, calories: 580 },
        timing: '1:30 PM',
        alternatives: [
          'Brown rice bowl with grilled vegetables',
          'Quinoa salad with chickpeas',
          'Whole wheat pasta with vegetables'
        ]
      },
      evening: {
        name: 'Pre-Activity Snack',
        suggestion: 'Banana with almond butter',
        description: 'Quick energy before workout or evening walk',
        macros: { protein: 7, carbs: 30, fat: 10, calories: 230 },
        timing: '5:30 PM',
        alternatives: [
          'Apple with cheese',
          'Trail mix',
          'Protein bar'
        ]
      },
      dinner: {
        name: 'Light & Satisfying',
        suggestion: 'Grilled fish or tofu with roasted vegetables and brown rice',
        description: 'Light but satisfying evening meal',
        macros: { protein: 50, carbs: 35, fat: 10, calories: 430 },
        timing: '8:00 PM',
        alternatives: [
          'Chicken soup with whole grain bread',
          'Vegetable stir-fry with lean protein',
          'Salad with grilled chicken'
        ]
      }
    },
    adaptiveRecommendations: true,
    flexibility: 'flexible',
    dietaryRestrictions: ['vegetarian-adaptable', 'gluten-free-adaptable'],
    supplements: [
      'Multivitamin',
      'Probiotics',
      'Vitamin D',
      'Optional: Collagen'
    ],
    hydration: '3 liters daily + herbal teas',
    notes: 'Focus on listening to your body. Adjust portions based on hunger cues and activity.'
  },

  {
    id: 'ranveer-high-energy',
    name: 'Ranveer Singh\'s High Energy Diet',
    author: 'Ranveer Singh',
    authorImage: '🎬',
    price: 549,
    currency: 'INR',
    isPro: true,
    category: 'bulking',
    difficulty: 'advanced',
    description: 'High-calorie nutrition plan for building muscle and maintaining intense energy',
    longDescription: 'For those looking to add size and maintain energy through demanding schedules. High calorie, high protein, strategic eating.',
    features: [
      'High calorie for muscle gain',
      'Multiple meals throughout day',
      'Strategic nutrient timing',
      'Energy optimization',
      'Performance focused'
    ],
    targetCalories: 3200,
    macros: {
      protein: 240,
      carbs: 380,
      fat: 90,
      calories: 3200
    },
    mealPlan: {
      breakfast: {
        name: 'Big Start',
        suggestion: 'Scrambled eggs, oats, peanut butter, banana, and protein shake',
        description: 'Massive protein and carb load to start the day',
        macros: { protein: 55, carbs: 90, fat: 24, calories: 780 },
        timing: '7:00 AM',
        alternatives: [
          'Protein pancakes with eggs on side',
          'Large smoothie with oats',
          'Egg white omelette with hash browns'
        ]
      },
      midMorning: {
        name: 'Meal 2',
        suggestion: 'Chicken breast wrap with avocado and fruit',
        description: 'Keep feeding the muscles',
        macros: { protein: 45, carbs: 60, fat: 18, calories: 570 },
        timing: '10:00 AM',
        alternatives: [
          'Protein shake with granola',
          'Turkey sandwich on whole wheat',
          'Greek yogurt with nuts and honey'
        ]
      },
      lunch: {
        name: 'Power Meal',
        suggestion: 'Double portion grilled chicken, large serving jasmine rice, vegetables',
        description: 'Biggest meal of the day',
        macros: { protein: 70, carbs: 110, fat: 20, calories: 900 },
        timing: '1:00 PM',
        alternatives: [
          'Lean beef with pasta',
          'Salmon with quinoa',
          'Turkey with brown rice'
        ]
      },
      preWorkout: {
        name: 'Training Fuel',
        suggestion: 'Rice cakes, honey, banana, and pre-workout',
        description: 'Fast-acting carbs for explosive training',
        macros: { protein: 10, carbs: 70, fat: 3, calories: 340 },
        timing: '4:30 PM (45min pre-workout)',
        alternatives: [
          'White rice with lean protein',
          'Bagel with jam',
          'Sports drink with pretzels'
        ]
      },
      postWorkout: {
        name: 'Recovery Window',
        suggestion: 'Double scoop protein shake with dextrose and creatine',
        description: 'Immediate post-workout nutrition',
        macros: { protein: 50, carbs: 60, fat: 5, calories: 475 },
        timing: 'Immediately after training',
        alternatives: [
          'Chocolate milk and protein bar',
          'Chicken and rice',
          'Mass gainer shake'
        ]
      },
      dinner: {
        name: 'Final Meal',
        suggestion: 'Salmon or steak with sweet potato and vegetables',
        description: 'High quality protein and fats',
        macros: { protein: 60, carbs: 50, fat: 20, calories: 630 },
        timing: '8:30 PM',
        alternatives: [
          'Grilled chicken with quinoa',
          'Lean beef with brown rice',
          'Turkey with roasted vegetables'
        ]
      }
    },
    adaptiveRecommendations: true,
    flexibility: 'moderate',
    dietaryRestrictions: ['non-vegetarian'],
    supplements: [
      'Whey protein (critical)',
      'Creatine monohydrate',
      'BCAAs',
      'Pre-workout',
      'Mass gainer (optional)',
      'Omega-3',
      'Multivitamin',
      'Vitamin D'
    ],
    hydration: '5+ liters daily',
    notes: 'This is an aggressive muscle-building plan. Reduce calories by 500 on rest days. Track weight weekly.'
  }
];

// Helper functions
export const getNutritionTemplateById = (id) => {
  return nutritionTemplates.find(template => template.id === id);
};

export const getNutritionTemplatesByCategory = (category) => {
  return nutritionTemplates.filter(template => template.category === category);
};

export const getAllNutritionTemplates = () => {
  return nutritionTemplates;
};

export const getPremiumNutritionTemplates = () => {
  return nutritionTemplates.filter(template => template.isPro);
};

// Calculate adjusted macros based on user activity
export const adjustMacrosForActivity = (template, activityLevel) => {
  const baseCalories = template.targetCalories;
  const adjustments = {
    'sedentary': 0.8,
    'light': 0.9,
    'moderate': 1.0,
    'active': 1.1,
    'very-active': 1.2
  };
  
  const multiplier = adjustments[activityLevel] || 1.0;
  
  return {
    protein: Math.round(template.macros.protein * multiplier),
    carbs: Math.round(template.macros.carbs * multiplier),
    fat: Math.round(template.macros.fat * multiplier),
    calories: Math.round(template.macros.calories * multiplier)
  };
};

// Dynamic macro adjustment based on what user already ate
export const getDynamicMealSuggestion = (template, mealType, macrosEatenToday) => {
  const meal = template.mealPlan[mealType];
  if (!meal) return null;
  
  const dailyTarget = template.macros;
  const remaining = {
    protein: dailyTarget.protein - macrosEatenToday.protein,
    carbs: dailyTarget.carbs - macrosEatenToday.carbs,
    fat: dailyTarget.fat - macrosEatenToday.fat,
    calories: dailyTarget.calories - macrosEatenToday.calories
  };
  
  // If user is significantly over/under on any macro, suggest adjustment
  const proteinRatio = macrosEatenToday.protein / dailyTarget.protein;
  const carbRatio = macrosEatenToday.carbs / dailyTarget.carbs;
  
  let adjustment = '';
  if (proteinRatio < 0.3 && mealType === 'lunch') {
    adjustment = 'Higher protein option recommended - you\'re low on protein today';
  } else if (carbRatio > 0.6 && mealType === 'lunch') {
    adjustment = 'Lower carb option recommended - you\'ve had plenty of carbs';
  }
  
  return {
    ...meal,
    remaining,
    adjustment,
    adjustedMacros: {
      protein: Math.round(remaining.protein / 2), // Rough estimate for this meal
      carbs: Math.round(remaining.carbs / 2),
      fat: Math.round(remaining.fat / 2)
    }
  };
};

// Workout-aware adjustment
export const adjustForWorkout = (template, mealType, workoutToday, workoutIntensity) => {
  const meal = template.mealPlan[mealType];
  if (!meal || !workoutToday) return meal;
  
  // Pre-workout: add carbs
  if (mealType === 'preWorkout' || mealType === 'afternoon') {
    return {
      ...meal,
      suggestion: meal.suggestion + ' + extra 20-30g carbs for workout fuel',
      macros: {
        ...meal.macros,
        carbs: meal.macros.carbs + 25,
        calories: meal.macros.calories + 100
      }
    };
  }
  
  // Post-workout: boost protein and carbs
  if (mealType === 'postWorkout' || mealType === 'dinner') {
    const proteinBoost = workoutIntensity === 'high' ? 20 : 10;
    const carbBoost = workoutIntensity === 'high' ? 30 : 15;
    
    return {
      ...meal,
      suggestion: meal.suggestion + ` + extra ${proteinBoost}g protein, ${carbBoost}g carbs for recovery`,
      macros: {
        ...meal.macros,
        protein: meal.macros.protein + proteinBoost,
        carbs: meal.macros.carbs + carbBoost,
        calories: meal.macros.calories + (proteinBoost * 4) + (carbBoost * 4)
      }
    };
  }
  
  return meal;
};

export default nutritionTemplates;
