import React, { useState } from 'react';
import {
  Star,
  Search,
  AlertTriangle,
  Trash2,
  Flag,
  CheckCircle2,
  Store,
  Bike,
  User,
  Sparkles,
  RefreshCw,
  MessageSquare,
  ThumbsUp,
  X
} from 'lucide-react';
import api from '../../api/axios';

export default function AdminReviewsTab({
  reviews = [],
  onRefresh,
  onToggleReport,
  onDeleteReview
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState('ALL'); // ALL, 5, 4, 3, LOW (1-2), REPORTED
  const [feedback, setFeedback] = useState('');
  const [processingId, setProcessingId] = useState(null);

  const filteredReviews = reviews.filter((r) => {
    // 1. Search Query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        r.customerName?.toLowerCase().includes(q) ||
        r.restaurantName?.toLowerCase().includes(q) ||
        r.comment?.toLowerCase().includes(q);
      if (!match) return false;
    }

    // 2. Rating Filter
    if (ratingFilter === '5') {
      return r.rating === 5;
    } else if (ratingFilter === '4') {
      return r.rating === 4;
    } else if (ratingFilter === '3') {
      return r.rating === 3;
    } else if (ratingFilter === 'LOW') {
      return r.rating === 1 || r.rating === 2;
    } else if (ratingFilter === 'REPORTED') {
      return Boolean(r.reported);
    }

    return true;
  });

  const reportedCount = reviews.filter((r) => r.reported).length;
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : null;

  const handleToggleReportClick = async (reviewId) => {
    setProcessingId(reviewId);
    try {
      if (onToggleReport) {
        await onToggleReport(reviewId);
      } else {
        await api.put(`/admin/reviews/${reviewId}/report`);
        if (onRefresh) onRefresh();
      }
      setFeedback('Review report status updated.');
      setTimeout(() => setFeedback(''), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeleteClick = async (reviewId) => {
    if (!window.confirm('Are you sure you want to remove this review from FoodWala?')) return;
    setProcessingId(reviewId);
    try {
      if (onDeleteReview) {
        await onDeleteReview(reviewId);
      } else {
        await api.delete(`/admin/reviews/${reviewId}`);
        if (onRefresh) onRefresh();
      }
      setFeedback('Review removed successfully.');
      setTimeout(() => setFeedback(''), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="bg-[#141418] border border-white/10 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Star className="w-5 h-5 fill-amber-400" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Customer Reviews & Ratings</h2>
              <p className="text-xs text-white/50">
                Monitor feedback, food ratings, delivery experiences, and review moderation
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
            <div className="px-3.5 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 text-xs font-bold flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-amber-400" />
              <span>{avgRating ? `${avgRating} Platform Average` : 'No Ratings Yet'}</span>
            </div>
          </div>
        </div>

        {/* Summary Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-white/5 text-xs">
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">Total Reviews</span>
            <span className="text-base font-bold text-white tabular-nums">{reviews.length}</span>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">5-Star Reviews</span>
            <span className="text-base font-bold text-emerald-400 tabular-nums">
              {reviews.filter((r) => r.rating === 5).length}
            </span>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">1 & 2 Star Ratings</span>
            <span className="text-base font-bold text-rose-400 tabular-nums">
              {reviews.filter((r) => r.rating === 1 || r.rating === 2).length}
            </span>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <span className="text-[11px] text-zinc-400 block font-medium">Reported / Flagged</span>
            <span className={`text-base font-bold tabular-nums ${reportedCount > 0 ? 'text-rose-400' : 'text-zinc-400'}`}>
              {reportedCount}
            </span>
          </div>
        </div>

        {feedback && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Search & Filter */}
        <div className="mt-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search customer, restaurant, or review comment..."
              className="w-full pl-10 pr-4 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#F47B20]/50 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 overflow-x-auto text-xs font-medium">
            {[
              { id: 'ALL', label: `All (${reviews.length})` },
              { id: '5', label: '5 Stars' },
              { id: '4', label: '4 Stars' },
              { id: '3', label: '3 Stars' },
              { id: 'LOW', label: '1-2 Stars' },
              { id: 'REPORTED', label: `Reported (${reportedCount})` }
            ].map((rf) => (
              <button
                key={rf.id}
                onClick={() => setRatingFilter(rf.id)}
                className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer ${
                  ratingFilter === rf.id
                    ? 'bg-[#F47B20] text-white font-semibold'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {rf.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews Cards List */}
      <div className="space-y-3.5">
        {filteredReviews.length === 0 ? (
          <div className="p-12 text-center bg-[#141418] border border-white/10 rounded-2xl text-white/40 text-xs">
            <Star className="w-10 h-10 mx-auto mb-2 opacity-30" />
            No customer reviews found in database. Customer feedback and ratings will appear here once orders are delivered and reviewed.
          </div>
        ) : (
          filteredReviews.map((r) => {
            const isReported = Boolean(r.reported);

            return (
              <div
                key={r.id}
                className={`bg-[#141418] border rounded-2xl p-5 transition shadow-lg space-y-3 ${
                  isReported ? 'border-rose-500/30 bg-rose-500/[0.02]' : 'border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F47B20]/20 to-[#D6A34A]/20 border border-[#F47B20]/30 flex items-center justify-center font-bold text-white text-sm">
                      {r.customerName ? r.customerName[0].toUpperCase() : 'C'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{r.customerName || 'Anonymous Customer'}</span>
                        {isReported && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Flagged
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-400 flex items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-1 text-[#F47B20]">
                          <Store className="w-3 h-3" /> {r.restaurantName || 'Restaurant'}
                        </span>
                        <span>•</span>
                        <span>
                          {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Recently'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ratings */}
                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-xl">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= (r.rating || 5)
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-zinc-600'
                          }`}
                        />
                      ))}
                      <span className="text-xs font-bold text-amber-400 ml-1 tabular-nums">
                        {r.rating || 5}.0
                      </span>
                    </div>

                    {r.deliveryRating && (
                      <span className="text-[11px] text-blue-300 bg-blue-500/10 border border-blue-500/20 px-2 py-1 rounded-xl flex items-center gap-1">
                        <Bike className="w-3 h-3 text-blue-400" />
                        <span>Rider {r.deliveryRating}.0</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Comment Text */}
                <div className="p-3 bg-black/30 border border-white/5 rounded-xl text-xs text-zinc-200">
                  <p className="leading-relaxed">{r.comment || 'No written comment provided.'}</p>
                  {r.reportReason && (
                    <div className="mt-2 pt-2 border-t border-rose-500/20 text-rose-300 text-[11px]">
                      Reason flagged: {r.reportReason}
                    </div>
                  )}
                </div>

                {/* Restaurant Owner Response if present */}
                {r.ownerResponse && (
                  <div className="p-3 bg-[#D6A34A]/5 border border-[#D6A34A]/20 rounded-xl text-xs space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#D6A34A]">
                      Restaurant Owner Response:
                    </span>
                    <p className="text-zinc-300 text-[11px]">{r.ownerResponse}</p>
                  </div>
                )}

                {/* Admin Moderation Actions */}
                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-zinc-500">
                    Review ID: <span className="font-mono text-zinc-400">{r.id}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleReportClick(r.id)}
                      disabled={processingId === r.id}
                      className={`px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                        isReported
                          ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20'
                          : 'bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10'
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>{isReported ? 'Clear Flag' : 'Flag for Review'}</span>
                    </button>

                    <button
                      onClick={() => handleDeleteClick(r.id)}
                      disabled={processingId === r.id}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 font-semibold transition cursor-pointer flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Review</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
