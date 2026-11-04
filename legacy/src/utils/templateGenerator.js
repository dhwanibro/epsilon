import { sportTemplates } from '../data/sportTemplates';
import { strengthTemplates, getWorkoutFromTemplate, getAllWorkoutsForTemplate } from '../data/strengthTemplates';

/**
 * Generate a weekly workout schedule based on onboarding data
 * @param {Object} config - Configuration object
 * @returns {Object} Schedule object with date keys and workout arrays
 */
export function generateWeeklySchedule(config) {
  const {
    selectedSports = [],
    timeCommitments = {},
    sportTemplatesSelection = {},
    strengthTemplate = '',
    athleteType = 'casual'
  } = config;

  // Create training plan based on all selected sports
  const trainingPlan = createTrainingPlan({
    selectedSports,
    timeCommitments,
    sportTemplatesSelection,
    strengthTemplate,
    athleteType
  });

  // Generate schedule for the current week and next 3 weeks
  const schedule = {};
  const today = new Date();
  const startOfWeek = getStartOfWeek(today);

  // Generate 4 weeks of schedule
  for (let week = 0; week < 4; week++) {
    const weekSchedule = distributeWorkoutsAcrossWeek(trainingPlan, startOfWeek, week);
    Object.assign(schedule, weekSchedule);
  }

  return schedule;
}

/**
 * Get sport template data from the templates
 */
function getSportTemplateData(selectedSport, sportTemplateId) {
  const sportList = sportTemplates[selectedSport];
  if (!sportList || sportList.length === 0) return null;

  const template = sportList.find(t => t.id === sportTemplateId);
  return template || sportList[0]; // Default to first if not found
}

/**
 * Get strength template data
 */
function getStrengthTemplateData(strengthTemplateId) {
  const template = strengthTemplates.find(t => t.id === strengthTemplateId);
  return template || strengthTemplates[0]; // Default to first if not found
}

/**
 * Create a training plan with workouts organized by type
 */
function createTrainingPlan({ selectedSports, timeCommitments, sportTemplatesSelection, strengthTemplate, athleteType }) {
  const plan = {
    allWorkouts: [],
    restDays: athleteType === 'competitive' ? 1 : 2
  };

  // Generate workouts for each selected sport
  selectedSports.forEach(sport => {
    const weeklyHours = parseFloat(timeCommitments[sport]) || 0;
    
    if (sport === 'Strength Training' && strengthTemplate) {
      // Handle strength training specifically
      const strengthTemplateData = getStrengthTemplateData(strengthTemplate);
      const sessionsPerWeek = Math.max(2, Math.min(6, Math.round(weeklyHours / 1.5)));
      const strengthWorkouts = generateStrengthWorkouts(strengthTemplateData, sessionsPerWeek, athleteType);
      plan.allWorkouts.push(...strengthWorkouts);
    } else {
      // Handle other sports
      const templateId = sportTemplatesSelection[sport];
      const template = getSportTemplateData(sport, templateId);
      
      // Calculate sessions per week based on hours (roughly 1-2 hours per session)
      const sessionsPerWeek = Math.max(1, Math.min(6, Math.round(weeklyHours / 1.5)));
      
      // Generate workouts for this sport
      const sportWorkouts = generateSportWorkoutsForActivity(sport, template, sessionsPerWeek, athleteType);
      plan.allWorkouts.push(...sportWorkouts);
    }
  });

  return plan;
}

/**
 * Generate sport-specific workouts for a single activity
 */
function generateSportWorkoutsForActivity(sport, template, sessionsPerWeek, athleteType) {
  const templateName = template ? template.name : sport;
  const templateDesc = template ? template.desc : `General ${sport} training`;
  const templateId = template ? template.id : sport.toLowerCase().replace(/\s+/g, '-');
  
  const workoutTypes = [
    {
      suffix: 'main',
      name: 'Main Training',
      intensity: 'High',
      description: templateDesc
    },
    {
      suffix: 'technical',
      name: 'Technical Work',
      intensity: 'Medium',
      description: 'Skill development and technique refinement'
    },
    {
      suffix: 'conditioning',
      name: 'Conditioning',
      intensity: 'Medium',
      description: 'Sport-specific conditioning and endurance'
    },
    {
      suffix: 'recovery',
      name: 'Active Recovery',
      intensity: 'Low',
      description: 'Light training for recovery'
    }
  ];
  
  const workouts = [];
  for (let i = 0; i < sessionsPerWeek && i < workoutTypes.length; i++) {
    const workoutType = workoutTypes[i];
    workouts.push({
      id: `${templateId}-${workoutType.suffix}-${i}`,
      name: `${sport} - ${workoutType.name}`,
      type: 'Sport-Specific',
      sport: sport,
      intensity: workoutType.intensity,
      description: workoutType.description,
      exercises: []
    });
  }
  
  return workouts;
}

/**
 * Generate strength workouts based on template and sessions per week
 */
