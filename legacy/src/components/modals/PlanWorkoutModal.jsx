import React, { useState } from 'react';
import { X, Dumbbell, Activity, Plus, Trash2, GripVertical, UserPlus, Users, Check, Search } from 'lucide-react';
import { useCommunityState } from '../../hooks/useCommunityState';
import { getOnboardingTemplates, getTemplateById } from '../../utils/templateGenerator';
import { useLocalStorage } from '../../hooks/useLocalStorage';

export const PlanWorkoutModal = ({ 
  isOpen, 
  onClose, 
  onPlan,
  selectedDay, 
  currentDate, 
  templates = []
}) => {
  const [mode, setMode] = useState('browse'); // 'browse' or 'new'
  const [browseCategory, setBrowseCategory] = useState('your'); // 'your', 'sport', 'strength', 'recent'
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Get onboarding data from localStorage
  const [selectedSport] = useLocalStorage('selected-sport', '');
  const [sportTemplate] = useLocalStorage('sport-template', '');
  const [strengthTemplate] = useLocalStorage('strength-template', '');
  const [workoutHistory] = useLocalStorage('workout-history', []);
  
  // Get onboarding templates
  const onboardingTemplates = getOnboardingTemplates(selectedSport, sportTemplate, strengthTemplate);
  const [intensity, setIntensity] = useState('Medium');
  const [repeatOption, setRepeatOption] = useState('once');
  
  // New template creation state
  const [templateName, setTemplateName] = useState('');
  const [templateType, setTemplateType] = useState('Strength');
  const [description, setDescription] = useState('');
  const [exercises, setExercises] = useState([]);
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  
  // Exercise form state
  const [showExerciseForm, setShowExerciseForm] = useState(false);
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [duration, setDuration] = useState('');
  const [distance, setDistance] = useState('');
  const [notes, setNotes] = useState('');
  
  // Friend invitation state
  const [invitedFriends, setInvitedFriends] = useState([]);
  const [showFriendSelector, setShowFriendSelector] = useState(false);
  const { friends } = useCommunityState();

  const workoutTypes = [
    { value: 'Strength', icon: Dumbbell, color: 'bg-purple-500' },
    { value: 'Cardio', icon: Activity, color: 'bg-blue-500' },
    { value: 'Flexibility', icon: Activity, color: 'bg-green-500' },
    { value: 'Sport-Specific', icon: Activity, color: 'bg-orange-500' },
    { value: 'Custom', icon: Activity, color: 'bg-neutral-500' }
  ];

  const intensityOptions = [
    { value: 'Low', color: 'bg-yellow-500', label: 'Low' },
    { value: 'Medium', color: 'bg-orange-500', label: 'Medium' },
    { value: 'High', color: 'bg-red-500', label: 'High' }
  ];

  const getIntensityColor = (intensity) => {
    if (intensity === 'High') return 'bg-red-500';
    if (intensity === 'Medium') return 'bg-orange-500';
    return 'bg-yellow-500';
  };

  // Get templates for current browse category
  const getBrowseTemplates = () => {
    switch (browseCategory) {
      case 'sport':
        return onboardingTemplates.sportTemplates || [];
      case 'strength':
        return onboardingTemplates.strengthTemplates || [];
      case 'recent':
        const recentWorkouts = workoutHistory
          .slice(-10)
          .reverse()
          .filter((workout, index, self) => 
            index === self.findIndex(w => w.name === workout.name)
          )
          .map(w => ({
            ...w,
            id: `recent-${w.id || Date.now()}-${w.name}`,
            category: 'recent'
          }));
        return recentWorkouts;
      case 'your':
      default:
        return templates;
    }
  };

  const currentTemplates = getBrowseTemplates();
  
  // Filter templates by search query
  const filteredTemplates = searchQuery
    ? currentTemplates.filter(t => 
        t.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.desc?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : currentTemplates;

  const resetForm = () => {
    setMode('browse');
    setBrowseCategory('your');
    setSelectedTemplate(null);
    setSearchQuery('');
    setIntensity('Medium');
    setRepeatOption('once');
    setTemplateName('');
    setTemplateType('Strength');
    setDescription('');
    setExercises([]);
    setSaveAsTemplate(false);
    setInvitedFriends([]);
    setShowFriendSelector(false);
    resetExerciseForm();
  };

  const resetExerciseForm = () => {
    setExerciseName('');
    setSets('');
    setReps('');
    setDuration('');
    setDistance('');
    setNotes('');
    setShowExerciseForm(false);
  };

  const handleAddExercise = () => {
    if (exerciseName.trim()) {
      const newExercise = {
        id: Date.now(),
        name: exerciseName.trim(),
        sets: sets ? parseInt(sets) : null,
        reps: reps ? parseInt(reps) : null,
        duration: duration.trim() || null,
        distance: distance.trim() || null,
        notes: notes.trim() || null
      };
      
      setExercises(prev => [...prev, newExercise]);
      resetExerciseForm();
    }
  };

  const handleRemoveExercise = (exerciseId) => {
    setExercises(prev => prev.filter(ex => ex.id !== exerciseId));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (mode === 'browse' && selectedTemplate) {
      // Get full template data if it's an onboarding template
      let fullTemplate = selectedTemplate;
      if (selectedTemplate.category === 'sport' || selectedTemplate.category === 'strength') {
        const templateData = getTemplateById(selectedTemplate.id, selectedSport);
        if (templateData) {
          fullTemplate = { ...templateData, ...selectedTemplate };
        }
      }
      
      onPlan({
        template: fullTemplate,
        intensity,
        repeatOption,
        saveAsTemplate: false,
        invitedFriends
      });
    } else if (mode === 'new' && templateName.trim() && exercises.length > 0) {
      onPlan({
        template: {
          id: Date.now(),
          name: templateName.trim(),
          type: templateType,
          intensity,
          description: description.trim(),
          exercises
        },
        intensity,
        repeatOption,
        saveAsTemplate,
        invitedFriends
      });
    }
    
    resetForm();
  };

  if (!isOpen) return null;

  const selectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDay);
  const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black bg-opacity-50"></div>
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full relative overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-neutral-200">
          <div>
            <h3 className="text-2xl font-light">Plan Workout</h3>
            <p className="text-sm text-neutral-500 font-light mt-1">
              {selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </p>
          </div>
          <button 
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="p-2 hover:bg-neutral-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="px-6 pt-6">
          <div className="flex gap-2 p-1 bg-neutral-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setMode('browse');
                resetExerciseForm();
              }}
              className={`flex-1 py-2 rounded text-sm font-light transition-colors ${
                mode === 'browse'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Browse Templates
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('new');
                setSelectedTemplate(null);
              }}
              className={`flex-1 py-2 rounded text-sm font-light transition-colors ${
                mode === 'new'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Create New
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          <form onSubmit={handleSubmit} className="space-y-6">
            {mode === 'browse' ? (
              <>
                {/* Category Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-2">
                  <button
                    type="button"
                    onClick={() => setBrowseCategory('your')}
                    className={`px-4 py-2 rounded-lg text-sm font-light whitespace-nowrap transition-colors ${
                      browseCategory === 'your'
                        ? 'bg-neutral-900 text-white'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    Your Templates
                  </button>
                  {onboardingTemplates.sportTemplates.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setBrowseCategory('sport')}
                      className={`px-4 py-2 rounded-lg text-sm font-light whitespace-nowrap transition-colors ${
                        browseCategory === 'sport'
                          ? 'bg-neutral-900 text-white'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      }`}
                    >
                      {selectedSport} Templates
                    </button>
                  )}
                  {onboardingTemplates.strengthTemplates.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setBrowseCategory('strength')}
                      className={`px-4 py-2 rounded-lg text-sm font-light whitespace-nowrap transition-colors ${
                        browseCategory === 'strength'
                          ? 'bg-neutral-900 text-white'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      }`}
                    >
                      Strength Templates
                    </button>
                  )}
                  {workoutHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setBrowseCategory('recent')}
                      className={`px-4 py-2 rounded-lg text-sm font-light whitespace-nowrap transition-colors ${
                        browseCategory === 'recent'
                          ? 'bg-neutral-900 text-white'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      }`}
                    >
                      Recent Workouts
                    </button>
                  )}
                </div>

                {/* Search Bar */}
                {currentTemplates.length > 3 && (
                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search templates..."
                      className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
                    />
                  </div>
                )}

                {/* Select from Templates */}
                {filteredTemplates.length === 0 ? (
                  <div className="text-center py-12 px-4 bg-neutral-50 rounded-lg border border-neutral-200">
                    <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Dumbbell size={24} className="text-neutral-400" />
                    </div>
                    <p className="text-neutral-600 font-light mb-2">
                      {searchQuery ? 'No templates match your search' : 'No templates available'}
                    </p>
                    <p className="text-sm text-neutral-500 font-light mb-4">
                      {browseCategory === 'your' 
                        ? 'Create your first template to get started'
                        : searchQuery 
                          ? 'Try a different search term'
                          : 'Complete onboarding to see templates here'
                      }
                    </p>
                    {browseCategory === 'your' && (
                      <button
                      type="button"
                      onClick={() => setMode('new')}
                      className="px-4 py-2 bg-neutral-900 text-white rounded-lg font-light hover:bg-neutral-800 transition-colors"
                    >
                        Create Template
                      </button>
                    )}
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-light text-neutral-600 mb-3">
                      Select workout template ({filteredTemplates.length})
                    </label>
                    <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-2">
                      {filteredTemplates.map(template => {
                        const TypeIcon = workoutTypes.find(t => t.value === template.type)?.icon || Activity;
                        const typeColor = workoutTypes.find(t => t.value === template.type)?.color || 'bg-neutral-500';
                        
                        return (
                          <button
                            key={template.id}
                            type="button"
                            onClick={() => {
                              setSelectedTemplate(template);
                              setIntensity(template.intensity);
                            }}
                            className={`p-4 rounded-lg border-2 transition-all text-left ${
                              selectedTemplate?.id === template.id
                                ? 'border-neutral-900 bg-neutral-50 shadow-md'
                                : 'border-neutral-200 hover:border-neutral-300 bg-white hover:shadow-sm'
                            }`}
                          >
                            <div className="flex items-start gap-3 mb-3">
                              <div className={`w-10 h-10 ${typeColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
                                <TypeIcon size={20} className="text-white" />
                              </div>
                              <h4 className="font-light text-sm flex-1 min-w-0 pt-1">{template.name}</h4>
                            </div>
                            <div className="flex flex-wrap gap-2 mb-2">
                              <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-1 rounded font-light">
                                {template.type}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded font-light text-white ${getIntensityColor(template.intensity)}`}>
                                {template.intensity}
                              </span>
                              {template.exercises && template.exercises.length > 0 && (
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-light">
                                  {template.exercises.length} exercises
                                </span>
                              )}
                              {template.category && (
                                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded font-light">
                                  {template.category}
                                </span>
                              )}
                            </div>
                            {(template.description || template.desc) && (
                              <p className="text-xs text-neutral-500 font-light line-clamp-2">
                                {template.description || template.desc}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Intensity Adjustment */}
                {selectedTemplate && (
                  <div>
                    <label className="block text-xs font-light text-neutral-600 mb-3">
                      Adjust Intensity (Optional)
                    </label>
                    <div className="flex gap-3">
                      {intensityOptions.map(option => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setIntensity(option.value)}
                          className={`flex-1 py-3 rounded-lg font-light text-sm transition-all ${
                            intensity === option.value
                              ? `${option.color} text-white ring-2 ring-offset-2 ring-neutral-900`
                              : `${option.color} text-white opacity-50 hover:opacity-75`
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                {/* Create New Template */}
                <div>
                  <label className="block text-xs font-light text-neutral-600 mb-2">
                    Workout Name *
                  </label>
                  <input
                    type="text"
                    value={templateName}
                    onChange={(e) => setTemplateName(e.target.value)}
                    placeholder="e.g., Morning Run & Core, Upper Body Push"
                    className="w-full px-4 py-3 border border-neutral-300 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-light text-neutral-600 mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description..."
                    rows={2}
                    className="w-full px-4 py-3 border border-neutral-300 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-light text-neutral-600 mb-3">
                      Workout Type *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {workoutTypes.slice(0, 4).map(type => {
                        const Icon = type.icon;
                        return (
                          <button
                            key={type.value}
                            type="button"
                            onClick={() => setTemplateType(type.value)}
                            className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                              templateType === type.value
                                ? 'border-neutral-900 bg-neutral-50'
                                : 'border-neutral-200 hover:border-neutral-300 bg-white'
                            }`}
                          >
                            <div className={`w-8 h-8 ${type.color} rounded-lg flex items-center justify-center`}>
                              <Icon size={16} className="text-white" />
                            </div>
                            <span className="font-light text-xs">{type.value}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-light text-neutral-600 mb-3">
                      Intensity *
                    </label>
                    <div className="flex flex-col gap-2">
                      {intensityOptions.map(option => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setIntensity(option.value)}
                          className={`py-2 rounded-lg font-light text-sm transition-all ${
                            intensity === option.value
                              ? `${option.color} text-white ring-2 ring-offset-2 ring-neutral-900`
                              : `${option.color} text-white opacity-50 hover:opacity-75`
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Exercises Section */}
                <div className="pt-4 border-t border-neutral-200">
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-xs font-light text-neutral-600">
                      Exercises * ({exercises.length})
                    </label>
                    {!showExerciseForm && (
                      <button
                        type="button"
                        onClick={() => setShowExerciseForm(true)}
                        className="text-xs flex items-center gap-1 px-3 py-1.5 bg-neutral-900 text-white rounded hover:bg-neutral-800 transition-colors font-light"
                      >
                        <Plus size={14} />
                        Add Exercise
                      </button>
                    )}
                  </div>

                  {/* Exercise List */}
                  {exercises.length > 0 && (
                    <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
                      {exercises.map((exercise) => (
                        <div key={exercise.id} className="flex items-start gap-2 p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                          <GripVertical size={16} className="text-neutral-400 mt-1 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <p className="font-light text-sm">{exercise.name}</p>
                                <div className="flex flex-wrap gap-2 mt-1 text-xs text-neutral-500 font-light">
                                  {exercise.sets && exercise.reps && (
                                    <span>{exercise.sets} sets × {exercise.reps} reps</span>
                                  )}
                                  {exercise.duration && <span>{exercise.duration}</span>}
                                  {exercise.distance && <span>{exercise.distance}</span>}
                                </div>
                                {exercise.notes && (
                                  <p className="text-xs text-neutral-400 mt-1 font-light">{exercise.notes}</p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveExercise(exercise.id)}
                                className="p-1 hover:bg-red-100 rounded transition-colors flex-shrink-0"
                              >
                                <Trash2 size={14} className="text-red-600" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Exercise Form */}
                  {showExerciseForm && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-3">
                      <div>
                        <input
                          type="text"
                          value={exerciseName}
                          onChange={(e) => setExerciseName(e.target.value)}
                          placeholder="Exercise name (e.g., Squats, 5K Run, Yoga Flow)"
                          className="w-full px-3 py-2 border border-neutral-300 rounded font-light text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          autoFocus
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="number"
                          value={sets}
                          onChange={(e) => setSets(e.target.value)}
                          placeholder="Sets (optional)"
                          className="px-3 py-2 border border-neutral-300 rounded font-light text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="number"
                          value={reps}
                          onChange={(e) => setReps(e.target.value)}
                          placeholder="Reps (optional)"
                          className="px-3 py-2 border border-neutral-300 rounded font-light text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={duration}
                          onChange={(e) => setDuration(e.target.value)}
                          placeholder="Duration (e.g., 30 mins)"
                          className="px-3 py-2 border border-neutral-300 rounded font-light text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="text"
                          value={distance}
                          onChange={(e) => setDistance(e.target.value)}
                          placeholder="Distance (e.g., 5K)"
                          className="px-3 py-2 border border-neutral-300 rounded font-light text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Notes (optional)"
                        className="w-full px-3 py-2 border border-neutral-300 rounded font-light text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={resetExerciseForm}
                          className="flex-1 py-2 border border-neutral-300 rounded font-light text-sm hover:bg-white transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleAddExercise}
                          disabled={!exerciseName.trim()}
                          className="flex-1 py-2 bg-blue-600 text-white rounded font-light text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Add Exercise
                        </button>
                      </div>
                    </div>
                  )}

                  {exercises.length === 0 && !showExerciseForm && (
                    <div className="text-center py-8 text-neutral-400 text-sm font-light">
                      No exercises added yet. Click "Add Exercise" to start.
                    </div>
                  )}
                </div>

                {/* Save as Template Checkbox */}
                {mode === 'new' && exercises.length > 0 && (
                  <div className="pt-4 border-t border-neutral-200">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveAsTemplate}
                        onChange={(e) => setSaveAsTemplate(e.target.checked)}
                        className="w-4 h-4"
                      />
                      <div>
                        <span className="text-sm font-light text-neutral-900">Save as template</span>
                        <p className="text-xs text-neutral-500 font-light">
                          Add this workout to your template library for future use
                        </p>
                      </div>
                    </label>
                  </div>
                )}
              </>
            )}

            {/* Repeat Options */}
            {((mode === 'browse' && selectedTemplate) || (mode === 'new' && exercises.length > 0)) && (
              <div>
                <label className="block text-xs font-light text-neutral-600 mb-3">Repeat</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRepeatOption('once')}
                    className={`p-3 rounded-lg text-sm font-light border-2 transition-all ${
                      repeatOption === 'once'
                        ? 'bg-neutral-900 text-white border-neutral-900'
                        : 'bg-white border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    Once
                  </button>
                  <button
                    type="button"
                    onClick={() => setRepeatOption('weekly')}
                    className={`p-3 rounded-lg text-sm font-light border-2 transition-all ${
                      repeatOption === 'weekly'
                        ? 'bg-neutral-900 text-white border-neutral-900'
                        : 'bg-white border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    Every {dayName}
                  </button>
                </div>
              </div>
            )}

            {/* Invite Friends Section */}
            {((mode === 'browse' && selectedTemplate) || (mode === 'new' && exercises.length > 0)) && (
              <div className="pt-4 border-t border-neutral-200">
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-xs font-light text-neutral-600">
                    Invite Friends ({invitedFriends.length})
                  </label>
                  {!showFriendSelector && friends.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowFriendSelector(true)}
                      className="text-xs flex items-center gap-1 px-3 py-1.5 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors font-light"
                    >
                      <UserPlus size={14} />
                      Add Friends
                    </button>
                  )}
                </div>

                {/* Invited Friends List */}
                {invitedFriends.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {invitedFriends.map(friendId => {
                      const friend = friends.find(f => f.id === friendId);
                      if (!friend) return null;
                      return (
                        <div 
                          key={friendId}
                          className="flex items-center gap-2 bg-purple-50 border border-purple-200 px-3 py-1.5 rounded-lg"
                        >
                          <span className="text-sm font-light">{friend.name}</span>
                          <button
                            type="button"
                            onClick={() => setInvitedFriends(invitedFriends.filter(id => id !== friendId))}
                            className="text-purple-600 hover:text-purple-800"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Friend Selector */}
                {showFriendSelector && (
                  <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg space-y-2">
                    {friends.length === 0 ? (
                      <div className="text-center py-4">
                        <p className="text-sm text-neutral-500 font-light mb-2">
                          No friends added yet
                        </p>
                        <p className="text-xs text-neutral-400 font-light">
                          Add friends from the Community tab to invite them
                        </p>
                      </div>
                    ) : (
                      <>
                        {friends.map(friend => {
                          const isInvited = invitedFriends.includes(friend.id);
                          return (
                            <button
                              key={friend.id}
                              type="button"
                              onClick={() => {
                                if (isInvited) {
                                  setInvitedFriends(invitedFriends.filter(id => id !== friend.id));
                                } else {
                                  setInvitedFriends([...invitedFriends, friend.id]);
                                }
                              }}
                              className={`w-full flex items-center justify-between p-3 rounded-lg border-2 transition-all ${
                                isInvited
                                  ? 'border-purple-400 bg-purple-100'
                                  : 'border-neutral-200 bg-white hover:border-purple-300'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-neutral-100 to-neutral-300 rounded-full" />
                                <div className="text-left">
                                  <p className="font-light text-sm">{friend.name}</p>
                                  <p className="text-xs text-neutral-500 font-light">{friend.email}</p>
                                </div>
                              </div>
                              {isInvited && (
                                <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center">
                                  <Check size={14} className="text-white" />
                                </div>
                              )}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => setShowFriendSelector(false)}
                          className="w-full py-2 border border-neutral-300 rounded-lg font-light text-sm hover:bg-white transition-colors mt-2"
                        >
                          Done
                        </button>
                      </>
                    )}
                  </div>
                )}

                {invitedFriends.length === 0 && !showFriendSelector && (
                  <p className="text-xs text-neutral-400 font-light">
                    Invite friends to join this workout session
                  </p>
                )}
              </div>
            )}
          </form>
        </div>

        {/* Footer */}
        {((mode === 'browse' && selectedTemplate) || (mode === 'new' && templateName.trim() && exercises.length > 0)) && (
          <div className="flex gap-3 p-6 pt-4 border-t border-neutral-200 bg-neutral-50">
            <button
              type="button"
              onClick={() => {
                resetForm();
                onClose();
              }}
              className="flex-1 py-3 border border-neutral-300 rounded-lg font-light text-sm hover:bg-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              onClick={handleSubmit}
              className="flex-1 py-3 bg-neutral-900 text-white rounded-lg font-light text-sm hover:bg-neutral-800 transition-colors"
            >
              Add Workout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
