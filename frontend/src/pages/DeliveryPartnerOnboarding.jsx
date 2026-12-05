import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { openPdfOrDocument } from '../utils/documentViewer';
import {
  Bike,
  User,
  Phone,
  Mail,
  MapPin,
  Upload,
  CheckCircle2,
  AlertCircle,
  Save,
  Send,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Trash2,
  DollarSign,
  Eye,
  FileText,
  Clock,
  Edit3
} from 'lucide-react';

const VEHICLE_TYPES = [
  { id: 'Two Wheeler', label: 'Motorbike / Scooter' },
  { id: 'Electric Scooter', label: 'EV Scooter' },
  { id: 'Bicycle', label: 'Bicycle' },
  { id: 'Four Wheeler', label: 'Car / Van' }
];

const ID_DOC_TYPES = ['Aadhaar Card', 'PAN Card', 'Voter ID', 'Passport'];

export default function DeliveryPartnerOnboarding() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const targetEmail = location.state?.email || queryParams.get('email') || user?.email || '';
  const initialViewOnly = Boolean(location.state?.viewOnly || queryParams.get('viewOnly') === 'true');
  const [viewOnly, setViewOnly] = useState(initialViewOnly);
  const [docStatus, setDocStatus] = useState('PENDING_VERIFICATION');
  const [applicationSubmittedAt, setApplicationSubmittedAt] = useState('');

  const [activeStep, setActiveStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [licenseFileName, setLicenseFileName] = useState('');
  const [identityFileName, setIdentityFileName] = useState('');

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    emergencyContact: '',
    profileImageUrl: '',
    vehicleType: 'Two Wheeler',
    vehicleModel: '',
    vehicleNumber: '',
    fuelType: 'Petrol',
    drivingLicenseNumber: '',
    drivingLicenseDocUrl: '',
    identityDocType: 'Aadhaar Card',
    identityDocNumber: '',
    identityDocUrl: '',
    vehicleRcDocUrl: '',
    vehicleInsuranceDocUrl: '',
    bankAccountNumber: '',
    ifscCode: '',
    upiId: ''
  });

  const [adminFeedback, setAdminFeedback] = useState(location.state?.feedback || user?.adminFeedback || '');
  const [isChangesRequired, setIsChangesRequired] = useState(
    Boolean(location.state?.changesRequired || user?.applicationStatus === 'CHANGES_REQUIRED')
  );

  useEffect(() => {
    let isMounted = true;
    const cleanDoc = (val) => {
      if (!val || typeof val !== 'string') return '';
      if (
        val.includes('storage.foodwala.com/docs/rider-') ||
        val.includes('sample') ||
        val.includes('placeholder')
      ) {
        return '';
      }
      return val;
    };

    const fetchPartnerProfile = async () => {
      setLoading(true);
      try {
        const profileUrl = targetEmail
          ? `/delivery/profile?email=${encodeURIComponent(targetEmail)}`
          : '/delivery/profile';
        const res = await api.get(profileUrl);
        if (res.data && isMounted) {
          const p = res.data;
          const cleanedLicense = cleanDoc(p.drivingLicenseDocUrl);
          const cleanedId = cleanDoc(p.identityDocUrl);

          if (cleanedLicense) {
            setLicenseFileName(
              cleanedLicense.startsWith('data:')
                ? 'Uploaded License Document'
                : cleanedLicense.split('/').pop() || 'License Document'
            );
          }
          if (cleanedId) {
            setIdentityFileName(
              cleanedId.startsWith('data:')
                ? 'Uploaded ID Document'
                : cleanedId.split('/').pop() || 'ID Document'
            );
          }

          if (p.documentStatus) {
            setDocStatus(p.documentStatus);
          }
          if (p.applicationSubmittedAt) {
            setApplicationSubmittedAt(p.applicationSubmittedAt);
          }

          setForm((prev) => ({
            ...prev,
            name: p.name || user?.name || prev.name,
            phone: p.phone || user?.phone || prev.phone,
            email: p.email || targetEmail || user?.email || prev.email,
            address: p.address || prev.address,
            emergencyContact: p.emergencyContact || prev.emergencyContact,
            profileImageUrl: p.profileImageUrl || prev.profileImageUrl,
            vehicleType: p.vehicleType || prev.vehicleType,
            vehicleModel: p.vehicleModel || prev.vehicleModel,
            vehicleNumber: p.vehicleNumber || prev.vehicleNumber,
            fuelType: p.fuelType || prev.fuelType,
            drivingLicenseNumber: p.drivingLicenseNumber || prev.drivingLicenseNumber,
            drivingLicenseDocUrl: cleanedLicense || prev.drivingLicenseDocUrl,
            identityDocType: p.identityDocType || prev.identityDocType,
            identityDocNumber: p.identityDocNumber || prev.identityDocNumber,
            identityDocUrl: cleanedId || prev.identityDocUrl,
            vehicleRcDocUrl: cleanDoc(p.vehicleRcDocUrl) || prev.vehicleRcDocUrl,
            vehicleInsuranceDocUrl: cleanDoc(p.vehicleInsuranceDocUrl) || prev.vehicleInsuranceDocUrl,
            bankAccountNumber: p.bankAccountNumber || prev.bankAccountNumber,
            ifscCode: p.ifscCode || prev.ifscCode,
            upiId: p.upiId || prev.upiId
          }));

          if (p.adminFeedback) {
            setAdminFeedback(p.adminFeedback);
            setIsChangesRequired(true);
          } else if (p.documentStatus === 'CHANGES_REQUIRED' || p.documentStatus === 'REJECTED') {
            setIsChangesRequired(true);
          }

          if ((p.documentStatus === 'VERIFIED' || p.isActive) && !initialViewOnly) {
            navigate('/delivery/dashboard', { replace: true });
          }
        }
      } catch (err) {
        if (isMounted && user) {
          setForm((prev) => ({
            ...prev,
            name: user.name || '',
            email: user.email || targetEmail || '',
            phone: user.phone || ''
          }));
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPartnerProfile();
    return () => {
      isMounted = false;
    };
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e, fieldName, setFileName) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('File size exceeds 10MB limit.');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, [fieldName]: reader.result }));
      setFeedbackMsg(`${file.name} uploaded successfully!`);
      setTimeout(() => setFeedbackMsg(''), 3000);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    setFeedbackMsg('');
    setErrorMsg('');
    try {
      await api.put('/delivery/onboarding/draft', form);
      setFeedbackMsg('Your rider profile progress has been saved as a draft.');
      setTimeout(() => setFeedbackMsg(''), 4000);
    } catch (err) {
      setErrorMsg('Failed to save draft. Please check your connection.');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSubmitApplication = async () => {
    setErrorMsg('');
    setFeedbackMsg('');

    if (!form.name.trim()) {
      setActiveStep(1);
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!form.phone.trim()) {
      setActiveStep(1);
      setErrorMsg('Please enter your contact phone number.');
      return;
    }
    if (!form.vehicleNumber.trim()) {
      setActiveStep(2);
      setErrorMsg('Please enter your vehicle registration number.');
      return;
    }
    if (!form.drivingLicenseNumber.trim()) {
      setActiveStep(2);
      setErrorMsg('Please enter your driving license number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/delivery/onboarding/submit', {
        ...form,
        email: form.email || targetEmail
      });
      if (updateUser) {
        updateUser({ applicationStatus: res.data?.status || 'PENDING' });
      }

      navigate(`/application-status?type=WAITING&role=ROLE_DELIVERY&email=${encodeURIComponent(form.email || targetEmail)}`, {
        replace: true,
        state: {
          type: 'WAITING',
          role: 'ROLE_DELIVERY',
          name: form.name || user?.name,
          email: form.email || targetEmail,
          vehicleType: form.vehicleType,
          submittedAt: new Date().toISOString()
        }
      });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit application. Please review your fields.');
      setSubmitting(false);
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'Recently Submitted';
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return 'Recently Submitted';
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'Recently Submitted';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-2 border-[#F47B20] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-zinc-400">Loading your delivery partner onboarding details...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col">
      {/* Main Content with generous padding below fixed Navbar */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-12 flex-1 w-full space-y-6">
        {/* Admin Feedback / Remarks */}
        {(isChangesRequired || docStatus === 'REJECTED' || docStatus === 'CHANGES_REQUIRED') && adminFeedback && (
          <div className="p-4 sm:p-5 rounded-2xl bg-amber-950/60 border border-amber-500/40 text-amber-200 shadow-xl space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              <span>Admin Feedback / Remarks</span>
            </div>
            <p className="text-xs text-zinc-200 leading-relaxed font-medium pl-6">
              {adminFeedback}
            </p>
          </div>
        )}

        {/* Global Feedback & Error Toasts */}
        {feedbackMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {viewOnly ? (
          <div className="space-y-6">
            {/* Grid of All Application Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Card 1: Personal Details */}
              <div className="p-5 rounded-3xl bg-[#141417] border border-white/10 shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <User className="w-4 h-4 text-[#F47B20]" />
                    <span>Personal Details</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setViewOnly(false);
                      setActiveStep(1);
                    }}
                    className="text-xs text-[#F47B20] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-zinc-400 block text-[11px] mb-0.5">Full Name</span>
                    <p className="text-white font-semibold text-sm">{form.name || 'Not provided'}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-zinc-400 block text-[11px] mb-0.5">Contact Phone</span>
                      <p className="text-white font-medium">{form.phone || 'Not provided'}</p>
                    </div>
                    <div>
                      <span className="text-zinc-400 block text-[11px] mb-0.5">Emergency Contact</span>
                      <p className="text-white font-medium">{form.emergencyContact || 'Not provided'}</p>
                    </div>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[11px] mb-0.5">Email Address</span>
                    <p className="text-white font-medium">{form.email || targetEmail || 'Not provided'}</p>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[11px] mb-0.5">Residential Address</span>
                    <p className="text-white font-medium">{form.address || 'Bengaluru'}</p>
                  </div>
                </div>
              </div>

              {/* Card 2: Vehicle & Driving License */}
              <div className="p-5 rounded-3xl bg-[#141417] border border-white/10 shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Bike className="w-4 h-4 text-[#F47B20]" />
                    <span>Vehicle & Driving License</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setViewOnly(false);
                      setActiveStep(2);
                    }}
                    className="text-xs text-[#F47B20] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-zinc-400 block text-[11px] mb-0.5">Vehicle Type</span>
                      <p className="text-white font-semibold">{form.vehicleType || 'Two Wheeler'}</p>
                    </div>
                    <div>
                      <span className="text-zinc-400 block text-[11px] mb-0.5">Model / Brand</span>
                      <p className="text-white font-medium">{form.vehicleModel || 'Two Wheeler'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-zinc-400 block text-[11px] mb-0.5">Registration Number</span>
                      <p className="font-mono text-emerald-400 font-bold">{form.vehicleNumber || 'Pending'}</p>
                    </div>
                    <div>
                      <span className="text-zinc-400 block text-[11px] mb-0.5">Fuel Type</span>
                      <p className="text-white font-medium">{form.fuelType || 'Petrol'}</p>
                    </div>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[11px] mb-0.5">Driving License Number</span>
                    <p className="font-mono text-zinc-200 font-bold">{form.drivingLicenseNumber || 'Pending'}</p>
                  </div>

                  {/* Driving License Document View Button */}
                  <div className="pt-2 border-t border-white/5">
                    <span className="text-zinc-400 block text-[11px] mb-1.5">Driving License Document</span>
                    {form.drivingLicenseDocUrl ? (
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/50 border border-white/10">
                        <div className="flex items-center gap-2 truncate">
                          <FileText className="w-4 h-4 text-[#F47B20] flex-shrink-0" />
                          <span className="text-xs text-zinc-200 truncate font-medium">
                            {licenseFileName || 'Uploaded License Document'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => openPdfOrDocument(form.drivingLicenseDocUrl, `${form.name || 'Rider'} - Driving License`)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F47B20]/15 text-[#F47B20] border border-[#F47B20]/30 hover:bg-[#F47B20]/25 text-xs font-bold transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View License</span>
                        </button>
                      </div>
                    ) : (
                      <p className="text-zinc-500 italic text-xs">No driving license document uploaded</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Card 3: Identity Verification Proof */}
              <div className="p-5 rounded-3xl bg-[#141417] border border-white/10 shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Identity Proof</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setViewOnly(false);
                      setActiveStep(2);
                    }}
                    className="text-xs text-[#F47B20] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-zinc-400 block text-[11px] mb-0.5">Document Type</span>
                      <p className="text-white font-semibold">{form.identityDocType || 'Aadhaar Card'}</p>
                    </div>
                    <div>
                      <span className="text-zinc-400 block text-[11px] mb-0.5">ID Number</span>
                      <p className="font-mono text-zinc-200 font-bold">{form.identityDocNumber || 'Pending'}</p>
                    </div>
                  </div>

                  {/* ID Document View Button */}
                  <div className="pt-2 border-t border-white/5">
                    <span className="text-zinc-400 block text-[11px] mb-1.5">ID Document Upload</span>
                    {form.identityDocUrl ? (
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/50 border border-white/10">
                        <div className="flex items-center gap-2 truncate">
                          <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                          <span className="text-xs text-zinc-200 truncate font-medium">
                            {identityFileName || 'Uploaded ID Document'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => openPdfOrDocument(form.identityDocUrl, `${form.name || 'Rider'} - ${form.identityDocType || 'Identity Document'}`)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F47B20]/15 text-[#F47B20] border border-[#F47B20]/30 hover:bg-[#F47B20]/25 text-xs font-bold transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View ID Proof</span>
                        </button>
                      </div>
                    ) : (
                      <p className="text-zinc-500 italic text-xs">No identity document uploaded</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Card 4: Settlement & Payout Details */}
              <div className="p-5 rounded-3xl bg-[#141417] border border-white/10 shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-[#D6A34A]" />
                    <span>Earnings Payout Details</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setViewOnly(false);
                      setActiveStep(2);
                    }}
                    className="text-xs text-[#F47B20] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-zinc-400 block text-[11px] mb-0.5">Bank Account Number</span>
                    <p className="font-mono text-white font-bold">{form.bankAccountNumber || 'Pending'}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-zinc-400 block text-[11px] mb-0.5">IFSC Code</span>
                      <p className="font-mono text-zinc-200 font-bold uppercase">{form.ifscCode || 'Pending'}</p>
                    </div>
                    <div>
                      <span className="text-zinc-400 block text-[11px] mb-0.5">UPI ID</span>
                      <p className="font-mono text-white">{form.upiId || 'Pending'}</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/5 flex items-center gap-2 text-zinc-400 text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Application Submitted: {formatDate(applicationSubmittedAt)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => navigate('/application-status')}
                className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Application Status</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setViewOnly(false);
                  setActiveStep(1);
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-black font-extrabold text-xs shadow-lg shadow-[#F47B20]/25 hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Application Details</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Step Tracker */}
            <div className="p-4 rounded-2xl bg-[#141417] border border-white/10 shadow-lg">
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <button
              type="button"
              onClick={() => setActiveStep(1)}
              className={`p-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                activeStep === 1
                  ? 'bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-black font-extrabold shadow-md shadow-[#F47B20]/20'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <User className="w-4 h-4" />
              <span>1. Personal Details</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className={`p-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                activeStep === 2
                  ? 'bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-black font-extrabold shadow-md shadow-[#F47B20]/20'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Bike className="w-4 h-4" />
              <span>2. Vehicle & License</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className={`p-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                activeStep === 3
                  ? 'bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-black font-extrabold shadow-md shadow-[#F47B20]/20'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>3. Review & Submit</span>
            </button>
          </div>
        </div>

        {/* Step 1: Personal Details */}
        {activeStep === 1 && (
          <div className="p-6 rounded-3xl bg-[#141417] border border-white/10 space-y-6 shadow-xl">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <User className="w-5 h-5 text-[#F47B20]" />
                <span>Rider Personal Details</span>
              </h2>
              <p className="text-xs text-zinc-400">Your profile information and contact details</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-[#F47B20]/60"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300">Phone Number *</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="9876543210"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]/60"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300">Email Address *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="rider@example.com"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]/60"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300">Emergency Contact Number</label>
                <input
                  type="tel"
                  name="emergencyContact"
                  value={form.emergencyContact}
                  onChange={handleChange}
                  placeholder="Family or Friend Contact Number"
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]/60"
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-semibold text-zinc-300">Residential Address</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#F47B20] absolute left-3 top-3" />
                  <textarea
                    rows={2}
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Flat/House No, Street, Area, Bengaluru"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]/60"
                  />
                </div>
              </div>
            </div>

            {/* Step 1 Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={savingDraft}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingDraft ? 'Saving Draft...' : 'Save Draft'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-black font-extrabold text-xs shadow-md shadow-[#F47B20]/20 hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Vehicle & License */}
        {activeStep === 2 && (
          <div className="p-6 rounded-3xl bg-[#141417] border border-white/10 space-y-6 shadow-xl">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <Bike className="w-5 h-5 text-[#F47B20]" />
                <span>Vehicle Details & Driving License</span>
              </h2>
              <p className="text-xs text-zinc-400">
                Provide your delivery vehicle information and upload your driving license
              </p>
            </div>

            {/* Vehicle Type Picker */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-300">Vehicle Type *</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {VEHICLE_TYPES.map((v) => {
                  const isSel = form.vehicleType === v.id;
                  return (
                    <button
                      type="button"
                      key={v.id}
                      onClick={() => setForm((prev) => ({ ...prev, vehicleType: v.id }))}
                      className={`p-3 rounded-xl border text-xs transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                        isSel
                          ? 'bg-[#F47B20]/15 border-[#F47B20]/50 text-[#F47B20] font-bold shadow-sm'
                          : 'bg-black/60 border-white/10 text-zinc-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Bike className="w-4 h-4" />
                      <span>{v.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300">Vehicle Model / Brand</label>
                <input
                  type="text"
                  name="vehicleModel"
                  value={form.vehicleModel}
                  onChange={handleChange}
                  placeholder="e.g. Honda Activa / Ather 450X"
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]/60"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300">Vehicle Registration Number *</label>
                <input
                  type="text"
                  name="vehicleNumber"
                  value={form.vehicleNumber}
                  onChange={handleChange}
                  placeholder="KA 01 AB 1234"
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-xs text-white font-mono uppercase focus:outline-none focus:border-[#F47B20]/60"
                />
              </div>
            </div>

            {/* Driving License Box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    Driving License Verification *
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Enter your government-issued driving license number and document
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#F47B20]/15 text-[#F47B20] border border-[#F47B20]/30">
                  Required
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                    Driving License Number *
                  </label>
                  <input
                    type="text"
                    name="drivingLicenseNumber"
                    value={form.drivingLicenseNumber}
                    onChange={handleChange}
                    placeholder="KA01 20210001234"
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white font-mono uppercase focus:outline-none focus:border-[#F47B20]/60"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                    Upload License Document
                  </label>
                  {form.drivingLicenseDocUrl ? (
                    <div className="flex items-center justify-between px-3 py-2 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs text-emerald-300">
                      <span className="truncate max-w-[150px] font-medium">
                        {licenseFileName || 'Uploaded License Document'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openPdfOrDocument(form.drivingLicenseDocUrl, `${form.name || 'Rider'} - Driving License`)}
                          className="inline-flex items-center gap-1 text-xs text-[#F47B20] hover:underline font-semibold cursor-pointer"
                          title="View Document"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({ ...prev, drivingLicenseDocUrl: '' }));
                            setLicenseFileName('');
                          }}
                          className="text-zinc-400 hover:text-rose-400 transition cursor-pointer p-0.5"
                          title="Remove Document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="w-full px-3 py-2 bg-white/5 hover:bg-white/10 border border-dashed border-[#F47B20]/40 hover:border-[#F47B20] rounded-xl text-xs text-zinc-300 flex items-center justify-center gap-2 cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5 text-[#F47B20]" />
                      <span>Upload License Photo / PDF</span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, 'drivingLicenseDocUrl', setLicenseFileName)}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Identity Proof Box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Identity Proof (Aadhaar / Voter ID / PAN)
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Government ID verification for background check
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">ID Document Type</label>
                  <select
                    name="identityDocType"
                    value={form.identityDocType}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]/60"
                  >
                    {ID_DOC_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">ID Number</label>
                  <input
                    type="text"
                    name="identityDocNumber"
                    value={form.identityDocNumber}
                    onChange={handleChange}
                    placeholder="e.g. 1234 5678 9012"
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-[#F47B20]/60"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">Document Upload</label>
                  {form.identityDocUrl ? (
                    <div className="flex items-center justify-between px-3 py-2 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs text-emerald-300">
                      <span className="truncate max-w-[130px] font-medium">
                        {identityFileName || 'Uploaded ID Document'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openPdfOrDocument(form.identityDocUrl, `${form.name || 'Rider'} - ${form.identityDocType || 'Identity Document'}`)}
                          className="inline-flex items-center gap-1 text-xs text-[#F47B20] hover:underline font-semibold cursor-pointer"
                          title="View Document"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({ ...prev, identityDocUrl: '' }));
                            setIdentityFileName('');
                          }}
                          className="text-zinc-400 hover:text-rose-400 transition cursor-pointer p-0.5"
                          title="Remove Document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="w-full px-3 py-2 bg-white/5 hover:bg-white/10 border border-dashed border-[#F47B20]/40 hover:border-[#F47B20] rounded-xl text-xs text-zinc-300 flex items-center justify-center gap-1.5 cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5 text-[#F47B20]" />
                      <span>Upload ID</span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, 'identityDocUrl', setIdentityFileName)}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Payout & Bank Account */}
            <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  <span>Delivery Earnings Payout Details</span>
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Bank account or UPI ID where you receive trip earnings & tips
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">Bank Account Number</label>
                  <input
                    type="text"
                    name="bankAccountNumber"
                    value={form.bankAccountNumber}
                    onChange={handleChange}
                    placeholder="91827364512"
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-[#F47B20]/60"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">IFSC Code</label>
                  <input
                    type="text"
                    name="ifscCode"
                    value={form.ifscCode}
                    onChange={handleChange}
                    placeholder="SBIN0001234"
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white font-mono uppercase focus:outline-none focus:border-[#F47B20]/60"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">UPI ID</label>
                  <input
                    type="text"
                    name="upiId"
                    value={form.upiId}
                    onChange={handleChange}
                    placeholder="rider@oksbi"
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]/60"
                  />
                </div>
              </div>
            </div>

            {/* Step 2 Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={savingDraft}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingDraft ? 'Saving Draft...' : 'Save Draft'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-black font-extrabold text-xs shadow-md shadow-[#F47B20]/20 hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Review Application</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Review & Submit */}
        {activeStep === 3 && (
          <div className="p-6 rounded-3xl bg-[#141417] border border-white/10 space-y-6 shadow-xl">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#D6A34A]" />
                <span>Review and Submit Rider Application</span>
              </h2>
              <p className="text-xs text-zinc-400">
                Verify your personal, vehicle, and licensing information before submitting for admin review
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="font-bold uppercase text-[11px] tracking-wider text-[#D6A34A]">
                    Rider Profile
                  </h4>
                  <button
                    type="button"
                    onClick={() => setActiveStep(1)}
                    className="text-[11px] text-[#F47B20] hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <p>
                  <strong className="text-zinc-400">Full Name:</strong>{' '}
                  <span className="text-white font-semibold">{form.name}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">Phone:</strong>{' '}
                  <span className="text-white">{form.phone}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">Email:</strong>{' '}
                  <span className="text-white">{form.email}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">Address:</strong>{' '}
                  <span className="text-white">{form.address || 'Bengaluru'}</span>
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="font-bold uppercase text-[11px] tracking-wider text-[#D6A34A]">
                    Vehicle & License
                  </h4>
                  <button
                    type="button"
                    onClick={() => setActiveStep(2)}
                    className="text-[11px] text-[#F47B20] hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <p>
                  <strong className="text-zinc-400">Vehicle Type:</strong>{' '}
                  <span className="text-white font-semibold">{form.vehicleType} {form.vehicleModel ? `(${form.vehicleModel})` : ''}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">Registration No:</strong>{' '}
                  <span className="font-mono text-emerald-300 font-bold">{form.vehicleNumber || 'Pending'}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">Driving License:</strong>{' '}
                  <span className="font-mono text-zinc-200">{form.drivingLicenseNumber || 'Pending'}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">Settlement Account:</strong>{' '}
                  <span className="text-white">{form.bankAccountNumber ? '•••• ' + form.bankAccountNumber.slice(-4) : form.upiId || 'Pending'}</span>
                </p>
                {(form.drivingLicenseDocUrl || form.identityDocUrl) && (
                  <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-white/5">
                    {form.drivingLicenseDocUrl && (
                      <button
                        type="button"
                        onClick={() => openPdfOrDocument(form.drivingLicenseDocUrl, `${form.name || 'Rider'} - Driving License`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F47B20]/15 text-[#F47B20] border border-[#F47B20]/30 hover:bg-[#F47B20]/25 text-[11px] font-semibold transition cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View Driving License</span>
                      </button>
                    )}
                    {form.identityDocUrl && (
                      <button
                        type="button"
                        onClick={() => openPdfOrDocument(form.identityDocUrl, `${form.name || 'Rider'} - ${form.identityDocType || 'Identity Document'}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F47B20]/15 text-[#F47B20] border border-[#F47B20]/30 hover:bg-[#F47B20]/25 text-[11px] font-semibold transition cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View {form.identityDocType || 'ID Document'}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-zinc-300 space-y-1">
              <span className="font-bold text-[#D6A34A] block">What happens next?</span>
              <p>
                Once you click <strong>{isChangesRequired ? 'Resubmit Application' : 'Submit Application'}</strong>, our operations team will review your driving license and vehicle registration. You will be redirected to the status page with video progress.
              </p>
            </div>

            {/* Step 3 Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={savingDraft || submitting}
                  className="flex-1 sm:flex-none px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingDraft ? 'Saving Draft...' : 'Save as Draft'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSubmitApplication}
                  disabled={submitting}
                  className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 text-black font-extrabold text-xs shadow-lg shadow-[#F47B20]/25 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>{isChangesRequired ? 'Resubmit Application' : 'Submit Application'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
          </>
        )}
      </main>
    </div>
  );
}
