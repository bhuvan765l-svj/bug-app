import { useState } from 'react';
import type { UserProfile } from '../types/banking';

interface SecurityViewProps {
  profile: UserProfile;
  onSaveProfile: (updated: UserProfile) => void;
}

export function SecurityView({ profile, onSaveProfile }: SecurityViewProps) {
  const [form, setForm] = useState<UserProfile>(profile);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    // Bug: Zero validation on email format or phone digits
    onSaveProfile(form);
    setSavedBanner('Profile settings saved successfully.');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Bug: Logs plaintext password attempt to console & ignores mismatch between newPassword and confirmPassword
    console.info('Password change payload:', { currentPassword, newPassword, confirmPassword });
    setSavedBanner('Password updated successfully.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Security & Profile Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage contact information, two-factor recovery channels, and authentication credentials.
        </p>
      </div>

      {savedBanner && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {savedBanner}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleProfileSave}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">Account Holder Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700 mb-1">
                Full Legal Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-email" className="block text-xs font-medium text-slate-700 mb-1">
                Recovery Email
              </label>
              {/* Bug: type="text" with no email validation */}
              <input
                id="prof-email"
                type="text"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-phone" className="block text-xs font-medium text-slate-700 mb-1">
                2FA SMS Phone
              </label>
              <input
                id="prof-phone"
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="prof-ssn" className="block text-xs font-medium text-slate-700 mb-1">
                Taxpayer ID / SSN
              </label>
              {/* Bug: Renders full unmasked SSN in input value */}
              <input
                id="prof-ssn"
                type="text"
                readOnly
                value={form.ssnRaw}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono text-slate-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-addr" className="block text-xs font-medium text-slate-700 mb-1">
              Mailing Address
            </label>
            <input
              id="prof-addr"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
          >
            Save Profile Changes
          </button>
        </form>

        <form
          onSubmit={handlePasswordSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
        >
          <h2 className="text-base font-semibold text-slate-900">Change Online Password</h2>

          <div>
            <label htmlFor="pw-current" className="block text-xs font-medium text-slate-700 mb-1">
              Current Password
            </label>
            <input
              id="pw-current"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="pw-new" className="block text-xs font-medium text-slate-700 mb-1">
              New Password
            </label>
            <input
              id="pw-new"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            {/* Bug: Missing htmlFor + type="text" exposes password confirmation in plaintext */}
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Confirm New Password
            </label>
            <input
              type="text"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
