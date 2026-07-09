import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForgotPassword } from '../hooks/useAuth';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const forgotMutation = useForgotPassword();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    forgotMutation.mutate(email);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-zinc-50 dark:bg-zinc-950 relative overflow-hidden transition-colors duration-200">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[32rem] h-[32rem] bg-primary-200/40 dark:bg-primary-900/20 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md mx-4 relative z-10">
        <div className="card p-8">
          {forgotMutation.isSuccess ? (
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 mb-4">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">Check your email</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
                If an account with that email exists, we've sent a password reset link. Check your inbox (and spam folder).
              </p>
              <Link to="/login" className="btn-primary">
                Back to Login
              </Link>
            </div>
          ) : (
            <>
              <Link to="/login" className="inline-flex items-center text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 mb-6">
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back to Login
              </Link>

              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 mb-4">
                <Mail className="w-6 h-6" />
              </div>

              <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">Forgot password?</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
                Enter your email address and we'll send you a link to reset your password.
              </p>

              {forgotMutation.isError && (
                <div className="p-3 mb-4 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg">
                  Something went wrong. Please try again.
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="input-label">Email address</label>
                  <input
                    id="forgot-email"
                    type="email"
                    className="input-field"
                    placeholder="your.email@sliit.lk"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <button
                  id="forgot-submit"
                  type="submit"
                  disabled={forgotMutation.isPending}
                  className="btn-primary w-full py-2.5"
                >
                  {forgotMutation.isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending…
                    </span>
                  ) : (
                    'Send Reset Link'
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
