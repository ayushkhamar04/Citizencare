import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { User, Shield, Lock, Save, ArrowRight, Award } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name || '',
    phone: user.phone || '',
    preferredLanguage: user.preferredLanguage || 'en',
  });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      const res = await authService.updateProfile(fd);
      updateUser(res.data);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setChangingPassword(true);
    try {
      await authService.changePassword(passwordForm);
      toast.success('Password changed successfully');
      setPasswordForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Account Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Manage your contact details, language preference, and password.
        </p>
      </div>

      <div className="panel-card flex flex-wrap items-center gap-4 p-5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gov-800 font-display text-xl font-bold text-white dark:bg-gov-600">
          {user.name?.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg font-bold text-slate-900 dark:text-white">{user.name}</p>
          <p className="truncate text-sm text-slate-600 dark:text-slate-400">{user.email}</p>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-gov-200 bg-gov-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-gov-800 dark:border-gov-700 dark:bg-gov-950/60 dark:text-gov-200">
            <Shield className="h-3 w-3" /> {user.role}
          </span>
        </div>

        {user.role === 'citizen' && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-right dark:border-slate-700 dark:bg-brandDark-800">
            <p className="flex items-center justify-end gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <Award className="h-3.5 w-3.5 text-emerald-600" /> Reputation
            </p>
            <p className="font-display text-2xl font-extrabold text-navy-900">
              {user.reputationPoints || 0}
            </p>
          </div>
        )}
      </div>

      {user.role === 'officer' && (
        <div className="panel-card flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-gov-700 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Assigned Department
            </p>
            {user.department?.name ? (
              <>
                <p className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
                  {user.department.name}
                </p>
                {user.department.contactEmail && (
                  <p className="text-xs text-slate-600 dark:text-slate-400">{user.department.contactEmail}</p>
                )}
              </>
            ) : (
              <p className="mt-0.5 text-sm font-semibold text-amber-700">
                No department assigned yet — contact an administrator
              </p>
            )}
          </div>
          {user.department?.name && (
            <Link to="/officer" className="btn-primary py-2 text-xs">
              <span>View Work Queue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}

      <form onSubmit={handleSave} className="panel-card p-6 space-y-5">
        <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-display text-base font-bold text-slate-900 dark:border-slate-800 dark:text-white">
          <User className="h-4 w-4 text-gov-700 dark:text-gov-300" /> Personal Details
        </h2>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="form-label">Full Name</label>
            <input
              id="profile-name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="profile-phone" className="form-label">Phone Number</label>
              <input
                id="profile-phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="form-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-lang" className="form-label">Preferred Language</label>
              <select
                id="profile-lang"
                value={form.preferredLanguage}
                onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                className="form-input"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="gu">Gujarati</option>
              </select>
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </form>

      <form onSubmit={handlePasswordChange} className="panel-card p-6 space-y-5">
        <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-display text-base font-bold text-slate-900 dark:border-slate-800 dark:text-white">
          <Lock className="h-4 w-4 text-gov-700 dark:text-gov-300" /> Change Password
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="current-pw" className="form-label">Current Password</label>
            <input
              id="current-pw"
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="new-pw" className="form-label">New Password</label>
            <input
              id="new-pw"
              type="password"
              required
              minLength={6}
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              placeholder="Minimum 6 characters"
              className="form-input"
            />
          </div>
        </div>

        <button type="submit" disabled={changingPassword} className="btn-secondary">
          <span>{changingPassword ? 'Updating...' : 'Update Password'}</span>
        </button>
      </form>
    </div>
  );
}
