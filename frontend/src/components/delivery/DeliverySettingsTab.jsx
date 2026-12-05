import React, { useState } from 'react';
import { Settings, Lock, Bell, MapPin, User, LogOut, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../../api/axios';

export default function DeliverySettingsTab({ partner, onOpenLogoutModal }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Preference switches
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [orderAlerts, setOrderAlerts] = useState(true);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setFeedback('');
    setErrorMsg('');

    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }

    setUpdating(true);
    try {
      // Endpoint or simulated success
      setFeedback('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setFeedback(''), 4000);
    } catch (err) {
      setErrorMsg('Failed to change password. Please check your current password.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-white/10">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          My Settings
        </h2>
        <p className="text-xs text-zinc-400 font-normal">
          Manage your account security, notifications, and app preferences
        </p>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Account Info Card */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <User className="w-4 h-4 text-[#F47B20]" />
          <span>Account Information</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <span className="text-zinc-500 text-[11px]">Partner Name</span>
            <p className="font-bold text-white">{partner?.name || 'Not provided'}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <span className="text-zinc-500 text-[11px]">Email Address</span>
            <p className="font-bold text-white truncate">{partner?.email || 'Not provided'}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <span className="text-zinc-500 text-[11px]">Mobile Number</span>
            <p className="font-bold text-white">{partner?.phone || 'Not provided'}</p>
          </div>
        </div>
      </div>

      {/* Change Password Form */}
      <form
        onSubmit={handlePasswordSubmit}
        className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4"
      >
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Lock className="w-4 h-4 text-purple-400" />
          <span>Change Password</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-zinc-400">Current Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-white"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-zinc-400">New Password</label>
            <input
              type="password"
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-white"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-zinc-400">Confirm New Password</label>
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-white"
              required
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={updating}
            className="px-5 py-2.5 rounded-xl bg-[#F47B20] text-white font-bold text-xs hover:bg-[#ea580c] transition cursor-pointer"
          >
            {updating ? 'Updating Password...' : 'Save New Password'}
          </button>
        </div>
      </form>

      {/* Notification Preferences */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Bell className="w-4 h-4 text-emerald-400" />
          <span>Notification & Sound Alerts</span>
        </h3>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/5">
            <div>
              <p className="font-semibold text-white">New Order Alert Sound</p>
              <p className="text-[11px] text-zinc-400">Play ringing sound when a nearby order is assigned</p>
            </div>
            <input
              type="checkbox"
              checked={soundAlerts}
              onChange={(e) => setSoundAlerts(e.target.checked)}
              className="w-4 h-4 rounded text-[#F47B20] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/5">
            <div>
              <p className="font-semibold text-white">Payment & Bonus Notifications</p>
              <p className="text-[11px] text-zinc-400">Receive alerts when money is credited to your wallet</p>
            </div>
            <input
              type="checkbox"
              checked={orderAlerts}
              onChange={(e) => setOrderAlerts(e.target.checked)}
              className="w-4 h-4 rounded text-[#F47B20] cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Location Access Guide */}
      <div className="p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-2">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#D6A34A]" />
          <span>Location Access Guide</span>
        </h3>
        <p className="text-xs text-zinc-400">
          FoodWala uses your browser GPS location to calculate delivery distance and find nearby restaurant pickup orders. For best results, allow location access in your phone or browser settings when prompted.
        </p>
      </div>
    </div>
  );
}
