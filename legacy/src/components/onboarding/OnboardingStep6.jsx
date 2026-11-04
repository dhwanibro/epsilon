import React from 'react';
import { sportTemplates, strengthTemplates } from '../../data/sportTemplates';
import { Check, Clock } from 'lucide-react';

export const OnboardingStep6 = ({ 
  userData, 
  athleteType,
  selectedSports,
  timeCommitments,
  sportTemplatesSelection,
  strengthTemplate,
  goals,
  upcomingEvents,
  injuryHistory,
  calendarSetup,
  onComplete 
}) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const goalNames = {
    'sport': 'Sport Performance',
    'strength': 'Strength Training',
    'fitness': 'General Fitness',
    'weight': 'Weight Loss',
    'muscle': 'Muscle Gain',
    'recovery': 'Recovery/Injury Prevention'
  };

  const goalEmojis = {
    'sport': '🎾',
    'strength': '🏋️',
    'fitness': '💪',
    'weight': '⚖️',
    'muscle': '💪',
    'recovery': '🧘'
  };

  const totalWeeklyHours = Object.values(timeCommitments).reduce((sum, hours) => {
    return sum + (parseFloat(hours) || 0);
  }, 0);

  return (
    <div className="space-y-8">
      <div>
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Check size={32} className="text-green-600" />
        </div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800 text-center">
          You're all set! 🎉
        </h2>
        <p className="text-neutral-500 font-light text-center">
          Here's your personalized training plan
        </p>
      </div>

      <div className="space-y-3">
        {/* Profile Section */}
        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center">
              <span className="text-xl">👤</span>
            </div>
            <h3 className="font-light text-neutral-900">Your Profile</h3>
          </div>
          <div className="grid grid-cols-3 gap-4 pl-13">
            <div>
              <p className="text-xs text-neutral-500 mb-1">Name</p>
              <p className="font-light text-neutral-900">{userData.name}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 mb-1">Age</p>
              <p className="font-light text-neutral-900">{userData.age}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 mb-1">Type</p>
              <p className="font-light text-neutral-900">{athleteType === 'casual' ? 'Recreational' : 'Competitive'}</p>
            </div>
          </div>
        </div>

        {/* Strength Training Section - Show First if Selected */}
        {selectedSports.includes('Strength Training') && strengthTemplate && strengthTemplate !== 'custom' && (
          <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 border-2 border-neutral-700 rounded-lg p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <span className="text-xl">🏋️</span>
              </div>
              <div className="flex-1">
                <h3 className="font-light text-white">Strength Training Program</h3>
                <p className="text-xs font-light text-neutral-300 flex items-center gap-1">
                  <Clock size={12} />
                  {timeCommitments['Strength Training'] || 0} hours/week
                </p>
              </div>
            </div>
            <div className="bg-white/10 border border-white/20 rounded p-3">
              <p className="font-light text-white mb-1">
                {strengthTemplates.find(t => t.id === strengthTemplate)?.name}
              </p>
              <p className="text-xs font-light text-neutral-300">
                {strengthTemplates.find(t => t.id === strengthTemplate)?.desc}
              </p>
              <div className="flex gap-2 mt-2">
                <span className="text-xs bg-white/20 text-white px-2 py-1 rounded">
                  {strengthTemplates.find(t => t.id === strengthTemplate)?.style}
                </span>
                <span className="text-xs bg-white/20 text-white px-2 py-1 rounded">
                  by {strengthTemplates.find(t => t.id === strengthTemplate)?.author}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Custom Strength Training */}
        {selectedSports.includes('Strength Training') && strengthTemplate === 'custom' && (
          <div className="bg-white border-l-4 border-neutral-900 border-r border-t border-b border-neutral-200 rounded-lg p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center">
                <span className="text-xl">🏋️</span>
              </div>
              <div className="flex-1">
                <h3 className="font-light text-neutral-900">Strength Training (Custom)</h3>
                <p className="text-xs font-light text-neutral-500 flex items-center gap-1">
                  <Clock size={12} />
                  {timeCommitments['Strength Training'] || 0} hours/week
                </p>
              </div>
            </div>
            <div className="bg-neutral-50 border border-neutral-200 rounded p-3">
              <p className="text-sm font-light text-neutral-700">
                ✏️ You'll create custom strength workouts in your calendar
              </p>
            </div>
          </div>
        )}

        {/* Other Activities & Time Commitments Section */}
        {selectedSports.filter(s => s !== 'Strength Training').length > 0 && (
          <div className="bg-white border-l-4 border-neutral-900 border-r border-t border-b border-neutral-200 rounded-lg p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center">
              <span className="text-xl">🎯</span>
            </div>
            <div className="flex-1">
              <h3 className="font-light text-neutral-900">Sport-Specific Training</h3>
              <p className="text-xs font-light text-neutral-500 flex items-center gap-1">
                <Clock size={12} />
                {selectedSports.filter(s => s !== 'Strength Training').reduce((sum, sport) => {
                  return sum + (parseFloat(timeCommitments[sport]) || 0);
                }, 0).toFixed(1)} hours/week
              </p>
            </div>
          </div>
          <div className="space-y-2 pl-13">
            {selectedSports.filter(s => s !== 'Strength Training').map(sport => {
              const template = sportTemplates[sport]?.find(t => t.id === sportTemplatesSelection[sport]);
              const hours = timeCommitments[sport] || 0;
              
              return (
                <div key={sport} className="bg-neutral-50 border border-neutral-200 rounded p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-light text-neutral-900">{sport}</span>
                    <span className="text-xs bg-neutral-200 text-neutral-700 px-2 py-1 rounded">
                      {hours} hrs/week
                    </span>
                  </div>
                  {template && template.id !== 'custom' && (
                    <div className="text-xs font-light text-neutral-600 mt-1">
                      📋 {template.name}
                    </div>
                  )}
                  {sportTemplatesSelection[sport] === 'custom' && (
                    <div className="text-xs font-light text-neutral-600 mt-1">
                      ✏️ Custom workouts
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          </div>
        )}

        {/* Goals Section */}
        {goals.length > 0 && (
          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center">
                <span className="text-xl">🎯</span>
              </div>
              <h3 className="font-light text-neutral-900">Your Goals</h3>
            </div>
            <div className="flex flex-wrap gap-2 pl-13">
              {goals.map(goalId => (
                <span key={goalId} className="text-sm bg-neutral-100 text-neutral-700 px-3 py-1.5 rounded font-light">
                  {goalEmojis[goalId]} {goalNames[goalId]}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming Events Section */}
        {upcomingEvents.length > 0 && (
          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center">
                <span className="text-xl">📅</span>
              </div>
              <h3 className="font-light text-neutral-900">Upcoming Events ({upcomingEvents.length})</h3>
            </div>
            <div className="space-y-2 pl-13">
              {upcomingEvents.slice(0, 3).map(event => (
                <div key={event.id} className="text-sm font-light text-neutral-700 bg-neutral-50 p-2 rounded">
                  <p className="font-light text-neutral-900">{event.name}</p>
                  <p className="text-xs text-neutral-600">📆 {formatDate(event.date)}</p>
                </div>
              ))}
              {upcomingEvents.length > 3 && (
                <p className="text-xs text-neutral-500 font-light">+ {upcomingEvents.length - 3} more</p>
              )}
            </div>
          </div>
        )}

        {/* Injury History Section */}
        {injuryHistory.length > 0 && (
          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center">
                <span className="text-xl">🏥</span>
              </div>
              <h3 className="font-light text-neutral-900">Injury Prevention ({injuryHistory.length})</h3>
            </div>
            <div className="space-y-2 pl-13">
              {injuryHistory.slice(0, 2).map(injury => (
                <div key={injury.id} className="bg-red-50 border border-red-200 p-2 rounded">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-light text-neutral-900">{injury.bodyPartIcon} {injury.bodyPartName}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      injury.severity === 'mild' ? 'bg-yellow-200 text-yellow-900' :
                      injury.severity === 'moderate' ? 'bg-orange-200 text-orange-900' :
                      'bg-red-300 text-red-900'
                    }`}>
                      {injury.severityName}
                    </span>
                  </div>
                  {injury.notes && (
                    <p className="text-xs font-light text-neutral-700">{injury.notes}</p>
                  )}
                </div>
              ))}
              {injuryHistory.length > 2 && (
                <p className="text-xs text-neutral-500 font-light">+ {injuryHistory.length - 2} more</p>
              )}
            </div>
          </div>
        )}

        {/* Calendar Setup Section */}
        {calendarSetup && (
          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center">
                <span className="text-xl">📋</span>
              </div>
              <h3 className="font-light text-neutral-900">Calendar Setup</h3>
            </div>
            <div className="pl-13">
              <p className="font-light text-neutral-900 mb-1">
                {calendarSetup === 'auto' ? '🤖 Auto-Generated Schedule' : '✏️ Manual Setup'}
              </p>
              <p className="text-sm font-light text-neutral-600">
                {calendarSetup === 'auto' 
                  ? 'Your personalized weekly training schedule will be created automatically based on your activities and time commitments' 
                  : 'Build your custom training schedule from scratch'}
              </p>
              {calendarSetup === 'auto' && (
                <div className="mt-3 bg-green-50 border border-green-200 rounded p-3">
                  <p className="text-xs font-light text-green-800">
                    ✨ Your calendar will be populated with workouts based on your {totalWeeklyHours.toFixed(1)} hours/week commitment!
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <button
        onClick={onComplete}
        className="w-full px-8 py-4 bg-neutral-900 text-white rounded-lg font-light hover:bg-neutral-800 transition-colors text-lg flex items-center justify-center gap-2"
      >
        {calendarSetup === 'auto' ? 'Generate My Schedule' : 'Start My Training Plan'}
        <span>→</span>
      </button>
    </div>
  );
};