function generateStrengthWorkouts(template, sessionsPerWeek, athleteType) {
  
  // Get all workouts for this template
  const templateWorkouts = getAllWorkoutsForTemplate(template.id);
  
  if (!templateWorkouts || templateWorkouts.length === 0) {
    // Fallback to simple workouts if template has no workouts defined
    const defaultWorkouts = [
      { 
        name: 'Upper Body', 
        description: 'Upper body strength',
        exercises: [
          { id: 1, name: 'Bench Press', sets: 4, reps: '8-10', restSeconds: 120 },
          { id: 2, name: 'Barbell Row', sets: 4, reps: '8-10', restSeconds: 120 },
          { id: 3, name: 'Overhead Press', sets: 3, reps: '10-12', restSeconds: 90 }
        ]
      },
      { 
        name: 'Lower Body', 
        description: 'Lower body strength',
        exercises: [
          { id: 1, name: 'Squat', sets: 4, reps: '8-10', restSeconds: 150 },
          { id: 2, name: 'Romanian Deadlift', sets: 3, reps: '10-12', restSeconds: 120 },
          { id: 3, name: 'Leg Press', sets: 3, reps: '12-15', restSeconds: 90 }
        ]
      }
    ];
    
    const selected = defaultWorkouts.slice(0, Math.min(sessionsPerWeek, defaultWorkouts.length));
    return selected.map((workout, idx) => ({
      id: `${template.id}-${idx}`,
      name: `${template.name} - ${workout.name}`,
      type: 'Strength',
      sport: 'Strength Training',
      intensity: 'High',
      description: workout.description,
      exercises: workout.exercises
    }));
  }

  // Use the template's actual workouts
  const selected = templateWorkouts.slice(0, Math.min(sessionsPerWeek, templateWorkouts.length));

  return selected.map((workout, idx) => ({
    id: `${template.id}-${idx}`,
    name: `${template.name} - ${workout.name}`,
    type: 'Strength',
    sport: 'Strength Training',
    intensity: 'High',
    description: workout.description || template.desc,
    exercises: workout.exercises || []
  }));
}

/**
 * Distribute workouts across the week intelligently
 * FIXES: 1:1 workout to day mapping, proper conflict detection, smart distribution
 */
function distributeWorkoutsAcrossWeek(trainingPlan, startOfWeek, weekOffset) {
  const schedule = {};
  const weekStart = new Date(startOfWeek);
  weekStart.setDate(weekStart.getDate() + (weekOffset * 7));

  // Create a weekly template (7 days)
  const weeklyPlan = Array(7).fill(null).map(() => []);

  const { allWorkouts, restDays } = trainingPlan;
  const availableDays = 7 - restDays;

  console.log(`📅 Distributing ${allWorkouts.length} workouts across week ${weekOffset + 1}`);

  // FIXED LOGIC: Assign each workout to a specific day without duplication
  const dayAssignments = assignWorkoutsToDays({
    allWorkouts,
    availableDays,
    restDays
  });

  console.log('📊 Distribution plan:');
  dayAssignments.forEach(({ dayIndex, workouts }) => {
    const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dayIndex];
    console.log(`  ${dayName}: ${workouts.map(w => w.name).join(', ')}`);
  });

  // Apply the assignments to the weekly plan
  dayAssignments.forEach(({ dayIndex, workouts }) => {
    weeklyPlan[dayIndex] = workouts;
  });

  // Convert to date-keyed schedule
  for (let day = 0; day < 7; day++) {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + day);
    const dateKey = date.toISOString().split('T')[0];
    
    if (weeklyPlan[day].length > 0) {
      schedule[dateKey] = weeklyPlan[day];
    }
  }

  return schedule;
}

/**
 * FIXED: Intelligent workout-to-day assignment algorithm
 * Ensures even distribution, conflict detection, and smart spacing
 */
function assignWorkoutsToDays({ allWorkouts, availableDays, restDays }) {
  const assignments = Array(7).fill(null).map((_, i) => ({ dayIndex: i, workouts: [] }));
  
  // Sort workouts by intensity (High first) for better distribution
  const sortedWorkouts = [...allWorkouts].sort((a, b) => {
    const intensityOrder = { 'High': 0, 'Medium': 1, 'Low': 2 };
    return intensityOrder[a.intensity] - intensityOrder[b.intensity];
  });

  // Calculate ideal days to use (skip Sunday and Saturday typically for rest)
  const preferredDays = [1, 2, 3, 4, 5]; // Mon-Fri
  const maxWorkoutsPerDay = 2; // Don't overload any single day
  
  // Distribute workouts evenly
  let currentDayIndex = 0;
  sortedWorkouts.forEach((workout, workoutIdx) => {
    // Find the next best day that:
    // 1. Isn't overloaded (< maxWorkoutsPerDay)
    // 2. Doesn't have too many high-intensity workouts
    // 3. Prefers Mon-Fri
    
    let attempts = 0;
    let selectedDay = preferredDays[currentDayIndex % preferredDays.length];
    
    while (attempts < 7) {
      const dayAssignment = assignments[selectedDay];
      const highIntensityCount = dayAssignment.workouts.filter(w => w.intensity === 'High').length;
      const totalWorkouts = dayAssignment.workouts.length;
      
      // Good day if:
      // - Less than max workouts
      // - If this is high intensity, no other high intensity workouts that day
      const isGoodDay = totalWorkouts < maxWorkoutsPerDay && 
                        (workout.intensity !== 'High' || highIntensityCount === 0);
      
      if (isGoodDay) {
        dayAssignment.workouts.push({ ...workout, status: 'planned' });
        currentDayIndex++;
        break;
      }
      
      // Try next day
      currentDayIndex++;
      selectedDay = preferredDays[currentDayIndex % preferredDays.length];
      attempts++;
    }
    
    // If no good day found after trying all, just add to least busy day
    if (attempts >= 7) {
      const leastBusyDay = assignments
        .filter((_, idx) => preferredDays.includes(idx))
        .sort((a, b) => a.workouts.length - b.workouts.length)[0];
      leastBusyDay.workouts.push({ ...workout, status: 'planned' });
    }
  });

  // Return only days with workouts
  return assignments.filter(a => a.workouts.length > 0);
}



