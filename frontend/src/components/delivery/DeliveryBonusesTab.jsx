import React from 'react';
import { Flame, Award, CheckCircle2 } from 'lucide-react';

export default function DeliveryBonusesTab({ stats, earningsData }) {
  const completedToday = stats?.todayDeliveriesCount || 0;
  const target = earningsData?.activeIncentive?.targetDeliveries || 5;
  const bonusAmount = earningsData?.activeIncentive?.bonusAmount || 150.0;
  const remaining = Math.max(0, target - completedToday);
  const progress = Math.min(100, Math.round((completedToday / target) * 100));
  const isUnlocked = completedToday >= target;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-white/10">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Bonuses & Rewards
        </h2>
        <p className="text-xs text-zinc-400 font-normal">
          Complete your daily delivery targets to earn extra money
        </p>
      </div>

      {/* Active Daily Bonus Card */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-[#F47B20]/30 space-y-5 relative overflow-hidden shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F47B20]/15 text-[#F47B20] border border-[#F47B20]/30 flex items-center gap-1">
                <Flame className="w-3 h-3 text-[#F47B20]" />
                Today's Extra Bonus
              </span>
              <span className="text-xs text-[#D6A34A] font-bold">
                +₹{bonusAmount} Extra
              </span>
            </div>
            <h3 className="text-lg font-bold text-white">
              Daily Target Bonus
            </h3>
            <p className="text-xs text-zinc-400">
              Complete {target} deliveries today to unlock your ₹{bonusAmount} extra bonus reward.
            </p>
          </div>

          <div className="text-right flex-shrink-0">
            <span className="text-xs text-zinc-400 block">Status:</span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold inline-block mt-1 ${
                isUnlocked
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
              }`}
            >
              {isUnlocked ? 'Bonus Unlocked!' : `${remaining} more deliveries needed`}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-semibold tabular-nums">
            <span>{completedToday} of {target} delivered</span>
            <span className="text-[#D6A34A]">{progress}% done</span>
          </div>
          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#F47B20] to-[#D6A34A] rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <p className="text-[11px] text-zinc-500">
          Bonus money is added to your earnings when you reach your goal.
        </p>
      </div>

      {/* Bonus Guidelines */}
      <div className="p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-3">
        <h4 className="text-sm font-bold text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-[#D6A34A]" />
          <span>How Bonuses Work</span>
        </h4>
        <ul className="space-y-2 text-xs text-zinc-400">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>Accept and deliver customer orders on time during your working hours.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>Do not reject orders often to keep your requests accepted high.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>Your bonus money is added to your payments automatically.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
