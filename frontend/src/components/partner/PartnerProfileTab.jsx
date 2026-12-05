import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  Key,
  Lock,
  Save,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Camera,
  RefreshCw,
  Edit3,
  X
} from 'lucide-react';
import api from '../../api/axios';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80'
];

export default function PartnerProfileTab({ user, onUpdateUser, onRefresh }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    profileImageUrl: user?.profileImageUrl || ''
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  // Password Change State
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        profileImageUrl: user.profileImageUrl || ''
      });
    }
  }, [user]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setProfileError('Please enter your full name.');
      return;
    }

    setSavingProfile(true);
    setProfileError('');
    setProfileSuccess('');

    try {
      const res = await api.put('/users/profile', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        profileImageUrl: formData.profileImageUrl.trim()
      });

      if (res.data) {
        if (onUpdateUser) {
          onUpdateUser(res.data);
        }
      }

      setProfileSuccess('Your profile details were updated successfully.');
      setIsEditing(false);
      if (onRefresh) onRefresh();
      setTimeout(() => setProfileSuccess(''), 4000);
    } catch (err) {
      console.error('Failed to update partner profile:', err);
      setProfileError(err.response?.data?.message || 'Could not update your profile. Please try again.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwordData.currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setPasswordError('Your new password must have at least 6 characters.');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('The new passwords do not match. Please re-enter.');
      return;
    }

    setSavingPassword(true);
    setPasswordError('');
    setPasswordSuccess('');

    try {
      await api.put('/users/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      setPasswordSuccess('Password changed successfully.');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordSection(false);
      setTimeout(() => setPasswordSuccess(''), 4000);
    } catch (err) {
      console.error('Failed to change password:', err);
      setPasswordError(err.response?.data?.message || 'Could not change password. Please verify your current password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <User className="w-5 h-5 text-[#F47B20]" />
            <span>My Account</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Manage your personal login information and password
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white text-xs font-bold hover:brightness-110 active:scale-98 transition shadow-md shadow-[#F47B20]/20 cursor-pointer self-start sm:self-auto"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setIsEditing(false);
              setProfileError('');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 text-zinc-300 text-xs font-bold hover:bg-white/15 transition cursor-pointer self-start sm:self-auto"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
        )}
      </div>

      {profileSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{profileSuccess}</span>
        </div>
      )}

      {profileError && (
        <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{profileError}</span>
        </div>
      )}

      {/* Main Account Details Card */}
      <div className="bg-[#18181f]/80 rounded-2xl border border-white/10 p-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-white/10">
          <div className="relative group">
            <div className="w-20 h-20 rounded-full p-0.5 bg-gradient-to-br from-[#F47B20] to-[#D6A34A] shadow-lg shadow-[#F47B20]/20">
              {formData.profileImageUrl ? (
                <img
                  src={formData.profileImageUrl}
                  alt={user?.name || 'Owner'}
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <div className="w-full h-full bg-[#141418] rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {user?.name ? user.name.trim()[0].toUpperCase() : 'O'}
                </div>
              )}
            </div>
          </div>

          <div className="text-center sm:text-left space-y-1">
            <h3 className="text-lg font-bold text-white">{user?.name || 'Restaurant Owner'}</h3>
            <p className="text-xs text-zinc-400">{user?.email}</p>
            <div className="pt-1 flex items-center justify-center sm:justify-start gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <ShieldCheck className="w-3 h-3" /> Restaurant Owner Account
              </span>
            </div>
          </div>
        </div>

        {/* Profile Information Form */}
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="name"
                  disabled={!isEditing}
                  value={formData.name}
                  onChange={handleProfileChange}
                  placeholder="Your Full Name"
                  className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-xs transition focus:outline-none ${
                    isEditing
                      ? 'bg-white/5 border border-white/15 text-white focus:border-[#F47B20]'
                      : 'bg-white/[0.02] border border-white/5 text-zinc-400 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  name="email"
                  disabled
                  value={formData.email}
                  placeholder="owner@foodiego.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-xs bg-white/[0.02] border border-white/5 text-zinc-400 cursor-not-allowed"
                />
              </div>
              <p className="text-[10px] text-zinc-500 mt-1">Email is your sign-in login ID and cannot be changed.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  name="phone"
                  disabled={!isEditing}
                  value={formData.phone}
                  onChange={handleProfileChange}
                  placeholder="+91 9876543210"
                  className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-xs transition focus:outline-none ${
                    isEditing
                      ? 'bg-white/5 border border-white/15 text-white focus:border-[#F47B20]'
                      : 'bg-white/[0.02] border border-white/5 text-zinc-400 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Profile Photo URL
              </label>
              <div className="relative">
                <Camera className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  name="profileImageUrl"
                  disabled={!isEditing}
                  value={formData.profileImageUrl}
                  onChange={handleProfileChange}
                  placeholder="https://images.unsplash.com/..."
                  className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-xs transition focus:outline-none ${
                    isEditing
                      ? 'bg-white/5 border border-white/15 text-white focus:border-[#F47B20]'
                      : 'bg-white/[0.02] border border-white/5 text-zinc-400 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>
          </div>

          {isEditing && (
            <div className="pt-2">
              <label className="block text-[11px] font-semibold text-zinc-400 mb-2">
                Or choose a sample photo:
              </label>
              <div className="flex items-center gap-3">
                {AVATAR_PRESETS.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, profileImageUrl: url }))}
                    className={`w-10 h-10 rounded-full overflow-hidden border-2 transition cursor-pointer ${
                      formData.profileImageUrl === url ? 'border-[#F47B20] scale-110 shadow-md' : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {isEditing && (
            <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-300 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white text-xs font-bold hover:brightness-110 active:scale-98 transition shadow-md shadow-[#F47B20]/25 cursor-pointer flex items-center gap-2"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Security & Password Section */}
      <div className="bg-[#18181f]/80 rounded-2xl border border-white/10 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-[#D6A34A] flex items-center justify-center border border-amber-500/20">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Security & Password</h3>
              <p className="text-xs text-zinc-400">Keep your account safe by updating your password regularly</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswordSection(!showPasswordSection)}
            className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-zinc-300 border border-white/10 transition cursor-pointer"
          >
            {showPasswordSection ? 'Hide' : 'Change Password'}
          </button>
        </div>

        {passwordSuccess && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{passwordSuccess}</span>
          </div>
        )}

        {passwordError && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{passwordError}</span>
          </div>
        )}

        {showPasswordSection && (
          <form onSubmit={handlePasswordChange} className="pt-4 border-t border-white/10 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Current Password *
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  New Password *
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    placeholder="Min 6 characters"
                    className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    placeholder="Repeat new password"
                    className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingPassword}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white text-xs font-bold hover:brightness-110 active:scale-98 transition shadow-md shadow-[#F47B20]/25 cursor-pointer flex items-center gap-2"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
