import React, { useState } from 'react';
import { openPdfOrDocument } from '../../utils/documentViewer';
import {
  Bike,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Power,
  ChevronRight,
  X,
  Phone,
  Mail,
  MapPin,
  Star,
  DollarSign,
  FileText,
  Radio,
  Eye,
  RefreshCw,
  Sparkles,
  RotateCcw,
  XCircle,
  ExternalLink
} from 'lucide-react';
import api from '../../api/axios';

export default function AdminDeliveryPartnersTab({
  partners = [],
  onVerifyPartner,
  onToggleStatus,
  onRefresh
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, PENDING, VERIFIED, REJECTED
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [partnerTrips, setPartnerTrips] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Modals for Reject and View Documents
  const [changesModalPartner, setChangesModalPartner] = useState(null);
  const [changesText, setChangesText] = useState('');
  const [rejectModalPartner, setRejectModalPartner] = useState(null);
  const [rejectReasonText, setRejectReasonText] = useState('');
  const [viewDocsPartner, setViewDocsPartner] = useState(null);

  const filteredPartners = partners.filter((p) => {
    // Exclude draft accounts if not submitted
    if (p.documentStatus === 'DRAFT' && statusFilter !== 'ALL') {
      return false;
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        p.name?.toLowerCase().includes(q) ||
        p.phone?.toLowerCase().includes(q) ||
        p.email?.toLowerCase().includes(q) ||
        p.vehicleNumber?.toLowerCase().includes(q) ||
        p.drivingLicenseNumber?.toLowerCase().includes(q);
      if (!matchSearch) return false;
    }

    if (statusFilter === 'ALL') {
      return p.documentStatus !== 'DRAFT';
    }
    if (statusFilter === 'VERIFIED') {
      return p.documentStatus === 'VERIFIED' || p.documentStatus === 'APPROVED';
    }
    if (statusFilter === 'PENDING') {
      return (
        p.documentStatus === 'PENDING_VERIFICATION' ||
        p.documentStatus === 'PENDING' ||
        p.documentStatus === 'RESUBMITTED' ||
        p.documentStatus === 'CHANGES_REQUIRED'
      );
    }
    if (statusFilter === 'REJECTED') {
      return p.documentStatus === 'REJECTED';
    }

    return true;
  });

  const handleOpenTrips = async (partner) => {
    setSelectedPartner(partner);
    setLoadingTrips(true);
    setPartnerTrips([]);
    try {
      const res = await api.get(`/admin/delivery-partners/${partner.id}/trips`);
      setPartnerTrips(res.data || []);
    } catch (e) {
      console.error('Failed to load trips for partner:', e);
      setPartnerTrips([]);
    } finally {
      setLoadingTrips(false);
    }
  };

  const handleActionVerify = async (partnerId, status, feedbackNote = '') => {
    try {
      await api.put(`/admin/delivery-partners/${partnerId}/verify`, { status, feedback: feedbackNote });
      setFeedback(`Partner application status updated to ${status}`);
      if (onVerifyPartner) onVerifyPartner(partnerId, status, feedbackNote);
      setTimeout(() => setFeedback(''), 4000);
    } catch (e) {
      if (onVerifyPartner) onVerifyPartner(partnerId, status, feedbackNote);
      setFeedback(`Partner status updated to ${status}`);
      setTimeout(() => setFeedback(''), 4000);
    }
  };

  const submitRequestChanges = async (e) => {
    if (e) e.preventDefault();
    if (!changesModalPartner) return;
    await handleActionVerify(changesModalPartner.id, 'CHANGES_REQUIRED', changesText);
    setChangesModalPartner(null);
    setChangesText('');
  };

  const submitReject = async (e) => {
    if (e) e.preventDefault();
    if (!rejectModalPartner) return;
    await handleActionVerify(rejectModalPartner.id, 'REJECTED', rejectReasonText);
    setRejectModalPartner(null);
    setRejectReasonText('');
  };

  const handleActionToggle = async (partnerId) => {
    try {
      await api.put(`/admin/delivery-partners/${partnerId}/status`);
      setFeedback(`Delivery partner account status updated`);
      if (onToggleStatus) onToggleStatus(partnerId);
      setTimeout(() => setFeedback(''), 4000);
    } catch (e) {
      if (onToggleStatus) onToggleStatus(partnerId);
      setFeedback(`Delivery partner account status updated`);
      setTimeout(() => setFeedback(''), 4000);
    }
  };

  return (
    <div className="space-y-6">
      {/* =========================================================================
          1. HEADER & CONTROLS
          ========================================================================= */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Delivery Partners
          </h2>
        </div>

        {/* Search & Status Filters */}
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center p-1 rounded-xl bg-black/60 border border-white/10 text-xs gap-1">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'PENDING', label: 'Pending Review' },
              { id: 'VERIFIED', label: 'Active' },
              { id: 'REJECTED', label: 'Rejected' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-[#F47B20] text-black font-bold shadow-md shadow-[#F47B20]/20'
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
              placeholder="Search rider, phone, license..."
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
          2. PARTNERS GRID
          ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPartners.length === 0 ? (
          <div className="col-span-full p-8 text-center bg-[#141417] border border-white/10 rounded-2xl text-xs text-zinc-400">
            No delivery partners found for the selected filter ({statusFilter}).
          </div>
        ) : (
          filteredPartners.map((partner) => {
            const isVerified = partner.documentStatus === 'VERIFIED' || partner.documentStatus === 'APPROVED';
            const isRejected = partner.documentStatus === 'REJECTED';
            const isDraft = partner.documentStatus === 'DRAFT';
            const isPending = !isVerified && !isRejected && !isDraft;
            const isOnline = Boolean(partner.isOnline);

            return (
              <div
                key={partner.id}
                className="bg-[#141417] border border-white/10 hover:border-white/20 rounded-2xl p-4 transition-all shadow-xl flex flex-col justify-between relative group"
              >
                <div>
                  {/* Top Bar: Rider info and online state */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D6A34A] to-[#F47B20] text-black flex items-center justify-center font-bold text-white text-sm shadow-md">
                        {partner.name ? partner.name.charAt(0).toUpperCase() : 'R'}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-sm text-white truncate max-w-[140px]">
                            {partner.name}
                          </h3>
                          {isVerified ? (
                            <span title="Verified Partner">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                            </span>
                          ) : (
                            <span title="Pending Document Check">
                              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5">{partner.phone || partner.email || 'No contact'}</p>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        isVerified
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : isRejected
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : isDraft
                          ? 'bg-zinc-800 text-zinc-400 border-zinc-700'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}
                    >
                      {isVerified
                        ? 'Active'
                        : isRejected
                        ? 'Rejected'
                        : isDraft
                        ? 'Draft'
                        : 'In Review'}
                    </span>
                  </div>

                  {/* Vehicle & License Info */}
                  <div className="bg-black/30 border border-white/5 rounded-xl p-2.5 mb-3 space-y-1 text-xs">
                    <div className="flex items-center justify-between text-zinc-300">
                      <span className="text-[11px] text-zinc-400">Vehicle:</span>
                      <span className="font-semibold text-white truncate max-w-[170px]">
                        {partner.vehicleModel || partner.vehicleType || 'Not Specified'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-300">
                      <span className="text-[11px] text-zinc-400">Registration:</span>
                      <span className="font-mono text-[11px] px-1.5 py-0.5 bg-white/5 rounded border border-white/10 text-white/90">
                        {partner.vehicleNumber || 'Pending'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-300">
                      <span className="text-[11px] text-zinc-400">License No:</span>
                      <span className="font-mono text-[11px] text-zinc-200">
                        {partner.drivingLicenseNumber || 'Pending'}
                      </span>
                    </div>
                  </div>

                  {/* Admin feedback note if any */}
                  {partner.adminFeedback && (
                    <div className="p-2 mb-3 rounded-lg bg-black/50 border border-white/10 text-[11px] text-amber-300">
                      <strong>Remarks:</strong> {partner.adminFeedback}
                    </div>
                  )}

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-2 text-center mb-4">
                    <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                      <div className="text-[10px] text-zinc-400 uppercase">Rating</div>
                      <div className="text-xs font-bold text-amber-400 flex items-center justify-center gap-1 mt-0.5">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span>{partner.rating && partner.rating > 0 ? partner.rating.toFixed(1) : 'New'}</span>
                      </div>
                    </div>

                    <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                      <div className="text-[10px] text-zinc-400 uppercase">Trips</div>
                      <div className="text-xs font-bold text-white tabular-nums mt-0.5">
                        {partner.completedDeliveriesCount || 0}
                      </div>
                    </div>

                    <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                      <div className="text-[10px] text-zinc-400 uppercase">Earnings</div>
                      <div className="text-xs font-bold text-emerald-400 tabular-nums mt-0.5">
                        ₹{(partner.totalEarnings || 0).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="space-y-2 pt-2 border-t border-white/5">
                  {/* Document preview button */}
                  <button
                    type="button"
                    onClick={() => setViewDocsPartner(partner)}
                    className="w-full py-1.5 px-3 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#F47B20]" />
                    <span>View Driving License & ID</span>
                  </button>

                  {/* Pending Actions */}
                  {isPending && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleActionVerify(partner.id, 'VERIFIED')}
                        className="flex-1 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setRejectModalPartner(partner);
                          setRejectReasonText('');
                        }}
                        className="flex-1 py-1.5 px-3 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}

                  {/* Trips / Activity */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenTrips(partner)}
                      className="flex-1 py-1 px-2 text-[11px] text-zinc-400 hover:text-white text-center hover:underline"
                    >
                      Trip Activity Log
                    </button>
                    <button
                      type="button"
                      onClick={() => handleActionToggle(partner.id)}
                      className="text-[11px] text-zinc-400 hover:text-amber-300 text-center hover:underline"
                    >
                      {partner.isActive ? 'Deactivate' : 'Activate'}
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
      {changesModalPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#141417] border border-amber-500/30 space-y-4 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setChangesModalPartner(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Request Changes from Rider
              </span>
              <h3 className="text-lg font-bold text-white">{changesModalPartner.name}</h3>
              <p className="text-xs text-zinc-400">
                The delivery partner will see these instructions upon logging in.
              </p>
            </div>

            <form onSubmit={submitRequestChanges} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300 block">
                  Instructions / Missing Items *
                </label>
                <textarea
                  rows={3}
                  required
                  value={changesText}
                  onChange={(e) => setChangesText(e.target.value)}
                  placeholder="e.g. Please re-upload a clear photo of your driving license showing the expiry date."
                  className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setChangesModalPartner(null)}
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
      {rejectModalPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#141417] border border-rose-500/30 space-y-4 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setRejectModalPartner(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                Reject Rider Application
              </span>
              <h3 className="text-lg font-bold text-white">{rejectModalPartner.name}</h3>
              <p className="text-xs text-zinc-400">Provide reason for rejection</p>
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
                  placeholder="e.g. Driving license could not be verified with transport department records."
                  className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setRejectModalPartner(null)}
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
      {viewDocsPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setViewDocsPartner(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#F47B20]">
                Rider Verification Documents
              </span>
              <h3 className="text-lg font-bold text-white">{viewDocsPartner.name}</h3>
              <p className="text-xs text-zinc-400">Driving license and identity records</p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Driving License</span>
                  <span className="text-[11px] font-mono text-zinc-400">
                    License No: {viewDocsPartner.drivingLicenseNumber || 'Pending'}
                  </span>
                </div>
                {viewDocsPartner.drivingLicenseDocUrl ? (
                  <button
                    type="button"
                    onClick={() => openPdfOrDocument(viewDocsPartner.drivingLicenseDocUrl, `${viewDocsPartner.name} - Driving License`)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F47B20]/15 text-[#F47B20] hover:bg-[#F47B20]/25 border border-[#F47B20]/30 font-semibold cursor-pointer transition"
                  >
                    <span>View File</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="text-[11px] text-zinc-500 italic">No file attached</span>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">
                    {viewDocsPartner.identityDocType || 'Identity Proof'}
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400">
                    ID No: {viewDocsPartner.identityDocNumber || 'Not provided'}
                  </span>
                </div>
                {viewDocsPartner.identityDocUrl ? (
                  <button
                    type="button"
                    onClick={() => openPdfOrDocument(viewDocsPartner.identityDocUrl, `${viewDocsPartner.name} - ${viewDocsPartner.identityDocType || 'Identity Document'}`)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F47B20]/15 text-[#F47B20] hover:bg-[#F47B20]/25 border border-[#F47B20]/30 font-semibold cursor-pointer transition"
                  >
                    <span>View File</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="text-[11px] text-zinc-500 italic">No file attached</span>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Vehicle Registration (RC)</span>
                  <span className="text-[11px] font-mono text-zinc-400">
                    Reg No: {viewDocsPartner.vehicleNumber || 'Pending'}
                  </span>
                </div>
                {viewDocsPartner.vehicleRcDocUrl ? (
                  <button
                    type="button"
                    onClick={() => openPdfOrDocument(viewDocsPartner.vehicleRcDocUrl, `${viewDocsPartner.name} - Vehicle Registration`)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F47B20]/15 text-[#F47B20] hover:bg-[#F47B20]/25 border border-[#F47B20]/30 font-semibold cursor-pointer transition"
                  >
                    <span>View File</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="text-[11px] text-zinc-500 italic">No file attached</span>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex justify-end">
              <button
                type="button"
                onClick={() => setViewDocsPartner(null)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Trips Activity Modal */}
      {selectedPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setSelectedPartner(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#F47B20]">
                Trip History Log
              </span>
              <h3 className="text-lg font-bold text-white">{selectedPartner.name}</h3>
              <p className="text-xs text-zinc-400">Vehicle: {selectedPartner.vehicleNumber || 'N/A'}</p>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2 text-xs">
              {loadingTrips ? (
                <div className="py-6 text-center text-zinc-500">Loading trips...</div>
              ) : partnerTrips.length === 0 ? (
                <div className="py-6 text-center text-zinc-500">No deliveries completed yet.</div>
              ) : (
                partnerTrips.map((trip) => (
                  <div key={trip.id} className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white block">Order #{trip.orderId || trip.id}</span>
                      <span className="text-[10px] text-zinc-400">{trip.status || 'Delivered'}</span>
                    </div>
                    <span className="font-bold text-emerald-400">₹{trip.earnings || 45}</span>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-white/10 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedPartner(null)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
