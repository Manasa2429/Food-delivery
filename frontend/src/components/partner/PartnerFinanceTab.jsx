import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Building2,
  CheckCircle2,
  AlertCircle,
  Download,
  Calendar,
  Save,
  ShieldCheck,
  CreditCard,
  Clock,
  Receipt,
  HelpCircle,
  Wallet,
  ArrowRight
} from 'lucide-react';

export default function PartnerFinanceTab({ restaurant, stats, onRestaurantUpdated }) {
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [payoutData, setPayoutData] = useState({
    bankAccountName: restaurant?.bankAccountName || '',
    bankAccountNumber: restaurant?.bankAccountNumber || '',
    ifscCode: restaurant?.ifscCode || '',
    bankName: restaurant?.bankName || ''
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState('summary'); // 'summary', 'breakdown', 'payouts', 'bank'

  useEffect(() => {
    if (restaurant?.id) {
      setPayoutData({
        bankAccountName: restaurant.bankAccountName || '',
        bankAccountNumber: restaurant.bankAccountNumber || '',
        ifscCode: restaurant.ifscCode || '',
        bankName: restaurant.bankName || ''
      });

      api.get(`/partner/restaurants/${restaurant.id}/orders`)
        .then((res) => {
          if (res.data) setOrders(res.data);
        })
        .catch((err) => console.error('Failed to fetch finance orders:', err))
        .finally(() => setLoadingOrders(false));
    }
  }, [restaurant]);

  // Financial calculations from real database stats
  const totalGrossRevenue = Number(stats?.totalRevenue) || 0.0;
  const weeklyRevenue = Number(stats?.weeklyRevenue) || 0.0;
  const monthlyRevenue = Number(stats?.monthlyRevenue) || 0.0;
  const completedOrdersCount = Number(stats?.completedOrders) || 0;
  const cancelledOrdersCount = Number(stats?.cancelledOrders) || 0;

  // Platform Commission rate: 10% standard platform service charge
  const commissionRate = 0.10;
  const platformCommission = Math.round(totalGrossRevenue * commissionRate * 100) / 100;
  const netEarnings = Math.round((totalGrossRevenue - platformCommission) * 100) / 100;

  // Average Order Amount
  const avgOrderAmount = completedOrdersCount > 0
    ? Math.round(totalGrossRevenue / completedOrdersCount)
    : 0;

  // Calculate today's sales from orders
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayDeliveredOrders = orders.filter(
    (o) => o.orderStatus === 'DELIVERED' && new Date(o.createdAt) >= todayStart
  );
  const todaySales = todayDeliveredOrders.reduce(
    (sum, o) => sum + (o.pricing?.finalAmount || o.pricing?.itemTotal || 0),
    0
  );

  // Total customer discounts & cancelled lost amount
  const deliveredOrders = orders.filter((o) => o.orderStatus === 'DELIVERED');
  const totalDiscounts = deliveredOrders.reduce((sum, o) => sum + (o.pricing?.discount || 0), 0);
  const totalPackingFees = deliveredOrders.reduce((sum, o) => sum + (o.pricing?.packagingFee || 0), 0);
  const cancelledLostSales = orders
    .filter((o) => o.orderStatus === 'CANCELLED')
    .reduce((sum, o) => sum + (o.pricing?.finalAmount || o.pricing?.itemTotal || 0), 0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPayoutData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSavePayout = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await api.put(`/partner/restaurants/${restaurant.id}`, {
        ...restaurant,
        ...payoutData
      });
      setMessage({ type: 'success', text: 'Bank payout details were saved successfully!' });
      if (onRestaurantUpdated) {
        onRestaurantUpdated(res.data);
      }
      setTimeout(() => setMessage(null), 4000);
    } catch (err) {
      console.error('Failed to update bank details:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Could not save bank details. Please check your information.'
      });
    } finally {
      setSaving(false);
    }
  };

  // Export clean CSV financial report
  const handleExportStatement = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        'FOODWALA RESTAURANT SALES AND COD STATEMENT',
        `Generated On,${new Date().toLocaleDateString('en-IN')}`,
        `Restaurant Name,${restaurant?.name || 'Restaurant'}`,
        `Payment Model,100% Cash on Delivery (COD)`,
        '',
        'METRIC,AMOUNT (INR)',
        `Total Sales (Gross Delivered),Rs ${totalGrossRevenue.toFixed(2)}`,
        `Today's Sales,Rs ${todaySales.toFixed(2)}`,
        `Weekly Sales (Last 7 Days),Rs ${weeklyRevenue.toFixed(2)}`,
        `Monthly Sales (Last 30 Days),Rs ${monthlyRevenue.toFixed(2)}`,
        `Platform Commission (10%),Rs ${platformCommission.toFixed(2)}`,
        `Net Earnings Payable to Restaurant,Rs ${netEarnings.toFixed(2)}`,
        `Completed Orders Count,${completedOrdersCount}`,
        `Average Order Amount,Rs ${avgOrderAmount}`,
        `Cancelled Orders Count,${cancelledOrdersCount}`,
        `Lost Sales from Cancellations,Rs ${cancelledLostSales.toFixed(2)}`,
        '',
        'BANK ACCOUNT DETAILS FOR DISBURSEMENT',
        `Account Holder,${payoutData.bankAccountName || 'Not configured'}`,
        `Bank Name,${payoutData.bankName || 'Not configured'}`,
        `Account Number,${payoutData.bankAccountNumber ? '•••• ' + payoutData.bankAccountNumber.slice(-4) : 'Not configured'}`,
        `IFSC Code,${payoutData.ifscCode || 'Not configured'}`
      ].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FoodWala_Sales_Statement_${(restaurant?.name || 'restaurant').replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Real bank payout logs from database
  const payouts = restaurant?.payoutHistory || stats?.payoutHistory || [];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-[#F47B20]" />
            <span>Sales & Earnings</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Check your daily sales, Cash on Delivery collections, and bank transfers
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportStatement}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white rounded-xl text-xs font-bold hover:brightness-110 active:scale-98 transition shadow-md shadow-[#F47B20]/25 cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Download Sales Report (CSV)</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Cash on Delivery (COD) Clarification Banner */}
      <div className="p-4 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/20 rounded-xl text-emerald-400 shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              100% Cash on Delivery (COD) Payment Model
            </h4>
            <p className="text-zinc-300 mt-0.5">
              All FoodWala orders are Cash on Delivery. Delivery partners collect cash directly from customers, and your net earnings are deposited weekly into your bank account.
            </p>
          </div>
        </div>
      </div>

      {/* Primary KPI Cards (Sales Overview) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Sales */}
        <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Sales</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            ₹{totalGrossRevenue.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-zinc-400 font-medium">
            From {completedOrdersCount} completed orders
          </p>
        </div>

        {/* Today's Sales */}
        <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Today's Sales</span>
            <div className="w-9 h-9 rounded-xl bg-[#F47B20]/15 text-[#F47B20] flex items-center justify-center border border-[#F47B20]/20">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            ₹{todaySales.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            {todayDeliveredOrders.length} delivered today
          </p>
        </div>

        {/* Weekly Sales */}
        <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Last 7 Days</span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center border border-blue-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            ₹{weeklyRevenue.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-zinc-400 font-medium">
            Delivered orders in past week
          </p>
        </div>

        {/* Net Restaurant Earnings */}
        <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Net Earnings</span>
            <div className="w-9 h-9 rounded-xl bg-[#D6A34A]/15 text-[#D6A34A] flex items-center justify-center border border-[#D6A34A]/20">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#D6A34A] tabular-nums">
            ₹{netEarnings.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-[#D6A34A] font-medium">
            After 10% platform service fee
          </p>
        </div>
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        {[
          { id: 'summary', label: 'Earnings Summary' },
          { id: 'breakdown', label: 'Order Value Breakdown' },
          { id: 'payouts', label: 'Bank Payout History' },
          { id: 'bank', label: 'Bank Account Settings' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSubTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeSubTab === tab.id
                ? 'bg-[#F47B20]/15 text-[#F47B20] font-bold border border-[#F47B20]/30'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: Earnings Summary */}
      {activeSubTab === 'summary' && (
        <div className="space-y-6">
          {/* Transparent Sales & Commission Split */}
          <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
            <div>
              <h3 className="font-bold text-base text-white">
                Sales and Earnings Breakdown
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Clear view of cash collected, platform fees, and money transferred to your bank
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-1">
                <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Total COD Cash Collected</span>
                <p className="text-2xl font-bold text-white tabular-nums">₹{totalGrossRevenue.toFixed(2)}</p>
                <span className="text-[11px] text-zinc-400 block">Collected by delivery partners from diners</span>
              </div>

              <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-1">
                <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Platform Service Fee (10%)</span>
                <p className="text-2xl font-bold text-rose-400 tabular-nums">-₹{platformCommission.toFixed(2)}</p>
                <span className="text-[11px] text-zinc-400 block">FoodWala platform maintenance and dispatch</span>
              </div>

              <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-1">
                <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Net Bank Transfer</span>
                <p className="text-2xl font-bold text-[#D6A34A] tabular-nums">₹{netEarnings.toFixed(2)}</p>
                <span className="text-[11px] text-emerald-400 block font-medium">Deposited directly to your bank account</span>
              </div>
            </div>
          </div>

          {/* Secondary Order Stats: Average Order Amount, Cancellations */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#18181f]/80 border border-white/10 space-y-1">
              <span className="text-zinc-400 font-semibold uppercase tracking-wider text-[11px]">Average Order Amount</span>
              <p className="text-xl font-bold text-white tabular-nums">₹{avgOrderAmount}</p>
              <p className="text-zinc-500 text-[11px]">Average spending per delivered order</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#18181f]/80 border border-white/10 space-y-1">
              <span className="text-zinc-400 font-semibold uppercase tracking-wider text-[11px]">Completed Deliveries</span>
              <p className="text-xl font-bold text-emerald-400 tabular-nums">{completedOrdersCount} orders</p>
              <p className="text-zinc-500 text-[11px]">Delivered successfully with cash collected</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#18181f]/80 border border-white/10 space-y-1">
              <span className="text-zinc-400 font-semibold uppercase tracking-wider text-[11px]">Cancelled Orders</span>
              <p className="text-xl font-bold text-rose-400 tabular-nums">{cancelledOrdersCount} orders</p>
              <p className="text-zinc-500 text-[11px]">₹{cancelledLostSales.toFixed(2)} lost potential sales</p>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: Order Value Breakdown */}
      {activeSubTab === 'breakdown' && (
        <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
          <div>
            <h3 className="font-bold text-base text-white">
              Order Value Component Breakdown
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Detailed accounting of food prices, discounts, and net earnings
            </p>
          </div>

          <div className="divide-y divide-white/10 text-xs text-zinc-300">
            <div className="py-3 flex items-center justify-between">
              <span>Total Food Order Sales (Gross)</span>
              <strong className="text-white text-sm tabular-nums">₹{totalGrossRevenue.toFixed(2)}</strong>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span>Customer Discounts Applied</span>
              <strong className="text-emerald-400 text-sm tabular-nums">-₹{totalDiscounts.toFixed(2)}</strong>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span>Packaging Charges Collected</span>
              <strong className="text-white text-sm tabular-nums">+₹{totalPackingFees.toFixed(2)}</strong>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span>Platform Service Commission (10%)</span>
              <strong className="text-rose-400 text-sm tabular-nums">-₹{platformCommission.toFixed(2)}</strong>
            </div>
            <div className="py-3 flex items-center justify-between border-t-2 border-white/20 font-bold text-sm text-[#D6A34A]">
              <span>Net Restaurant Take-Home Amount</span>
              <span className="text-base tabular-nums">₹{netEarnings.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: Bank Payout History */}
      {activeSubTab === 'payouts' && (
        <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-white">
                Bank Payout History
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Past weekly bank transfers for Cash on Delivery collections
              </p>
            </div>
            <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              Payout Schedule: Every Monday
            </span>
          </div>

          <div className="divide-y divide-white/10">
            {payouts && payouts.length > 0 ? (
              payouts.map((pay) => (
                <div key={pay.id || pay._id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{pay.id || pay.payoutId}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        {pay.status || 'Deposited in Bank'}
                      </span>
                    </div>
                    <p className="text-zinc-400">
                      Period: {pay.period || 'Weekly Settlement'} {pay.bankRef ? `• Bank Ref: ${pay.bankRef}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-6 sm:text-right">
                    <div>
                      <span className="text-[10px] text-zinc-500 uppercase block font-semibold">COD Collected</span>
                      <span className="text-zinc-300 font-bold tabular-nums">
                        ₹{Number(pay.codCollected || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-500 uppercase block font-semibold">Fee (10%)</span>
                      <span className="text-rose-400 font-bold tabular-nums">
                        -₹{Number(pay.commission || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-500 uppercase block font-semibold">Transferred</span>
                      <span className="text-[#D6A34A] font-bold text-sm tabular-nums">
                        ₹{Number(pay.netDeposited || pay.amount || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-zinc-400 space-y-2">
                <Receipt className="w-10 h-10 mx-auto text-zinc-600" />
                <p className="text-sm font-semibold text-zinc-300">No bank payout records yet</p>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                  Weekly bank transfers for Cash on Delivery collections will appear here after Monday settlement.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: Bank Account Settings */}
      {activeSubTab === 'bank' && (
        <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
            <div className="w-8 h-8 rounded-lg bg-[#D6A34A]/15 text-[#D6A34A] flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                Restaurant Bank Account Details
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Enter your verified bank account information where weekly COD earnings will be deposited.
              </p>
            </div>
          </div>

          <form onSubmit={handleSavePayout} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Account Holder Name */}
              <div className="space-y-1">
                <label className="block font-semibold text-zinc-300">
                  Account Holder Name *
                </label>
                <input
                  type="text"
                  required
                  name="bankAccountName"
                  value={payoutData.bankAccountName}
                  onChange={handleChange}
                  placeholder="e.g. Ramesh Kumar Kitchen"
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
                />
              </div>

              {/* Bank Name */}
              <div className="space-y-1">
                <label className="block font-semibold text-zinc-300">
                  Bank Name *
                </label>
                <input
                  type="text"
                  required
                  name="bankName"
                  value={payoutData.bankName}
                  onChange={handleChange}
                  placeholder="e.g. State Bank of India, HDFC Bank"
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
                />
              </div>

              {/* Account Number */}
              <div className="space-y-1">
                <label className="block font-semibold text-zinc-300">
                  Bank Account Number *
                </label>
                <input
                  type="text"
                  required
                  name="bankAccountNumber"
                  value={payoutData.bankAccountNumber}
                  onChange={handleChange}
                  placeholder="e.g. 50100234567890"
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white tabular-nums placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
                />
              </div>

              {/* IFSC Code */}
              <div className="space-y-1">
                <label className="block font-semibold text-zinc-300">
                  Bank IFSC Code *
                </label>
                <input
                  type="text"
                  required
                  name="ifscCode"
                  value={payoutData.ifscCode}
                  onChange={handleChange}
                  placeholder="e.g. SBIN0001234"
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white uppercase placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Bank details are encrypted and used strictly for automated weekly earnings deposits
              </span>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-98 text-white text-xs font-bold rounded-xl shadow-md shadow-[#F47B20]/25 transition cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Bank Details'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
