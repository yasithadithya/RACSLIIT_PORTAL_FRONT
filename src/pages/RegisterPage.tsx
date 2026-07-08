import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useRegister } from '../hooks/useAuth';
import { UserPlus, CheckCircle } from 'lucide-react';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    sliitIndex: '',
    faculty: 'Computing',
    batchYear: new Date().getFullYear(),
    contactNumber: '',
  });


  const registerMutation = useRegister();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'batchYear' ? parseInt(value) || 0 : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate({
      ...formData,
      batchYear: Number(formData.batchYear),
    });
  };

  const errorMessage = registerMutation.isError
    ? (registerMutation.error as any).response?.data?.message || 'Registration failed'
    : null;

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-secondary-800 via-secondary-700 to-secondary-900 py-12 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-20 w-96 h-96 bg-secondary-400/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-lg mx-4 relative z-10">
        {registerMutation.isSuccess ? (
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mb-4">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-semibold text-slate-800 mb-2">Registration Successful!</h2>
            <p className="text-sm text-slate-500 mb-6">
              {registerMutation.data?.message || 'Please check your email and wait for admin approval.'}
            </p>
            <Link to="/login" className="btn-primary">Go to Login</Link>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-500 text-white mb-4 shadow-lg shadow-primary-500/30">
                <UserPlus className="w-8 h-8" />
              </div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Join RACSLIIT</h1>
              <p className="text-secondary-200 mt-2 text-sm">Register as a new member of the Rotaract Club of SLIIT</p>
            </div>

            {/* Form Card */}
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
              {errorMessage && (
                <div className="p-3 mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  ⚠️ {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1.5 text-sm font-medium text-slate-700">First Name</label>
                    <input id="reg-firstName" type="text" name="firstName" className="input-field" value={formData.firstName} onChange={handleChange} required placeholder="John" />
                  </div>
                  <div>
                    <label className="block mb-1.5 text-sm font-medium text-slate-700">Last Name</label>
                    <input id="reg-lastName" type="text" name="lastName" className="input-field" value={formData.lastName} onChange={handleChange} required placeholder="Doe" />
                  </div>
                </div>

                <div>
                  <label className="block mb-1.5 text-sm font-medium text-slate-700">Email</label>
                  <input id="reg-email" type="email" name="email" className="input-field" value={formData.email} onChange={handleChange} required placeholder="john.doe@sliit.lk" />
                </div>

                <div>
                  <label className="block mb-1.5 text-sm font-medium text-slate-700">Password</label>
                  <input id="reg-password" type="password" name="password" className="input-field" value={formData.password} onChange={handleChange} required minLength={6} placeholder="Min. 6 characters" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1.5 text-sm font-medium text-slate-700">SLIIT Index</label>
                    <input id="reg-sliitIndex" type="text" name="sliitIndex" className="input-field" value={formData.sliitIndex} onChange={handleChange} required placeholder="IT2xxxxxxx" />
                  </div>
                  <div>
                    <label className="block mb-1.5 text-sm font-medium text-slate-700">Contact Number</label>
                    <input id="reg-contactNumber" type="text" name="contactNumber" className="input-field" value={formData.contactNumber} onChange={handleChange} required placeholder="+94 7x xxx xxxx" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1.5 text-sm font-medium text-slate-700">Faculty</label>
                    <select id="reg-faculty" name="faculty" className="input-field" value={formData.faculty} onChange={handleChange} required>
                      <option value="Computing">Computing</option>
                      <option value="Business">Business</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Humanities & Sciences">Humanities & Sciences</option>
                      <option value="Architecture">Architecture</option>
                      <option value="Quantitative Sciences">Quantitative Sciences</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1.5 text-sm font-medium text-slate-700">Batch Year</label>
                    <input id="reg-batchYear" type="number" name="batchYear" className="input-field" value={formData.batchYear} onChange={handleChange} required min={2000} />
                  </div>
                </div>

                <button
                  id="reg-submit"
                  type="submit"
                  disabled={registerMutation.isPending}
                  className="btn-primary w-full py-2.5 mt-2 disabled:opacity-60"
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

              <div className="mt-6 pt-6 border-t border-slate-100 text-center">
                <p className="text-sm text-slate-500">
                  Already have an account?{' '}
                  <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium hover:underline">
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
