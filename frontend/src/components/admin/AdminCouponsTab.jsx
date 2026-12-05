import React, { useState } from 'react';
import {
  Tag,
  Plus,
  Search,
  CheckCircle2,
  Trash2,
  Sparkles,
  Percent,
  X,
  AlertCircle,
  Copy,
  Check,
  RefreshCw
} from 'lucide-react';
import api from '../../api/axios';

export default function AdminCouponsTab({
  coupons = [],
  onRefresh,
  onAddCoupon,
  onToggleCoupon,
  onDeleteCoupon
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');
  const [feedback, setFeedback] = useState('');

  // Form state
  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState(25);
  const [newMaxDiscount, setNewMaxDiscount] = useState(100);
  const [newDescription, setNewDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredCoupons = coupons.filter((c) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.code?.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q)
    );
  });

  const activeCount = coupons.filter((c) => c.status === 'ACTIVE').length;
  const disabledCount = coupons.length - activeCount;

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    if (!newCode.trim()) return;

    setSubmitting(true);
    try {
      const payload = {
        code: newCode.trim().toUpperCase(),
        discountPct: Number(newDiscount),
        maxDiscount: Number(newMaxDiscount),
        description: newDescription.trim() || `${newDiscount}% off up to ₹${newMaxDiscount}`
      };

      if (onAddCoupon) {
        await onAddCoupon(payload);
      } else {
        await api.post('/admin/coupons', payload);
        if (onRefresh) onRefresh();
      }

      setFeedback(`Discount coupon ${payload.code} created successfully.`);
      setShowAddModal(false);
      setNewCode('');
      setNewDescription('');
      setTimeout(() => setFeedback(''), 4000);
    } catch (err) {
      console.error(err);
      setFeedback('Failed to create coupon.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (code) => {
    try {
      if (onToggleCoupon) {
        await onToggleCoupon(code);
      } else {
        await api.put(`/admin/coupons/${code}/toggle`);
        if (onRefresh) onRefresh();
      }
      setFeedback(`Coupon ${code} status updated.`);
      setTimeout(() => setFeedback(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (code) => {
    if (!window.confirm(`Are you sure you want to delete coupon ${code}?`)) return;
    try {
      if (onDeleteCoupon) {
        await onDeleteCoupon(code);
      } else {
        await api.delete(`/admin/coupons/${code}`);
        if (onRefresh) onRefresh();
      }
      setFeedback(`Coupon ${code} removed.`);
      setTimeout(() => setFeedback(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="bg-[#141418] border border-white/10 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-[#F47B20]/10 text-[#F47B20] border border-[#F47B20]/20">
              <Tag className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Coupons & Offers</h2>
              <p className="text-xs text-white/50">
                Manage promotional discount codes, percentage savings, and customer offer caps
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-xl text-xs font-semibold border border-white/10 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            )}

            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-[#F47B20] to-[#E06A10] hover:brightness-110 text-white rounded-xl text-xs font-bold transition shadow-md shadow-[#F47B20]/20 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Coupon</span>
            </button>
          </div>
        </div>

        {/* Quick Summary Chips */}
        <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/5 text-xs">
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">Total Coupons</span>
            <span className="text-base font-bold text-white tabular-nums">{coupons.length}</span>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">Active & Live</span>
            <span className="text-base font-bold text-emerald-400 tabular-nums">{activeCount}</span>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">Disabled</span>
            <span className="text-base font-bold text-zinc-400 tabular-nums">{disabledCount}</span>
          </div>
        </div>

        {feedback && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Search */}
        <div className="mt-4 relative">
          <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search coupon code or description..."
            className="w-full pl-10 pr-4 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#F47B20]/50 transition-colors"
          />
        </div>
      </div>

      {/* Coupons Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCoupons.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-[#141418] border border-white/10 rounded-2xl text-white/40 text-xs">
            <Tag className="w-10 h-10 mx-auto mb-2 opacity-30" />
            {coupons.length === 0
              ? "No discount coupons or offers created in database yet. Click 'Create New Coupon' above to add one."
              : "No coupons found matching your search."}
          </div>
        ) : (
          filteredCoupons.map((c) => {
            const isActive = c.status === 'ACTIVE';
            return (
              <div
                key={c.code}
                className="bg-[#141418] border border-white/10 hover:border-white/20 rounded-2xl p-5 transition flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#F47B20] bg-[#F47B20]/10 px-2.5 py-1 rounded-lg border border-[#F47B20]/30 tracking-wider">
                        {c.code}
                      </span>
                      <button
                        onClick={() => handleCopy(c.code)}
                        className="p-1 hover:bg-white/5 rounded text-white/40 hover:text-white transition cursor-pointer"
                        title="Copy coupon code"
                      >
                        {copiedCode === c.code ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        isActive
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-white/5 text-white/40 border-white/10'
                      }`}
                    >
                      {isActive ? 'Live' : 'Disabled'}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1">
                    <div className="text-base font-bold text-white flex items-baseline gap-1.5">
                      <span>{c.discountPct}% OFF</span>
                      <span className="text-xs text-zinc-400 font-normal">
                        (Up to ₹{c.maxDiscount})
                      </span>
                    </div>
                    <p className="text-xs text-white/60">
                      {c.description || 'Applicable on all food orders across restaurants.'}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleToggle(c.code)}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                      isActive
                        ? 'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 border border-rose-500/20'
                        : 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/20'
                    }`}
                  >
                    {isActive ? 'Disable' : 'Enable'}
                  </button>

                  <button
                    onClick={() => handleDelete(c.code)}
                    className="p-1.5 text-white/40 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition cursor-pointer"
                    title="Delete coupon"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Coupon Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <form
            onSubmit={handleCreateCoupon}
            className="bg-[#141418] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#F47B20]" />
                <h3 className="text-base font-bold text-white">Create Discount Coupon</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block text-white/70 font-semibold mb-1">Coupon Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MONSOON30"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                  className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-white font-mono uppercase focus:outline-none focus:border-[#F47B20]/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/70 font-semibold mb-1">Discount Percentage (%)</label>
                  <input
                    type="number"
                    min="5"
                    max="90"
                    required
                    value={newDiscount}
                    onChange={(e) => setNewDiscount(e.target.value)}
                    className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#F47B20]/50"
                  />
                </div>
                <div>
                  <label className="block text-white/70 font-semibold mb-1">Maximum Discount (₹)</label>
                  <input
                    type="number"
                    min="10"
                    required
                    value={newMaxDiscount}
                    onChange={(e) => setNewMaxDiscount(e.target.value)}
                    className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#F47B20]/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white/70 font-semibold mb-1">Description</label>
                <input
                  type="text"
                  placeholder="e.g. 25% off on orders above ₹200"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#F47B20]/50"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/80 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-gradient-to-r from-[#F47B20] to-[#E06A10] hover:brightness-110 text-white font-bold rounded-xl text-xs shadow-md transition cursor-pointer"
              >
                {submitting ? 'Creating...' : 'Save Coupon'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
