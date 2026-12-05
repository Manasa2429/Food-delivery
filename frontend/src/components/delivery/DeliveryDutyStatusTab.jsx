import React from 'react';
import { Power, Clock } from 'lucide-react';

export default function DeliveryDutyStatusTab({ partner, stats, onToggleDuty, togglingDuty }) {
  const isOnline = Boolean(partner?.isOnline);
  const workingMinutes = stats?.workingMinutesToday || 0;
  const hours = Math.floor(workingMinutes / 60);
  const mins = workingMinutes % 60;
  const workingTimeStr = `${hours}h ${mins}m`;

  const getWorkStatusLabel = () => {
    if (!isOnline) return 'Offline';
    if (partner?.dutyStatus === 'ON_TRIP') return 'On a Delivery';
    return 'Ready for Orders';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-white/10">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Online / Offline
        </h2>
        <p className="text-xs text-zinc-400 font-normal">
          Turn your work online or offline and see your work summary for today
        </p>
      </div>

      {/* Main Duty Control Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#141417] border border-white/10 text-center space-y-6 shadow-xl">
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="relative">
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center ring-8 transition-colors ${
                isOnline
                  ? 'bg-emerald-500/20 text-emerald-400 ring-emerald-500/10'
                  : 'bg-zinc-800 text-zinc-500 ring-white/5'
              }`}
            >
              <Power className="w-10 h-10" />
            </div>
            {isOnline && (
              <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-25" />
            )}
          </div>

          <div className="space-y-1">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                isOnline
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-zinc-800 text-zinc-400 border border-white/10'
              }`}
            >
              {isOnline ? 'You Are Online' : 'You Are Offline'}
            </span>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              {isOnline
                ? 'Your location is active and you are ready to receive new delivery requests nearby.'
                : 'You are currently offline. Tap Go Online below to start accepting delivery orders and earning.'}
            </p>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={onToggleDuty}
            disabled={togglingDuty}
            className={`px-8 py-3.5 rounded-2xl font-bold text-sm shadow-xl transition cursor-pointer ${
              isOnline
                ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25'
                : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-emerald-500/20 hover:brightness-110'
            }`}
          >
            {togglingDuty
              ? 'Updating Status...'
              : isOnline
              ? 'Go Offline (Take a Break)'
              : 'Go Online (Start Working)'}
          </button>
        </div>
      </div>

      {/* Today's Work Summary Cards */}
      <div className="space-y-2">
        <h3 className="text-sm font-bold text-white">Today's Work Summary</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
            <span className="text-[11px] text-zinc-400 font-medium">Time Worked Today</span>
            <p className="text-lg font-bold text-white tabular-nums">
              {isOnline ? workingTimeStr : '0h 0m'}
            </p>
            <span className="text-[10px] text-zinc-500">Today's timer</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
            <span className="text-[11px] text-zinc-400 font-medium">Distance Travelled</span>
            <p className="text-lg font-bold text-white tabular-nums">
              {stats?.totalKmTraveled || 0.0} km
            </p>
            <span className="text-[10px] text-zinc-500">Calculated from deliveries</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
            <span className="text-[11px] text-zinc-400 font-medium">Delivered Orders</span>
            <p className="text-lg font-bold text-emerald-400 tabular-nums">
              {stats?.todayDeliveriesCount || 0}
            </p>
            <span className="text-[10px] text-zinc-500">Delivered today</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#141417] border border-white/10 space-y-1">
            <span className="text-[11px] text-zinc-400 font-medium">Work Status</span>
            <p className="text-lg font-bold text-[#D6A34A] truncate">
              {getWorkStatusLabel()}
            </p>
            <span className="text-[10px] text-zinc-500">Current work status</span>
          </div>
        </div>
      </div>

      {/* Helpful Tip */}
      <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-zinc-400 flex items-start gap-2.5">
        <Clock className="w-4 h-4 text-[#F47B20] flex-shrink-0 mt-0.5" />
        <p>
          <strong className="text-white">Best Working Hours:</strong> Stay online during lunch (12:00 PM – 3:00 PM) and dinner (7:00 PM – 10:30 PM) to receive the highest number of nearby delivery requests.
        </p>
      </div>
    </div>
  );
}