/**
 * Get the start of the week (Monday)
 */
function getStartOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  return new Date(d.setDate(diff));
}

/**
 * Get templates from onboarding selections for use in PlanWorkoutModal
 * @param {string} selectedSport - The sport selected during onboarding
 * @param {string} sportTemplateId - The sport template ID
 * @param {string} strengthTemplateId - The strength template ID (if applicable)
 * @returns {Object} Object containing sport and strength templates
 */
export function getOnboardingTemplates(selectedSport, sportTemplateId, strengthTemplateId) {
  const templates = {
    sportTemplates: [],
    strengthTemplates: []
  };

  // Get all sport templates for the selected sport
  if (selectedSport && sportTemplates[selectedSport]) {
    templates.sportTemplates = sportTemplates[selectedSport].map(template => ({
      ...template,
      type: 'Sport-Specific',
      category: 'sport',
      intensity: template.difficulty === 'advanced' ? 'High' : template.difficulty === 'intermediate' ? 'Medium' : 'Low',
      exercises: [] // Will be populated when selected
    }));
  }

  // Get strength template if selected
  if (strengthTemplateId) {
    const strengthTemplate = strengthTemplates.find(t => t.id === strengthTemplateId);
    if (strengthTemplate) {
      templates.strengthTemplates = [{
        ...strengthTemplate,
        type: 'Strength',
        category: 'strength',
        intensity: 'High',
        exercises: [] // Will be populated when selected
      }];
    }
  }

  return templates;
}

/**
 * Convert template ID to full template object with exercises
 * @param {string} templateId - Template ID
 * @param {string} selectedSport - Sport context
 * @returns {Object|null} Full template object or null
 */
export function getTemplateById(templateId, selectedSport) {
  // Check sport templates
  if (selectedSport && sportTemplates[selectedSport]) {
    const sportTemplate = sportTemplates[selectedSport].find(t => t.id === templateId);
    if (sportTemplate) {
      return {
        ...sportTemplate,
        type: 'Sport-Specific',
        intensity: sportTemplate.difficulty === 'advanced' ? 'High' : 
                   sportTemplate.difficulty === 'intermediate' ? 'Medium' : 'Low',
        exercises: generateExercisesForTemplate(sportTemplate, selectedSport)
      };
    }
  }

  // Check strength templates
  const strengthTemplate = strengthTemplates.find(t => t.id === templateId);
  if (strengthTemplate) {
    return {
      ...strengthTemplate,
      type: 'Strength',
      intensity: 'High',
      exercises: generateExercisesForStrengthTemplate(strengthTemplate)
    };
  }

  return null;
}

/**
 * Generate placeholder exercises for sport templates
 */
function generateExercisesForTemplate(template, sport) {
  // This would ideally come from a database or more detailed template data
  // For now, return placeholder structure
  return [
    { id: 1, name: `${sport} Drill 1`, sets: 3, reps: 10 },
    { id: 2, name: `${sport} Drill 2`, sets: 3, reps: 10 },
    { id: 3, name: 'Conditioning', duration: '20 mins' }
  ];
}

/**
 * Generate placeholder exercises for strength templates
 */
function generateExercisesForStrengthTemplate(template) {
  const exercises = {
    'ppl': [
      { id: 1, name: 'Bench Press', sets: 4, reps: 8 },
      { id: 2, name: 'Overhead Press', sets: 3, reps: 10 },
      { id: 3, name: 'Tricep Dips', sets: 3, reps: 12 }
    ],
    'upper_lower': [
      { id: 1, name: 'Barbell Row', sets: 4, reps: 8 },
      { id: 2, name: 'Pull-ups', sets: 3, reps: 10 },
      { id: 3, name: 'Face Pulls', sets: 3, reps: 15 }
    ],
    'hdt': [
      { id: 1, name: 'Squat', sets: 1, reps: 6, notes: 'To failure' },
      { id: 2, name: 'Leg Press', sets: 1, reps: 8, notes: 'To failure' }
    ]
  };

  return exercises[template.id] || [
    { id: 1, name: 'Compound Exercise 1', sets: 3, reps: 8 },
    { id: 2, name: 'Compound Exercise 2', sets: 3, reps: 10 }
  ];
}
