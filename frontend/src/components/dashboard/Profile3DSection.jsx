import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  Edit3,
  Lock,
  Save,
  X,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Plus,
  Calendar
} from 'lucide-react';
import Card3DTilt from '../common/Card3DTilt';

export default function Profile3DSection({
  user,
  onSaveProfile,
  savingProfile = false,
  profileSuccess = '',
  profileError = '',
  onSavePassword,
  savingPassword = false,
  passwordSuccess = '',
  passwordError = '',
  savedAddresses = [],
  onOpenMapModal,
  onSelectLocation,
  currentLocation
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  // Password state
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const success = await onSaveProfile({ name: name.trim(), phone: phone.trim() });
    if (success) {
      setIsEditing(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword !== confirmPassword) return;
    const success = await onSavePassword({ currentPassword, newPassword });
    if (success) {
      setShowPasswordChange(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. SECTION HEADER: Clean Swiggy-Style Account Profile Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Profile Information
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Manage your personal contact credentials, password, and saved addresses
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsEditing(!isEditing)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white transition active:scale-95 cursor-pointer self-start sm:self-auto"
        >
          {isEditing ? (
            <>
              <X className="w-3.5 h-3.5 text-zinc-400" />
              <span>Cancel Edit</span>
            </>
          ) : (
            <>
              <Edit3 className="w-3.5 h-3.5 text-[#F47B20]" />
              <span>Edit Profile</span>
            </>
          )}
        </button>
      </div>

      {/* Status Alerts */}
      {profileSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{profileSuccess}</span>
        </div>
      )}
      {profileError && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{profileError}</span>
        </div>
      )}

      {/* 2. PERSONAL DETAILS CARD: Expanding Form or Info Grid */}
      <Card3DTilt maxTilt={2.5}>
        <div className="p-6 rounded-2xl bg-[#17171d]/80 border border-white/10 shadow-lg space-y-6">
          <AnimatePresence mode="wait">
            {isEditing ? (
              <motion.form
                key="edit-form"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                onSubmit={handleEditSubmit}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-300 block">
                      Full Legal Name <span className="text-[#F47B20]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-300 block">
                      Contact Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F47B20] hover:bg-[#ea580c] active:scale-95 text-white font-bold text-xs shadow-md shadow-[#F47B20]/25 transition cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingProfile ? 'Saving...' : 'Save Changes'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-3.5 py-2.5 text-xs text-zinc-400 hover:text-white transition"
                  >
                    Cancel
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="info-display"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-1">
                  <span className="text-xs text-zinc-400 flex items-center gap-1.5 font-medium">
                    <User className="w-3.5 h-3.5 text-[#F47B20]" />
                    <span>Full Legal Name</span>
                  </span>
                  <p className="text-sm font-semibold text-white">{user?.name || 'Not provided'}</p>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-1">
                  <span className="text-xs text-zinc-400 flex items-center gap-1.5 font-medium">
                    <Mail className="w-3.5 h-3.5 text-[#F47B20]" />
                    <span>Primary Email Address</span>
                  </span>
                  <p className="text-sm font-semibold text-white truncate">{user?.email}</p>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-1">
                  <span className="text-xs text-zinc-400 flex items-center gap-1.5 font-medium">
                    <Phone className="w-3.5 h-3.5 text-[#F47B20]" />
                    <span>Phone Number</span>
                  </span>
                  <p className="text-sm font-semibold text-white">{user?.phone || 'No phone added'}</p>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-1">
                  <span className="text-xs text-zinc-400 flex items-center gap-1.5 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-[#F47B20]" />
                    <span>Account Status</span>
                  </span>
                  <p className="text-sm font-semibold text-white capitalize flex items-center gap-1.5">
                    <span>{user?.role ? user.role.replace('ROLE_', '').toLowerCase() : 'Customer'}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                      Active
                    </span>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Password Action Bar */}
          <div className="pt-3 border-t border-white/10 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowPasswordChange(!showPasswordChange)}
              className="inline-flex items-center gap-1.5 text-xs text-[#D6A34A] hover:underline cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{showPasswordChange ? 'Hide Password Settings' : 'Change Password'}</span>
            </button>
          </div>
        </div>
      </Card3DTilt>

      {/* 3. PASSWORD CHANGE PANEL */}
      <AnimatePresence>
        {showPasswordChange && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="p-6 rounded-2xl bg-[#17171d]/80 border border-white/10 shadow-lg space-y-4">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#F47B20]" />
                <span>Change Password</span>
              </h4>

              {passwordSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs">
                  {passwordSuccess}
                </div>
              )}
              {passwordError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                  {passwordError}
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-xl">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300 block">Current Password</label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white focus:outline-none focus:border-[#F47B20] transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-300 block">New Password</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white focus:outline-none focus:border-[#F47B20] transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-300 block">Confirm Password</label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white focus:outline-none focus:border-[#F47B20] transition"
                    />
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="px-5 py-2 rounded-xl bg-[#F47B20] hover:bg-[#ea580c] active:scale-95 text-white font-bold text-xs shadow-md shadow-[#F47B20]/20 transition cursor-pointer"
                  >
                    {savingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. SAVED DELIVERY ADDRESSES */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Saved Delivery Addresses
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Addresses for quick delivery and courier dispatch
            </p>
          </div>

          {onOpenMapModal && (
            <button
              type="button"
              onClick={onOpenMapModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F47B20] hover:bg-[#ea580c] active:scale-95 text-white font-bold text-xs transition shadow-md shadow-[#F47B20]/20 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Address</span>
            </button>
          )}
        </div>

        {savedAddresses && savedAddresses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {savedAddresses.map((addr, idx) => (
              <Card3DTilt key={addr._id || idx} maxTilt={2.5}>
                <div className="p-4 sm:p-5 rounded-2xl bg-[#17171d]/80 border border-white/10 hover:border-white/20 transition shadow-md space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#D6A34A] uppercase tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#F47B20]" />
                      <span>{addr.label || 'Saved Location'}</span>
                    </span>
                    {onSelectLocation && (
                      <button
                        type="button"
                        onClick={() => onSelectLocation(addr)}
                        className="text-xs text-[#F47B20] hover:underline cursor-pointer"
                      >
                        Use this
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-zinc-300 font-sans line-clamp-2 leading-relaxed">
                    {addr.address || addr.street || 'Bengaluru, Karnataka'}
                  </p>
                </div>
              </Card3DTilt>
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center space-y-2">
            <p className="text-xs text-zinc-400 font-sans">No saved addresses yet.</p>
            {onOpenMapModal && (
              <button
                type="button"
                onClick={onOpenMapModal}
                className="text-xs font-semibold text-[#F47B20] hover:underline cursor-pointer"
              >
                Add your first delivery address on the interactive map
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
