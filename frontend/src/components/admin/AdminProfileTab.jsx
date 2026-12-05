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

export default function AdminProfileTab({
  user,
  onUpdateUser,
  onRefresh
}) {
  // Profile Edit State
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
      setProfileError('Full Name cannot be empty.');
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

      setProfileSuccess('Admin profile information updated successfully!');
      setIsEditing(false);
      if (onRefresh) onRefresh();
      setTimeout(() => setProfileSuccess(''), 4000);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile. Please try again.';
      setProfileError(msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      profileImageUrl: user?.profileImageUrl || ''
    });
    setProfileError('');
    setIsEditing(false);
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!passwordData.currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await api.post('/users/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      setPasswordSuccess('Password changed successfully!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordSection(false);
      setTimeout(() => setPasswordSuccess(''), 4000);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to change password. Please verify current password.';
      setPasswordError(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <div className="bg-[#141417] border border-white/10 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <User className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Admin Profile</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#F47B20] hover:bg-[#F47B20]/90 text-white rounded-xl text-xs font-semibold shadow-lg shadow-[#F47B20]/20 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="flex items-center gap-1.5 px-3 py-2 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-xl text-xs font-semibold border border-white/10 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>
        </div>

        {/* Feedback alerts */}
        {profileSuccess && (
          <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{profileSuccess}</span>
          </div>
        )}

        {profileError && (
          <div className="mt-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{profileError}</span>
          </div>
        )}
      </div>

      {/* 2. Main Profile Details Card */}
      <div className="bg-[#141417] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#F47B20]" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              {isEditing ? 'Edit Profile Information' : 'Personal & Contact Information'}
            </h3>
          </div>
          <span className="text-xs text-white/40">
            {isEditing ? 'Update details below and click Save' : 'Click "Edit Profile" above to make changes'}
          </span>
        </div>

        <div className="p-6">
          {!isEditing ? (
            /* VIEW MODE */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Profile Avatar Column */}
              <div className="flex flex-col items-center justify-center p-6 bg-black/30 rounded-2xl border border-white/5 text-center">
                <div className="relative mb-3">
                  {formData.profileImageUrl ? (
                    <img
                      src={formData.profileImageUrl}
                      alt={formData.name || 'Admin'}
                      className="w-24 h-24 rounded-full object-cover border-2 border-[#F47B20]/40 shadow-xl shadow-[#F47B20]/10"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#F47B20] to-[#D6A34A] p-0.5 shadow-xl shadow-[#F47B20]/20">
                      <div className="w-full h-full bg-[#1A1A1F] rounded-full flex items-center justify-center text-white font-bold text-3xl">
                        {formData.name ? formData.name.trim()[0].toUpperCase() : 'A'}
                      </div>
                    </div>
                  )}
                  <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-emerald-500 border-2 border-[#141417] flex items-center justify-center text-white">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                </div>

                <h4 className="text-base font-bold text-white tracking-tight">{formData.name || 'Admin'}</h4>
                <p className="text-xs text-zinc-400 mt-0.5">{formData.email}</p>
              </div>

              {/* Information Grid */}
              <div className="md:col-span-2 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="p-4 rounded-xl bg-black/30 border border-white/5">
                    <div className="text-[11px] text-white/40 uppercase font-semibold tracking-wider flex items-center gap-1.5 mb-1">
                      <User className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Full Name</span>
                    </div>
                    <div className="text-sm font-bold text-white">{formData.name || 'Super Admin'}</div>
                  </div>

                  {/* Email */}
                  <div className="p-4 rounded-xl bg-black/30 border border-white/5">
                    <div className="text-[11px] text-white/40 uppercase font-semibold tracking-wider flex items-center gap-1.5 mb-1">
                      <Mail className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Email Address</span>
                    </div>
                    <div className="text-sm font-semibold text-white/90 font-mono truncate">{formData.email || 'admin@foodwala.com'}</div>
                  </div>

                  {/* Phone */}
                  <div className="p-4 rounded-xl bg-black/30 border border-white/5">
                    <div className="text-[11px] text-white/40 uppercase font-semibold tracking-wider flex items-center gap-1.5 mb-1">
                      <Phone className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Phone Number</span>
                    </div>
                    <div className="text-sm font-semibold text-white">
                      {formData.phone ? formData.phone : <span className="text-white/40 italic">Not specified</span>}
                    </div>
                  </div>

                  {/* Governance Role */}
                  <div className="p-4 rounded-xl bg-black/30 border border-white/5">
                    <div className="text-[11px] text-white/40 uppercase font-semibold tracking-wider flex items-center gap-1.5 mb-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#F47B20]" />
                      <span>Role Authority</span>
                    </div>
                    <div className="text-sm font-bold text-[#F47B20]">
                      ROLE_ADMIN
                    </div>
                  </div>
                </div>

                {/* Platform Governance Credentials Banner */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/10 to-transparent border border-emerald-500/20 flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div className="text-xs font-bold text-emerald-300">
                    Unrestricted Platform Access
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* EDIT FORM MODE */
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">
                    Full Name <span className="text-[#F47B20]">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleProfileChange}
                      required
                      placeholder="e.g. Divya Sree"
                      className="w-full pl-9 pr-3 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F47B20]/60 transition"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">
                    Email Address <span className="text-[#F47B20]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleProfileChange}
                      required
                      placeholder="admin@foodwala.com"
                      className="w-full pl-9 pr-3 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F47B20]/60 transition font-mono"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleProfileChange}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-3 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F47B20]/60 transition"
                    />
                  </div>
                </div>

                {/* Profile Picture URL */}
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">
                    Profile Image URL (Optional)
                  </label>
                  <div className="relative">
                    <Camera className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="url"
                      name="profileImageUrl"
                      value={formData.profileImageUrl}
                      onChange={handleProfileChange}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full pl-9 pr-3 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F47B20]/60 transition font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Avatar Preset Selector */}
              <div className="pt-2">
                <span className="block text-xs font-semibold text-white/60 mb-2">
                  Or select a preset avatar:
                </span>
                <div className="flex items-center gap-3">
                  {AVATAR_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, profileImageUrl: preset }))}
                      className={`relative rounded-full p-0.5 transition cursor-pointer ${
                        formData.profileImageUrl === preset
                          ? 'ring-2 ring-[#F47B20] scale-105'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={preset}
                        alt={`Preset ${idx + 1}`}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    </button>
                  ))}
                  {formData.profileImageUrl && (
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, profileImageUrl: '' }))}
                      className="text-xs text-white/40 hover:text-white underline ml-2"
                    >
                      Clear image
                    </button>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/20 transition cursor-pointer disabled:opacity-50"
                >
                  {savingProfile ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving to MongoDB...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* 3. Security & Password Section */}
      <div className="bg-[#141417] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400" />
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Account Security</h3>
              <p className="text-xs text-white/40">Manage your login password and access authentication</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPasswordSection(!showPasswordSection)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-xl text-xs font-semibold border border-white/10 transition cursor-pointer"
          >
            <Key className="w-3.5 h-3.5 text-amber-400" />
            <span>{showPasswordSection ? 'Hide Form' : 'Change Password'}</span>
          </button>
        </div>

        {passwordSuccess && (
          <div className="m-6 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{passwordSuccess}</span>
          </div>
        )}

        {passwordError && (
          <div className="m-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{passwordError}</span>
          </div>
        )}

        {showPasswordSection && (
          <div className="p-6 border-t border-white/5">
            <form onSubmit={handleSavePassword} className="space-y-4 max-w-lg">
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5">
                  Current Password <span className="text-rose-400">*</span>
                </label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  required
                  placeholder="Enter current password"
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400/60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">
                    New Password <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    required
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400/60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">
                    Confirm New Password <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                    placeholder="Re-type new password"
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400/60"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordSection(false)}
                  className="px-3.5 py-1.5 bg-white/5 text-white/70 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl text-xs transition cursor-pointer disabled:opacity-50"
                >
                  {savingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
