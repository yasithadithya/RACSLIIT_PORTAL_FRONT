import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRegister } from '../hooks/useAuth';
import { registerSchema, type RegisterFormValues, type RegisterFormOutput } from '../validation/schemas';
import AuthLayout from '../components/AuthLayout';
import { CheckCircle } from 'lucide-react';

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
    <AuthLayout>
      {registerMutation.isSuccess ? (
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 mb-4">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-semibold text-primary-700 dark:text-primary-400 mb-2">Registration Successful!</h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mb-6">
            {registerMutation.data?.message || 'Please check your email and wait for admin approval.'}
          </p>
          <Link to="/login" className="btn-primary">Go to Login</Link>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-primary-700 dark:text-primary-400 mb-2">Apply to Join</h2>
            <p className="text-sm text-slate-500 dark:text-zinc-400">Submit your details to join Rotaract SLIIT.</p>
          </div>

          {errorMessage && (
            <div className="p-3 mb-4 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded">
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
              className="btn-primary w-full py-3 mt-2"
            >
              {registerMutation.isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Registering…
                </span>
              ) : (
                'Submit Application'
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-zinc-800 text-center">
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Already have an account?{' '}
              <Link to="/login" className="text-secondary-600 dark:text-secondary-300 font-semibold hover:underline">
                Login
              </Link>
            </p>
          </div>
        </>
      )}
    </AuthLayout>
  );
}
