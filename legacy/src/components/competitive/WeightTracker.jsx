import React, { useState, useEffect } from 'react';
import { Scale, TrendingDown, TrendingUp, Target } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export const WeightTracker = () => {
  const { user, profile } = useAuth();
  const [weight, setWeight] = useState('');
  const [weightHistory, setWeightHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  const weightUnit = profile?.weight_unit || 'kg';
  const targetWeight = profile?.target_weight;
  
  useEffect(() => {
    loadWeightHistory();
  }, [user]);
  
  const loadWeightHistory = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('body_metrics')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(30);
    
    if (!error && data) {
      setWeightHistory(data);
    }
  };
  
  const logWeight = async () => {
    if (!weight || !user) return;
    
    setLoading(true);
    
    const today = new Date().toISOString().split('T')[0];
    
    const { error } = await supabase
      .from('body_metrics')
      .upsert({
        user_id: user.id,
        date: today,
        weight: parseFloat(weight),
      }, {
        onConflict: 'user_id,date'
      });
    
    if (!error) {
      await loadWeightHistory();
      setWeight('');
    }
    
    setLoading(false);
  };
  
  const latestWeight = weightHistory[0]?.weight;
  const weekAgoWeight = weightHistory[6]?.weight;
  const monthAgoWeight = weightHistory[29]?.weight;
  
  const weeklyChange = latestWeight && weekAgoWeight 
    ? latestWeight - weekAgoWeight 
    : null;
    
  const monthlyChange = latestWeight && monthAgoWeight
    ? latestWeight - monthAgoWeight
    : null;
  
  const targetDifference = latestWeight && targetWeight
    ? targetWeight - latestWeight
    : null;
  
  return (
    <div className="bg-white rounded-lg p-4 border border-neutral-200 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium flex items-center gap-2">
          <Scale className="w-5 h-5" />
          Body Weight
        </h3>
        {weightHistory.length > 0 && (
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="text-sm text-neutral-600 hover:text-neutral-900"
          >
            {showHistory ? 'Hide' : 'Show'} History
          </button>
        )}
      </div>
      
      <div className="flex gap-2 mb-4">
        <input
          type="number"
          step="0.1"
          placeholder={`Weight (${weightUnit})`}
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && logWeight()}
          className="flex-1 px-3 py-2 border border-neutral-300 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900"
        />
        <button
          onClick={logWeight}
          disabled={!weight || loading}
          className="px-4 py-2 bg-neutral-900 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-800 transition-colors"
        >
          {loading ? 'Saving...' : 'Log'}
        </button>
      </div>
      
      {latestWeight && (
        <div className="space-y-3">
          <div className="flex justify-between items-center pb-3 border-b border-neutral-200">
            <span className="text-sm text-neutral-600">Current Weight</span>
            <span className="text-2xl font-light">{latestWeight} {weightUnit}</span>
          </div>
          
          {targetWeight && (
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 text-sm text-neutral-600">
                <Target className="w-4 h-4" />
                <span>Target Weight</span>
              </div>
              <div className="text-right">
                <div className="font-medium">{targetWeight} {weightUnit}</div>
                {targetDifference !== null && (
                  <div className={`text-xs ${targetDifference > 0 ? 'text-blue-600' : 'text-green-600'}`}>
                    {Math.abs(targetDifference).toFixed(1)} {weightUnit} to go
                  </div>
                )}
              </div>
            </div>
          )}
          
          {weeklyChange !== null && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-neutral-600">7-Day Change</span>
              <div className={`flex items-center gap-1 ${
                weeklyChange > 0 ? 'text-orange-600' : weeklyChange < 0 ? 'text-green-600' : 'text-neutral-600'
              }`}>
                {weeklyChange !== 0 && (
                  weeklyChange > 0 
                    ? <TrendingUp className="w-4 h-4" /> 
                    : <TrendingDown className="w-4 h-4" />
                )}
                <span className="font-medium">
                  {weeklyChange > 0 ? '+' : ''}{weeklyChange.toFixed(1)} {weightUnit}
                </span>
              </div>
            </div>
          )}
          
          {monthlyChange !== null && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-neutral-600">30-Day Change</span>
              <div className={`flex items-center gap-1 ${
                monthlyChange > 0 ? 'text-orange-600' : monthlyChange < 0 ? 'text-green-600' : 'text-neutral-600'
              }`}>
                {monthlyChange !== 0 && (
                  monthlyChange > 0 
                    ? <TrendingUp className="w-4 h-4" /> 
                    : <TrendingDown className="w-4 h-4" />
                )}
                <span className="font-medium">
                  {monthlyChange > 0 ? '+' : ''}{monthlyChange.toFixed(1)} {weightUnit}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
      
      {showHistory && weightHistory.length > 0 && (
        <div className="mt-4 pt-4 border-t border-neutral-200">
          <h4 className="text-sm font-medium text-neutral-700 mb-3">Recent Entries</h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {weightHistory.slice(0, 10).map((entry) => (
              <div key={entry.id} className="flex justify-between text-sm">
                <span className="text-neutral-600">
                  {new Date(entry.date).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </span>
                <span className="font-medium">{entry.weight} {weightUnit}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {weightHistory.length === 0 && (
        <p className="text-sm text-neutral-500 text-center py-4">
          Start tracking your weight to see trends
        </p>
      )}
    </div>
  );
};
