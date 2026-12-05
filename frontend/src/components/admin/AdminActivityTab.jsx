import React, { useState } from 'react';
import {
  Clock,
  Search,
  CheckCircle2,
  ShieldCheck,
  Store,
  Bike,
  Package,
  DollarSign,
  Tag,
  User,
  Filter,
  RefreshCw,
  Sparkles
} from 'lucide-react';

export default function AdminActivityTab({
  activityLogs = [],
  onRefresh
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const filtered = activityLogs.filter((log) => {
    // 1. Search Query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        log.action?.toLowerCase().includes(q) ||
        log.admin?.toLowerCase().includes(q) ||
        log.category?.toLowerCase().includes(q);
      if (!match) return false;
    }

    // 2. Category Filter
    if (categoryFilter !== 'ALL' && log.category !== categoryFilter) {
      return false;
    }

    return true;
  });

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'ORDERS':
        return <Package className="w-4 h-4 text-[#F47B20]" />;
      case 'RESTAURANTS':
        return <Store className="w-4 h-4 text-[#D6A34A]" />;
      case 'DELIVERY':
        return <Bike className="w-4 h-4 text-blue-400" />;
      case 'OFFERS':
        return <Tag className="w-4 h-4 text-emerald-400" />;
      case 'AUTH':
        return <User className="w-4 h-4 text-purple-400" />;
      default:
        return <ShieldCheck className="w-4 h-4 text-[#F47B20]" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="bg-[#141418] border border-white/10 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Clock className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Admin Activity & Audit Trail</h2>
              <p className="text-xs text-white/50">
                Searchable timeline log of administrative actions, approvals, and system adjustments
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-xl text-xs font-semibold border border-white/10 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            )}
            <div className="px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-zinc-300 text-xs font-semibold">
              <span>{activityLogs.length} Events Logged</span>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="mt-4 flex flex-col md:flex-row items-stretch md:items-center gap-3 pt-4 border-t border-white/5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search activity by action or administrator..."
              className="w-full pl-10 pr-4 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#F47B20]/50 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 overflow-x-auto text-xs font-medium">
            {[
              { id: 'ALL', label: `All (${activityLogs.length})` },
              { id: 'ORDERS', label: 'Orders & Cash' },
              { id: 'RESTAURANTS', label: 'Restaurants' },
              { id: 'DELIVERY', label: 'Delivery' },
              { id: 'OFFERS', label: 'Offers' },
              { id: 'AUTH', label: 'Logins' }
            ].map((cf) => (
              <button
                key={cf.id}
                onClick={() => setCategoryFilter(cf.id)}
                className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer ${
                  categoryFilter === cf.id
                    ? 'bg-[#F47B20] text-white font-semibold'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {cf.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Timeline List */}
      <div className="bg-[#141418] border border-white/10 rounded-2xl p-6">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-white/40 text-xs">
            <Clock className="w-10 h-10 mx-auto mb-2 opacity-30" />
            No audit log activities recorded in database yet.
          </div>
        ) : (
          <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/10">
            {filtered.map((log) => (
              <div key={log.id} className="relative group">
                {/* Timeline Node Point */}
                <div className="absolute -left-6 top-1 w-6 h-6 rounded-full bg-[#1A1A1F] border border-white/20 flex items-center justify-center group-hover:border-[#F47B20] transition-colors">
                  <span className="w-2 h-2 rounded-full bg-[#F47B20]" />
                </div>

                <div className="p-3.5 bg-black/30 border border-white/5 rounded-xl hover:border-white/15 transition space-y-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                    <span className="font-bold text-white tracking-tight flex items-center gap-1.5">
                      {getCategoryIcon(log.category)}
                      <span>{log.action}</span>
                    </span>

                    <span className="font-mono text-[11px] text-zinc-500">
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Recently'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                    <span>Performed by: <span className="text-white font-medium">{log.admin || 'Super Administrator'}</span></span>
                    <span>•</span>
                    <span className="px-2 py-0.5 bg-white/5 rounded text-[10px] font-mono text-zinc-400 uppercase">
                      {log.category || 'SYSTEM'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
