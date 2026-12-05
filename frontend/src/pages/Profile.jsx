import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import SupportModal from '../components/SupportModal';
import api from '../api/axios';
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  MapPin,
  Plus,
  CheckCircle,
  Trash2,
  Check,
  Home,
  Briefcase,
  HelpCircle,
  ArrowRight,
  Edit3,
  Lock,
  Key,
  Save,
  X,
  AlertCircle
} from 'lucide-react';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const { savedAddresses, fetchSavedAddresses, setIsMapModalOpen, selectLocation, currentLocation } =
    useLocationContext();

  const [deletingId, setDeletingId] = useState(null);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);

  // Edit Profile States
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  // Change Password States
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (user) {
      setEditName(user.name || '');
      setEditPhone(user.phone || '');
    }
  }, [user]);

  if (!user) return null;

  const handleStartEdit = () => {
    setEditName(user.name || '');
    setEditPhone(user.phone || '');
    setProfileError('');
    setProfileSuccess('');
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditName(user.name || '');
    setEditPhone(user.phone || '');
    setProfileError('');
    setIsEditing(false);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      setProfileError('Name cannot be empty.');
      return;
    }

    setSavingProfile(true);
    setProfileError('');
    setProfileSuccess('');

    try {
      const res = await api.put('/users/profile', {
        name: editName.trim(),
        phone: editPhone.trim()
      });

      if (res.data) {
        updateUser(res.data);
      }
      setProfileSuccess('Profile details updated successfully!');
      setIsEditing(false);
      setTimeout(() => setProfileSuccess(''), 4000);
    } catch (err) {
      console.error('Failed to update profile:', err);
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to update profile details.';
      setProfileError(msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await api.post('/users/change-password', {
        currentPassword,
        newPassword
      });

      setPasswordSuccess('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setPasswordSuccess('');
        setShowPasswordForm(false);
      }, 2500);
    } catch (err) {
      console.error('Failed to change password:', err);
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to change password.';
      setPasswordError(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm('Are you sure you want to delete this address?')) return;
    setDeletingId(addressId);
    try {
      await api.delete(`/addresses/${addressId}`);
      await fetchSavedAddresses();
    } catch (err) {
      console.error('Failed to delete address:', err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      const res = await api.patch(`/addresses/${addressId}/default`);
      await fetchSavedAddresses();
      selectLocation(res.data);
    } catch (err) {
      console.error('Failed to set default address:', err);
    }
  };

  const getLabelIcon = (label) => {
    switch (label?.toUpperCase()) {
      case 'HOME':
        return <Home className="w-4 h-4 text-brand-500" />;
      case 'WORK':
        return <Briefcase className="w-4 h-4 text-blue-500" />;
      default:
        return <MapPin className="w-4 h-4 text-purple-500" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 pb-24">
      {/* Profile Card */}
      <div className="bg-white dark:bg-slate-900/90 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 overflow-hidden backdrop-blur-md">
        {/* Profile Banner */}
        <div className="h-36 bg-gradient-to-r from-brand-500 via-amber-500 to-orange-400 p-6 flex items-end justify-between relative">
          <div className="flex items-center gap-4 translate-y-8">
            <div className="w-20 h-20 rounded-2xl bg-white dark:bg-slate-800 shadow-xl p-1 border-2 border-white dark:border-slate-700 flex items-center justify-center">
              <div className="w-full h-full rounded-xl bg-brand-50 dark:bg-brand-950/60 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold text-2xl shadow-inner">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            </div>
            <div className="text-white">
              <h1 className="text-2xl font-black text-gray-900 dark:text-white drop-shadow-xs sm:text-white sm:drop-shadow-none">
                {user.name}
              </h1>
              <p className="text-xs text-white/90 sm:text-white font-medium flex items-center gap-1.5 mt-0.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-300" />
                <span>Account Status: {user.status || 'ACTIVE'}</span>
              </p>
            </div>
          </div>

          {/* Action Buttons in Banner */}
          <div className="hidden sm:flex items-center gap-2 mb-2 relative z-10">
            {!isEditing ? (
              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-bold rounded-xl border border-white/25 transition shadow-sm"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setShowPasswordForm(!showPasswordForm);
                setPasswordError('');
                setPasswordSuccess('');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-black/20 hover:bg-black/30 backdrop-blur-md text-white text-xs font-bold rounded-xl border border-white/15 transition shadow-sm"
            >
              <Key className="w-3.5 h-3.5" />
              <span>{showPasswordForm ? 'Close Password Form' : 'Change Password'}</span>
            </button>
          </div>
        </div>

        {/* Profile Content Body */}
        <div className="pt-14 p-6 sm:p-8 space-y-6">
          {/* Mobile action button row */}
          <div className="flex sm:hidden items-center gap-2 pb-2">
            {!isEditing && (
              <button
                type="button"
                onClick={handleStartEdit}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 text-xs font-bold rounded-xl border border-brand-200 dark:border-brand-900/40"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setShowPasswordForm(!showPasswordForm);
                setPasswordError('');
                setPasswordSuccess('');
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-xl"
            >
              <Key className="w-3.5 h-3.5" />
              <span>{showPasswordForm ? 'Close' : 'Change Password'}</span>
            </button>
          </div>

          {/* Feedback alerts */}
          {profileSuccess && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-2xl flex items-center gap-2 text-xs font-bold text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          {/* View Mode vs Edit Mode */}
          {!isEditing ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Email */}
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-white/5 flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-brand-100 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="overflow-hidden min-w-0">
                  <span className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                    Email Address
                  </span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate block">
                    {user.email}
                  </span>
                </div>
              </div>

              {/* Phone */}
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-white/5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-brand-100 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                      Phone Number
                    </span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {user.phone || 'Not provided'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="text-xs text-brand-600 dark:text-brand-400 hover:underline font-bold"
                >
                  Edit
                </button>
              </div>

              {/* Role */}
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-white/5 flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                    Account Role
                  </span>
                  <span className="text-sm font-bold text-purple-700 dark:text-purple-300">
                    {user.role}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* Edit Details Form */
            <form onSubmit={handleSaveProfile} className="space-y-4 bg-gray-50 dark:bg-slate-800/40 p-6 rounded-2xl border border-gray-200 dark:border-white/10">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-brand-500" />
                  <h3 className="text-sm font-black text-gray-900 dark:text-white">
                    Edit Personal Information
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Email (Read only reminder) */}
              <div className="text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-1.5 pt-1">
                <Lock className="w-3.5 h-3.5 text-gray-400" />
                <span>
                  Registered Email: <strong className="text-gray-700 dark:text-gray-300">{user.email}</strong> (Login credential cannot be modified)
                </span>
              </div>

              {/* Save & Cancel buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 disabled:bg-gray-400 text-white rounded-xl text-xs font-bold shadow-md transition"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingProfile ? 'Saving Changes...' : 'Save Changes'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2.5 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 rounded-xl text-xs font-bold transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Change Password Collapsible Section */}
          {showPasswordForm && (
            <form onSubmit={handleChangePassword} className="space-y-4 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-gray-200 dark:border-white/10 transition">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-brand-500" />
                  <h3 className="text-sm font-black text-gray-900 dark:text-white">
                    Change Password
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPasswordForm(false)}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {passwordSuccess && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              {passwordError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl flex items-center gap-2 text-xs font-bold text-red-700 dark:text-red-300">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <span>{passwordError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                    Current Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                    New Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                    Confirm New Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-500 hover:bg-brand-600 disabled:bg-gray-400 text-white rounded-xl text-xs font-bold shadow-sm transition"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>{savingPassword ? 'Updating Password...' : 'Update Password'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPasswordForm(false)}
                  className="px-3.5 py-2 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 rounded-xl text-xs font-bold transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Customer Support Desk & Help Shortcuts */}
      <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 border border-gray-100 dark:border-white/10 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white text-sm">Customer Support & Help Desk</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Need help with an order, refund, or complaint? Our 24/7 team is here.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsSupportModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-600/20 transition whitespace-nowrap"
        >
          Raise Complaint / View Tickets
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Delivery Addresses Section */}
      <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 border border-gray-100 dark:border-white/10 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-gray-900 dark:text-white">Saved Addresses</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Manage your delivery and billing locations</p>
          </div>
          <button
            onClick={() => setIsMapModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-brand-500 hover:bg-brand-600 rounded-xl shadow-sm shadow-brand-500/25 transition"
          >
            <Plus className="w-4 h-4" /> Add on Map
          </button>
        </div>

        {savedAddresses.length === 0 ? (
          <div className="p-8 border-2 border-dashed border-gray-200 dark:border-white/10 rounded-2xl text-center space-y-2">
            <MapPin className="w-8 h-8 mx-auto text-gray-400 dark:text-gray-500" />
            <p className="text-sm font-bold text-gray-700 dark:text-gray-300">No saved addresses yet</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 max-w-sm mx-auto">
              Click 'Add on Map' to select your location using the interactive Leaflet map.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedAddresses.map((addr) => {
              const isCurrent =
                currentLocation.latitude === addr.latitude &&
                currentLocation.longitude === addr.longitude;

              return (
                <div
                  key={addr.id}
                  className={`p-4 rounded-2xl border transition space-y-3 ${
                    addr.default
                      ? 'border-brand-500 bg-brand-50/40 dark:bg-brand-950/30'
                      : 'border-gray-200 dark:border-white/10 bg-white dark:bg-slate-800/80 hover:border-gray-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-white dark:bg-slate-700 shadow-xs border border-gray-100 dark:border-white/10">
                        {getLabelIcon(addr.label || addr.type)}
                      </div>
                      <div>
                        <span className="font-bold text-xs text-gray-900 dark:text-white uppercase">
                          {addr.label || addr.type || 'HOME'}
                        </span>
                        {(addr.default || addr.isDefault) && (
                          <span className="ml-2 text-[10px] font-bold text-brand-600 dark:text-brand-400 bg-brand-100 dark:bg-brand-950 px-2 py-0.5 rounded-full">
                            DEFAULT
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      disabled={deletingId === addr.id}
                      className="p-1 text-gray-400 dark:text-gray-500 hover:text-red-500 transition"
                      title="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{addr.street}</p>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500">
                    {addr.city} {(addr.zipCode || addr.postalCode) && `• ${addr.zipCode || addr.postalCode}`}
                  </p>

                  <div className="pt-2 border-t border-gray-100/80 dark:border-white/10 flex items-center justify-between text-xs">
                    {!(addr.default || addr.isDefault) && (
                      <button
                        onClick={() => handleSetDefault(addr.id)}
                        className="text-brand-600 dark:text-brand-400 hover:text-brand-700 font-semibold"
                      >
                        Set as Default
                      </button>
                    )}
                    <button
                      onClick={() => selectLocation(addr)}
                      className="ml-auto text-xs font-bold text-gray-600 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400"
                    >
                      {isCurrent ? 'Current Selection' : 'Deliver Here'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Support Modal */}
      {isSupportModalOpen && (
        <SupportModal onClose={() => setIsSupportModalOpen(false)} />
      )}
    </div>
  );
};

export default Profile;
