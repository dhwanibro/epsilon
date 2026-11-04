import React, { useState } from 'react';
import { X, Plus, Trash2, Edit2, Dumbbell, Activity, GripVertical, Lock } from 'lucide-react';

export const TemplateManagementModal = ({ 
  isOpen, 
  onClose, 
  templates = [],
  appTemplates = [],
  onSaveTemplate,
  onDeleteTemplate 
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  
  // Form state
  const [templateName, setTemplateName] = useState('');
  const [templateType, setTemplateType] = useState('Strength');
  const [intensity, setIntensity] = useState('Medium');
  const [description, setDescription] = useState('');
  const [exercises, setExercises] = useState([]);
  
  // Exercise form state
  const [showExerciseForm, setShowExerciseForm] = useState(false);
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('10');
  const [duration, setDuration] = useState('');
  const [distance, setDistance] = useState('');
  const [notes, setNotes] = useState('');

  const workoutTypes = [
    { value: 'Strength', icon: Dumbbell, color: 'bg-purple-500' },
    { value: 'Cardio', icon: Activity, color: 'bg-blue-500' },
    { value: 'Flexibility', icon: Activity, color: 'bg-green-500' },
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

  const userTemplates = templates.filter(t => !t.isAppTemplate);
  const appProvidedTemplates = templates.filter(t => t.isAppTemplate);

  const handleStartCreate = () => {
    setShowCreateForm(true);
    setEditingTemplate(null);
    resetForm();
  };

  const handleEdit = (template) => {
    if (template.isAppTemplate) return; // Can't edit app templates
    
    setEditingTemplate(template);
    setTemplateName(template.name);
    setTemplateType(template.type);
    setIntensity(template.intensity);
    setDescription(template.description || '');
    setExercises(template.exercises || []);
    setShowCreateForm(true);
  };

  const resetForm = () => {
    setTemplateName('');
    setTemplateType('Strength');
    setIntensity('Medium');
    setDescription('');
    setExercises([]);
    setShowExerciseForm(false);
    resetExerciseForm();
  };

  const resetExerciseForm = () => {
    setExerciseName('');
    setSets('3');
    setReps('10');
    setDuration('');
    setDistance('');
    setNotes('');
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
        notes: notes.trim() || null,
        completed: false
      };
      
      setExercises(prev => [...prev, newExercise]);
      setShowExerciseForm(false);
      resetExerciseForm();
    }
  };

  const handleRemoveExercise = (exerciseId) => {
    setExercises(prev => prev.filter(ex => ex.id !== exerciseId));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (templateName.trim() && exercises.length > 0) {
      const template = {
        id: editingTemplate?.id || Date.now(),
        name: templateName.trim(),
        type: templateType,
        intensity,
        description: description.trim(),
        exercises: exercises
      };
      
      onSaveTemplate(template);
      setShowCreateForm(false);
      resetForm();
    }
  };

  const handleCancel = () => {
    setShowCreateForm(false);
    setEditingTemplate(null);
    resetForm();
  };

  const renderTemplate = (template) => {
    const TypeIcon = workoutTypes.find(t => t.value === template.type)?.icon || Activity;
    const typeColor = workoutTypes.find(t => t.value === template.type)?.color || 'bg-neutral-500';
    const isAppTemplate = template.isAppTemplate;
    
    return (
      <div 
        key={template.id}
        className={`p-4 bg-white border rounded-lg hover:shadow-md transition-all ${
          isAppTemplate ? 'border-blue-200 bg-blue-50' : 'border-neutral-200'
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="flex gap-3 flex-1">
            <div className={`w-12 h-12 ${typeColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
              <TypeIcon size={24} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-light text-base">{template.name}</h4>
                {isAppTemplate && (
                  <div className="flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-light">
                    <Lock size={12} />
                    App Template
                  </div>
                )}
              </div>
              {template.description && (
                <p className="text-xs text-neutral-500 font-light mb-2 line-clamp-2">
                  {template.description}
                </p>
              )}
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-1 rounded font-light">
                  {template.type}
                </span>
                <span className={`text-xs px-2 py-1 rounded font-light text-white ${getIntensityColor(template.intensity)}`}>
                  {template.intensity}
                </span>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-light">
                  {template.exercises?.length || 0} exercises
                </span>
              </div>
              {/* Exercise Preview */}
              {template.exercises && template.exercises.length > 0 && (
                <div className="text-xs text-neutral-600 font-light space-y-1">
                  {template.exercises.slice(0, 3).map((ex, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <GripVertical size={12} className="text-neutral-400" />
                      <span>{ex.name}</span>
                      {ex.sets && ex.reps && (
                        <span className="text-neutral-400">• {ex.sets}x{ex.reps}</span>
                      )}
                      {ex.duration && (
                        <span className="text-neutral-400">• {ex.duration}</span>
                      )}
                    </div>
                  ))}
                  {template.exercises.length > 3 && (
                    <div className="text-neutral-400 ml-5">
                      +{template.exercises.length - 3} more
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-2 ml-3">
            {!isAppTemplate && (
              <>
                <button
                  onClick={() => handleEdit(template)}
                  className="p-2 hover:bg-neutral-100 rounded transition-colors"
                  title="Edit template"
                >
                  <Edit2 size={16} className="text-neutral-600" />
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Delete "${template.name}"?`)) {
                      onDeleteTemplate(template.id);
                    }
                  }}
                  className="p-2 hover:bg-red-50 rounded transition-colors"
                  title="Delete template"
                >
                  <Trash2 size={16} className="text-red-600" />
                </button>
              </>
            )}
            {isAppTemplate && (
              <div className="px-2 py-2 text-neutral-400">
                <Lock size={16} />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black bg-opacity-50"></div>
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-neutral-200">
          <div>
            <h3 className="text-2xl font-light">Workout Templates</h3>
            <p className="text-sm text-neutral-500 font-light mt-1">
              Create and manage your workout templates
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {!showCreateForm ? (
            <>
              {/* Create New Button */}
              <button
                onClick={handleStartCreate}
                className="w-full mb-6 py-4 border-2 border-dashed border-neutral-300 rounded-lg hover:border-neutral-400 hover:bg-neutral-50 transition-all flex items-center justify-center gap-2 text-neutral-600 hover:text-neutral-900 font-light"
              >
                <Plus size={20} />
                Create New Template
              </button>

              {/* App Provided Templates Section */}
              {appProvidedTemplates.length > 0 && (
                <div className="mb-8">
                  <h4 className="text-sm font-light text-neutral-600 mb-3 flex items-center gap-2">
                    <Lock size={14} className="text-blue-500" />
                    App Templates
                  </h4>
                  <div className="space-y-3">
                    {appProvidedTemplates.map(template => renderTemplate(template))}
                  </div>
                </div>
              )}

              {/* User Templates Section */}
              <div>
                <h4 className="text-sm font-light text-neutral-600 mb-3">Your Templates</h4>
                {userTemplates.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Dumbbell size={24} className="text-neutral-400" />
                    </div>
                    <p className="text-neutral-500 font-light">No custom templates yet</p>
                    <p className="text-sm text-neutral-400 font-light mt-1">
                      Create your first workout template to get started
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userTemplates.map(template => renderTemplate(template))}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Create/Edit Form */
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="pb-4 border-b border-neutral-200">
                <h4 className="text-lg font-light mb-1">
                  {editingTemplate ? 'Edit Template' : 'Create New Template'}
                </h4>
                <p className="text-xs text-neutral-500 font-light">
                  Define your workout template with all exercises
                </p>
              </div>

              {/* Template Name */}
              <div>
                <label className="block text-xs font-light text-neutral-600 mb-2">
                  Template Name *
                </label>
                <input
                  type="text"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="e.g., Run & Core - Medium, 5K Sprint Session, 10 mins AB"
                  className="w-full px-4 py-3 border border-neutral-300 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
                  autoFocus
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-light text-neutral-600 mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of this workout..."
                  rows={2}
                  className="w-full px-4 py-3 border border-neutral-300 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Workout Type */}
                <div>
                  <label className="block text-xs font-light text-neutral-600 mb-3">
                    Workout Type *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {workoutTypes.map(type => {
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

                {/* Intensity */}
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
                  <div className="space-y-2 mb-4">
                    {exercises.map((exercise, idx) => (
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
                        placeholder="Exercise name (e.g., Bench Press, 5K Run)"
                        className="w-full px-3 py-2 border border-neutral-300 rounded font-light text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        autoFocus
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="number"
                        value={sets}
                        onChange={(e) => setSets(e.target.value)}
                        placeholder="Sets"
                        className="px-3 py-2 border border-neutral-300 rounded font-light text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="number"
                        value={reps}
                        onChange={(e) => setReps(e.target.value)}
                        placeholder="Reps"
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
                        onClick={() => {
                          setShowExerciseForm(false);
                          resetExerciseForm();
                        }}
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

              {/* Form Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex-1 py-3 border border-neutral-300 rounded-lg font-light text-sm hover:bg-neutral-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-neutral-900 text-white rounded-lg font-light text-sm hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!templateName.trim() || exercises.length === 0}
                >
                  {editingTemplate ? 'Save Changes' : 'Create Template'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {!showCreateForm && templates.length > 0 && (
          <div className="p-6 pt-4 border-t border-neutral-200 bg-neutral-50">
            <button
              onClick={onClose}
              className="w-full py-3 bg-neutral-900 text-white rounded-lg font-light text-sm hover:bg-neutral-800 transition-colors"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
