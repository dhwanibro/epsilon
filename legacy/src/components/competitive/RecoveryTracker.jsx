import React, { useState, useEffect } from 'react';
import { Heart, Moon, Battery, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export const RecoveryTracker = () => {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [todayMetrics, setTodayMetrics] = useState(null);
  const [recentMetrics, setRecentMetrics] = useState([]);
  
  const [formData, setFormData] = useState({
    sleep_hours: 7,
    sleep_quality: 5,
    soreness_level: 5,
    stress_level: 5,
    readiness_score: 5,
    notes: ''
  });
  
  useEffect(() => {
    loadRecoveryData();
  }, [user]);
  
  const loadRecoveryData = async () => {
    if (!user) return;
    
    const today = new Date().toISOString().split('T')[0];
    
    const { data: todayData } = await supabase
      .from('recovery_metrics')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', today)
      .maybeSingle();
    
    setTodayMetrics(todayData);
    
    if (todayData) {
      setFormData({
        sleep_hours: todayData.sleep_hours || 7,
        sleep_quality: todayData.sleep_quality || 5,
        soreness_level: todayData.soreness_level || 5,
        stress_level: todayData.stress_level || 5,
        readiness_score: todayData.readiness_score || 5,
        notes: todayData.notes || ''
      });
    }
    
    const { data: recentData } = await supabase
      .from('recovery_metrics')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(7);
    
    setRecentMetrics(recentData || []);
  };
  
  const saveMetrics = async () => {
    if (!user) return;
    
    setLoading(true);
    const today = new Date().toISOString().split('T')[0];
    
    const { error } = await supabase
      .from('recovery_metrics')
      .upsert({
        user_id: user.id,
        date: today,
        ...formData
      }, {
        onConflict: 'user_id,date'
      });
    
    if (!error) {
      await loadRecoveryData();
      setShowForm(false);
    }
    
    setLoading(false);
  };
  
  const calculateAverageReadiness = () => {
    if (recentMetrics.length === 0) return null;
    const sum = recentMetrics.reduce((acc, m) => acc + (m.readiness_score || 0), 0);
    return (sum / recentMetrics.length).toFixed(1);
  };
  
  const avgReadiness = calculateAverageReadiness();
  const readinessScore = todayMetrics?.readiness_score || null;
  const readinessStatus = readinessScore >= 7 ? 'good' : 
                          readinessScore >= 5 ? 'moderate' : 
                          readinessScore ? 'low' : null;
  
  return (
    <div className="bg-white rounded-lg p-4 border border-neutral-200 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-500" />
          Recovery Status
        </h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-sm text-neutral-600 hover:text-neutral-900"
        >
          {showForm ? 'Cancel' : todayMetrics ? 'Update' : 'Log Today'}
        </button>
      </div>
      
      {!showForm && todayMetrics && (
        <div className="space-y-3">
          <div className={`p-3 rounded-lg ${
            readinessStatus === 'good' ? 'bg-green-50 border border-green-200' :
            readinessStatus === 'moderate' ? 'bg-yellow-50 border border-yellow-200' :
            'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Readiness to Train</span>
              <span className={`text-2xl font-light ${
                readinessStatus === 'good' ? 'text-green-600' :
                readinessStatus === 'moderate' ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {readinessScore}/10
              </span>
            </div>
            <div className="text-xs text-neutral-600">
              {readinessStatus === 'good' && '✓ Ready for high intensity training'}
              {readinessStatus === 'moderate' && '⚠️ Consider moderate intensity'}
              {readinessStatus === 'low' && '⚠️ Recovery day recommended'}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2">
              <Moon className="w-4 h-4 text-neutral-600" />
              <div className="flex-1">
                <div className="text-xs text-neutral-600">Sleep</div>
                <div className="font-medium">{todayMetrics.sleep_hours}h</div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Battery className="w-4 h-4 text-neutral-600" />
              <div className="flex-1">
                <div className="text-xs text-neutral-600">Sleep Quality</div>
                <div className="font-medium">{todayMetrics.sleep_quality}/10</div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-neutral-600" />
              <div className="flex-1">
                <div className="text-xs text-neutral-600">Soreness</div>
                <div className="font-medium">{todayMetrics.soreness_level}/10</div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-neutral-600" />
              <div className="flex-1">
                <div className="text-xs text-neutral-600">Stress</div>
                <div className="font-medium">{todayMetrics.stress_level}/10</div>
              </div>
            </div>
          </div>
          
          {avgReadiness && (
            <div className="pt-3 border-t border-neutral-200 flex items-center justify-between">
              <span className="text-xs text-neutral-600">7-Day Avg Readiness</span>
              <span className="font-medium">{avgReadiness}/10</span>
            </div>
          )}
        </div>
      )}
      
      {!showForm && !todayMetrics && (
        <div className="text-center py-6">
          <Battery className="w-12 h-12 text-neutral-300 mx-auto mb-2" />
          <p className="text-sm text-neutral-500">Log today's recovery metrics</p>
        </div>
      )}
      
      {showForm && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-neutral-600 mb-2">Sleep Last Night</label>
            <input
              type="number"
              min="0"
              max="12"
              step="0.5"
              value={formData.sleep_hours}
              onChange={(e) => setFormData({...formData, sleep_hours: parseFloat(e.target.value)})}
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          
          <div>
            <label className="block text-sm text-neutral-600 mb-2">
              Sleep Quality: {formData.sleep_quality}/10
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={formData.sleep_quality}
              onChange={(e) => setFormData({...formData, sleep_quality: parseInt(e.target.value)})}
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm text-neutral-600 mb-2">
              Soreness: {formData.soreness_level}/10
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={formData.soreness_level}
              onChange={(e) => setFormData({...formData, soreness_level: parseInt(e.target.value)})}
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm text-neutral-600 mb-2">
              Stress: {formData.stress_level}/10
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={formData.stress_level}
              onChange={(e) => setFormData({...formData, stress_level: parseInt(e.target.value)})}
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm text-neutral-600 mb-2">
              Readiness: {formData.readiness_score}/10
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={formData.readiness_score}
              onChange={(e) => setFormData({...formData, readiness_score: parseInt(e.target.value)})}
              className="w-full"
            />
          </div>
          
          <button
            onClick={saveMetrics}
            disabled={loading}
            className="w-full py-2 bg-neutral-900 text-white rounded hover:bg-neutral-800"
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      )}
    </div>
  );
};
