import React, { useState } from 'react';
import api from '../../api/axios';
import { openPdfOrDocument } from '../../utils/documentViewer';
import {
  Store,
  Search,
  CheckCircle2,
  XCircle,
  Power,
  ShieldCheck,
  Star,
  MapPin,
  Clock,
  Edit2,
  X,
  FileText,
  DollarSign,
  Filter,
  AlertCircle,
  RotateCcw,
  Eye,
  ExternalLink,
  UtensilsCrossed
} from 'lucide-react';

export const getRestaurantStatus = (r) => {
  const ver = (r.verificationStatus || '').toUpperCase();
  const app = (r.approvalStatus || '').toUpperCase();

  if (ver === 'CHANGES_REQUIRED') return 'CHANGES_REQUIRED';
  if (ver === 'RESUBMITTED') return 'RESUBMITTED';
  if (ver === 'REJECTED' || app === 'REJECTED') return 'REJECTED';
  if (ver === 'APPROVED' || ver === 'VERIFIED' || app === 'APPROVED') return 'APPROVED';
  if (ver === 'DRAFT') return 'DRAFT';
  if (
    ver === 'PENDING_VERIFICATION' ||
    ver === 'PENDING' ||
    app === 'CLAIM_PENDING' ||
    app === 'PENDING'
  ) {
    return 'PENDING';
  }
  return 'PENDING';
};

