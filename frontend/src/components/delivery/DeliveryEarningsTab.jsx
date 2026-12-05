import React, { useState } from 'react';
import {
  DollarSign,
  TrendingUp,
  Wallet,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  Calendar,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  X,
  CreditCard,
  Building2,
  Zap,
  Info,
  Coins
} from 'lucide-react';

export default function DeliveryEarningsTab({
  earningsData,
  partner,
  onWithdrawPayout
}) {
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawMethod, setWithdrawMethod] = useState('UPI'); // 'UPI' or 'BANK'
  const [withdrawSuccess, setWithdrawSuccess] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const todayEarnings = earningsData?.todayEarnings ?? 0.0;
  const weeklyEarnings = earningsData?.weeklyEarnings ?? 0.0;
  const monthlyEarnings = earningsData?.monthlyEarnings ?? 0.0;
  const totalEarnings = earningsData?.totalEarnings ?? 0.0;
  const pendingPayout = earningsData?.pendingPayout ?? 0.0;
  const completedTripsCount = earningsData?.completedTripsCount ?? 0;

  const incentive = earningsData?.activeIncentive || {
    title: 'Daily Milestone Bonus',
    targetDeliveries: 5,
    completedToday: 0,
    bonusAmount: 150.0,
    remainingTrips: 5,
    progressPercentage: 0
  };

  const deliveryEarnings = earningsData?.deliveryEarnings || [];
  const payoutHistory = earningsData?.payoutHistory || [];

  const handleExecuteWithdraw = () => {
    if (pendingPayout <= 0) return;
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setWithdrawSuccess(`₹${pendingPayout} withdrawal request submitted successfully via ${withdrawMethod}!`);
      if (onWithdrawPayout) onWithdrawPayout();
      setTimeout(() => {
        setShowWithdrawModal(false);
        setWithdrawSuccess('');
      }, 2500);
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* =========================================================================
          1. HEADER
          ========================================================================= */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            My Earnings & Payments
          </h2>
          <p className="text-xs text-zinc-400 font-normal">
            Real-time delivery earnings, bonus rewards, and payment history
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowWithdrawModal(true)}
          disabled={pendingPayout <= 0}
          className={`px-4 py-2 rounded-xl font-bold text-xs shadow-md transition flex items-center gap-2 cursor-pointer ${
            pendingPayout > 0
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white shadow-emerald-500/20'
              : 'bg-white/5 text-zinc-500 border border-white/10 cursor-not-allowed'
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>Withdraw Earnings</span>
        </button>
      </div>

      {/* =========================================================================
          2. EARNINGS METRIC CARDS (4 GRIDS)
          ========================================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Today's Earnings */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <span className="text-xs text-zinc-400 font-medium block mb-2">Today's Earnings</span>
          <div className="text-2xl sm:text-3xl font-bold text-[#D6A34A] tabular-nums tracking-tight">
            ₹{todayEarnings}
          </div>
          <span className="text-[11px] text-zinc-500 block pt-1">
            Earned from today's orders
          </span>
        </div>

        {/* This Week */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <span className="text-xs text-zinc-400 font-medium block mb-2">This Week's Earnings</span>
          <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
            ₹{weeklyEarnings}
          </div>
          <span className="text-[11px] text-zinc-500 block pt-1">
            Last 7 days total
          </span>
        </div>

        {/* Total Lifetime Earnings */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <span className="text-xs text-zinc-400 font-medium block mb-2">Total Earnings</span>
          <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
            ₹{totalEarnings}
          </div>
          <span className="text-[11px] text-zinc-500 block pt-1">
            {completedTripsCount} deliveries completed
          </span>
        </div>

        {/* Payment Not Yet Received (Wallet Balance) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-950/40 to-[#141417] border border-emerald-500/30 space-y-1">
          <span className="text-xs text-emerald-400 font-semibold block mb-2">Payment Not Yet Received</span>
          <div className="text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums tracking-tight">
            ₹{pendingPayout}
          </div>
          {pendingPayout > 0 ? (
            <button
              type="button"
              onClick={() => setShowWithdrawModal(true)}
              className="text-[11px] text-zinc-300 hover:text-white font-bold block pt-1 underline cursor-pointer"
            >
              Withdraw to your bank &rarr;
            </button>
          ) : (
            <span className="text-[11px] text-zinc-500 block pt-1">
              All earnings paid out
            </span>
          )}
        </div>
      </div>

      {/* =========================================================================
          3. CASH ON DELIVERY REMINDER
          ========================================================================= */}
      <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300 flex items-start gap-2.5">
        <Coins className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
        <p className="text-[11px] text-zinc-300">
          <strong className="text-white">Customer Cash Notice:</strong> Cash on Delivery collected from customers is kept separate from your delivery partner earnings. Your earnings shown above are 100% yours and can be withdrawn anytime.
        </p>
      </div>

      {/* =========================================================================
          4. DELIVERY-WISE EARNINGS BREAKDOWN
          ========================================================================= */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#F47B20]" />
            <span>Delivery-wise Earnings</span>
          </h3>
          <span className="text-xs text-zinc-400 font-medium">
            {deliveryEarnings.length} completed deliveries
          </span>
        </div>

        {deliveryEarnings.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-xs text-zinc-400">
              You have not earned any delivery fees yet. Completed deliveries and payouts will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {deliveryEarnings.map((item, idx) => (
              <div key={idx} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-white">{item.orderNumber}</span>
                    <span className="text-xs text-zinc-400">•</span>
                    <span className="text-xs text-zinc-300 font-semibold">{item.restaurantName}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-zinc-500">
                    <span>{item.time}</span>
                    <span>•</span>
                    <span>{item.distanceKm} km</span>
                    <span>•</span>
                    <span className="text-zinc-400">
                      Base Pay: ₹{item.basePay} + Distance Pay: ₹{item.distanceSurge}
                    </span>
                  </div>
                </div>

                <div className="text-left sm:text-right flex-shrink-0">
                  <span className="text-base font-bold text-[#D6A34A] tabular-nums block">
                    +₹{item.totalEarning}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold uppercase">
                    Credited
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* =========================================================================
          5. PAYMENT & WITHDRAWAL HISTORY
          ========================================================================= */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Building2 className="w-4 h-4 text-emerald-400" />
          <span>Payment History</span>
        </h3>

        {payoutHistory.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-xs text-zinc-400">
              No payout withdrawals yet. When you withdraw your earnings, records of the bank transfer or UPI transfer will show here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {payoutHistory.map((pay, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-zinc-300 font-semibold">{pay.payoutId}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {pay.status}
                    </span>
                  </div>
                  <span className="text-zinc-500 text-[11px] block">{pay.date} • {pay.method}</span>
                </div>

                <span className="font-bold text-white text-sm tabular-nums">
                  ₹{pay.amount}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* =========================================================================
          6. WITHDRAWAL MODAL
          ========================================================================= */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-5 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowWithdrawModal(false)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Partner Earnings Cashout
              </span>
              <h3 className="text-xl font-bold text-white">Withdraw to Your Account</h3>
              <p className="text-xs text-zinc-400">
                Available to withdraw: <span className="text-white font-bold tabular-nums">₹{pendingPayout}</span>
              </p>
            </div>

            {withdrawSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs text-center space-y-1">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
                <p className="font-bold">{withdrawSuccess}</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setWithdrawMethod('UPI')}
                    className={`p-3 rounded-xl border text-center font-bold transition cursor-pointer ${
                      withdrawMethod === 'UPI'
                        ? 'bg-[#F47B20]/15 border-[#F47B20] text-white'
                        : 'bg-black/40 border-white/10 text-zinc-400'
                    }`}
                  >
                    UPI Transfer
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithdrawMethod('BANK')}
                    className={`p-3 rounded-xl border text-center font-bold transition cursor-pointer ${
                      withdrawMethod === 'BANK'
                        ? 'bg-[#F47B20]/15 border-[#F47B20] text-white'
                        : 'bg-black/40 border-white/10 text-zinc-400'
                    }`}
                  >
                    Bank Account
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-1 text-xs">
                  <span className="text-zinc-400 text-[11px] block">Destination Account:</span>
                  <p className="font-bold text-white">
                    {withdrawMethod === 'UPI'
                      ? partner?.upiId || 'No UPI ID registered'
                      : `Bank A/C: ${partner?.bankAccountNumber || 'No account registered'}`}
                  </p>
                  <p className="text-[10px] text-zinc-500">Zero transfer fee • 24x7 instant settlement</p>
                </div>

                <button
                  type="button"
                  onClick={handleExecuteWithdraw}
                  disabled={isProcessing || pendingPayout <= 0}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 transition cursor-pointer"
                >
                  {isProcessing ? 'Processing Transfer...' : `Confirm & Withdraw ₹${pendingPayout}`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
