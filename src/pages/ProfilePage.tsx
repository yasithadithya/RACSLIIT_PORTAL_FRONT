import { useEffect, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Eye, EyeOff, Download, RefreshCw, User as UserIcon, KeyRound, QrCode } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useUpdateMyProfile, useChangeMyPassword } from '../hooks/useAuth';
import { useMyQrToken } from '../hooks/useAttendance';

export default function ProfilePage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">My Profile</h1>
        <p className="text-slate-500 dark:text-zinc-400 mt-1 text-sm">
          Manage your personal details, password, and attendance QR code.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-6">
          <ProfileDetailsCard />
          <PasswordCard />
        </div>
        <AttendanceQrCard fullName={`${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim()} />
      </div>
    </div>
  );
}

function ProfileDetailsCard() {
  const { user } = useAuthStore();
  const updateProfile = useUpdateMyProfile();
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [contactNumber, setContactNumber] = useState(user?.contactNumber ?? '');

  useEffect(() => {
    setFirstName(user?.firstName ?? '');
    setLastName(user?.lastName ?? '');
    setContactNumber(user?.contactNumber ?? '');
  }, [user?.firstName, user?.lastName, user?.contactNumber]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate({ firstName, lastName, contactNumber });
  };

  const errorMessage = updateProfile.error
    ? (updateProfile.error as any).response?.data?.message || 'Failed to update profile.'
    : null;

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <UserIcon className="w-5 h-5 text-primary-600" />
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Personal Details</h2>
      </div>

      {errorMessage && (
        <div className="p-3 mb-4 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded">
          {errorMessage}
        </div>
      )}
      {updateProfile.isSuccess && (
        <div className="p-3 mb-4 text-sm text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded">
          Profile updated successfully.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="input-label">First Name</label>
            <input className="input-field" value={firstName} onChange={(e) => setFirstName(e.target.value)} required minLength={2} />
          </div>
          <div>
            <label className="input-label">Last Name</label>
            <input className="input-field" value={lastName} onChange={(e) => setLastName(e.target.value)} required minLength={2} />
          </div>
        </div>

        <div>
          <label className="input-label">Contact Number</label>
          <input className="input-field" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} required minLength={9} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-zinc-800">
          <div>
            <label className="input-label">Email</label>
            <p className="text-sm text-slate-500 dark:text-zinc-400">{user?.email}</p>
          </div>
          <div>
            <label className="input-label">SLIIT Index</label>
            <p className="text-sm text-slate-500 dark:text-zinc-400">{user?.sliitIndex}</p>
          </div>
        </div>

        <button type="submit" disabled={updateProfile.isPending} className="btn-primary">
          {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

function PasswordCard() {
  const changePassword = useChangeMyPassword();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [mismatch, setMismatch] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMismatch(true);
      return;
    }
    setMismatch(false);
    changePassword.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
        },
      }
    );
  };

  const errorMessage = changePassword.error
    ? (changePassword.error as any).response?.data?.message || 'Failed to change password.'
    : null;

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <KeyRound className="w-5 h-5 text-primary-600" />
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Change Password</h2>
      </div>

      {(errorMessage || mismatch) && (
        <div className="p-3 mb-4 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded">
          {mismatch ? 'New password and confirmation do not match.' : errorMessage}
        </div>
      )}
      {changePassword.isSuccess && (
        <div className="p-3 mb-4 text-sm text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded">
          {changePassword.data?.message || 'Password changed successfully.'}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="input-label">Current Password</label>
          <div className="relative">
            <input
              type={showPasswords ? 'text' : 'password'}
              className="input-field pr-10"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="input-label">New Password</label>
            <input
              type={showPasswords ? 'text' : 'password'}
              className="input-field"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="input-label">Confirm New Password</label>
            <input
              type={showPasswords ? 'text' : 'password'}
              className="input-field"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowPasswords(!showPasswords)}
            className="text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-200 flex items-center gap-1.5"
          >
            {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
            {showPasswords ? 'Hide' : 'Show'} passwords
          </button>
          <button type="submit" disabled={changePassword.isPending} className="btn-primary">
            {changePassword.isPending ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
}

function AttendanceQrCard({ fullName }: { fullName: string }) {
  const { data, isLoading, refetch, isFetching } = useMyQrToken();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance-qr-${fullName.replace(/\s+/g, '-').toLowerCase() || 'member'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="card flex flex-col items-center text-center">
      <div className="flex items-center gap-2 mb-1 self-start">
        <QrCode className="w-5 h-5 text-primary-600" />
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">My Attendance QR</h2>
      </div>
      <p className="text-sm text-slate-500 dark:text-zinc-400 mb-6 self-start">
        Download this code and show it at any meeting or project session — an organizer scans it to mark your attendance.
      </p>

      {/* Always white — QR codes need a light background to stay scannable regardless of theme */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 dark:border-zinc-800 mb-6 flex items-center justify-center">
        {isLoading || !data ? (
          <div className="w-56 h-56 flex items-center justify-center text-slate-400">
            <RefreshCw className="w-8 h-8 animate-spin" />
          </div>
        ) : (
          <QRCodeCanvas ref={canvasRef} value={data.token} size={224} level="M" />
        )}
      </div>

      {fullName && <p className="text-sm font-semibold text-slate-900 dark:text-white mb-4">{fullName}</p>}

      <div className="flex gap-3 w-full">
        <button onClick={handleDownload} disabled={!data} className="btn-primary flex-1 justify-center">
          <Download className="w-4 h-4" /> Download QR
        </button>
        <button onClick={() => refetch()} disabled={isFetching} className="btn-ghost flex-1 justify-center">
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>
    </div>
  );
}
