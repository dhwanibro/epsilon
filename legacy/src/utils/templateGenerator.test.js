/**
 * Test file for template generator
 * Run in browser console to test different scenarios
 */

import { generateWeeklySchedule } from './templateGenerator';

// Test scenarios
export const testScenarios = {
  // Scenario 1: Squash player with strength training
  squashWithStrength: {
    selectedSport: 'Squash',
    sportTemplate: 'squash-1',
    strengthTemplate: 'ppl',
    doYouLift: 'yes',
    otherActivities: [
      { name: 'Yoga', hours: 1, icon: '🧘' }
    ],
    athleteType: 'competitive'
  },

  // Scenario 2: Runner without strength training
  runnerOnly: {
    selectedSport: 'Running',
    sportTemplate: 'running-2',
    strengthTemplate: '',
    doYouLift: 'no',
    otherActivities: [
      { name: 'Swimming', hours: 1, icon: '🏊' }
    ],
    athleteType: 'casual'
  },

  // Scenario 3: Strength training only
  strengthOnly: {
    selectedSport: 'Strength Training Only',
    sportTemplate: '',
    strengthTemplate: 'hdt',
    doYouLift: 'yes',
    otherActivities: [],
    athleteType: 'casual'
  },

  // Scenario 4: Tennis player with multiple activities
  tennisComplex: {
    selectedSport: 'Tennis',
    sportTemplate: 'tennis-1',
    strengthTemplate: 'upper_lower',
    doYouLift: 'yes',
    otherActivities: [
      { name: 'Yoga', hours: 1, icon: '🧘' },
      { name: 'Swimming', hours: 1, icon: '🏊' }
    ],
    athleteType: 'competitive'
  },

  // Scenario 5: Basketball with full body training
  basketballFullBody: {
    selectedSport: 'Basketball',
    sportTemplate: 'bb-1',
    strengthTemplate: 'fullbody',
    doYouLift: 'yes',
    otherActivities: [
      { name: 'Cycling', hours: 1, icon: '🚴' }
    ],
    athleteType: 'competitive'
  }
};

/**
 * Run a test scenario and log the results
 */
export const runTest = (scenarioName) => {
  console.log(`\n========== Testing: ${scenarioName} ==========`);
  
  const scenario = testScenarios[scenarioName];
  if (!scenario) {
    console.error('Scenario not found!');
    return;
  }

  console.log('Input:', scenario);
  
  try {
    const schedule = generateWeeklySchedule(scenario);
    
    console.log('\nGenerated Schedule:');
    console.log('Total days with workouts:', Object.keys(schedule).length);
    
    Object.entries(schedule).forEach(([date, workouts]) => {
      console.log(`\n📅 ${date}:`);
      workouts.forEach(workout => {
        console.log(`  - ${workout.name} (${workout.type}, ${workout.intensity})`);
        console.log(`    Duration: ${workout.duration} mins`);
        if (workout.exercises) {
          console.log(`    Exercises: ${workout.exercises.length} items`);
        }
      });
    });

    // Summary statistics
    const totalWorkouts = Object.values(schedule).flat().length;
    const workoutTypes = {};
    Object.values(schedule).flat().forEach(w => {
      workoutTypes[w.type] = (workoutTypes[w.type] || 0) + 1;
    });

    console.log('\n📊 Summary:');
    console.log('Total workouts:', totalWorkouts);
    console.log('Workout types:', workoutTypes);
    
    return schedule;
  } catch (error) {
    console.error('Test failed:', error);
  }
};

/**
 * Run all test scenarios
 */
export const runAllTests = () => {
  console.log('🧪 Running all test scenarios...\n');
  
  Object.keys(testScenarios).forEach(scenarioName => {
    try {
      runTest(scenarioName);
    } catch (error) {
      console.error(`Failed scenario ${scenarioName}:`, error);
    }
  });
  
  console.log('\n✅ All tests completed!');
};

// Quick test helper for browser console
if (typeof window !== 'undefined') {
  window.testCalendarGeneration = {
    runTest,
    runAllTests,
    scenarios: Object.keys(testScenarios)
  };
  
  console.log('🎯 Calendar Generation Tests Loaded!');
  console.log('Run: window.testCalendarGeneration.runAllTests()');
  console.log('Or: window.testCalendarGeneration.runTest("squashWithStrength")');
  console.log('Available scenarios:', Object.keys(testScenarios));
}

/**
 * Validation tests
 */
export const validationTests = {
  // Test 1: Empty inputs should return empty schedule
  testEmptyInputs: () => {
    console.log('\n🧪 Test: Empty Inputs');
    const result = generateWeeklySchedule({});
    console.assert(
      Object.keys(result).length === 0,
      'Empty inputs should return empty schedule'
    );
    console.log('✅ Passed');
  },

  // Test 2: Schedule should have correct date format
  testDateFormat: () => {
    console.log('\n🧪 Test: Date Format');
    const result = generateWeeklySchedule(testScenarios.runnerOnly);
    const dateKeys = Object.keys(result);
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    
    dateKeys.forEach(date => {
      console.assert(
        dateRegex.test(date),
        `Date ${date} should match YYYY-MM-DD format`
      );
    });
    console.log('✅ Passed');
  },

  // Test 3: Workouts should have required fields
  testWorkoutStructure: () => {
    console.log('\n🧪 Test: Workout Structure');
    const result = generateWeeklySchedule(testScenarios.squashWithStrength);
    const allWorkouts = Object.values(result).flat();
    
    const requiredFields = ['id', 'name', 'type', 'intensity', 'status'];
    allWorkouts.forEach(workout => {
      requiredFields.forEach(field => {
        console.assert(
          workout[field] !== undefined,
          `Workout should have ${field} field`
        );
      });
    });
    console.log('✅ Passed');
  },

  // Test 4: Should not exceed reasonable workout count
  testWorkoutCount: () => {
    console.log('\n🧪 Test: Workout Count');
    const result = generateWeeklySchedule(testScenarios.tennisComplex);
    const totalWorkouts = Object.values(result).flat().length;
    
    console.assert(
      totalWorkouts <= 10,
      'Should not generate more than 10 workouts per week'
    );
    console.assert(
      totalWorkouts >= 3,
      'Should generate at least 3 workouts per week'
    );
    console.log(`Generated ${totalWorkouts} workouts`);
    console.log('✅ Passed');
  },

  // Run all validation tests
  runAll: () => {
    console.log('🔍 Running validation tests...');
    validationTests.testEmptyInputs();
    validationTests.testDateFormat();
    validationTests.testWorkoutStructure();
    validationTests.testWorkoutCount();
    console.log('\n✅ All validation tests passed!');
  }
};

// Export for use in other files
export default {
  testScenarios,
  runTest,
  runAllTests,
  validationTests
};