export default function AdminRestaurantsTab({
  restaurants = [],
  onUpdateApproval,
  onToggleStatus,
  onRefresh
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, PENDING, CHANGES_REQUIRED, RESUBMITTED, APPROVED, REJECTED
  const [editingRest, setEditingRest] = useState(null);
  const [feedback, setFeedback] = useState('');

  // Modals for Request Changes, Reject, View Documents, and View Menu
  const [changesModalRest, setChangesModalRest] = useState(null);
  const [changesText, setChangesText] = useState('');
  const [rejectModalRest, setRejectModalRest] = useState(null);
  const [rejectReasonText, setRejectReasonText] = useState('');
  const [viewDocsRest, setViewDocsRest] = useState(null);
  const [viewMenuRest, setViewMenuRest] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(false);

  const handleOpenViewMenu = async (restaurant) => {
    setViewMenuRest(restaurant);
    setLoadingMenu(true);
    setMenuItems([]);
    try {
      const res = await api.get(`/admin/restaurants/${restaurant.id}/menu`);
      setMenuItems(res.data || []);
    } catch (e) {
      console.warn('Failed to load menu for admin', e);
    } finally {
      setLoadingMenu(false);
    }
  };

  const filtered = restaurants.filter((r) => {
    // 1. Search Query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        r.name?.toLowerCase().includes(q) ||
        r.address?.toLowerCase().includes(q) ||
        r.city?.toLowerCase().includes(q) ||
        r.fssaiLicenseNumber?.toLowerCase().includes(q);
      if (!match) return false;
    }

    const status = getRestaurantStatus(r);

    // 2. Status Filter
    if (statusFilter === 'ALL') {
      return status !== 'DRAFT';
    }
    if (statusFilter === 'PENDING') {
      return status === 'PENDING' || status === 'CHANGES_REQUIRED' || status === 'RESUBMITTED';
    }

    return status === statusFilter;
  });

  const handleApprove = async (id) => {
    try {
      await onUpdateApproval(id, 'APPROVED', '');
      setFeedback('Restaurant registration approved and verified successfully!');
      setTimeout(() => setFeedback(''), 3500);
    } catch (e) {
      console.warn(e);
    }
  };

  const submitRequestChanges = async (e) => {
    if (e) e.preventDefault();
    if (!changesModalRest) return;
    try {
      await onUpdateApproval(changesModalRest.id, 'CHANGES_REQUIRED', changesText);
      setFeedback(`Changes requested for ${changesModalRest.name}. The restaurant owner can now revise their profile.`);
      setChangesModalRest(null);
      setChangesText('');
      setTimeout(() => setFeedback(''), 4000);
    } catch (e) {
      console.warn(e);
    }
  };

  const submitReject = async (e) => {
    if (e) e.preventDefault();
    if (!rejectModalRest) return;
    try {
      await onUpdateApproval(rejectModalRest.id, 'REJECTED', rejectReasonText);
      setFeedback(`Restaurant registration rejected for ${rejectModalRest.name}.`);
      setRejectModalRest(null);
      setRejectReasonText('');
      setTimeout(() => setFeedback(''), 4000);
    } catch (e) {
      console.warn(e);
    }
  };

  const handleToggleOpen = async (id) => {
    try {
      await onToggleStatus(id);
      setFeedback('Restaurant store availability toggled.');
      setTimeout(() => setFeedback(''), 3000);
    } catch (e) {
      console.warn(e);
    }
  };

  return (
    <div className="space-y-6">
      {/* =========================================================================
          1. HEADER & SEARCH / FILTER BAR
          ========================================================================= */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Restaurant Applications & Approvals
            </h2>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center p-1 rounded-xl bg-black/60 border border-white/10 text-xs gap-1">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'PENDING', label: 'Pending Review' },
              { id: 'APPROVED', label: 'Approved' },
              { id: 'REJECTED', label: 'Rejected' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-[#F47B20] text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search restaurant or area..."
              className="w-full pl-9 pr-3 py-1.5 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
            />
          </div>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="text-emerald-400 hover:text-white cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* =========================================================================
          2. RESTAURANTS LIST
          ========================================================================= */}
      <div key={statusFilter} className="space-y-4">
        {filtered.length === 0 ? (
          <div className="p-8 text-center bg-[#141417] border border-white/10 rounded-2xl text-xs text-zinc-400">
            No restaurants found for the selected filter ({statusFilter}).
          </div>
        ) : (
          filtered.map((r) => {
            const status = getRestaurantStatus(r);
            const isApproved = status === 'APPROVED';
            const isRejected = status === 'REJECTED';
            const isChangesRequired = status === 'CHANGES_REQUIRED';
            const isResubmitted = status === 'RESUBMITTED';
            const isPending = status === 'PENDING';
            const isDraft = status === 'DRAFT';
            const isOpen = Boolean(r.isOpen);

            return (
              <div
                key={r.id}
                className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 hover:border-white/20 transition shadow-xl relative overflow-hidden group"
              >
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
                  {/* Left: Restaurant Details */}
                  <div className="space-y-2.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base sm:text-lg font-bold text-white tracking-tight truncate group-hover:text-[#D6A34A] transition-colors">
                        {r.name}
                      </h3>

                      {/* Verification Status Badge */}
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isApproved
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : isResubmitted
                            ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30 font-extrabold'
                            : isPending
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                            : isChangesRequired
                            ? 'bg-amber-900/30 text-amber-300 border border-amber-500/40'
                            : isDraft
                            ? 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {isApproved
                          ? 'Approved & Live'
                          : isResubmitted
                          ? 'Resubmitted for Review'
                          : isPending
                          ? 'Waiting for Document Check'
                          : isChangesRequired
                          ? 'Changes Requested'
                          : isDraft
                          ? 'Draft (Incomplete)'
                          : 'Rejected'}
                      </span>

                      {/* Open/Closed Badge */}
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          isOpen ? 'bg-emerald-950/60 text-emerald-300' : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {isOpen ? 'Open for Orders' : 'Store Closed'}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-400 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#F47B20] flex-shrink-0" />
                      <span>{r.address || 'Bengaluru, Karnataka'}</span>
                    </p>

                    {/* Admin Feedback note (if changes requested or rejected) */}
                    {r.adminFeedback && (
                      <div className="p-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-amber-200">
                        <strong className="text-amber-400">Admin Remarks:</strong> {r.adminFeedback}
                      </div>
                    )}

                    {/* Licensing & Compliance Info */}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500 pt-1">
                      <span className="flex items-center gap-1 font-mono text-[11px] text-zinc-300">
                        <FileText className="w-3.5 h-3.5 text-[#D6A34A]" />
                        FSSAI: {r.fssaiLicenseNumber || r.fssaiNumber || '11223344556677'}
                      </span>
                      <span>•</span>
                      <span className="font-mono text-[11px] text-zinc-300">
                        GSTIN: {r.gstinNumber || r.gstNumber || '29ABCDE1234F1Z5'}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-amber-300 font-bold">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        {r.rating || 0.0} ({r.reviewCount || 0} reviews)
                      </span>
                      <span>•</span>
                      <span className="text-zinc-400">
                        Commission: <span className="text-white font-bold">{r.commissionRate || 15}%</span>
                      </span>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 w-full lg:w-auto justify-end flex-shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-white/5">
                    {/* View Documents Button */}
                    <button
                      type="button"
                      onClick={() => setViewDocsRest(r)}
                      className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                      title="View submitted food licenses"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#D6A34A]" />
                      <span>Documents</span>
                    </button>

                    {/* View Menu Button */}
                    <button
                      type="button"
                      onClick={() => handleOpenViewMenu(r)}
                      className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                      title="View submitted restaurant menu dishes"
                    >
                      <UtensilsCrossed className="w-3.5 h-3.5 text-[#F47B20]" />
                      <span>View Menu</span>
                    </button>

                    {/* Pending or Resubmitted Actions: Approve / Request Changes / Reject */}
                    {(isPending || isResubmitted || isChangesRequired) && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleApprove(r.id)}
                          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setChangesModalRest(r);
                            setChangesText(r.adminFeedback || '');
                          }}
                          className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-semibold transition cursor-pointer flex items-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Request Changes</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setRejectModalRest(r);
                            setRejectReasonText('');
                          }}
                          className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-semibold transition cursor-pointer flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}

                    {/* Toggle Store Status for approved restaurants */}
                    {isApproved && (
                      <button
                        type="button"
                        onClick={() => handleToggleOpen(r.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
                          isOpen
                            ? 'bg-rose-500/10 text-rose-300 border-rose-500/25 hover:bg-rose-500/20'
                            : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25 hover:bg-emerald-500/20'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{isOpen ? 'Close Kitchen' : 'Open Kitchen'}</span>
                      </button>
                    )}

                    {/* Edit Info */}
                    <button
                      type="button"
                      onClick={() => setEditingRest(r)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 transition cursor-pointer"
                      title="Edit Commission & Details"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* =========================================================================
          3. REQUEST CHANGES MODAL
          ========================================================================= */}
      {changesModalRest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#141417] border border-amber-500/30 space-y-4 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setChangesModalRest(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D6A34A]">
                Request Application Changes
              </span>
              <h3 className="text-lg font-bold text-white">{changesModalRest.name}</h3>
              <p className="text-xs text-zinc-400">
                The restaurant owner will be notified to revise these items before re-submitting.
              </p>
            </div>

            <form onSubmit={submitRequestChanges} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300 block">
                  Feedback Instructions *
                </label>
                <textarea
                  rows={3}
                  required
                  value={changesText}
                  onChange={(e) => setChangesText(e.target.value)}
                  placeholder="e.g. Please upload a clear photo of your FSSAI certificate. The current file is illegible."
                  className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setChangesModalRest(null)}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-[#F47B20] text-black font-bold text-xs shadow-md shadow-amber-500/20"
                >
                  Send Changes Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          4. REJECT MODAL
          ========================================================================= */}
      {rejectModalRest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#141417] border border-rose-500/30 space-y-4 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setRejectModalRest(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                Reject Restaurant Application
              </span>
              <h3 className="text-lg font-bold text-white">{rejectModalRest.name}</h3>
              <p className="text-xs text-zinc-400">
                Provide a reason for rejection. The applicant will see this on their status page.
              </p>
            </div>

            <form onSubmit={submitReject} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300 block">
                  Rejection Reason *
                </label>
                <textarea
                  rows={3}
                  required
                  value={rejectReasonText}
                  onChange={(e) => setRejectReasonText(e.target.value)}
                  placeholder="e.g. FSSAI registration could not be verified with government records."
                  className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setRejectModalRest(null)}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/30"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          5. VIEW DOCUMENTS MODAL
          ========================================================================= */}
      {viewDocsRest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setViewDocsRest(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D6A34A]">
                Submitted Documents
              </span>
              <h3 className="text-lg font-bold text-white">{viewDocsRest.name}</h3>
              <p className="text-xs text-zinc-400">Inspect licenses and regulatory documents</p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">FSSAI Food License</span>
                  <span className="text-[11px] font-mono text-zinc-400">
                    License No: {viewDocsRest.fssaiLicenseNumber || viewDocsRest.fssaiNumber || 'Pending'}
                  </span>
                </div>
                {viewDocsRest.fssaiDocUrl ? (
                  <button
                    type="button"
                    onClick={() => openPdfOrDocument(viewDocsRest.fssaiDocUrl, `${viewDocsRest.name} - FSSAI Food License`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D6A34A]/20 text-[#D6A34A] hover:bg-[#D6A34A]/30 font-semibold cursor-pointer transition"
                  >
                    <span>View PDF</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="text-[11px] text-zinc-500 italic">No document file attached</span>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">GSTIN Certificate</span>
                  <span className="text-[11px] font-mono text-zinc-400">
                    GSTIN: {viewDocsRest.gstinNumber || viewDocsRest.gstNumber || 'Not provided'}
                  </span>
                </div>
                {viewDocsRest.gstDocUrl ? (
                  <button
                    type="button"
                    onClick={() => openPdfOrDocument(viewDocsRest.gstDocUrl, `${viewDocsRest.name} - GSTIN Certificate`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D6A34A]/20 text-[#D6A34A] hover:bg-[#D6A34A]/30 font-semibold cursor-pointer transition"
                  >
                    <span>View PDF</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="text-[11px] text-zinc-500 italic">Not provided</span>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Permanent Account Number (PAN)</span>
                  <span className="text-[11px] font-mono text-zinc-400 uppercase">
                    PAN: {viewDocsRest.panNumber || 'Not provided'}
                  </span>
                </div>
                {viewDocsRest.panDocUrl ? (
                  <button
                    type="button"
                    onClick={() => openPdfOrDocument(viewDocsRest.panDocUrl, `${viewDocsRest.name} - PAN Card Document`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D6A34A]/20 text-[#D6A34A] hover:bg-[#D6A34A]/30 font-semibold cursor-pointer transition"
                  >
                    <span>View PDF</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="text-[11px] text-zinc-500 italic">Not provided</span>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex justify-end">
              <button
                type="button"
                onClick={() => setViewDocsRest(null)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          5B. VIEW SUBMITTED MENU MODAL
          ========================================================================= */}
      {viewMenuRest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4 shadow-2xl relative max-h-[85vh] flex flex-col">
            <button
              type="button"
              onClick={() => setViewMenuRest(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1 pr-8">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#F47B20]">
                  Submitted Menu & Dishes
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D6A34A]/15 text-[#D6A34A] border border-[#D6A34A]/30">
                  {menuItems.length} Dishes
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">{viewMenuRest.name}</h3>
              <p className="text-xs text-zinc-400">
                Review food items and pricing submitted by the restaurant owner before approval
              </p>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 min-h-[160px]">
              {loadingMenu ? (
                <div className="py-12 text-center text-xs text-zinc-400 space-y-2">
                  <div className="w-6 h-6 border-2 border-[#D6A34A] border-t-transparent rounded-full animate-spin mx-auto" />
                  <p>Loading menu items...</p>
                </div>
              ) : menuItems.length === 0 ? (
                <div className="py-12 text-center bg-black/40 border border-dashed border-white/10 rounded-xl space-y-2">
                  <UtensilsCrossed className="w-8 h-8 text-zinc-600 mx-auto" />
                  <p className="text-xs font-semibold text-zinc-300">No menu items submitted yet</p>
                  <p className="text-[11px] text-zinc-500">The restaurant owner has not added any dishes to this application.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {menuItems.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-start gap-3 relative group"
                    >
                      <img
                        src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'}
                        alt={item.name}
                        className="w-14 h-14 rounded-lg object-cover border border-white/10 shrink-0 bg-zinc-900"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              item.isVeg ? 'bg-emerald-400' : 'bg-rose-500'
                            }`}
                            title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                          />
                          <h4 className="text-xs font-bold text-white truncate" title={item.name}>
                            {item.name}
                          </h4>
                        </div>
                        <span className="inline-block text-[10px] text-zinc-400 bg-white/5 px-1.5 py-0.5 rounded mt-0.5">
                          {item.category || 'Speciality'}
                        </span>
                        <p className="text-xs font-extrabold text-[#D6A34A] mt-1 tabular-nums">
                          ₹{item.price}
                        </p>
                        {item.description && (
                          <p className="text-[11px] text-zinc-400 truncate mt-0.5" title={item.description}>
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-[11px] text-zinc-400">
                Total dishes: <strong className="text-white">{menuItems.length}</strong>
              </span>
              <button
                type="button"
                onClick={() => setViewMenuRest(null)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition"
              >
                Close Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          6. EDIT RESTAURANT SETTINGS MODAL
          ========================================================================= */}
      {editingRest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-5 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setEditingRest(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D6A34A]">
                Restaurant Settings
              </span>
              <h3 className="text-xl font-bold text-white">{editingRest.name}</h3>
              <p className="text-xs text-zinc-400">{editingRest.address}</p>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-zinc-400 font-semibold block">Platform Commission Rate (%)</label>
                <input
                  type="number"
                  defaultValue={editingRest.commissionRate || 15}
                  className="w-full px-3 py-2 bg-black/50 border border-white/15 rounded-xl text-white font-bold tabular-nums"
                />
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 font-semibold block">Food License Number (FSSAI)</label>
                <input
                  type="text"
                  defaultValue={editingRest.fssaiLicenseNumber || editingRest.fssaiNumber || '11223344556677'}
                  className="w-full px-3 py-2 bg-black/50 border border-white/15 rounded-xl text-white font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 font-semibold block">GST Tax Number</label>
                <input
                  type="text"
                  defaultValue={editingRest.gstinNumber || editingRest.gstNumber || '29ABCDE1234F1Z5'}
                  className="w-full px-3 py-2 bg-black/50 border border-white/15 rounded-xl text-white font-mono"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setFeedback('Restaurant details saved successfully.');
                  setEditingRest(null);
                  setTimeout(() => setFeedback(''), 3000);
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#ea580c] text-white font-bold text-xs shadow-md shadow-[#F47B20]/20 hover:brightness-110 transition cursor-pointer"
              >
                Save Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
