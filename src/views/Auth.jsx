import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, User, CheckCircle, AlertCircle, ArrowLeft, Loader } from 'lucide-react';
import { supabase } from '../lib/supabase';

// Original v1 brand mark
export function Logo({ className = 'w-20 h-20', emoji = 'text-4xl' }) {
  return (
    <div className={`bg-neutral-900 rounded-2xl flex items-center justify-center shrink-0 ${className}`}>
      <span className={`serif text-neutral-50 leading-none -mt-1 ${emoji}`}>ε</span>
    </div>
  );
}

const inputCls = 'w-full pl-11 pr-4 py-3 border border-neutral-200 rounded-lg font-light focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent disabled:bg-neutral-50';
const iconCls = 'absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400';

export default function Auth({ recovery }) {
  // signin | signup | reset | reset-password
  const [mode, setMode] = useState(recovery ? 'reset-password' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [name, setName] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [unconfirmed, setUnconfirmed] = useState(false);

  const clear = () => { setError(''); setSuccess(''); setUnconfirmed(false); };
  const go = (m) => { clear(); setPassword(''); setConfirm(''); setMode(m); };

  const submit = async (e) => {
    e.preventDefault();
    clear();
    if ((mode === 'signup' || mode === 'reset-password') && password !== confirm) {
      setError('Passwords don\'t match');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'signin') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
      } else if (mode === 'signup') {
        const { data, error: err } = await supabase.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: window.location.origin } });
        if (err) throw err;
        if (!data.session) { setMode('signin'); setPassword(''); setConfirm(''); setSuccess('Check your inbox to confirm your email, then sign in.'); }
      } else if (mode === 'reset') {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
        if (err) throw err;
        setSuccess('Password reset link sent — check your email.');
      } else {
        const { error: err } = await supabase.auth.updateUser({ password });
        if (err) throw err;
        window.history.replaceState(null, '', '/');
        window.location.reload();
      }
    } catch (err) {
      const m = err.message || 'Something went wrong';
      if (m.toLowerCase().includes('not confirmed')) {
        setUnconfirmed(true);
        setError('Your email isn\'t confirmed yet. Click the link in the confirmation email (check spam), or resend it below.');
      } else {
        setError(m.includes('Invalid login') ? 'Wrong email or password' : m);
      }
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setLoading(true);
    const { error: err } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: window.location.origin } });
    setLoading(false);
    clear();
    if (err) setError(err.message); else setSuccess('Confirmation email sent — open the link on this device.');
  };

  const pw = (value, set, auto) => (
    <div className="relative">
      <Lock size={20} className={iconCls} />
      <input type={show ? 'text' : 'password'} value={value} onChange={(e) => { set(e.target.value); clear(); }}
        className={`${inputCls} pr-11`} placeholder="••••••••" required minLength={6} maxLength={72} disabled={loading} autoComplete={auto} />
    </div>
  );

  return (
    <div className="min-h-dvh bg-gradient-to-br from-neutral-50 to-neutral-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Logo className="w-20 h-20 mx-auto mb-4" />
          <h1 className="text-3xl font-light mb-2">Epsilon</h1>
          <p className="text-neutral-500 font-light">Track your athletic performance</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-light mb-2">
              {{ signin: 'Welcome back', signup: 'Create account', reset: 'Reset password', 'reset-password': 'Create new password' }[mode]}
            </h2>
            <p className="text-sm text-neutral-500 font-light">
              {{ signin: 'Sign in to continue your training', signup: 'Start tracking your workouts today', reset: 'Enter your email to receive a reset link', 'reset-password': 'Enter your new password' }[mode]}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="text-sm font-light text-neutral-600 block mb-2">Name</label>
                <div className="relative">
                  <User size={20} className={iconCls} />
                  <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="What should we call you?" disabled={loading} autoComplete="given-name" />
                </div>
              </div>
            )}

            {mode !== 'reset-password' && (
              <div>
                <label className="text-sm font-light text-neutral-600 block mb-2">Email</label>
                <div className="relative">
                  <Mail size={20} className={iconCls} />
                  <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); clear(); }} className={inputCls}
                    placeholder="you@example.com" required disabled={loading} autoComplete="email" />
                </div>
              </div>
            )}

            {mode !== 'reset' && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-light text-neutral-600">{mode === 'reset-password' ? 'New Password' : 'Password'}</label>
                  {mode === 'signin' && <button type="button" onClick={() => go('reset')} className="text-xs text-neutral-500 hover:text-neutral-900 font-light">Forgot?</button>}
                </div>
                <div className="relative">
                  {pw(password, setPassword, mode === 'signin' ? 'current-password' : 'new-password')}
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600" aria-label={show ? 'Hide password' : 'Show password'}>
                    {show ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {(mode === 'signup' || mode === 'reset-password') && <p className="text-xs text-neutral-500 mt-1 font-light">Must be at least 6 characters</p>}
              </div>
            )}

            {(mode === 'signup' || mode === 'reset-password') && (
              <div>
                <label className="text-sm font-light text-neutral-600 block mb-2">Confirm Password</label>
                {pw(confirm, setConfirm, 'new-password')}
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle size={20} className="text-green-600 shrink-0 mt-0.5" />
                <p className="text-sm text-green-800 font-light">{success}</p>
              </div>
            )}
            {error && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle size={20} className="text-red-600 shrink-0 mt-0.5" />
                <p className="text-sm text-red-800 font-light">{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3 bg-neutral-900 text-white rounded-lg font-light hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {loading && <Loader size={18} className="animate-spin" />}
              {{ signin: 'Sign In', signup: 'Create Account', reset: 'Send Reset Link', 'reset-password': 'Update Password' }[mode]}
            </button>
            {unconfirmed && (
              <button type="button" onClick={resend} disabled={loading}
                className="w-full py-3 border border-neutral-200 rounded-lg font-light text-neutral-900 hover:bg-neutral-50 transition-colors">
                Resend confirmation email
              </button>
            )}
          </form>

          <div className="mt-6 space-y-3 text-center">
            {mode === 'signin' && (
              <div className="text-sm font-light text-neutral-600">
                Don't have an account?{' '}
                <button onClick={() => go('signup')} className="text-neutral-900 font-normal hover:underline" disabled={loading}>Sign up</button>
              </div>
            )}
            {mode === 'signup' && (
              <div className="text-sm font-light text-neutral-600">
                Already have an account?{' '}
                <button onClick={() => go('signin')} className="text-neutral-900 font-normal hover:underline" disabled={loading}>Sign in</button>
              </div>
            )}
            {(mode === 'reset' || mode === 'reset-password') && (
              <button onClick={() => go('signin')} className="text-sm text-neutral-600 hover:text-neutral-900 font-light flex items-center justify-center gap-1 w-full" disabled={loading}>
                <ArrowLeft size={16} />Back to sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
