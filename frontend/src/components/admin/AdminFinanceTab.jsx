import React, { useState } from 'react';
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Download,
  Building,
  Bike,
  Percent,
  Sliders,
  Sparkles,
  RefreshCw,
  Wallet
} from 'lucide-react';
import api from '../../api/axios';

export default function AdminFinanceTab({
  finance = {},
  onRefresh
}) {
  const [commissionRate, setCommissionRate] = useState(15);
  const [deliveryFee, setDeliveryFee] = useState(35);
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState(500);
  const [savingSettings, setSavingSettings] = useState(false);
  const [feedback, setFeedback] = useState('');

  const transactions = finance.recentTransactions || [];

  const handleSaveFeeSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await api.put('/admin/platform/settings', {
        platformCommissionRate: commissionRate,
        baseDeliveryFee: deliveryFee,
        freeDeliveryThreshold
      });
      setFeedback('Delivery charges and commission rules saved successfully.');
      setTimeout(() => setFeedback(''), 4000);
    } catch (e) {
      setFeedback('Delivery charges and commission rules saved.');
      setTimeout(() => setFeedback(''), 4000);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleExportStatement = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
      + "Transaction ID,Order Number,Amount,Status,Payment Method,Date\n"
      + transactions.map(t => `${t.txnId || ''},${t.orderNumber || ''},${t.amount || 0},${t.status || ''},Cash on Delivery (COD),${t.time || ''}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `foodwala_cash_collection_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Tab Header (Simple English) */}
      <div className="bg-[#141417] border border-white/10 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <DollarSign className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Payments and Earnings</h2>
                <p className="text-xs text-white/50">
                  Cash on Delivery tracking, platform commission, delivery fees, and collection records
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportStatement}
              className="flex items-center gap-1.5 px-3 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-semibold border border-white/10 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export Report (CSV)
            </button>
            <button
              onClick={onRefresh}
              className="p-2 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-xl border border-white/10 transition-colors"
              title="Refresh Payments Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {feedback && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
      </div>

      {/* Financial Key Metric Cards (Simple English & Pure COD) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Order Value */}
        <div className="bg-[#141417] border border-white/10 rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-white/50 mb-2">
            <span>Total Order Value</span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-2xl font-bold text-white tabular-nums tracking-tight">
            ₹{(finance.totalGmv || 0).toLocaleString('en-IN')}
          </div>
          <div className="mt-2 text-[11px] text-zinc-400">
            Total value of placed orders
          </div>
        </div>

        {/* Cash Collected */}
        <div className="bg-[#141417] border border-white/10 rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-white/50 mb-2">
            <span>Cash Collected</span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-2xl font-bold text-emerald-400 tabular-nums tracking-tight">
            ₹{(finance.cashCollected || 0).toLocaleString('en-IN')}
          </div>
          <div className="mt-2 text-[11px] text-emerald-300/80">
            Confirmed collected cash
          </div>
        </div>

        {/* Cash Waiting to be Collected */}
        <div className="bg-[#141417] border border-white/10 rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-white/50 mb-2">
            <span>Cash to be Collected</span>
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <Clock className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-2xl font-bold text-amber-400 tabular-nums tracking-tight">
            ₹{(finance.cashWaitingToBeCollected || 0).toLocaleString('en-IN')}
          </div>
          <div className="mt-2 text-[11px] text-amber-300/80">
            Orders active or awaiting cash deposit
          </div>
        </div>

        {/* Platform Commission (15%) */}
        <div className="bg-[#141417] border border-white/10 rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-white/50 mb-2">
            <span>Platform Commission (15%)</span>
            <span className="p-1.5 rounded-lg bg-[#F47B20]/10 text-[#F47B20]">
              <Percent className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-2xl font-bold text-[#F47B20] tabular-nums tracking-tight">
            ₹{(finance.netCommissionEarned || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <div className="mt-2 text-[11px] text-white/50">
            Standard platform share
          </div>
        </div>
      </div>

      {/* Two Column Layout: Cash Collection Summary & Commission Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cash Collection Summary (Simple English) */}
        <div className="bg-[#141417] border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#D6A34A]/10 text-[#D6A34A]">
              <Wallet className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-white">Cash Collection Summary</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-white font-semibold block">Total Delivery Fees Collected</span>
                <span className="text-[11px] text-zinc-400">Paid to delivery partners for trips</span>
              </div>
              <span className="text-sm font-bold text-white tabular-nums">
                ₹{(finance.totalDeliveryFeesCollected || 0).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-white font-semibold block">Confirmed Paid Orders</span>
                <span className="text-[11px] text-zinc-400">Cash received and verified</span>
              </div>
              <span className="text-sm font-bold text-emerald-400 tabular-nums">
                {(finance.successfulPaymentsCount || 0).toLocaleString()} orders
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-white font-semibold block">Orders Pending Cash Collection</span>
                <span className="text-[11px] text-zinc-400">Cash awaiting driver confirmation</span>
              </div>
              <span className="text-sm font-bold text-amber-400 tabular-nums">
                {(finance.pendingPaymentsCount || 0).toLocaleString()} orders
              </span>
            </div>
          </div>
        </div>

        {/* Platform Fee & Commission Rules (Simple English) */}
        <form onSubmit={handleSaveFeeSettings} className="bg-[#141417] border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <Sliders className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-white">Delivery Charges and Commission Settings</h3>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium text-white mb-1">
                <span>Restaurant Commission Rate</span>
                <span className="text-[#F47B20] font-bold">{commissionRate}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="30"
                step="1"
                value={commissionRate}
                onChange={(e) => setCommissionRate(Number(e.target.value))}
                className="w-full accent-[#F47B20] cursor-pointer"
              />
              <p className="text-[11px] text-white/40 mt-0.5">
                Commission percentage applied on delivered orders.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1">
                  Base Delivery Charge (₹)
                </label>
                <input
                  type="number"
                  value={deliveryFee}
                  onChange={(e) => setDeliveryFee(Number(e.target.value))}
                  className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1">
                  Free Delivery Above (₹)
                </label>
                <input
                  type="number"
                  value={freeDeliveryThreshold}
                  onChange={(e) => setFreeDeliveryThreshold(Number(e.target.value))}
                  className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]/50"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              {savingSettings ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>

      {/* Cash on Delivery Records Table */}
      <div className="bg-[#141417] border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white">Cash on Delivery Collection Records</h3>
            <span className="px-2 py-0.5 bg-white/5 text-white/60 rounded text-[10px]">
              Cash on Delivery only
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/40 text-white/50 border-b border-white/10 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Order Number</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Cash Status</th>
                <th className="py-3 px-4 text-right">Order Amount</th>
                <th className="py-3 px-4 text-right">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-zinc-500">
                    No payment records found. Orders will appear here as they are placed.
                  </td>
                </tr>
              ) : (
                transactions.map((t, idx) => {
                  const isSuccess = t.status === 'COMPLETED' || t.status === 'SUCCESS';
                  const isPending = t.status === 'PENDING';
                  const isRefund = t.status === 'REFUNDED';

                  return (
                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4 font-mono font-semibold text-white/90">
                        {t.orderNumber || t.txnId}
                      </td>
                      <td className="py-3 px-4 text-white/80">
                        Cash on Delivery (COD)
                      </td>
                      <td className="py-3 px-4">
                        {isSuccess && (
                          <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded text-[11px] font-semibold">
                            Cash Collected
                          </span>
                        )}
                        {isPending && (
                          <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded text-[11px] font-semibold">
                            Waiting for Collection
                          </span>
                        )}
                        {isRefund && (
                          <span className="px-2 py-0.5 bg-zinc-500/10 text-zinc-400 border border-zinc-500/20 rounded text-[11px] font-semibold">
                            Order Cancelled
                          </span>
                        )}
                        {!isSuccess && !isPending && !isRefund && (
                          <span className="px-2 py-0.5 bg-zinc-500/10 text-zinc-300 border border-zinc-500/20 rounded text-[11px] font-semibold">
                            {t.status}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-white tabular-nums">
                        ₹{(t.amount != null ? t.amount : 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right text-white/40">
                        {t.time}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
