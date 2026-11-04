import React, { useState, useEffect } from 'react';
import { 
  Edit2, X, LogOut, Heart, Target, Activity, 
  Trophy, Calendar, User, Settings
} from 'lucide-react';
import { sports, goalOptions } from '../../data/sports';
import { strengthTemplates } from '../../data/strengthTemplates';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { CycleTrackerModal } from '../modals/CycleTrackerModal';
import { useLocalStorage } from '../../hooks/useLocalStorage';

const athleteTypes = [
  {
    id: 'casual',
    name: 'Staying Active',
    description: 'Working out for health and fun',
    icon: '🏃'
  },
  {
    id: 'fitness',
    name: 'Building Fitness',
    description: 'Consistent training, seeing progress',
    icon: '💪'
  },
  {
    id: 'goal',
    name: 'Training for Something',
    description: 'Marathon, competition, or event',
    icon: '🎯'
  },
  {
    id: 'competitive',
    name: 'Competitive Athlete',
    description: 'Serious prep, meets, shows, or races',
    icon: '🏆'
  }
];

export const ProfileView = ({ 
  userData, 
  setUserData, 
  selectedSport, 
  setSelectedSport,
  strengthTemplate,
  setStrengthTemplate,
  goals,
  setGoals,
  onClose 
}) => {
  const [editingSection, setEditingSection] = useState(null);
  const { signOut, user, profile, refreshProfile } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Athlete type and competition settings
  const [athleteType, setAthleteType] = useState(profile?.athlete_type || 'casual');
  const [competitionName, setCompetitionName] = useState(profile?.competition_name || '');
  const [competitionDate, setCompetitionDate] = useState(profile?.competition_date || '');
  const [targetWeight, setTargetWeight] = useState(profile?.target_weight || '');
  const [weightUnit, setWeightUnit] = useState(profile?.weight_unit || 'kg');

  // Cycle tracking state
  const [showCycleTracker, setShowCycleTracker] = useState(false);
  const [cycleData, setCycleData] = useLocalStorage('cycle-tracking', {
    trackingEnabled: false,
    lastPeriodDate: '',
    cycleLength: 28
  });

  useEffect(() => {
    if (profile) {
      setAthleteType(profile.athlete_type || 'casual');
      setCompetitionName(profile.competition_name || '');
      setCompetitionDate(profile.competition_date || '');
      setTargetWeight(profile.target_weight || '');
      setWeightUnit(profile.weight_unit || 'kg');
    }
  }, [profile]);

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to log out?')) {
      try {
        setLoggingOut(true);
        await signOut();
        onClose();
      } catch (error) {
        console.error('Error logging out:', error);
        alert('Failed to log out. Please try again.');
      } finally {
        setLoggingOut(false);
      }
    }
  };

  const handleSave = () => {
    setEditingSection(null);
  };

  const handleSaveAthleteSettings = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          athlete_type: athleteType,
          competition_name: competitionName || null,
          competition_date: competitionDate || null,
          target_weight: targetWeight ? parseFloat(targetWeight) : null,
          weight_unit: weightUnit,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) throw error;
      await refreshProfile();
      
      alert('Settings saved! Your home screen will now show appropriate features.');
      setEditingSection(null);
    } catch (error) {
      console.error('Error saving athlete settings:', error);
      alert('Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const showCompetitionSettings = athleteType === 'goal' || athleteType === 'competitive';
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 overflow-y-auto">
      <div className="min-h-screen px-4 py-8 flex items-start justify-center">
        <div className="bg-white rounded-lg w-full max-w-2xl">
          {/* Simplified Header */}
          <div className="border-b border-neutral-200 p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-neutral-900 rounded-full flex items-center justify-center text-2xl text-white">
                {userData.name?.charAt(0).toUpperCase() || '👤'}
              </div>
              <div>
                <h2 className="text-xl font-light">{userData.name || 'User'}</h2>
                <p className="text-sm text-neutral-500 font-light">{user?.email}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded">
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4 max-h-[calc(100vh-250px)] overflow-y-auto">
            
            {/* Basic Info */}
            <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-light flex items-center gap-2">
                  <User size={16} />
                  Basic Info
                </h3>
                <button
                  onClick={() => setEditingSection(editingSection === 'personal' ? null : 'personal')}
                  className="p-2 hover:bg-neutral-200 rounded-full"
                >
                  <Edit2 size={14} />
                </button>
              </div>

              {editingSection === 'personal' ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={userData.name}
                    onChange={(e) => setUserData({...userData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-neutral-200 rounded text-sm"
                    placeholder="Name"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={userData.age}
                      onChange={(e) => setUserData({...userData, age: e.target.value})}
                      className="w-full px-3 py-2 border border-neutral-200 rounded text-sm"
                    >
                      <option value="">Age</option>
                      {Array.from({ length: 83 }, (_, i) => i + 18).map(age => (
                        <option key={age} value={age}>{age}</option>
                      ))}
                    </select>
                    <select
                      value={userData.sex}
                      onChange={(e) => setUserData({...userData, sex: e.target.value})}
                      className="w-full px-3 py-2 border border-neutral-200 rounded text-sm"
                    >
                      <option value="">Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Non-binary">Non-binary</option>
                    </select>
                  </div>
                  <button
                    onClick={handleSave}
                    className="w-full py-2 bg-neutral-900 text-white rounded text-sm hover:bg-neutral-800"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <div className="text-sm text-neutral-600 space-y-1">
                  <p>{userData.age || 'Age not set'} • {userData.sex || 'Gender not set'}</p>
                </div>
              )}
            </div>

            {/* Sport & Program */}
            <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-light flex items-center gap-2">
                  <Activity size={16} />
                  Sport & Program
                </h3>
                <button
                  onClick={() => setEditingSection(editingSection === 'sport' ? null : 'sport')}
                  className="p-2 hover:bg-neutral-200 rounded-full"
                >
                  <Edit2 size={14} />
                </button>
              </div>

              {editingSection === 'sport' ? (
                <div className="space-y-2">
                  <select
                    value={selectedSport}
                    onChange={(e) => setSelectedSport(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 rounded text-sm"
                  >
                    <option value="">Select sport</option>
                    {sports.map(sport => (
                      <option key={sport} value={sport}>{sport}</option>
                    ))}
                  </select>
                  <select
                    value={strengthTemplate}
                    onChange={(e) => setStrengthTemplate(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 rounded text-sm"
                  >
                    <option value="">Training program</option>
                    {strengthTemplates.map(template => (
                      <option key={template.id} value={template.id}>{template.name}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleSave}
                    className="w-full py-2 bg-neutral-900 text-white rounded text-sm hover:bg-neutral-800"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <div className="text-sm text-neutral-600 space-y-1">
                  <p className="font-medium text-neutral-900">{selectedSport || 'Not selected'}</p>
                  <p className="text-xs">{strengthTemplates.find(t => t.id === strengthTemplate)?.name || 'No program'}</p>
                </div>
              )}
            </div>

            {/* Goals */}
            <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-light flex items-center gap-2">
                  <Target size={16} />
                  Goals
                </h3>
                <button
                  onClick={() => setEditingSection(editingSection === 'goals' ? null : 'goals')}
                  className="p-2 hover:bg-neutral-200 rounded-full"
                >
                  <Edit2 size={14} />
                </button>
              </div>

              {editingSection === 'goals' ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                    {goalOptions.map(goal => (
                      <button
                        key={goal.id}
                        onClick={() => {
                          setGoals(prev => 
                            prev.includes(goal.id) 
                              ? prev.filter(g => g !== goal.id)
                              : [...prev, goal.id]
                          );
                        }}
                        className={`p-2 rounded border text-left text-xs transition-all ${
                          goals.includes(goal.id)
                            ? 'bg-neutral-900 border-neutral-900 text-white'
                            : 'bg-white border-neutral-200 hover:border-neutral-300'
                        }`}
                      >
                        <span className="text-sm">{goal.icon}</span> {goal.name}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handleSave}
                    className="w-full py-2 bg-neutral-900 text-white rounded text-sm hover:bg-neutral-800"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {goals.length > 0 ? (
                    goals.slice(0, 3).map(goalId => {
                      const goal = goalOptions.find(g => g.id === goalId);
                      return (
                        <span key={goalId} className="text-xs bg-white border border-neutral-200 px-2 py-1 rounded">
                          {goal?.icon} {goal?.name}
                        </span>
                      );
                    })
                  ) : (
                    <p className="text-xs text-neutral-500 italic">No goals set</p>
                  )}
                  {goals.length > 3 && (
                    <span className="text-xs text-neutral-500">+{goals.length - 3} more</span>
                  )}
                </div>
              )}
            </div>

            {/* Athlete Type */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-light flex items-center gap-2 text-blue-900">
                  <Trophy size={16} className="text-blue-600" />
                  Athlete Level
                </h3>
                <button
                  onClick={() => setEditingSection(editingSection === 'athlete' ? null : 'athlete')}
                  className="p-2 hover:bg-blue-200 rounded-full"
                >
                  <Edit2 size={14} className="text-blue-700" />
                </button>
              </div>

              {editingSection === 'athlete' ? (
                <div className="space-y-2">
                  {athleteTypes.map(type => (
                    <button
                      key={type.id}
                      onClick={() => setAthleteType(type.id)}
                      className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                        athleteType === type.id
                          ? 'bg-neutral-900 border-neutral-900 text-white'
                          : 'bg-white border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{type.icon}</span>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium truncate">{type.name}</h4>
                          <p className={`text-xs truncate ${
                            athleteType === type.id ? 'text-white/80' : 'text-neutral-500'
                          }`}>
                            {type.description}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                  <button
                    onClick={handleSaveAthleteSettings}
                    disabled={saving}
                    className="w-full py-2 bg-neutral-900 text-white rounded-lg text-sm hover:bg-neutral-800 disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-2xl">
                    {athleteTypes.find(t => t.id === athleteType)?.icon || '🏃'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-neutral-900 truncate">
                      {athleteTypes.find(t => t.id === athleteType)?.name || 'Not set'}
                    </p>
                    <p className="text-xs text-neutral-600 truncate">
                      {athleteTypes.find(t => t.id === athleteType)?.description}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Competition Settings - Only if goal or competitive */}
            {showCompetitionSettings && (
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-light flex items-center gap-2 text-orange-900">
                    <Calendar size={16} className="text-orange-600" />
                    Competition
                  </h3>
                  <button
                    onClick={() => setEditingSection(editingSection === 'competition' ? null : 'competition')}
                    className="p-2 hover:bg-orange-200 rounded-full"
                  >
                    <Edit2 size={14} className="text-orange-700" />
                  </button>
                </div>

                {editingSection === 'competition' ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Event name"
                      value={competitionName}
                      onChange={(e) => setCompetitionName(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                    />
                    <input
                      type="date"
                      min={today}
                      value={competitionDate}
                      onChange={(e) => setCompetitionDate(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                    />
                    <div className="flex gap-2">
                      <input
                        type="number"
                        step="0.1"
                        placeholder="Target weight"
                        value={targetWeight}
                        onChange={(e) => setTargetWeight(e.target.value)}
                        className="flex-1 px-3 py-2 border border-neutral-300 rounded text-sm"
                      />
                      <select
                        value={weightUnit}
                        onChange={(e) => setWeightUnit(e.target.value)}
                        className="px-3 py-2 border border-neutral-300 rounded text-sm"
                      >
                        <option value="kg">kg</option>
                        <option value="lbs">lbs</option>
                      </select>
                    </div>
                    <button
                      onClick={handleSaveAthleteSettings}
                      disabled={saving}
                      className="w-full py-2 bg-neutral-900 text-white rounded text-sm hover:bg-neutral-800 disabled:opacity-50"
                    >
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                ) : (
                  <div className="text-sm text-neutral-700 space-y-1">
                    {competitionName || competitionDate || targetWeight ? (
                      <>
                        {competitionName && <p className="font-medium">{competitionName}</p>}
                        {competitionDate && <p className="text-xs">{new Date(competitionDate).toLocaleDateString()}</p>}
                        {targetWeight && <p className="text-xs">Target: {targetWeight} {weightUnit}</p>}
                      </>
                    ) : (
                      <p className="text-xs text-neutral-500 italic">No competition set</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Cycle Tracking - Female Users Only */}
            {userData.sex === 'Female' && (
              <div className="bg-gradient-to-br from-pink-50 to-pink-100 border border-pink-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-light flex items-center gap-2 text-pink-900">
                    <Heart size={16} className="text-pink-600" />
                    Cycle Tracking
                  </h3>
                  <button
                    onClick={() => setShowCycleTracker(true)}
                    className="p-2 hover:bg-pink-200 rounded-full"
                  >
                    <Edit2 size={14} className="text-pink-700" />
                  </button>
                </div>
                <div className="text-sm text-pink-800">
                  {cycleData.trackingEnabled && cycleData.lastPeriodDate ? (
                    <p className="text-xs">Last period: {new Date(cycleData.lastPeriodDate).toLocaleDateString()}</p>
                  ) : (
                    <p className="text-xs text-pink-600 italic">Not enabled</p>
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Footer */}
          <div className="border-t border-neutral-200 p-4 space-y-2">
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-neutral-900 text-white rounded text-sm hover:bg-neutral-800"
            >
              Close
            </button>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full py-2.5 border border-red-300 text-red-600 rounded text-sm hover:bg-red-50 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <LogOut size={16} />
              {loggingOut ? 'Logging out...' : 'Log Out'}
            </button>
          </div>
        </div>
      </div>

      {/* Cycle Tracker Modal */}
      <CycleTrackerModal
        isOpen={showCycleTracker}
        onClose={() => setShowCycleTracker(false)}
        onSave={(data) => {
          setCycleData(data);
          setShowCycleTracker(false);
        }}
        cycleData={cycleData}
      />
    </div>
  );
};
