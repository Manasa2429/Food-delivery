import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Star,
  Clock,
  CheckCircle2,
  Award,
  ThumbsUp,
  MessageSquare,
  RefreshCw,
  XCircle,
  Calendar,
  ShieldCheck
} from 'lucide-react';
import api from '../../api/axios';

export default function DeliveryPerformanceTab() {
  const [perf, setPerf] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPerformance = async () => {
    setLoading(true);
    try {
      const [pRes, rRes] = await Promise.all([
        api.get('/delivery/performance'),
        api.get('/delivery/reviews')
      ]);
      if (pRes.data) setPerf(pRes.data);
      if (rRes.data) setReviews(rRes.data);
    } catch (e) {
      console.warn('Performance fetch note:', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, []);

  const totalDeliveries = perf?.totalDeliveries || 0;
  const rating = perf?.customerRating || 0.0;
  const onTimePercentage = perf?.onTimePercentage || 100.0;
  const requestsAccepted = perf?.requestsAccepted || 0;
  const completedToday = perf?.completedToday || 0;
  const completedWeekly = perf?.completedWeekly || 0;
  const cancelledDeliveries = perf?.cancelledDeliveries || 0;
  const avgDeliveryTime = perf?.averageDeliveryTimeMinutes || 20;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            My Performance
          </h2>
          <p className="text-xs text-zinc-400 font-normal">
            Your delivery ratings, on-time rate, and completed trips
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPerformance}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-300 font-semibold border border-white/10 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#F47B20]' : 'text-zinc-400'}`} />
          <span>Refresh Performance</span>
        </button>
      </div>

      {/* Explanatory description in simple English */}
      <div className="p-4 rounded-xl bg-[#141417] border border-white/10 text-xs text-zinc-400 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
        <p>
          Your customer rating is calculated from the reviews and star ratings given by customers upon receiving their food. Complete deliveries on time and follow delivery instructions to keep your rating high.
        </p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Total Deliveries */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400 font-medium">Total Deliveries</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {totalDeliveries}
          </div>
          <p className="text-[11px] text-zinc-500">
            Delivered orders
          </p>
        </div>

        {/* Deliveries Today */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400 font-medium">Deliveries Today</span>
            <Clock className="w-4 h-4 text-[#F47B20]" />
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {completedToday}
          </div>
          <p className="text-[11px] text-zinc-500">
            Delivered today
          </p>
        </div>

        {/* Weekly Deliveries */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400 font-medium">Weekly Deliveries</span>
            <Calendar className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {completedWeekly}
          </div>
          <p className="text-[11px] text-zinc-500">
            Last 7 days total
          </p>
        </div>

        {/* Customer Rating */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400 font-medium">Customer Rating</span>
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white tabular-nums flex items-center gap-2">
            <span>{rating > 0 ? rating.toFixed(1) : '0.0'}</span>
            <span className="text-xs text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded-md">
              ★
            </span>
          </div>
          <p className="text-[11px] text-zinc-500">
            From {perf?.totalRatingsCount || 0} reviews
          </p>
        </div>

        {/* Deliveries on Time */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400 font-medium">Deliveries on Time</span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {totalDeliveries > 0 ? `${onTimePercentage}%` : '100%'}
          </div>
          <p className="text-[11px] text-zinc-500">
            {totalDeliveries > 0 ? 'Orders delivered on time' : 'Ready for first run'}
          </p>
        </div>

        {/* Requests Accepted */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400 font-medium">Requests Accepted</span>
            <Award className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {requestsAccepted}
          </div>
          <p className="text-[11px] text-zinc-500">
            Orders accepted by you
          </p>
        </div>

        {/* Cancelled Deliveries */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400 font-medium">Cancelled Deliveries</span>
            <XCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {cancelledDeliveries}
          </div>
          <p className="text-[11px] text-zinc-500">
            Orders cancelled
          </p>
        </div>

        {/* Average Delivery Time */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400 font-medium">Avg Delivery Time</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {totalDeliveries > 0 ? `${avgDeliveryTime}m` : '—'}
          </div>
          <p className="text-[11px] text-zinc-500">
            Pickup to customer door
          </p>
        </div>
      </div>

      {/* Customer Feedback & Reviews */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#F47B20]" />
          <span>Customer Reviews</span>
        </h3>

        {loading ? (
          <p className="text-xs text-zinc-400">Loading customer reviews...</p>
        ) : reviews.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-xs text-zinc-400">
              No customer reviews yet. Reviews and feedback will appear here after customers rate your delivered orders.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {reviews.map((r) => (
              <div key={r.reviewId} className="py-3.5 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{r.customerName}</span>
                    <span className="text-[#D6A34A] font-bold">★ {r.rating}</span>
                  </div>
                  <span className="text-zinc-500 text-[11px]">{r.date}</span>
                </div>
                <p className="text-zinc-400">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
