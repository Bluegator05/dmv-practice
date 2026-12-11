import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, Sparkles, BookOpen, Layers, Award } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { questions } from '../data/questions';
import { signs } from '../data/signs';
import './Login.css';

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      if (authMode === 'reset') {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (resetErr) throw resetErr;
        setNotice('Password reset link sent! Check your email inbox.');
        setAuthMode('signin');
      } else if (authMode === 'signup') {
        const { data, error: signUpErr } = await supabase.auth.signUp({ email, password });
        if (signUpErr) throw signUpErr;
        if (!data.session) {
          setNotice('Account created! Check your email to confirm (if required), or sign in now.');
          setAuthMode('signin');
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) throw signInErr;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred during authentication.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell animate-in">
        <section className="login-hero">
          <div className="pill pill-gold">
            <Sparkles size={14} />
            <span>Official Texas Driver Handbook (DL-7) Aligned</span>
          </div>

          <h1 className="login-hero-title">
            Ace Your Texas <span className="gradient-text">DPS Permit Test</span> on the First Try.
          </h1>
          <p className="login-hero-desc">
            Built for Texas teens preparing for their Class C Learner License—then ready for the driving road test.
            Your scores, weak areas, and checklist sync automatically across phone and laptop.
          </p>

          <div className="login-highlights">
            <div className="highlight-item">
              <div className="highlight-icon blue"><BookOpen size={18} /></div>
              <div>
                <strong>{questions.length} Texas DPS Questions</strong>
                <span>Including Teen GDL, Move Over/Slow Down, parking distances &amp; 30/60/25 insurance</span>
              </div>
            </div>
            <div className="highlight-item">
              <div className="highlight-icon gold"><Layers size={18} /></div>
              <div>
                <strong>{signs.length} Visual Road Sign Cards &amp; Quizzes</strong>
                <span>Interactive MUTCD signs with shape/color memory tips inside exams &amp; flashcards</span>
              </div>
            </div>
            <div className="highlight-item">
              <div className="highlight-icon green"><Award size={18} /></div>
              <div>
                <strong>Real 30-Question DPS Exam Mode</strong>
                <span>Weighted across all 6 Texas categories with 70% pass benchmark &amp; mastery tracking</span>
              </div>
            </div>
          </div>
        </section>

        <section className="login-card surface-card">
          <div className="login-card-header">
            <div className="login-logo">
              <ShieldCheck size={30} />
            </div>
            <h2>
              {authMode === 'signup'
                ? 'Create Study Account'
                : authMode === 'reset'
                ? 'Reset Password'
                : 'Welcome Back'}
            </h2>
            <p>
              {authMode === 'signup'
                ? 'Start tracking your Texas DPS permit progress.'
                : authMode === 'reset'
                ? 'Enter your email and we will send you a password reset link.'
                : 'Sign in to sync your scores, missed questions, and checklist.'}
            </p>
          </div>

          {error && <div className="login-alert error">{error}</div>}
          {notice && (
            <div className="login-alert success">
              <CheckCircle2 size={16} />
              <span>{notice}</span>
            </div>
          )}

          <form onSubmit={handleAuth} className="login-form">
            <div className="field-group">
              <label htmlFor="email" className="field-label">Email Address</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="field-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {authMode !== 'reset' && (
              <div className="field-group">
                <div className="field-label-row">
                  <label htmlFor="password" className="field-label">Password</label>
                  {authMode === 'signin' && (
                    <button
                      type="button"
                      className="login-toggle-btn forgot-link"
                      onClick={() => {
                        setAuthMode('reset');
                        setError(null);
                        setNotice(null);
                      }}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                  placeholder="••••••••"
                  className="field-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg login-submit" disabled={loading}>
              {loading
                ? 'Please wait...'
                : authMode === 'signup'
                ? 'Create Account'
                : authMode === 'reset'
                ? 'Send Reset Link'
                : 'Sign In'}
            </button>
          </form>

          <div className="login-footer">
            {authMode === 'signup' ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  className="login-toggle-btn"
                  onClick={() => {
                    setAuthMode('signin');
                    setError(null);
                    setNotice(null);
                  }}
                >
                  Sign In
                </button>
              </>
            ) : authMode === 'reset' ? (
              <>
                Remembered it?{' '}
                <button
                  type="button"
                  className="login-toggle-btn"
                  onClick={() => {
                    setAuthMode('signin');
                    setError(null);
                    setNotice(null);
                  }}
                >
                  Back to Sign In
                </button>
              </>
            ) : (
              <>
                Don&apos;t have an account yet?{' '}
                <button
                  type="button"
                  className="login-toggle-btn"
                  onClick={() => {
                    setAuthMode('signup');
                    setError(null);
                    setNotice(null);
                  }}
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Login;
