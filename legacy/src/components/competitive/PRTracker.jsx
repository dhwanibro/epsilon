import React, { useState, useEffect } from 'react';
import { Trophy, TrendingUp, Calendar, Award } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export const PRTracker = () => {
  const { user } = useAuth();
  const [prs, setPrs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  
  useEffect(() => {
    loadPRs();
  }, [user]);
  
  const loadPRs = async () => {
    if (!user) return;
    
    setLoading(true);
    const { data, error } = await supabase
      .from('personal_records')
      .select('*')
      .eq('user_id', user.id)
      .order('achieved_date', { ascending: false });
    
    if (!error && data) {
      setPrs(data);
    }
    setLoading(false);
  };
  
  const displayedPRs = showAll ? prs : prs.slice(0, 5);
  const prsByExercise = prs.reduce((acc, pr) => {
    const key = `${pr.exercise_name}-${pr.record_type}`;
    if (!acc[key] || new Date(pr.achieved_date) > new Date(acc[key].achieved_date)) {
      acc[key] = pr;
    }
    return acc;
  }, {});
  
  const totalPRs = Object.keys(prsByExercise).length;
  const thisMonthPRs = prs.filter(pr => {
    const prDate = new Date(pr.achieved_date);
    const now = new Date();
    return prDate.getMonth() === now.getMonth() && prDate.getFullYear() === now.getFullYear();
  }).length;
  
  if (loading) {
    return (
      <div className="bg-white rounded-lg p-4 border border-neutral-200 mb-6">
        <div className="animate-pulse">
          <div className="h-6 bg-neutral-200 rounded w-32 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-neutral-200 rounded"></div>
            <div className="h-4 bg-neutral-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-white rounded-lg p-4 border border-neutral-200 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-600" />
          Personal Records
        </h3>
        {prs.length > 5 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-sm text-neutral-600 hover:text-neutral-900"
          >
            {showAll ? 'Show Less' : `View All (${prs.length})`}
          </button>
        )}
      </div>
      
      {totalPRs > 0 && (
        <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-neutral-50 rounded">
          <div className="text-center">
            <div className="text-2xl font-light text-neutral-900">{totalPRs}</div>
            <div className="text-xs text-neutral-600">Total PRs</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-light text-green-600">{thisMonthPRs}</div>
            <div className="text-xs text-neutral-600">This Month</div>
          </div>
        </div>
      )}
      
      {prs.length === 0 ? (
        <div className="text-center py-6">
          <Award className="w-12 h-12 text-neutral-300 mx-auto mb-2" />
          <p className="text-sm text-neutral-500">No PRs yet. Keep pushing!</p>
          <p className="text-xs text-neutral-400 mt-1">
            PRs are automatically tracked when you log workouts
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedPRs.map((pr) => {
            const isRecent = (new Date() - new Date(pr.achieved_date)) < 7 * 24 * 60 * 60 * 1000;
            const improvement = pr.previous_value 
              ? ((pr.value - pr.previous_value) / pr.previous_value * 100).toFixed(1)
              : null;
            
            return (
              <div 
                key={pr.id} 
                className={`flex justify-between items-center p-3 rounded ${
                  isRecent ? 'bg-green-50 border border-green-200' : 'bg-neutral-50'
                }`}
              >
                <div className="flex-1">
                  <div className="font-medium text-sm flex items-center gap-2">
                    {pr.exercise_name}
                    {isRecent && (
                      <span className="text-xs px-2 py-0.5 bg-green-600 text-white rounded-full">
                        New!
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-neutral-500 mt-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(pr.achieved_date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg">{pr.value} {pr.unit}</div>
                  <div className="text-xs text-neutral-500">{pr.record_type}</div>
                  {improvement && (
                    <div className="text-xs text-green-600 flex items-center gap-1 justify-end mt-1">
                      <TrendingUp className="w-3 h-3" />
                      +{improvement}%
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
