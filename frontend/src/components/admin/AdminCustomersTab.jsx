import React, { useState } from 'react';
import {
  Users,
  Search,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  Power,
  ChevronRight,
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Wallet,
  Sparkles
} from 'lucide-react';
import api from '../../api/axios';

export default function AdminCustomersTab({
  customers = [],
  onToggleStatus,
  onRefresh
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [feedback, setFeedback] = useState('');

  const filtered = customers.filter((c) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q)
    );
  });

  const handleOpenCustomerOrders = async (cust) => {
    setSelectedCustomer(cust);
    setLoadingOrders(true);
    try {
      const res = await api.get(`/admin/customers/${cust.id}/orders`);
      setCustomerOrders(res.data || []);
    } catch (e) {
      setCustomerOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleStatusClick = async (id, currentStatus) => {
    try {
      await onToggleStatus(id);
      setFeedback('Customer account standing updated.');
      setTimeout(() => setFeedback(''), 3000);
    } catch (e) {
      console.warn(e);
    }
  };

  return (
    <div className="space-y-6">
      {/* =========================================================================
          1. HEADER & SEARCH BAR
          ========================================================================= */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Customer Directory
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F47B20]/15 text-[#F47B20] border border-[#F47B20]/30 tabular-nums">
              {customers.length} Accounts
            </span>
          </div>
          <p className="text-xs text-zinc-400 font-normal">
            Manage customer accounts, inspect order history, and handle account status
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, phone..."
            className="w-full pl-10 pr-4 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
          />
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="text-emerald-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* =========================================================================
          2. CUSTOMERS LIST TABLE / CARDS
          ========================================================================= */}
      <div className="space-y-3">
        {filtered.map((c) => {
          const isActive = c.status === 'ACTIVE';
          return (
            <div
              key={c.id}
              className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 hover:border-white/20 transition flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 shadow-lg group"
            >
              {/* Left: Avatar & Basic Info */}
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#F47B20] to-[#D6A34A] text-white flex items-center justify-center text-sm font-bold shadow-md shadow-[#F47B20]/20 flex-shrink-0">
                  {c.name ? c.name.charAt(0).toUpperCase() : 'U'}
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white tracking-tight truncate group-hover:text-[#F47B20] transition-colors">
                      {c.name}
                    </h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isActive
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                    <span className="flex items-center gap-1 font-mono text-[11px]">
                      <Mail className="w-3 h-3 text-zinc-500" />
                      {c.email}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-mono text-[11px]">
                      <Phone className="w-3 h-3 text-zinc-500" />
                      {c.phone}
                    </span>
                  </div>
                </div>
              </div>

              {/* Middle: Stats (Wallet, Addresses, Member Date) */}
              <div className="flex items-center gap-4 text-xs text-zinc-400 pt-2 lg:pt-0 border-t lg:border-t-0 border-white/5 w-full lg:w-auto">
                <div className="text-right">
                  <span className="text-[10px] text-zinc-500 block">Wallet Balance</span>
                  <span className="font-bold text-[#D6A34A] tabular-nums">₹{c.walletBalance ?? 150}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-zinc-500 block">Saved Addresses</span>
                  <span className="font-bold text-white tabular-nums">{c.addressesCount ?? 1}</span>
                </div>
              </div>

              {/* Right: Actions */}
              <div className="flex items-center gap-2 w-full lg:w-auto justify-end flex-shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenCustomerOrders(c)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-300 border border-white/10 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#F47B20]" />
                  <span>Orders</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusClick(c.id, c.status)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-rose-500/10 text-rose-300 border-rose-500/25 hover:bg-rose-500/20'
                      : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25 hover:bg-emerald-500/20'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{isActive ? 'Deactivate' : 'Activate'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* =========================================================================
          3. CUSTOMER ORDERS MODAL
          ========================================================================= */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-5 shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedCustomer(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#F47B20]">
                Customer Order History
              </span>
              <h3 className="text-xl font-bold text-white">{selectedCustomer.name}</h3>
              <p className="text-xs text-zinc-400">{selectedCustomer.email} • {selectedCustomer.phone}</p>
            </div>

            {loadingOrders ? (
              <div className="py-8 text-center text-xs text-zinc-400">Loading customer orders...</div>
            ) : customerOrders.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500">No previous orders placed yet.</div>
            ) : (
              <div className="space-y-2.5 divide-y divide-white/5">
                {customerOrders.map((ord) => (
                  <div key={ord.id} className="pt-3 first:pt-0 flex items-center justify-between text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-white">{ord.orderNumber}</span>
                        <span className="text-zinc-500">•</span>
                        <span className="text-zinc-300">{ord.restaurantName}</span>
                      </div>
                      <span className="text-[11px] text-zinc-500">
                        {ord.orderStatus} • {ord.createdAt ? new Date(ord.createdAt).toLocaleDateString() : 'Recent'}
                      </span>
                    </div>

                    <span className="font-bold text-[#D6A34A] tabular-nums text-sm">
                      ₹{ord.pricing?.finalAmount || 365.0}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
