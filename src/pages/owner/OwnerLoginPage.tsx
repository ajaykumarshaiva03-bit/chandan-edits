import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { SeoHead } from '../../components/SeoHead';

export function OwnerLoginPage() {
  const { user, isOwner, isRecovery, loading, signIn, sendPasswordReset, updatePassword } = useAuth();
  const { settings } = useSite();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'reset' | 'update_password'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    if (isRecovery) {
      setMode('update_password');
      return;
    }
    if (!loading && user && isOwner) {
      navigate('/owner/dashboard', { replace: true });
    }
  }, [loading, user, isOwner, isRecovery, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (mode === 'update_password') {
      if (password.length < 8) {
        setFeedback({ type: 'error', text: 'New password must be at least 8 characters.' });
        return;
      }
      setSubmitting(true);
      const res = await updatePassword(password);
      setSubmitting(false);
      if (res.ok) {
        setFeedback({ type: 'success', text: 'Password updated. Redirecting to dashboard...' });
        navigate('/owner/dashboard', { replace: true });
      } else {
        setFeedback({ type: 'error', text: res.error || 'Failed to update password.' });
      }
      return;
    }

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFeedback({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }

    if (mode === 'reset') {
      setSubmitting(true);
      const res = await sendPasswordReset(trimmedEmail);
      setSubmitting(false);
      if (res.ok) {
        setFeedback({
          type: 'success',
          text: 'If this email belongs to the authorized owner account, password reset instructions have been sent.',
        });
      } else {
        setFeedback({ type: 'error', text: res.error || 'Failed to send reset email.' });
      }
      return;
    }

    if (password.length < 6) {
      setFeedback({ type: 'error', text: 'Please enter your password (at least 6 characters).' });
      return;
    }

    setSubmitting(true);
    const res = await signIn(trimmedEmail, password);
    setSubmitting(false);

    if (res.ok) {
      navigate('/owner/dashboard', { replace: true });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Authentication failed.' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] flex flex-col justify-center px-4 py-12">
      <SeoHead
        title="Owner Sign In"
        description="Private owner authentication for CHANDAN EDITS."
        noIndex
      />

      <div className="mx-auto w-full max-w-md">
        <div className="text-center mb-8">
          <span className="font-display text-2xl font-extrabold tracking-tight text-[#172033]">
            {settings.site_title || 'CHANDAN EDITS'}
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold text-[#172033]">
            {mode === 'login'
              ? 'Welcome back'
              : mode === 'reset'
              ? 'Reset password'
              : 'Set new password'}
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            {mode === 'login'
              ? 'Sign in with your authorized owner credentials.'
              : mode === 'reset'
              ? 'Enter your owner email to receive a reset link.'
              : 'Choose a strong new password for your owner account.'}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-5">
          {feedback && (
            <div
              role="alert"
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
                feedback.type === 'success'
                  ? 'bg-[#16A34A]/5 border-[#16A34A]/30 text-[#16A34A]'
                  : 'bg-[#DC2626]/5 border-[#DC2626]/30 text-[#DC2626]'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span className="font-medium">{feedback.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode !== 'update_password' && (
              <div>
                <label htmlFor="owner-email" className="block text-sm font-medium text-[#172033] mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="owner-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter owner email"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-4 py-2.5 text-sm text-[#172033] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  />
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'update_password') && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="owner-password" className="block text-sm font-medium text-[#172033]">
                    {mode === 'update_password' ? 'New Password' : 'Password'}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setFeedback(null);
                      }}
                      className="text-xs font-medium text-[#6366F1] hover:text-[#4F46E5]"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="owner-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={mode === 'update_password' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'update_password' ? 'Enter new password' : 'Enter your password'}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-11 py-2.5 text-sm text-[#172033] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#172033]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <label className="mt-2 inline-flex items-center gap-2 text-xs text-[#64748B] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                    className="rounded accent-[#6366F1]"
                  />
                  <span>Show password</span>
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition-opacity"
            >
              {submitting
                ? mode === 'login'
                  ? 'Signing in...'
                  : mode === 'reset'
                  ? 'Sending reset link...'
                  : 'Updating password...'
                : mode === 'login'
                ? 'Login'
                : mode === 'reset'
                ? 'Send Reset Link'
                : 'Update Password'}
            </button>
          </form>

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setFeedback(null);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#172033]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to sign in</span>
            </button>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#6366F1] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to {settings.site_title || 'CHANDAN EDITS'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
