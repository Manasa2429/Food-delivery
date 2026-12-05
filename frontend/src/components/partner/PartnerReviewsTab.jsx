import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import {
  Star,
  MessageSquare,
  CornerDownRight,
  Send,
  Calendar,
  User,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  ThumbsUp,
  Filter,
  Sparkles,
  X,
  Flag,
  ShieldAlert
} from 'lucide-react';

export default function PartnerReviewsTab({ restaurant, restaurantId }) {
  const activeRestaurantId = restaurant?.id || restaurantId;
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState('ALL');
  const [replyingReviewId, setReplyingReviewId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [reportingId, setReportingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const fetchReviews = async () => {
    if (!activeRestaurantId) return;
    try {
      setLoading(true);
      const res = await api.get(`/partner/restaurants/${activeRestaurantId}/reviews`);
      setReviews(res.data || []);
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeRestaurantId) {
      fetchReviews();
    }
  }, [activeRestaurantId]);

  const handleSendReply = async (reviewId) => {
    if (!replyText.trim()) return;
    setSubmittingReply(true);
    setStatusMsg(null);

    try {
      const res = await api.post(`/partner/restaurants/${activeRestaurantId}/reviews/${reviewId}/respond`, {
        response: replyText.trim()
      });

      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? res.data : r))
      );
      setReplyingReviewId(null);
      setReplyText('');
      setStatusMsg({ type: 'success', text: 'Your response was published to the diner!' });
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err) {
      console.error('Failed to respond to review:', err);
      setStatusMsg({ type: 'error', text: 'Could not send response. Please try again.' });
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleReportReview = async (reviewId) => {
    if (!window.confirm('Do you want to report this review to FoodWala administrators for investigation?')) {
      return;
    }

    setReportingId(reviewId);
    try {
      await api.post(`/partner/restaurants/${activeRestaurantId}/reviews/${reviewId}/report`);
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, reported: true } : r))
      );
      setStatusMsg({ type: 'success', text: 'Review reported to FoodWala administrators for investigation.' });
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err) {
      console.error('Failed to report review:', err);
      setStatusMsg({ type: 'error', text: 'Could not report review. Please try again.' });
    } finally {
      setReportingId(null);
    }
  };

  // Calculations
  const totalCount = reviews.length;
  const avgRating = totalCount > 0
    ? (reviews.reduce((sum, r) => sum + (r.rating || 5), 0) / totalCount).toFixed(1)
    : '0.0';

  const starCounts = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => Math.round(r.rating) === stars).length;
    const percentage = totalCount > 0 ? (count / totalCount) * 100 : 0;
    return { stars, count, percentage };
  });

  const filteredReviews = reviews.filter((r) => {
    if (filterRating === 'ALL') return true;
    if (filterRating === 'UNANSWERED') return !r.ownerResponse;
    if (filterRating === 'POSITIVE') return (r.rating || 5) >= 4;
    if (filterRating === 'CRITICAL') return (r.rating || 5) <= 2;
    return Math.round(r.rating) === parseInt(filterRating, 10);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-[#F47B20] fill-[#F47B20]" />
            <span>Customer Reviews</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Read diner comments, reply to feedback, and report inappropriate ratings
          </p>
        </div>

        <span className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-zinc-300 text-xs font-semibold">
          {totalCount} Total Reviews
        </span>
      </div>

      {/* Status Message */}
      {statusMsg && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Ratings Overview Card */}
      <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          {/* Average Rating Score */}
          <div className="flex flex-col items-center justify-center p-6 bg-white/5 rounded-2xl border border-white/5 text-center">
            <span className="text-5xl font-bold text-[#D6A34A] flex items-center gap-2 tabular-nums">
              {avgRating} <Star className="w-8 h-8 fill-[#D6A34A] text-[#D6A34A]" />
            </span>
            <p className="text-xs font-bold text-white mt-2">
              Overall Restaurant Rating
            </p>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Based on {totalCount} authentic customer reviews
            </p>
          </div>

          {/* Star Distribution Breakdown */}
          <div className="lg:col-span-2 space-y-2">
            {starCounts.map((sc) => (
              <div key={sc.stars} className="flex items-center gap-3 text-xs">
                <span className="font-semibold w-12 text-zinc-300 flex items-center gap-1">
                  {sc.stars} <Star className="w-3.5 h-3.5 fill-[#D6A34A] text-[#D6A34A]" />
                </span>
                <div className="flex-1 h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                  <div
                    className="h-full bg-gradient-to-r from-[#D6A34A] to-[#F47B20] rounded-full transition-all duration-500"
                    style={{ width: `${sc.percentage}%` }}
                  />
                </div>
                <span className="w-12 text-right font-medium text-zinc-400 tabular-nums">
                  {sc.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'ALL', label: 'All Reviews' },
            { id: 'POSITIVE', label: 'Positive (4★ - 5★)' },
            { id: 'UNANSWERED', label: 'Waiting for Reply' },
            { id: 'CRITICAL', label: 'Critical (≤2★)' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterRating(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                filterRating === tab.id
                  ? 'bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white shadow-md shadow-[#F47B20]/20 font-bold'
                  : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs font-medium text-zinc-400 tabular-nums">
          Showing {filteredReviews.length} reviews
        </span>
      </div>

      {/* Reviews Stream */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-xs text-zinc-500 gap-2">
          <div className="w-5 h-5 border-2 border-[#F47B20] border-t-transparent rounded-full animate-spin" />
          <span>Loading customer reviews...</span>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="bg-[#18181f]/80 rounded-2xl p-12 text-center border border-white/10 shadow-lg space-y-2">
          <MessageSquare className="w-10 h-10 mx-auto text-zinc-600 mb-2" />
          <h4 className="text-sm font-bold text-white">No reviews match the current filter</h4>
          <p className="text-xs text-zinc-400">When diners leave ratings and comments, they will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((rev) => {
            const hasResponse = !!rev.ownerResponse;
            const isReplying = replyingReviewId === rev.id;

            return (
              <div
                key={rev.id}
                className="bg-[#18181f]/90 rounded-2xl p-5 sm:p-6 border border-white/10 shadow-lg space-y-3.5"
              >
                {/* Header: User, Rating & Timestamp */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#F47B20] to-[#D6A34A] text-white font-bold flex items-center justify-center text-xs shadow-sm">
                      {rev.customerName ? rev.customerName.charAt(0).toUpperCase() : 'D'}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        {rev.customerName || rev.userName || 'Verified Diner'}
                        {rev.orderId && (
                          <span className="text-[10px] font-semibold tabular-nums px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400">
                            #{rev.orderId.substring(rev.orderId.length - 6)}
                          </span>
                        )}
                      </h4>
                      <p className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3 text-zinc-500" />
                        {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        }) : 'Recently'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Stars Pill */}
                    <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= (rev.rating || 5)
                              ? 'fill-[#D6A34A] text-[#D6A34A]'
                              : 'text-zinc-600'
                          }`}
                        />
                      ))}
                      <span className="text-xs font-bold text-[#D6A34A] ml-1 tabular-nums">
                        {rev.rating || 5}.0
                      </span>
                    </div>

                    {/* Report Review Button */}
                    {rev.reported ? (
                      <span className="px-2 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[10px] font-bold rounded-lg flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3" /> Reported
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={reportingId === rev.id}
                        onClick={() => handleReportReview(rev.id)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-rose-400 transition cursor-pointer"
                        title="Report inappropriate review"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Review Body */}
                {rev.comment && (
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    "{rev.comment}"
                  </p>
                )}

                {/* Uploaded Food Photos */}
                {(rev.foodPhotos || rev.foodImages) && (rev.foodPhotos || rev.foodImages).length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1">
                      <ImageIcon className="w-3.5 h-3.5 text-[#F47B20]" /> Customer Photos:
                    </p>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {(rev.foodPhotos || rev.foodImages).map((imgUrl, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setSelectedPhoto(imgUrl)}
                          className="w-16 h-16 rounded-xl overflow-hidden border border-white/10 hover:border-[#F47B20] transition shrink-0 cursor-pointer"
                        >
                          <img
                            src={imgUrl}
                            alt="Customer food"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Owner Response Section */}
                {hasResponse ? (
                  <div className="mt-3 p-4 bg-white/5 border border-white/10 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <CornerDownRight className="w-3.5 h-3.5 text-[#F47B20]" />
                        <span className="text-xs font-bold text-white">
                          Kitchen Response from {restaurant?.name || 'Chef'}:
                        </span>
                      </div>
                      {rev.ownerResponseAt && (
                        <span className="text-[10px] text-zinc-400">
                          {new Date(rev.ownerResponseAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short'
                          })}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-300 pl-5">
                      "{rev.ownerResponse}"
                    </p>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-white/5">
                    {isReplying ? (
                      <div className="space-y-2 mt-2">
                        <textarea
                          rows={2}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write a polite, professional reply to this diner..."
                          className="w-full p-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingReviewId(null);
                              setReplyText('');
                            }}
                            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white transition cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={submittingReply || !replyText.trim()}
                            onClick={() => handleSendReply(rev.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-98 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
                          >
                            <Send className="w-3 h-3" />
                            <span>{submittingReply ? 'Sending...' : 'Publish Response'}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingReviewId(rev.id);
                          setReplyText('');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6A34A] hover:text-[#F47B20] transition cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Reply to this review</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Photo Lightbox Modal */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="relative max-w-2xl max-h-[85vh] rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-3 right-3 p-2 bg-black/60 rounded-full text-white hover:bg-black/90 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={selectedPhoto} alt="Customer upload preview" className="w-full h-full object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
