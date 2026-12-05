import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { openPdfOrDocument } from '../../utils/documentViewer';
import {
  User,
  ShieldCheck,
  Bike,
  FileText,
  CreditCard,
  CheckCircle2,
  Save,
  AlertCircle,
  Power,
  Clock,
  Upload,
  ExternalLink,
  Trash2,
  FileCheck,
  Send
} from 'lucide-react';

export default function DeliveryProfileTab({
  partner,
  onSaveProfile,
  onToggleActivation
}) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: partner?.name || user?.name || '',
    email: partner?.email || user?.email || '',
    phone: partner?.phone || user?.phone || '',
    profileImageUrl: partner?.profileImageUrl?.includes('photo-1534528741775-53994a69daeb') ? '' : (partner?.profileImageUrl || ''),
    vehicleType: partner?.vehicleType || user?.vehicleType || 'Two Wheeler (Scooter)',
    vehicleModel: partner?.vehicleModel || '',
    vehicleNumber: partner?.vehicleNumber || user?.vehicleNumber || '',
    fuelType: partner?.fuelType || 'Petrol',
    drivingLicenseNumber: partner?.drivingLicenseNumber || user?.licenseNumber || '',
    drivingLicenseDocUrl: partner?.drivingLicenseDocUrl || '',
    identityDocType: partner?.identityDocType || 'Aadhaar Card',
    identityDocNumber: partner?.identityDocNumber || '',
    identityDocUrl: partner?.identityDocUrl || '',
    bankAccountNumber: partner?.bankAccountNumber || '',
    ifscCode: partner?.ifscCode || '',
    upiId: partner?.upiId || ''
  });

  const [fileNames, setFileNames] = useState({
    identityDoc: '',
    drivingLicense: ''
  });

  useEffect(() => {
    if (partner) {
      setFormData({
        name: partner.name || user?.name || '',
        email: partner.email || user?.email || '',
        phone: partner.phone || user?.phone || '',
        profileImageUrl: partner.profileImageUrl?.includes('photo-1534528741775-53994a69daeb') ? '' : (partner.profileImageUrl || ''),
        vehicleType: partner.vehicleType || user?.vehicleType || 'Two Wheeler (Scooter)',
        vehicleModel: partner.vehicleModel || '',
        vehicleNumber: partner.vehicleNumber || user?.vehicleNumber || '',
        fuelType: partner.fuelType || 'Petrol',
        drivingLicenseNumber: partner.drivingLicenseNumber || user?.licenseNumber || '',
        drivingLicenseDocUrl: partner.drivingLicenseDocUrl || '',
        identityDocType: partner.identityDocType || 'Aadhaar Card',
        identityDocNumber: partner.identityDocNumber || '',
        identityDocUrl: partner.identityDocUrl || '',
        bankAccountNumber: partner.bankAccountNumber || '',
        ifscCode: partner.ifscCode || '',
        upiId: partner.upiId || ''
      });
    }
  }, [partner, user]);

  const [saving, setSaving] = useState(false);
  const [submittingVerification, setSubmittingVerification] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isActive = Boolean(partner?.isActive ?? true);
  const docStatus = (partner?.documentStatus || 'PENDING_VERIFICATION').toUpperCase();
  const isApproved = docStatus === 'VERIFIED' || docStatus === 'APPROVED';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e, fieldKey, nameKey) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({
        ...prev,
        [fieldKey]: reader.result
      }));
      setFileNames((prev) => ({
        ...prev,
        [nameKey]: file.name
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveDoc = (fieldKey, nameKey) => {
    setFormData((prev) => ({
      ...prev,
      [fieldKey]: ''
    }));
    setFileNames((prev) => ({
      ...prev,
      [nameKey]: ''
    }));
  };

  // 1. Save Profile Details only
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      if (onSaveProfile) {
        await onSaveProfile(formData);
      }
      setSuccessMsg('Your profile and vehicle details were saved successfully.');
      setTimeout(() => setSuccessMsg(''), 4500);
    } catch (err) {
      setErrorMsg('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // 2. Verify & Submit to Admin for Approval
  const handleVerifyAndSubmit = async (e) => {
    e?.preventDefault?.();
    setSubmittingVerification(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      // Send complete application to backend for admin review
      await api.post('/delivery/onboarding/submit', formData);

      if (onSaveProfile) {
        await onSaveProfile(formData);
      }

      // Redirect to the waiting video application status screen
      navigate('/application-status', {
        state: {
          type: 'WAITING',
          role: 'ROLE_DELIVERY',
          email: formData.email || partner?.email,
          name: formData.name || partner?.name
        }
      });
    } catch (err) {
      console.error('Failed to submit verification:', err);
      setErrorMsg('Failed to submit application for admin verification. Please try again.');
      setSubmittingVerification(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. TOP HEADER & APPROVAL STATUS */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              My Profile
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 ${
                isApproved
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              }`}
            >
              {isApproved ? <ShieldCheck className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
              <span>{isApproved ? 'Approved Partner' : 'Waiting for Admin Approval'}</span>
            </span>
          </div>
          <p className="text-xs text-zinc-400 font-normal mt-0.5">
            Manage your personal profile, vehicle specifications, verification document uploads, and payout accounts
          </p>
        </div>

        {/* Account Status Activation Toggle */}
        <button
          type="button"
          onClick={onToggleActivation}
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
            isActive
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
              : 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span>{isActive ? 'Account Active' : 'Account Inactive'}</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* =========================================================================
            2. PERSONAL DETAILS
            ========================================================================= */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-white/10">
            <User className="w-4 h-4 text-[#F47B20]" />
            <h3 className="text-sm font-bold text-white">Personal Details</h3>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5 pb-2">
            <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-black border border-white/10 flex-shrink-0 flex items-center justify-center">
              {formData.profileImageUrl ? (
                <img
                  src={formData.profileImageUrl}
                  alt={formData.name || 'Delivery Partner'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-zinc-500" />
              )}
            </div>

            <div className="flex-1 space-y-2 text-center sm:text-left w-full">
              <label className="text-[11px] font-semibold text-zinc-400 block">Profile Photo</label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  name="profileImageUrl"
                  value={formData.profileImageUrl.startsWith('data:') ? '' : formData.profileImageUrl}
                  onChange={handleChange}
                  placeholder="Enter profile image URL or browse from PC"
                  className="flex-1 px-3 py-2 bg-black/50 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-200 text-xs font-semibold cursor-pointer border border-white/10 transition">
                  <Upload className="w-3.5 h-3.5 text-[#F47B20]" />
                  <span>Browse from PC</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'profileImageUrl', 'profilePhoto')}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400">Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400">Email Address (Login)</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                disabled
                className="w-full px-3.5 py-2.5 bg-black/30 border border-white/10 rounded-xl text-zinc-400 cursor-not-allowed"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400">Phone Number *</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                required
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
              />
            </div>
          </div>
        </div>

        {/* =========================================================================
            3. VEHICLE DETAILS
            ========================================================================= */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-white/10">
            <Bike className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Vehicle Details</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400">Vehicle Type</label>
              <select
                name="vehicleType"
                value={formData.vehicleType}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#F47B20]"
              >
                <option value="Two Wheeler (Scooter)">Two Wheeler (Scooter)</option>
                <option value="Two Wheeler (Motorcycle)">Two Wheeler (Motorcycle)</option>
                <option value="Electric Vehicle (EV)">Electric Vehicle (EV)</option>
                <option value="Bicycle">Bicycle</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400">Vehicle Model</label>
              <input
                type="text"
                name="vehicleModel"
                value={formData.vehicleModel}
                onChange={handleChange}
                placeholder="e.g. Hero Splendor, Honda Activa"
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400">Vehicle Registration Number</label>
              <input
                type="text"
                name="vehicleNumber"
                value={formData.vehicleNumber}
                onChange={handleChange}
                placeholder="e.g. KA 01 AB 1234"
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-white placeholder-zinc-500 font-mono uppercase focus:outline-none focus:border-[#F47B20]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400">Fuel Type</label>
              <select
                name="fuelType"
                value={formData.fuelType}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#F47B20]"
              >
                <option value="Petrol">Petrol</option>
                <option value="Electric">Electric</option>
                <option value="CNG">CNG</option>
                <option value="Human-Powered">Human-Powered</option>
              </select>
            </div>
          </div>
        </div>

        {/* =========================================================================
            4. DOCUMENTS & REGULATORY VERIFICATION
            No seeded fake data, full browse from PC support
            ========================================================================= */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#D6A34A]" />
              <h3 className="text-sm font-bold text-white">Documents & Verification</h3>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                isApproved
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              }`}
            >
              {isApproved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
              <span>{isApproved ? 'All Documents Approved' : 'Waiting for Admin Approval'}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1: Aadhaar / Identity Proof */}
            <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-[#F47B20]" />
                  <span className="text-xs font-bold text-white">Identity Proof (Aadhaar / PAN)</span>
                </div>
                {formData.identityDocUrl ? (
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Attached
                  </span>
                ) : (
                  <span className="text-[10px] text-zinc-500 bg-white/5 px-2 py-0.5 rounded">
                    Not Uploaded
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[10px] text-zinc-400 block mb-1">Doc Type</label>
                  <select
                    name="identityDocType"
                    value={formData.identityDocType}
                    onChange={handleChange}
                    className="w-full px-2.5 py-1.5 bg-black/60 border border-white/15 rounded-lg text-xs text-white focus:outline-none focus:border-[#F47B20]"
                  >
                    <option value="Aadhaar Card">Aadhaar Card</option>
                    <option value="PAN Card">PAN Card</option>
                    <option value="Voter ID">Voter ID</option>
                    <option value="Passport">Passport</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-zinc-400 block mb-1">Document Number</label>
                  <input
                    type="text"
                    name="identityDocNumber"
                    value={formData.identityDocNumber}
                    onChange={handleChange}
                    placeholder="Enter document number"
                    className="w-full px-2.5 py-1.5 bg-black/60 border border-white/15 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                  />
                </div>
              </div>

              {/* Browse from PC / URL */}
              <div className="space-y-1.5 pt-1">
                <input
                  type="text"
                  name="identityDocUrl"
                  value={formData.identityDocUrl.startsWith('data:') ? '' : formData.identityDocUrl}
                  onChange={handleChange}
                  placeholder="Enter document URL or browse from PC"
                  className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                />

                <div className="flex items-center justify-between pt-1 text-xs">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-200 text-xs font-semibold cursor-pointer border border-white/10 transition">
                    <Upload className="w-3.5 h-3.5 text-[#F47B20]" />
                    <span>Browse from PC</span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'identityDocUrl', 'identityDoc')}
                    />
                  </label>

                  {formData.identityDocUrl && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openPdfOrDocument(formData.identityDocUrl, `${fileNames.identityDoc || 'Identity Document'}`)}
                        className="inline-flex items-center gap-1 text-[11px] text-[#F47B20] hover:underline cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>View Document</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveDoc('identityDocUrl', 'identityDoc')}
                        className="text-zinc-500 hover:text-rose-400 transition cursor-pointer"
                        title="Remove Document"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Card 2: Driving Licence */}
            <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-blue-400" />
                  <span className="text-xs font-bold text-white">Driving Licence</span>
                </div>
                {formData.drivingLicenseDocUrl ? (
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Attached
                  </span>
                ) : (
                  <span className="text-[10px] text-zinc-500 bg-white/5 px-2 py-0.5 rounded">
                    Not Uploaded
                  </span>
                )}
              </div>

              <div>
                <label className="text-[10px] text-zinc-400 block mb-1">Licence Number</label>
                <input
                  type="text"
                  name="drivingLicenseNumber"
                  value={formData.drivingLicenseNumber}
                  onChange={handleChange}
                  placeholder="Enter driving licence number"
                  className="w-full px-2.5 py-1.5 bg-black/60 border border-white/15 rounded-lg text-xs text-white placeholder-zinc-500 uppercase focus:outline-none focus:border-[#F47B20]"
                />
              </div>

              {/* Browse from PC / URL */}
              <div className="space-y-1.5 pt-1">
                <input
                  type="text"
                  name="drivingLicenseDocUrl"
                  value={formData.drivingLicenseDocUrl.startsWith('data:') ? '' : formData.drivingLicenseDocUrl}
                  onChange={handleChange}
                  placeholder="Enter document URL or browse from PC"
                  className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                />

                <div className="flex items-center justify-between pt-1 text-xs">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-200 text-xs font-semibold cursor-pointer border border-white/10 transition">
                    <Upload className="w-3.5 h-3.5 text-[#F47B20]" />
                    <span>Browse from PC</span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'drivingLicenseDocUrl', 'drivingLicense')}
                    />
                  </label>

                  {formData.drivingLicenseDocUrl && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openPdfOrDocument(formData.drivingLicenseDocUrl, `${fileNames.drivingLicense || 'Driving License Document'}`)}
                        className="inline-flex items-center gap-1 text-[11px] text-[#F47B20] hover:underline cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>View Document</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveDoc('drivingLicenseDocUrl', 'drivingLicense')}
                        className="text-zinc-500 hover:text-rose-400 transition cursor-pointer"
                        title="Remove Document"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>


          </div>
        </div>

        {/* =========================================================================
            5. BANK DETAILS FOR PAYMENT
            ========================================================================= */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-white/10">
            <CreditCard className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-bold text-white">Bank Details for Payment</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400">Bank Account Number</label>
              <input
                type="text"
                name="bankAccountNumber"
                value={formData.bankAccountNumber}
                onChange={handleChange}
                placeholder="Enter bank account number"
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-white font-mono focus:outline-none focus:border-[#F47B20]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400">IFSC Code</label>
              <input
                type="text"
                name="ifscCode"
                value={formData.ifscCode}
                onChange={handleChange}
                placeholder="e.g. HDFC0001824"
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-white font-mono uppercase focus:outline-none focus:border-[#F47B20]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400">UPI ID</label>
              <input
                type="text"
                name="upiId"
                value={formData.upiId}
                onChange={handleChange}
                placeholder="e.g. mobile@upi"
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-white font-mono focus:outline-none focus:border-[#F47B20]"
              />
            </div>
          </div>
        </div>

        {/* =========================================================================
            6. ACTION BUTTONS: VERIFY & SUBMIT TO ADMIN + SAVE PROFILE DETAILS
            ========================================================================= */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={handleVerifyAndSubmit}
            disabled={submittingVerification || saving}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{submittingVerification ? 'Submitting to Admin...' : 'Verify and Submit to Admin'}</span>
          </button>

          <button
            type="submit"
            disabled={saving || submittingVerification}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#ea580c] hover:brightness-110 text-white font-bold text-xs shadow-lg shadow-[#F47B20]/25 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile Details'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
