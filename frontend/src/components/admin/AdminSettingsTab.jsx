import React, { useState } from 'react';
import {
  Sliders,
  DollarSign,
  Save,
  Sparkles
} from 'lucide-react';
import api from '../../api/axios';

export default function AdminSettingsTab({
  settings = {},
  onRefresh,
  onSaveSettings
}) {
  const [baseFee, setBaseFee] = useState(settings.baseDeliveryFee || 35.0);
  const [freeThreshold, setFreeThreshold] = useState(settings.freeDeliveryThreshold || 500.0);
  const [commissionRate, setCommissionRate] = useState(settings.platformCommissionRate || 15.0);
  const [maxRadius, setMaxRadius] = useState(settings.maxDeliveryRadiusKm || 10.0);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleSaveAll = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        baseDeliveryFee: Number(baseFee),
        freeDeliveryThreshold: Number(freeThreshold),
        platformCommissionRate: Number(commissionRate),
        maxDeliveryRadiusKm: Number(maxRadius)
      };

      if (onSaveSettings) {
        await onSaveSettings(payload);
      } else {
        await api.put('/admin/platform/settings', payload);
        if (onRefresh) onRefresh();
      }

      setFeedback('Pricing and delivery settings saved successfully.');
      setTimeout(() => setFeedback(''), 4000);
    } catch (err) {
      console.error(err);
      setFeedback('Failed to update platform settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="bg-[#141418] border border-white/10 rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-[#F47B20]/10 text-[#F47B20] border border-[#F47B20]/20">
            <Sliders className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Platform Configuration & Settings</h2>
            <p className="text-xs text-white/50">
              Delivery fees, free delivery limits, commission rate, and maximum delivery radius
            </p>
          </div>
        </div>

        {feedback && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSaveAll} className="space-y-6">
        {/* Pricing & Commission Rules */}
        <div className="p-6 rounded-2xl bg-[#141418] border border-white/10 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-white/5">
            <DollarSign className="w-4 h-4 text-[#D6A34A]" />
            <h3 className="text-sm font-bold text-white">Pricing & Commission Rules</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-zinc-300 font-semibold block">
                Platform Commission Rate (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="50"
                  step="0.5"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(e.target.value)}
                  className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-white font-bold tabular-nums focus:outline-none focus:border-[#F47B20]/50"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">%</span>
              </div>
              <p className="text-[11px] text-zinc-500">Standard commission charged per restaurant order.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-zinc-300 font-semibold block">
                Base Delivery Fee (₹)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="200"
                  step="1"
                  value={baseFee}
                  onChange={(e) => setBaseFee(e.target.value)}
                  className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-white font-bold tabular-nums focus:outline-none focus:border-[#F47B20]/50"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">₹</span>
              </div>
              <p className="text-[11px] text-zinc-500">Base fee paid to delivery partner per trip.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-zinc-300 font-semibold block">
                Free Delivery Order Threshold (₹)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="2000"
                  step="10"
                  value={freeThreshold}
                  onChange={(e) => setFreeThreshold(e.target.value)}
                  className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-white font-bold tabular-nums focus:outline-none focus:border-[#F47B20]/50"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">₹</span>
              </div>
              <p className="text-[11px] text-zinc-500">Customer orders exceeding this amount get free delivery.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-zinc-300 font-semibold block">
                Maximum Delivery Radius (km)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="30"
                  step="0.5"
                  value={maxRadius}
                  onChange={(e) => setMaxRadius(e.target.value)}
                  className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-white font-bold tabular-nums focus:outline-none focus:border-[#F47B20]/50"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">km</span>
              </div>
              <p className="text-[11px] text-zinc-500">Max delivery distance between kitchen and customer address.</p>
            </div>
          </div>
        </div>

        {/* Bottom Save Action */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-gradient-to-r from-[#F47B20] to-[#E06A10] hover:brightness-110 text-white font-bold rounded-xl text-xs transition shadow-lg shadow-[#F47B20]/20 cursor-pointer flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
