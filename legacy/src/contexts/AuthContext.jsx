import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Dev-only bypass: set VITE_SKIP_AUTH=true in .env to skip the login screen
// during local development. Leave unset/false for normal behavior.
const SKIP_AUTH = import.meta.env.VITE_SKIP_AUTH === 'true';
const MOCK_USER = SKIP_AUTH ? { id: 'dev-user', email: 'dev@local.test' } : null;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(SKIP_AUTH ? MOCK_USER : null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(!SKIP_AUTH);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (SKIP_AUTH) {
      // Skip Supabase session check entirely in dev bypass mode
      setLoading(false);
      return;
    }

    // Check active sessions and sets the user
    const initializeAuth = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('Session error:', sessionError);
          setError(sessionError.message);
          setLoading(false);
          return;
        }

        if (session?.user) {
          setUser(session.user);
          await loadProfile(session.user.id);
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for changes on auth state (sign in, sign out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);
      
      // Handle different auth events
      switch (event) {
        case 'SIGNED_IN':
          setUser(session?.user ?? null);
          if (session?.user) {
            await loadProfile(session.user.id);
          }
          setError(null);
          break;
          
        case 'SIGNED_OUT':
          setUser(null);
          setProfile(null);
          setError(null);
          break;
          
        case 'USER_UPDATED':
          setUser(session?.user ?? null);
          if (session?.user) {
            await loadProfile(session.user.id);
          }
          break;
          
        case 'TOKEN_REFRESHED':
          // Token refreshed successfully, user session is still valid
          setUser(session?.user ?? null);
          break;
          
        case 'PASSWORD_RECOVERY':
          // User clicked password reset link
          setUser(session?.user ?? null);
          break;
          
        default:
          setUser(session?.user ?? null);
      }
      
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error loading profile:', error);
        // Don't throw - profile might not exist yet for new users
        setProfile(null);
      } else {
        setProfile(data);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  // Refresh profile data
  const refreshProfile = async () => {
    if (user) {
      await loadProfile(user.id);
    }
  };

  // Sign up with email and password
  const signUp = async (email, password, metadata = {}) => {
    try {
      setError(null);
      setLoading(true);

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata,
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (error) throw error;

      // If user is auto-confirmed (email confirmation disabled in Supabase settings)
      if (data.user && data.session) {
        // Create initial profile
        await supabase.from('profiles').insert({
          id: data.user.id,
          name: metadata.name || '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }

      return data;
    } catch (err) {
      console.error('Sign up error:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Sign in with email and password
  const signIn = async (email, password) => {
    try {
      setError(null);
      setLoading(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        // Provide user-friendly error messages
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('Invalid email or password');
        } else if (error.message.includes('Email not confirmed')) {
          throw new Error('Please verify your email address before signing in');
        } else {
          throw error;
        }
      }

      return data;
    } catch (err) {
      console.error('Sign in error:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      setError(null);
      setLoading(true);

      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      // Clear all app-specific localStorage on sign out
      const keysToRemove = [
        'current-view',
        'user-data',
        'selected-sport',
        'athlete-type',
        'sport-template',
        'strength-template',
        'goals',
        'has-injury',
        'injury-details',
        'workout-templates',
        'day-schedule',
        'do-you-lift',
        'other-activities',
        'calendar-setup',
        'upcoming-events',
        'injury-history',
        'last-user-id'
      ];
      
      keysToRemove.forEach(key => localStorage.removeItem(key));
      setProfile(null);
      setUser(null);
    } catch (err) {
      console.error('Sign out error:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Reset password (sends email)
  const resetPassword = async (email) => {
    try {
      setError(null);

      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Password reset error:', err);
      setError(err.message);
      throw err;
    }
  };

  // Update password
  const updatePassword = async (newPassword) => {
    try {
      setError(null);
      setLoading(true);

      const { data, error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Update password error:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update email
  const updateEmail = async (newEmail) => {
    try {
      setError(null);
      setLoading(true);

      const { data, error } = await supabase.auth.updateUser({
        email: newEmail
      });

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Update email error:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Resend verification email
  const resendVerificationEmail = async (email) => {
    try {
      setError(null);

      const { data, error } = await supabase.auth.resend({
        type: 'signup',
        email: email
      });

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Resend verification error:', err);
      setError(err.message);
      throw err;
    }
  };

  const value = {
    user,
    profile,
    loading,
    error,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    updateEmail,
    resendVerificationEmail,
    refreshProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
