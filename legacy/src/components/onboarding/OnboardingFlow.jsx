import React, { useState } from 'react';
import { OnboardingStep1 } from './OnboardingStep1';
import { OnboardingStep2 } from './OnboardingStep2';
import { OnboardingStep2_5 } from './OnboardingStep2_5';
import { OnboardingStep3 } from './OnboardingStep3';
import { OnboardingStepTimeCommitment } from './OnboardingStepTimeCommitment';
import { OnboardingStep4 } from './OnboardingStep4';
import { OnboardingStepUpcomingEvents } from './OnboardingStepUpcomingEvents';
import { OnboardingStepInjuryPrevention } from './OnboardingStepInjuryPrevention';
import { OnboardingStepCalendarSetup } from './OnboardingStepCalendarSetup';
import { OnboardingStepNutrition } from './OnboardingStepNutrition';
import { OnboardingStep5 } from './OnboardingStep5';
import { OnboardingStep6 } from './OnboardingStep6';

export const OnboardingFlow = ({ userData, setUserData, selectedSport, setSelectedSport, onComplete }) => {
  const [step, setStep] = useState(1);
  const [athleteType, setAthleteType] = useState('casual');
  const [goals, setGoals] = useState([]);
  const [selectedSports, setSelectedSports] = useState([]);
  const [timeCommitments, setTimeCommitments] = useState({});
  const [sportTemplatesSelection, setSportTemplatesSelection] = useState({});
  const [strengthTemplate, setStrengthTemplate] = useState('');
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [injuryHistory, setInjuryHistory] = useState([]);
  const [calendarSetup, setCalendarSetup] = useState('');
  const [nutritionTemplate, setNutritionTemplate] = useState('');
  const [menstrualAdjustment, setMenstrualAdjustment] = useState('');

  // Calculate total steps based on selections
  const getTotalSteps = () => {
    let total = 9; // Base steps: 1, 2, 2.5, 3, TimeCommitment, 4, InjuryPrevention, CalendarSetup, Nutrition, 6
    
    if (athleteType === 'competitive') {
      total += 1; // Add UpcomingEvents step
    }
    
    if (userData.sex === 'Female') {
      total += 1; // Add menstrual cycle step
    }
    
    return total;
  };

  const totalSteps = getTotalSteps();

  const handleComplete = () => {
    onComplete({
      name: userData.name,
      age: userData.age,
      sex: userData.sex,
      athleteType: athleteType,
      selectedSports: selectedSports,
      timeCommitments: timeCommitments,
      sportTemplatesSelection: sportTemplatesSelection,
      strengthTemplate: strengthTemplate,
      goals: goals,
      upcomingEvents: upcomingEvents,
      injuryHistory: injuryHistory,
      menstrualAdjustment: menstrualAdjustment,
      calendarSetup: calendarSetup,
      nutritionTemplate: nutritionTemplate
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mb-12">
        <div className="flex gap-2 mb-4">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div 
              key={i}
              className={`h-1 flex-1 rounded ${
                i + 1 <= step ? 'bg-neutral-900' : 'bg-neutral-200'
              }`}
            />
          ))}
        </div>
        <p className="text-sm text-neutral-400 font-light">
          Step {step} of {totalSteps}
        </p>
      </div>

      {step === 1 && (
        <OnboardingStep1 
          userData={userData}
          setUserData={setUserData}
          onNext={() => setStep(2)}
        />
      )}

      {step === 2 && (
        <OnboardingStep2 
          athleteType={athleteType}
          setAthleteType={setAthleteType}
          onNext={() => setStep(2.5)}
          onBack={() => setStep(1)}
        />
      )}

      {step === 2.5 && (
        <OnboardingStep2_5 
          goals={goals}
          setGoals={setGoals}
          onNext={() => setStep(3)}
          onBack={() => setStep(2)}
        />
      )}

      {step === 3 && (
        <OnboardingStep3 
          selectedSports={selectedSports}
          setSelectedSports={setSelectedSports}
          onNext={() => setStep(3.5)}
          onBack={() => setStep(2.5)}
        />
      )}

      {step === 3.5 && (
        <OnboardingStepTimeCommitment 
          selectedSports={selectedSports}
          timeCommitments={timeCommitments}
          setTimeCommitments={setTimeCommitments}
          onNext={() => setStep(4)}
          onBack={() => setStep(3)}
        />
      )}

      {step === 4 && (
        <OnboardingStep4 
          selectedSports={selectedSports}
          sportTemplatesSelection={sportTemplatesSelection}
          setSportTemplatesSelection={setSportTemplatesSelection}
          strengthTemplate={strengthTemplate}
          setStrengthTemplate={setStrengthTemplate}
          onNext={() => setStep(athleteType === 'competitive' ? 'upcomingEvents' : 'injuryPrevention')}
          onBack={() => setStep(3.5)}
        />
      )}

      {step === 'upcomingEvents' && athleteType === 'competitive' && (
        <OnboardingStepUpcomingEvents
          upcomingEvents={upcomingEvents}
          setUpcomingEvents={setUpcomingEvents}
          onNext={() => setStep('injuryPrevention')}
          onBack={() => setStep(4)}
        />
      )}

      {step === 'injuryPrevention' && (
        <OnboardingStepInjuryPrevention
          injuryHistory={injuryHistory}
          setInjuryHistory={setInjuryHistory}
          onNext={() => setStep('calendarSetup')}
          onBack={() => setStep(athleteType === 'competitive' ? 'upcomingEvents' : 4)}
        />
      )}

      {step === 'calendarSetup' && (
        <OnboardingStepCalendarSetup
          calendarSetup={calendarSetup}
          setCalendarSetup={setCalendarSetup}
          onNext={() => setStep('nutrition')}
          onBack={() => setStep('injuryPrevention')}
        />
      )}

      {step === 'nutrition' && (
        <OnboardingStepNutrition
          selectedTemplate={nutritionTemplate}
          setSelectedTemplate={setNutritionTemplate}
          onNext={() => setStep(userData.sex === 'Female' ? 5 : 6)}
          onSkip={() => setStep(userData.sex === 'Female' ? 5 : 6)}
          onBack={() => setStep('calendarSetup')}
        />
      )}

      {step === 5 && userData.sex === 'Female' && (
        <OnboardingStep5 
          menstrualAdjustment={menstrualAdjustment}
          setMenstrualAdjustment={setMenstrualAdjustment}
          onNext={() => setStep(6)}
          onBack={() => setStep('nutrition')}
        />
      )}

      {step === 6 && (
        <OnboardingStep6 
          userData={userData}
          athleteType={athleteType}
          selectedSports={selectedSports}
          timeCommitments={timeCommitments}
          sportTemplatesSelection={sportTemplatesSelection}
          strengthTemplate={strengthTemplate}
          goals={goals}
          upcomingEvents={upcomingEvents}
          injuryHistory={injuryHistory}
          calendarSetup={calendarSetup}
          nutritionTemplate={nutritionTemplate}
          onComplete={handleComplete}
        />
      )}
    </div>
  );
};
