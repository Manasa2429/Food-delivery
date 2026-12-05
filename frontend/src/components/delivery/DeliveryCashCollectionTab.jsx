import React, { useState, useEffect } from 'react';
import { Coins, CheckCircle2, AlertCircle, RefreshCw, Phone, User, Store, ShieldCheck } from 'lucide-react';
import api from '../../api/axios';

export default function DeliveryCashCollectionTab() {
  const [data, setData] = useState({ totalCashCollected: 0.0, pendingCashToCollect: 0.0, orders: [] });
  const [loading, setLoading] = useState(true);
  const [confirmingId, setConfirmingId] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchCodData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/delivery/cod-orders');
      if (res.data) {
        setData(res.data);
      }
    } catch (e) {
      console.warn('COD fetch note:', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCodData();
  }, []);

  const handleConfirmCash = async (orderId) => {
    setConfirmingId(orderId);
    setSuccessMsg('');
    try {
      const res = await api.post(`/delivery/orders/${orderId}/collect-cash`);
      setSuccessMsg(res.data?.message || 'Cash collected successfully!');
      fetchCodData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e) {
      console.error('Failed to confirm cash:', e);
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Cash to Collect
          </h2>
          <p className="text-xs text-zinc-400 font-normal">
            Cash on Delivery orders and payment confirmation
          </p>
        </div>

        <button
          type="button"
          onClick={fetchCodData}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-300 font-semibold border border-white/10 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#F47B20]' : 'text-zinc-400'}`} />
          <span>Refresh Cash List</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <span className="text-xs text-zinc-400 font-medium">Pending Cash to Collect</span>
          <p className="text-2xl sm:text-3xl font-bold text-amber-400 tabular-nums">
            ₹{data.pendingCashToCollect || 0.0}
          </p>
          <p className="text-[11px] text-zinc-500">
            Cash you need to collect from customers upon delivery
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
          <span className="text-xs text-zinc-400 font-medium">Total Cash Collected</span>
          <p className="text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums">
            ₹{data.totalCashCollected || 0.0}
          </p>
          <p className="text-[11px] text-zinc-500">
            Total customer cash received and verified
          </p>
        </div>
      </div>

      {/* Important Notice */}
      <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-semibold text-white">Important reminder:</p>
          <p className="text-zinc-400">
            Customer cash collected belongs to the restaurant and platform. It is kept completely separate from your delivery partner earnings.
          </p>
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="p-12 rounded-2xl bg-[#141417] border border-white/10 text-center text-xs text-zinc-400">
          Loading cash orders...
        </div>
      ) : data.orders.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#141417] border border-white/10 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mx-auto text-zinc-500">
            <Coins className="w-7 h-7 text-zinc-500" />
          </div>
          <h3 className="text-base font-bold text-white">No cash orders to collect</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            You do not have any pending or completed Cash on Delivery orders right now.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.orders.map((o) => {
            return (
              <div
                key={o.orderId}
                className="p-5 rounded-2xl bg-[#141417] border border-white/10 hover:border-white/20 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-white">
                      {o.orderNumber}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        o.isCollected
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {o.isCollected ? 'Cash Collected' : 'Collection Pending'}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-zinc-200">
                    {o.customerName} • <span className="text-xs text-zinc-400">{o.customerPhone || 'Contact masked'}</span>
                  </h4>

                  <p className="text-xs text-zinc-400">
                    Pickup: {o.restaurantName}
                  </p>
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-right">
                    <span className="text-[11px] text-zinc-400 block">Amount to Collect</span>
                    <span className="text-lg font-bold text-white tabular-nums">
                      ₹{o.amountToCollect}
                    </span>
                  </div>

                  {!o.isCollected && (
                    <button
                      type="button"
                      onClick={() => handleConfirmCash(o.orderId)}
                      disabled={confirmingId === o.orderId}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-xs hover:brightness-110 transition cursor-pointer"
                    >
                      {confirmingId === o.orderId ? 'Confirming...' : 'Confirm Cash'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
