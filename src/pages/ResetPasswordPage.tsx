import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useResetPassword } from '../hooks/useAuth';
import AuthLayout from '../components/AuthLayout';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');
  const resetMutation = useResetPassword();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setValidationError('Passwords do not match');
      return;
    }

    if (!token) {
      setValidationError('Invalid reset link. Please request a new password reset.');
      return;
    }

    resetMutation.mutate({ token, password });
  };

  const errorMessage = resetMutation.isError
    ? (resetMutation.error as any).response?.data?.message || 'Failed to reset password'
    : validationError;

  return (
    <AuthLayout>
      {resetMutation.isSuccess ? (
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 mb-4">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-semibold text-primary-700 dark:text-primary-400 mb-2">Password Reset!</h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mb-6">
            Your password has been updated successfully. You can now log in with your new password.
          </p>
          <Link to="/login" className="btn-primary">
            Go to Login
          </Link>
        </div>
      ) : !token ? (
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-500/15 text-red-600 dark:text-red-400 mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-semibold text-primary-700 dark:text-primary-400 mb-2">Invalid Reset Link</h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mb-6">
            This password reset link is invalid or has expired. Please request a new one.
          </p>
          <Link to="/forgot-password" className="btn-primary">
            Request New Link
          </Link>
        </div>
      ) : (
        <>
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary-100 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 mb-4">
            <Lock className="w-6 h-6" />
          </div>

          <h2 className="text-xl font-semibold text-primary-700 dark:text-primary-400 mb-2">Set new password</h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mb-6">
            Enter your new password below. Must be at least 6 characters.
          </p>

          {errorMessage && (
            <div className="p-3 mb-4 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="input-label">New Password</label>
              <div className="relative">
                <input
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input-field pr-10"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="input-label">Confirm Password</label>
              <input
                id="reset-confirm-password"
                type="password"
                className="input-field"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button
              id="reset-submit"
              type="submit"
              disabled={resetMutation.isPending}
              className="btn-primary w-full py-3"
            >
              {resetMutation.isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Resetting…
                </span>
              ) : (
                'Reset Password'
              )}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
