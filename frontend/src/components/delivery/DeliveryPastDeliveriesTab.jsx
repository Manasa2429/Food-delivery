import React, { useState, useEffect } from 'react';
import { Clock, Filter, Package, CheckCircle2, XCircle, ArrowRight, RefreshCw, Calendar, Search } from 'lucide-react';
import api from '../../api/axios';

export default function DeliveryPastDeliveriesTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [timeFilter, setTimeFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchPastDeliveries = async () => {
    setLoading(true);
    try {
      const res = await api.get('/delivery/past-deliveries', {
        params: {
          status: statusFilter,
          timeRange: timeFilter
        }
      });
      if (res.data) {
        setOrders(res.data);
      }
    } catch (e) {
      console.warn('Past deliveries fetch note:', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPastDeliveries();
  }, [statusFilter, timeFilter]);

  const filteredOrders = orders.filter((o) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const orderNum = (o.orderNumber || '').toLowerCase();
    const restName = (o.restaurantName || '').toLowerCase();
    const custName = (o.customerName || '').toLowerCase();
    return orderNum.includes(query) || restName.includes(query) || custName.includes(query);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            My Past Deliveries
          </h2>
          <p className="text-xs text-zinc-400 font-normal">
            View all your completed orders and delivery history
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPastDeliveries}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-300 font-semibold border border-white/10 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#F47B20]' : 'text-zinc-400'}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-xs">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by order or restaurant..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Time Filter */}
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 text-xs">
            {[
              { id: 'ALL', label: 'All Time' },
              { id: 'TODAY', label: 'Today' },
              { id: 'YESTERDAY', label: 'Yesterday' },
              { id: 'LAST_7_DAYS', label: 'Last 7 Days' },
              { id: 'LAST_30_DAYS', label: 'Last 30 Days' }
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setTimeFilter(btn.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  timeFilter === btn.id
                    ? 'bg-[#F47B20] text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 text-xs">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'DELIVERED', label: 'Delivered' },
              { id: 'CANCELLED', label: 'Cancelled' }
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setStatusFilter(btn.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  statusFilter === btn.id
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="p-12 rounded-2xl bg-[#141417] border border-white/10 text-center text-xs text-zinc-400">
          Loading your past deliveries...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#141417] border border-white/10 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mx-auto text-zinc-500">
            <Package className="w-7 h-7 text-zinc-500" />
          </div>
          <h3 className="text-base font-bold text-white">No deliveries found</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            You have not completed any deliveries matching these filters yet. Delivered orders will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((o) => {
            const isDelivered = o.orderStatus === 'DELIVERED';
            return (
              <div
                key={o.orderId}
                className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 hover:border-white/20 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-white">
                      {o.orderNumber}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isDelivered
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {isDelivered ? 'Delivered' : 'Cancelled'}
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      • {o.distanceKm || 2.4} km
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-zinc-200 truncate">
                    {o.restaurantName} → {o.customerName}
                  </h4>

                  <p className="text-xs text-zinc-400 truncate">
                    Drop: {o.customerAddress}
                  </p>
                </div>

                <div className="text-right flex-shrink-0 sm:pl-4 sm:border-l sm:border-white/10 w-full sm:w-auto flex sm:flex-col justify-between sm:justify-center items-center sm:items-end">
                  <span className="text-[11px] text-zinc-400">Delivery Pay</span>
                  <span className="text-base font-bold text-[#D6A34A] tabular-nums">
                    +₹{o.deliveryFeeEarned || 55.0}
                  </span>
                  <span className="text-[10px] text-zinc-500 hidden sm:block">
                    {o.paymentMethod === 'CASH_ON_DELIVERY' ? 'Cash on Delivery' : 'Online'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
