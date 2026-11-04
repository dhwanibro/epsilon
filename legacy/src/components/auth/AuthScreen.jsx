import React, { useState, useEffect } from 'react';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Loader, CheckCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const AuthScreen = ({ onSkip, onSuccess }) => {
  const [mode, setMode] = useState('signin'); // 'signin', 'signup', 'reset', 'verify-pending', 'reset-sent', 'reset-password'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  
  const { signIn, signUp, resetPassword, updatePassword, resendVerificationEmail, user } = useAuth();

  // Handle cooldown timer for resend email
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  // Handle email verification and password reset from URL
  useEffect(() => {
    const handleAuthCallback = async () => {
      const params = new URLSearchParams(window.location.search);
      const type = params.get('type');
      const accessToken = params.get('access_token');
      
      if (type === 'recovery' && accessToken) {
        // User clicked password reset link
        setMode('reset-password');
        window.history.replaceState({}, document.title, window.location.pathname);
      } else if (type === 'signup' || type === 'email') {
        // User just verified their email - show success and auto-redirect to signin
        setSuccess('Email verified successfully! You can now sign in.');
        setMode('signin');
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    };

    handleAuthCallback();
  }, []);

  // If user is already logged in, redirect to app
  useEffect(() => {
    if (user && onSuccess) {
      onSuccess();
    }
  }, [user, onSuccess]);

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.toLowerCase());
  };

  const validatePassword = (password) => {
    if (password.length < 6) {
      return 'Password must be at least 6 characters';
    }
    if (password.length > 72) {
      return 'Password must be less than 72 characters';
    }
    return null;
  };

  const handleResendVerification = async () => {
    try {
      setError('');
      setLoading(true);
      await resendVerificationEmail(pendingEmail);
      setSuccess('Verification email sent! Check your inbox.');
      setResendCooldown(60); // 60 second cooldown
    } catch (err) {
      setError(err.message || 'Failed to resend email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Validate email
      if (!validateEmail(email)) {
        throw new Error('Please enter a valid email address');
      }

      if (mode === 'signup') {
        // Validate password
        const passwordError = validatePassword(password);
        if (passwordError) {
          throw new Error(passwordError);
        }
        
        // Check passwords match
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match');
        }

        const result = await signUp(email, password);
        
        // Check if email verification is required
        if (result.user && !result.session) {
          // Email verification required
          setPendingEmail(email);
          setMode('verify-pending');
          setEmail('');
          setPassword('');
          setConfirmPassword('');
        } else if (result.user && result.session) {
          // Auto-confirmed, redirect to app
          setSuccess('Account created successfully!');
          setTimeout(() => {
            if (onSuccess) onSuccess();
          }, 500);
        }
      } else if (mode === 'signin') {
        // Validate password
        const passwordError = validatePassword(password);
        if (passwordError) {
          throw new Error(passwordError);
        }
        
        await signIn(email, password);
        setSuccess('Signed in successfully!');
        // Auth context will handle the user state change
        // onSuccess will be called via useEffect when user state updates
      } else if (mode === 'reset') {
        await resetPassword(email);
        setPendingEmail(email);
        setMode('reset-sent');
        setEmail('');
      } else if (mode === 'reset-password') {
        // Validate new password
        const passwordError = validatePassword(password);
        if (passwordError) {
          throw new Error(passwordError);
        }
        
        // Check passwords match
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match');
        }
        
        await updatePassword(password);
        setSuccess('Password updated successfully!');
        setPassword('');
        setConfirmPassword('');
        setTimeout(() => {
          setMode('signin');
          setSuccess('');
        }, 2000);
      }
    } catch (err) {
      console.error('Auth error:', err);
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setError('');
    setSuccess('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setPendingEmail('');
  };

  // Email verification pending view
  if (mode === 'verify-pending') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail size={32} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-light mb-2">Check your email</h2>
              <p className="text-sm text-neutral-600 font-light">
                We've sent a verification link to
              </p>
              <p className="text-sm font-normal text-neutral-900 mt-1">
                {pendingEmail}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900 font-light mb-2">
                Click the link in the email to verify your account, then return here to sign in.
              </p>
              <p className="text-xs text-blue-800 font-light">
                The link will expire in 24 hours.
              </p>
            </div>

            {success && (
              <div className="flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-lg mb-4">
                <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-green-800 font-light">{success}</p>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg mb-4">
                <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800 font-light">{error}</p>
              </div>
            )}

            <button
              onClick={() => {
                resetForm();
                setMode('signin');
              }}
              className="w-full py-3 bg-neutral-900 text-white rounded-lg font-light hover:bg-neutral-800 transition-colors mb-3"
            >
              Go to Sign In
            </button>

            <button
              onClick={handleResendVerification}
              disabled={loading || resendCooldown > 0}
              className="w-full py-3 border border-neutral-300 text-neutral-700 rounded-lg font-light hover:bg-neutral-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && <Loader size={18} className="animate-spin" />}
              {!loading && <RefreshCw size={18} />}
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Verification Email'}
            </button>

            <div className="text-center mt-4">
              <p className="text-xs text-neutral-500 font-light">
                Didn't receive the email? Check your spam folder
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Password reset sent view
  if (mode === 'reset-sent') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-light mb-2">Reset link sent</h2>
              <p className="text-sm text-neutral-600 font-light">
                We've sent a password reset link to
              </p>
              <p className="text-sm font-normal text-neutral-900 mt-1">
                {pendingEmail}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900 font-light mb-2">
                Click the link in the email to reset your password.
              </p>
              <p className="text-xs text-blue-800 font-light">
                The link will expire in 1 hour.
              </p>
            </div>

            <button
              onClick={() => {
                resetForm();
                setMode('signin');
              }}
              className="w-full py-3 bg-neutral-900 text-white rounded-lg font-light hover:bg-neutral-800 transition-colors"
            >
              Back to Sign In
            </button>

            <div className="text-center mt-4">
              <p className="text-xs text-neutral-500 font-light">
                Didn't receive the email?{' '}
                <button
                  onClick={() => {
                    resetForm();
                    setMode('reset');
                  }}
                  className="text-neutral-900 underline hover:text-neutral-700"
                >
                  Send again
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main auth form
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-neutral-900 rounded-2xl mx-auto flex items-center justify-center mb-4">
            <span className="text-4xl">🎯</span>
          </div>
          <h1 className="text-3xl font-light mb-2">Peak</h1>
          <p className="text-neutral-500 font-light">Track your athletic performance</p>
        </div>

        {/* Auth Form */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-light mb-2">
              {mode === 'signin' && 'Welcome back'}
              {mode === 'signup' && 'Create account'}
              {mode === 'reset' && 'Reset password'}
              {mode === 'reset-password' && 'Create new password'}
            </h2>
            <p className="text-sm text-neutral-500 font-light">
              {mode === 'signin' && 'Sign in to continue your training'}
              {mode === 'signup' && 'Start tracking your workouts today'}
              {mode === 'reset' && "Enter your email to receive a reset link"}
              {mode === 'reset-password' && "Enter your new password"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Input (not for reset-password) */}
            {mode !== 'reset-password' && (
              <div>
                <label className="text-sm font-light text-neutral-600 block mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                      setSuccess('');
                    }}
                    className="w-full pl-11 pr-4 py-3 border border-neutral-200 rounded-lg font-light focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
                    placeholder="you@example.com"
                    required
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>
              </div>
            )}

            {/* Password Input (not for reset) */}
            {mode !== 'reset' && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-light text-neutral-600">
                    {mode === 'reset-password' ? 'New Password' : 'Password'}
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        resetForm();
                        setMode('reset');
                      }}
                      className="text-xs text-neutral-500 hover:text-neutral-900 font-light"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                      setSuccess('');
                    }}
                    className="w-full pl-11 pr-11 py-3 border border-neutral-200 rounded-lg font-light focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
                    placeholder="••••••••"
                    required
                    minLength={6}
                    maxLength={72}
                    disabled={loading}
                    autoComplete={mode === 'signup' || mode === 'reset-password' ? 'new-password' : 'current-password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {(mode === 'signup' || mode === 'reset-password') && (
                  <p className="text-xs text-neutral-500 mt-1 font-light">
                    Must be at least 6 characters
                  </p>
                )}
              </div>
            )}

            {/* Confirm Password (signup and reset-password only) */}
            {(mode === 'signup' || mode === 'reset-password') && (
              <div>
                <label className="text-sm font-light text-neutral-600 block mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError('');
                      setSuccess('');
                    }}
                    className="w-full pl-11 pr-4 py-3 border border-neutral-200 rounded-lg font-light focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
                    placeholder="••••••••"
                    required
                    minLength={6}
                    maxLength={72}
                    disabled={loading}
                    autoComplete="new-password"
                  />
                </div>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-green-800 font-light">{success}</p>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800 font-light">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-neutral-900 text-white rounded-lg font-light hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && <Loader size={18} className="animate-spin" />}
              {mode === 'signin' && 'Sign In'}
              {mode === 'signup' && 'Create Account'}
              {mode === 'reset' && 'Send Reset Link'}
              {mode === 'reset-password' && 'Update Password'}
            </button>
          </form>

          {/* Mode Switchers */}
          <div className="mt-6 space-y-3 text-center">
            {mode === 'signin' && (
              <div className="text-sm font-light text-neutral-600">
                Don't have an account?{' '}
                <button
                  onClick={() => {
                    resetForm();
                    setMode('signup');
                  }}
                  className="text-neutral-900 font-normal hover:underline"
                  disabled={loading}
                >
                  Sign up
                </button>
              </div>
            )}

            {mode === 'signup' && (
              <div className="text-sm font-light text-neutral-600">
                Already have an account?{' '}
                <button
                  onClick={() => {
                    resetForm();
                    setMode('signin');
                  }}
                  className="text-neutral-900 font-normal hover:underline"
                  disabled={loading}
                >
                  Sign in
                </button>
              </div>
            )}

            {(mode === 'reset' || mode === 'reset-password') && (
              <button
                onClick={() => {
                  resetForm();
                  setMode('signin');
                }}
                className="text-sm text-neutral-600 hover:text-neutral-900 font-light flex items-center justify-center gap-1 w-full"
                disabled={loading}
              >
                <ArrowLeft size={16} />
                Back to sign in
              </button>
            )}
          </div>
        </div>

        {/* Skip Option */}
        {onSkip && mode === 'signin' && (
          <div className="text-center mt-6">
            <button
              onClick={onSkip}
              className="text-sm text-neutral-500 hover:text-neutral-700 font-light"
              disabled={loading}
            >
              Skip for now →
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8 text-xs text-neutral-400 font-light">
          By continuing, you agree to our{' '}
          <a href="/terms" className="underline hover:text-neutral-600">Terms</a> and{' '}
          <a href="/privacy" className="underline hover:text-neutral-600">Privacy Policy</a>
        </div>
      </div>
    </div>
  );
};
