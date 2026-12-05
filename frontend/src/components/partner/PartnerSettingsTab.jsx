import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { openPdfOrDocument } from '../../utils/documentViewer';
import {
  Store,
  MapPin,
  Phone,
  Mail,
  Clock,
  Calendar,
  ShieldCheck,
  FileText,
  Percent,
  Upload,
  CheckCircle2,
  AlertCircle,
  Save,
  Tag,
  Plus,
  Trash2,
  Image as ImageIcon,
  DollarSign,
  Info,
  ExternalLink,
  FileCheck,
  X,
  Send,
  Lock,
  Paperclip
} from 'lucide-react';

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DEFAULT_CUISINES = [
  'South Indian',
  'North Indian',
  'Biryani',
  'Wood-Fired Pizza',
  'Burgers',
  'Chinese',
  'Desserts',
  'Ice Cream',
  'Filter Coffee',
  'Continental',
  'Street Food',
  'Mughlai',
  'Healthy & Bowls'
];

export default function PartnerSettingsTab({ restaurant, onRestaurantUpdated }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Verification & Approval state derived directly from MongoDB
  const verificationStatus = (restaurant?.verificationStatus || 'PENDING_VERIFICATION').toUpperCase();
  const approvalStatus = (restaurant?.approvalStatus || 'CLAIM_PENDING').toUpperCase();
  const isApproved =
    verificationStatus === 'VERIFIED' ||
    verificationStatus === 'APPROVED' ||
    approvalStatus === 'APPROVED';
  const isPending =
    !isApproved &&
    (verificationStatus === 'PENDING_VERIFICATION' ||
      verificationStatus === 'RESUBMITTED' ||
      approvalStatus === 'CLAIM_PENDING');
  const isRejected =
    !isApproved &&
    (verificationStatus === 'REJECTED' || approvalStatus === 'REJECTED');

  // Available Cuisines (Starts with default list + any custom cuisines already saved)
  const [availableCuisines, setAvailableCuisines] = useState(() => {
    const existing = restaurant?.cuisineTypes || [];
    return Array.from(new Set([...DEFAULT_CUISINES, ...existing]));
  });
  const [customCuisine, setCustomCuisine] = useState('');

  // Main Form Data State
  const [formData, setFormData] = useState({
    name: restaurant?.name || '',
    description: restaurant?.description || '',
    cuisineTypes: restaurant?.cuisineTypes || [],
    address: restaurant?.address || '',
    city: restaurant?.city || 'Bengaluru',
    phone: restaurant?.phone || '',
    email: restaurant?.email || '',
    logoUrl: restaurant?.logoUrl || '',
    bannerImageUrl: restaurant?.bannerImageUrl || '',
    open: restaurant?.open ?? true,
    openingTime: restaurant?.openingTime || '09:00 AM',
    closingTime: restaurant?.closingTime || '11:00 PM',
    operatingDays: restaurant?.operatingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    prepTimeMin: restaurant?.prepTimeMin || 25,
    deliveryTimeMin: restaurant?.deliveryTimeMin || 35,
    deliveryFee: restaurant?.deliveryFee || 39.0,
    priceForTwo: restaurant?.priceForTwo || 450,
    addedRestaurant:
      restaurant?.addedRestaurant ||
      (restaurant?.createdAt
        ? new Date(restaurant.createdAt).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          })
        : '21 Nov 2026'),
    adminVerificationDate:
      restaurant?.adminVerificationDate ||
      (restaurant?.applicationReviewedAt
        ? new Date(restaurant.applicationReviewedAt).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          })
        : '21/11/2026'),
    specialOffers: Array.isArray(restaurant?.specialOffers)
      ? restaurant.specialOffers
      : typeof restaurant?.specialOffers === 'string' && restaurant.specialOffers
      ? [restaurant.specialOffers]
      : ['Flat 20% off up to ₹100 on orders above ₹399', 'Free Filter Coffee with breakfast combos'],

    // Statutory documents & numbers - strictly no fake or seeded default values
    fssaiNumber: restaurant?.fssaiNumber || '',
    gstNumber: restaurant?.gstNumber || '',
    panNumber: restaurant?.panNumber || '',
    fssaiDocUrl: restaurant?.fssaiDocUrl || '',
    fssaiDocName: '',
    gstDocUrl: restaurant?.gstDocUrl || '',
    gstDocName: '',
    panDocUrl: restaurant?.panDocUrl || '',
    panDocName: ''
  });

  // Sync state if restaurant prop updates
  useEffect(() => {
    if (restaurant) {
      setFormData((prev) => ({
        ...prev,
        name: restaurant.name || prev.name,
        description: restaurant.description || prev.description,
        cuisineTypes: restaurant.cuisineTypes || prev.cuisineTypes,
        address: restaurant.address || prev.address,
        city: restaurant.city || prev.city,
        phone: restaurant.phone || prev.phone,
        email: restaurant.email || prev.email,
        logoUrl: restaurant.logoUrl || prev.logoUrl,
        bannerImageUrl: restaurant.bannerImageUrl || prev.bannerImageUrl,
        open: restaurant.open ?? prev.open,
        openingTime: restaurant.openingTime || prev.openingTime,
        closingTime: restaurant.closingTime || prev.closingTime,
        operatingDays: restaurant.operatingDays || prev.operatingDays,
        prepTimeMin: restaurant.prepTimeMin || prev.prepTimeMin,
        deliveryTimeMin: restaurant.deliveryTimeMin || prev.deliveryTimeMin,
        deliveryFee: restaurant.deliveryFee || prev.deliveryFee,
        priceForTwo: restaurant.priceForTwo || prev.priceForTwo,
        fssaiNumber: restaurant.fssaiNumber || prev.fssaiNumber,
        gstNumber: restaurant.gstNumber || prev.gstNumber,
        panNumber: restaurant.panNumber || prev.panNumber,
        fssaiDocUrl: restaurant.fssaiDocUrl || prev.fssaiDocUrl,
        gstDocUrl: restaurant.gstDocUrl || prev.gstDocUrl,
        panDocUrl: restaurant.panDocUrl || prev.panDocUrl,
        addedRestaurant: restaurant.addedRestaurant || prev.addedRestaurant,
        adminVerificationDate: restaurant.adminVerificationDate || prev.adminVerificationDate
      }));

      if (restaurant.cuisineTypes && Array.isArray(restaurant.cuisineTypes)) {
        setAvailableCuisines((prev) =>
          Array.from(new Set([...prev, ...restaurant.cuisineTypes]))
        );
      }
    }
  }, [restaurant]);

  const [newOffer, setNewOffer] = useState('');
  const [saving, setSaving] = useState(false);
  const [submittingVerification, setSubmittingVerification] = useState(false);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Browse and upload document file from PC
  const handleFileUpload = (e, urlField, nameField) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({
        ...prev,
        [urlField]: reader.result,
        [nameField]: file.name
      }));
    };
    reader.readAsDataURL(file);
  };

  const isDayActive = (d) => {
    return Array.isArray(formData.operatingDays) && formData.operatingDays.some(
      (day) => day === d || day.toLowerCase().startsWith(d.toLowerCase().slice(0, 3)) || d.toLowerCase().startsWith(day.toLowerCase().slice(0, 3))
    );
  };

  const toggleDay = (day) => {
    setFormData((prev) => {
      const match = prev.operatingDays.find(
        (d) => d === day || d.toLowerCase().startsWith(day.toLowerCase().slice(0, 3)) || day.toLowerCase().startsWith(d.toLowerCase().slice(0, 3))
      );
      const days = match
        ? prev.operatingDays.filter((d) => d !== match)
        : [...prev.operatingDays, day];
      return { ...prev, operatingDays: days };
    });
  };

  const toggleCuisine = (cuisine) => {
    setFormData((prev) => {
      const cuisines = prev.cuisineTypes.includes(cuisine)
        ? prev.cuisineTypes.filter((c) => c !== cuisine)
        : [...prev.cuisineTypes, cuisine];
      return { ...prev, cuisineTypes: cuisines };
    });
  };

  const handleAddCustomCuisine = (e) => {
    if (e) e.preventDefault();
    const trimmed = customCuisine.trim();
    if (!trimmed) return;

    if (!availableCuisines.includes(trimmed)) {
      setAvailableCuisines((prev) => [...prev, trimmed]);
    }
    if (!formData.cuisineTypes.includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        cuisineTypes: [...prev.cuisineTypes, trimmed]
      }));
    }
    setCustomCuisine('');
  };

  const handleRemoveCustomCuisine = (cuisineToRemove, e) => {
    e.stopPropagation();
    setAvailableCuisines((prev) => prev.filter((c) => c !== cuisineToRemove));
    setFormData((prev) => ({
      ...prev,
      cuisineTypes: prev.cuisineTypes.filter((c) => c !== cuisineToRemove)
    }));
  };

  const addOffer = () => {
    if (!newOffer.trim()) return;
    setFormData((prev) => ({
      ...prev,
      specialOffers: [...prev.specialOffers, newOffer.trim()]
    }));
    setNewOffer('');
  };

  const removeOffer = (index) => {
    setFormData((prev) => ({
      ...prev,
      specialOffers: prev.specialOffers.filter((_, i) => i !== index)
    }));
  };

  // 1. Regular Save All Settings (Saves profile, kitchen hours, offers, and documents)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!restaurant?.id) return;
    setSaving(true);
    setMessage(null);

    try {
      const res = await api.put(`/partner/restaurants/${restaurant.id}`, {
        ...formData,
        prepTimeMin: parseInt(formData.prepTimeMin, 10),
        deliveryTimeMin: parseInt(formData.deliveryTimeMin, 10),
        priceForTwo: parseFloat(formData.priceForTwo),
        deliveryFee: parseFloat(formData.deliveryFee),
        specialOffers: formData.specialOffers.join(' • ')
      });

      setMessage({ type: 'success', text: 'Restaurant details and settings saved successfully!' });
      if (onRestaurantUpdated) {
        onRestaurantUpdated(res.data);
      }
    } catch (err) {
      console.error('Failed to update restaurant:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save changes. Please try again.'
      });
    } finally {
      setSaving(false);
    }
  };

  // 2. Verify and Submit to Admin: Submits verification documents and redirects to the waiting video
  const handleVerifyAndSubmit = async () => {
    if (!restaurant?.id) return;

    if (!formData.fssaiNumber.trim() && !formData.gstNumber.trim()) {
      setMessage({
        type: 'error',
        text: 'Please enter at least your FSSAI License Number or GSTIN Number before submitting for admin verification.'
      });
      return;
    }

    setSubmittingVerification(true);
    setMessage(null);

    try {
      const payload = {
        ...formData,
        fssaiNumber: formData.fssaiNumber.trim(),
        gstNumber: formData.gstNumber.trim(),
        panNumber: formData.panNumber.trim(),
        fssaiDocUrl: formData.fssaiDocUrl.trim(),
        gstDocUrl: formData.gstDocUrl.trim(),
        panDocUrl: formData.panDocUrl.trim(),
        verificationStatus: 'PENDING_VERIFICATION',
        approvalStatus: 'CLAIM_PENDING',
        applicationState: 'Admin Verification'
      };

      const res = await api.post(`/partner/restaurants/${restaurant.id}/submit-verification`, payload);

      if (onRestaurantUpdated && res.data.restaurant) {
        onRestaurantUpdated(res.data.restaurant);
      }

      // Redirect to the waiting video page with restaurant details
      navigate('/application-status', {
        replace: true,
        state: {
          type: 'WAITING',
          role: 'ROLE_RESTAURANT',
          email: user?.email || formData.email,
          name: user?.name || formData.name,
          businessName: formData.name
        }
      });
    } catch (err) {
      console.error('Failed to submit verification:', err);
      // Fallback: save via standard PUT update and redirect
      try {
        const fallbackRes = await api.put(`/partner/restaurants/${restaurant.id}`, {
          ...formData,
          verificationStatus: 'PENDING_VERIFICATION',
          approvalStatus: 'CLAIM_PENDING'
        });
        if (onRestaurantUpdated) {
          onRestaurantUpdated(fallbackRes.data);
        }
        navigate('/application-status', {
          replace: true,
          state: {
            type: 'WAITING',
            role: 'ROLE_RESTAURANT',
            email: user?.email || formData.email,
            name: user?.name || formData.name,
            businessName: formData.name
          }
        });
      } catch (e2) {
        setMessage({
          type: 'error',
          text: err.response?.data?.message || 'Failed to submit documents for verification. Please try again.'
        });
        setSubmittingVerification(false);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      {/* Save Notification */}
      {message && (
        <div
          className={`flex items-center gap-3 p-4 rounded-2xl border text-xs font-semibold transition ${
            message.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* =========================================================================
          1. RESTAURANT PROFILE & IDENTITY (ALL FIELDS EDITABLE BY RESTAURANT OWNER)
          ========================================================================= */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 sm:p-6 border border-white/10 shadow-lg space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
          <div className="w-8 h-8 rounded-lg bg-[#F47B20]/15 text-[#F47B20] flex items-center justify-center font-bold">
            <Store className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              Restaurant Profile & Identity
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Basic store information and contact details displayed to diners
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Restaurant Name *
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Manasa Restaurant"
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              City / Metro Region
            </label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="e.g. Bengaluru"
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Tagline & Kitchen Description
            </label>
            <textarea
              name="description"
              rows={2}
              value={formData.description}
              onChange={handleChange}
              placeholder="e.g. Fresh authentic cuisine and chef specialities by THURAKA MANASA"
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Physical Street Address *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3 top-3 text-zinc-500" />
              <input
                type="text"
                name="address"
                required
                value={formData.address}
                onChange={handleChange}
                placeholder="e.g. Koramangala 7th Block, Bengaluru, Karnataka 560095"
                className="w-full pl-9 pr-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Kitchen Contact Phone *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-3 text-zinc-500" />
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g. 8500229107"
                className="w-full pl-9 pr-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Manager Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-3 text-zinc-500" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g. manager@restaurant.com"
                className="w-full pl-9 pr-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
              />
            </div>
          </div>
        </div>

        {/* Added Restaurant & Admin Verification Date (Locked / Read-Only, Unwanted Subtitles Removed) */}
        <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#F47B20]" />
              <span>Added Restaurant *</span>
            </label>
            <div className="w-full px-3.5 py-2.5 bg-white/[0.03] border border-white/10 rounded-xl text-zinc-300 select-none flex items-center justify-between">
              <span className="font-mono text-xs text-white">
                {formData.addedRestaurant || '21 Nov 2026'}
              </span>
              <Lock className="w-3.5 h-3.5 text-zinc-500" />
            </div>
          </div>

          {/* Admin Verification Date: LOCKED / READ-ONLY */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#D6A34A]" />
              <span>Admin Verification Date *</span>
            </label>
            <div className="w-full px-3.5 py-2.5 bg-white/[0.03] border border-white/10 rounded-xl text-zinc-300 select-none flex items-center justify-between">
              <span className="font-mono text-xs text-white">
                {isApproved
                  ? formData.adminVerificationDate || '21/11/2026'
                  : isPending
                  ? 'Pending Admin Review'
                  : '21/11/2026'}
              </span>
              <Lock className="w-3.5 h-3.5 text-zinc-500" />
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. RESTAURANT LOGO & STOREFRONT BANNER (CLEANED UP SUBTEXTS)
          ========================================================================= */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 sm:p-6 border border-white/10 shadow-lg space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
          <div className="w-8 h-8 rounded-lg bg-[#D6A34A]/15 text-[#D6A34A] flex items-center justify-center font-bold">
            <ImageIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              Restaurant Logo & Storefront Banner
            </h3>
          </div>
        </div>

        {/* Live Banner & Logo Preview */}
        <div className="space-y-3">
          <div className="relative h-44 sm:h-48 w-full rounded-2xl overflow-hidden bg-[#121216] border border-white/10">
            {formData.bannerImageUrl ? (
              <img
                src={formData.bannerImageUrl}
                alt="Storefront banner preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-zinc-500">
                <span>No banner hyperlink provided</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl bg-[#141418] p-0.5 shadow-lg overflow-hidden border border-white/20 shrink-0 flex items-center justify-center">
                  {formData.logoUrl ? (
                    <img
                      src={formData.logoUrl}
                      alt="Logo preview"
                      className="w-full h-full object-cover rounded-[10px]"
                    />
                  ) : (
                    <Store className="w-6 h-6 text-zinc-400" />
                  )}
                </div>
                <div className="text-white min-w-0">
                  <h4 className="font-bold text-base leading-tight truncate">
                    {formData.name || 'Restaurant Name'}
                  </h4>
                  <p className="text-xs text-zinc-300 truncate">
                    {formData.city} •{' '}
                    {formData.cuisineTypes.length > 0
                      ? formData.cuisineTypes.join(', ')
                      : 'Multi-Cuisine'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Hyperlink Inputs directly for Banner and Logo */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Banner Image URL (Hyperlink)
              </label>
              <input
                type="url"
                name="bannerImageUrl"
                value={formData.bannerImageUrl}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Store Logo URL (Hyperlink)
              </label>
              <input
                type="url"
                name="logoUrl"
                value={formData.logoUrl}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
              />
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          3. OPERATING SCHEDULE & KITCHEN TIMING
          ========================================================================= */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 sm:p-6 border border-white/10 shadow-lg space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
          <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              Operating Schedule & Kitchen Timing
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Opening Time
            </label>
            <input
              type="text"
              name="openingTime"
              value={formData.openingTime}
              onChange={handleChange}
              placeholder="09:00 AM"
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Closing Time
            </label>
            <input
              type="text"
              name="closingTime"
              value={formData.closingTime}
              onChange={handleChange}
              placeholder="11:00 PM"
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Avg. Cooking Prep Time (min)
            </label>
            <input
              type="number"
              name="prepTimeMin"
              min={5}
              max={90}
              value={formData.prepTimeMin}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white tabular-nums placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Avg. Delivery ETA (min)
            </label>
            <input
              type="number"
              name="deliveryTimeMin"
              min={10}
              max={120}
              value={formData.deliveryTimeMin}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white tabular-nums placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
          </div>
        </div>

        {/* Operating Days */}
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-2">
            Active Operating Days
          </label>
          <div className="grid grid-cols-7 gap-2">
            {DAYS_OF_WEEK.map((d) => {
              const active = isDayActive(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(d)}
                  className={`py-2.5 rounded-xl text-xs font-bold transition text-center cursor-pointer ${
                    active
                      ? 'bg-[#F47B20] text-white shadow-sm shadow-[#F47B20]/20'
                      : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white border border-white/5'
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pricing for Two & Delivery Fee */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Approx. Cost For Two (₹)
            </label>
            <input
              type="number"
              name="priceForTwo"
              min={50}
              step={10}
              value={formData.priceForTwo}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white tabular-nums placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Base Delivery Fee (₹)
            </label>
            <input
              type="number"
              name="deliveryFee"
              min={0}
              step={1}
              value={formData.deliveryFee}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white tabular-nums placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
          </div>
        </div>
      </div>

      {/* =========================================================================
          4. SPECIAL OFFERS & PROMOTIONS
          ========================================================================= */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 sm:p-6 border border-white/10 shadow-lg space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
          <div className="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center font-bold">
            <Percent className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              Special Offers & Live Promotions
            </h3>
          </div>
        </div>

        <div className="space-y-2.5">
          {formData.specialOffers.map((offer, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl"
            >
              <div className="flex items-center gap-2.5">
                <Tag className="w-4 h-4 text-[#D6A34A]" />
                <span className="text-xs font-medium text-white">{offer}</span>
              </div>
              <button
                type="button"
                onClick={() => removeOffer(index)}
                className="p-1 text-zinc-400 hover:text-rose-400 rounded-lg transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={newOffer}
              onChange={(e) => setNewOffer(e.target.value)}
              placeholder="e.g. 20% OFF on all Biryani combos above ₹499"
              className="flex-1 px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
            <button
              type="button"
              onClick={addOffer}
              className="px-4 py-2.5 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white text-xs font-bold rounded-xl transition cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 inline mr-1" /> Add
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          5. FSSAI, GST & STATUTORY DOCUMENTS VERIFICATION
          ========================================================================= */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 sm:p-6 border border-white/10 shadow-lg space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              FSSAI, GST & Business Verification
            </h3>
          </div>
        </div>

        {/* 3 Statutory Compliance Number Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              14-Digit FSSAI License Number *
            </label>
            <input
              type="text"
              name="fssaiNumber"
              maxLength={14}
              value={formData.fssaiNumber}
              onChange={handleChange}
              placeholder="Enter 14-digit FSSAI License Number"
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white tabular-nums placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              15-Digit GSTIN Number
            </label>
            <input
              type="text"
              name="gstNumber"
              maxLength={15}
              value={formData.gstNumber}
              onChange={handleChange}
              placeholder="Enter 15-digit GSTIN Number"
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white tabular-nums uppercase placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Permanent Account Number (PAN) *
            </label>
            <input
              type="text"
              name="panNumber"
              maxLength={10}
              value={formData.panNumber}
              onChange={handleChange}
              placeholder="Enter Business PAN Number"
              className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white uppercase placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
            />
          </div>
        </div>

        {/* Uploaded Document Proofs (With Browse from PC Option) */}
        <div className="space-y-3 pt-2">
          <span className="font-semibold text-zinc-300 block">
            Uploaded Document Proofs:
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* FSSAI Certificate Proof */}
            <div className="p-3.5 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-semibold text-white">FSSAI Certificate</span>
                </div>
                {formData.fssaiDocUrl ? (
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Attached
                  </span>
                ) : (
                  <span className="text-[10px] text-zinc-500">Not uploaded</span>
                )}
              </div>

              {(formData.fssaiDocName || formData.fssaiDocUrl) && (
                <p className="text-[11px] text-emerald-300 flex items-center gap-1 font-mono truncate">
                  <Paperclip className="w-3 h-3 shrink-0" />
                  <span>{formData.fssaiDocName || (formData.fssaiDocUrl.startsWith('data:') ? 'fssai-license-document.pdf' : (formData.fssaiDocUrl.split('/').pop() || 'fssai-license-document.pdf'))}</span>
                </p>
              )}

              <input
                type="text"
                name="fssaiDocUrl"
                value={formData.fssaiDocUrl.startsWith('data:') ? '' : formData.fssaiDocUrl}
                onChange={handleChange}
                placeholder="Enter document URL or browse from PC"
                className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
              />

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-200 text-xs font-semibold cursor-pointer border border-white/10 transition">
                  <Upload className="w-3.5 h-3.5 text-[#F47B20]" />
                  <span>Browse from PC</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'fssaiDocUrl', 'fssaiDocName')}
                  />
                </label>

                {formData.fssaiDocUrl && (
                  <button
                    type="button"
                    onClick={() => openPdfOrDocument(formData.fssaiDocUrl, formData.fssaiDocName || 'FSSAI License Document')}
                    className="inline-flex items-center gap-1 text-[11px] text-[#F47B20] hover:underline cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>View Document</span>
                  </button>
                )}
              </div>
            </div>

            {/* GSTIN Registration Form Proof */}
            <div className="p-3.5 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-semibold text-white">GSTIN Registration Form</span>
                </div>
                {formData.gstDocUrl ? (
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Attached
                  </span>
                ) : (
                  <span className="text-[10px] text-zinc-500">Not uploaded</span>
                )}
              </div>

              {(formData.gstDocName || formData.gstDocUrl) && (
                <p className="text-[11px] text-emerald-300 flex items-center gap-1 font-mono truncate">
                  <Paperclip className="w-3 h-3 shrink-0" />
                  <span>{formData.gstDocName || (formData.gstDocUrl.startsWith('data:') ? 'gst-certificate.pdf' : (formData.gstDocUrl.split('/').pop() || 'gst-certificate.pdf'))}</span>
                </p>
              )}

              <input
                type="text"
                name="gstDocUrl"
                value={formData.gstDocUrl.startsWith('data:') ? '' : formData.gstDocUrl}
                onChange={handleChange}
                placeholder="Enter document URL or browse from PC"
                className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
              />

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-200 text-xs font-semibold cursor-pointer border border-white/10 transition">
                  <Upload className="w-3.5 h-3.5 text-[#F47B20]" />
                  <span>Browse from PC</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'gstDocUrl', 'gstDocName')}
                  />
                </label>

                {formData.gstDocUrl && (
                  <button
                    type="button"
                    onClick={() => openPdfOrDocument(formData.gstDocUrl, formData.gstDocName || 'GST Certificate')}
                    className="inline-flex items-center gap-1 text-[11px] text-[#F47B20] hover:underline cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>View Document</span>
                  </button>
                )}
              </div>
            </div>

            {/* Permanent Account Number (PAN) Copy Proof */}
            <div className="p-3.5 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-semibold text-white">PAN Card Document</span>
                </div>
                {formData.panDocUrl ? (
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Attached
                  </span>
                ) : (
                  <span className="text-[10px] text-zinc-500">Not uploaded</span>
                )}
              </div>

              {(formData.panDocName || formData.panDocUrl) && (
                <p className="text-[11px] text-emerald-300 flex items-center gap-1 font-mono truncate">
                  <Paperclip className="w-3 h-3 shrink-0" />
                  <span>{formData.panDocName || (formData.panDocUrl.startsWith('data:') ? 'pan-card-document.pdf' : (formData.panDocUrl.split('/').pop() || 'pan-card-document.pdf'))}</span>
                </p>
              )}

              <input
                type="text"
                name="panDocUrl"
                value={formData.panDocUrl.startsWith('data:') ? '' : formData.panDocUrl}
                onChange={handleChange}
                placeholder="Enter document URL or browse from PC"
                className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
              />

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-200 text-xs font-semibold cursor-pointer border border-white/10 transition">
                  <Upload className="w-3.5 h-3.5 text-[#F47B20]" />
                  <span>Browse from PC</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'panDocUrl', 'panDocName')}
                  />
                </label>

                {formData.panDocUrl && (
                  <button
                    type="button"
                    onClick={() => openPdfOrDocument(formData.panDocUrl, formData.panDocName || 'PAN Card Document')}
                    className="inline-flex items-center gap-1 text-[11px] text-[#F47B20] hover:underline cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>View Document</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          ACTIONS: Verify and Submit to Admin & Save All Settings Shown Side by Side
          ========================================================================= */}
      <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3">
        <button
          type="button"
          disabled={submittingVerification}
          onClick={handleVerifyAndSubmit}
          className="w-full sm:w-auto px-7 py-3 rounded-xl font-bold text-xs bg-gradient-to-r from-[#F47B20] to-[#ea580c] hover:brightness-110 active:scale-98 text-white shadow-lg shadow-[#F47B20]/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>
            {submittingVerification
              ? 'Submitting to Admin...'
              : 'Verify & Submit to Admin'}
          </span>
        </button>

        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-98 text-white text-xs font-bold rounded-xl shadow-lg shadow-[#F47B20]/25 transition cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save All Settings'}</span>
        </button>
      </div>
    </form>
  );
}
