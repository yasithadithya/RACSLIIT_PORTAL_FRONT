import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRegister } from '../hooks/useAuth';
import { registerSchema, type RegisterFormValues, type RegisterFormOutput } from '../validation/schemas';
import { UserPlus, CheckCircle } from 'lucide-react';

export default function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues, any, RegisterFormOutput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      sliitIndex: '',
      faculty: 'Computing',
      batchYear: new Date().getFullYear(),
      contactNumber: '',
    },
  });

  const registerMutation = useRegister();

  const onSubmit = (values: RegisterFormOutput) => {
    registerMutation.mutate(values);
  };

  const errorMessage = registerMutation.isError
    ? (registerMutation.error as any).response?.data?.message || 'Registration failed'
    : null;

  return (
    <div className="flex items-center justify-center min-h-screen bg-zinc-50 dark:bg-zinc-950 py-12 relative overflow-hidden transition-colors duration-200">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary-200/40 dark:bg-primary-900/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-20 w-96 h-96 bg-secondary-200/40 dark:bg-secondary-900/20 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-lg mx-4 relative z-10">
        {registerMutation.isSuccess ? (
          <div className="card p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 mb-4">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">Registration Successful!</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
              {registerMutation.data?.message || 'Please check your email and wait for admin approval.'}
            </p>
            <Link to="/login" className="btn-primary">Go to Login</Link>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-600 text-white mb-4 shadow-lg shadow-primary-600/25">
                <UserPlus className="w-8 h-8" />
              </div>
              <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">Join RACSLIIT</h1>
              <p className="text-zinc-500 dark:text-zinc-400 mt-2 text-sm">Register as a new member of the Rotaract Club of SLIIT</p>
            </div>

            {/* Form Card */}
            <div className="card p-8">
              {errorMessage && (
                <div className="p-3 mb-4 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg">
                  ⚠️ {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">First Name</label>
                    <input id="reg-firstName" type="text" className="input-field" placeholder="John" {...register('firstName')} />
                    {errors.firstName && <p className="input-error">{errors.firstName.message}</p>}
                  </div>
                  <div>
                    <label className="input-label">Last Name</label>
                    <input id="reg-lastName" type="text" className="input-field" placeholder="Doe" {...register('lastName')} />
                    {errors.lastName && <p className="input-error">{errors.lastName.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="input-label">Email</label>
                  <input id="reg-email" type="email" className="input-field" placeholder="john.doe@sliit.lk" {...register('email')} />
                  {errors.email && <p className="input-error">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="input-label">Password</label>
                  <input id="reg-password" type="password" className="input-field" placeholder="Min. 6 characters" {...register('password')} />
                  {errors.password && <p className="input-error">{errors.password.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">SLIIT Index</label>
                    <input id="reg-sliitIndex" type="text" className="input-field" placeholder="IT2xxxxxxx" {...register('sliitIndex')} />
                    {errors.sliitIndex && <p className="input-error">{errors.sliitIndex.message}</p>}
                  </div>
                  <div>
                    <label className="input-label">Contact Number</label>
                    <input id="reg-contactNumber" type="text" className="input-field" placeholder="+94 7x xxx xxxx" {...register('contactNumber')} />
                    {errors.contactNumber && <p className="input-error">{errors.contactNumber.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Faculty</label>
                    <select id="reg-faculty" className="input-field" {...register('faculty')}>
                      <option value="Computing">Computing</option>
                      <option value="Business">Business</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Humanities & Sciences">Humanities & Sciences</option>
                      <option value="Architecture">Architecture</option>
                      <option value="Quantitative Sciences">Quantitative Sciences</option>
                    </select>
                    {errors.faculty && <p className="input-error">{errors.faculty.message}</p>}
                  </div>
                  <div>
                    <label className="input-label">Batch Year</label>
                    <input id="reg-batchYear" type="number" className="input-field" min={2000} {...register('batchYear')} />
                    {errors.batchYear && <p className="input-error">{errors.batchYear.message}</p>}
                  </div>
                </div>

                <button
                  id="reg-submit"
                  type="submit"
                  disabled={registerMutation.isPending}
                  className="btn-primary w-full py-2.5 mt-2"
                >
                  {registerMutation.isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Registering…
                    </span>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-800 text-center">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Already have an account?{' '}
                  <Link to="/login" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">
                    Login
                  </Link>
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
