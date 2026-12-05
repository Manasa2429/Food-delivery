import React from 'react';
import { Smartphone, QrCode, CheckCircle2, Download } from 'lucide-react';

export default function MobileAppBanner() {
  return (
    <section className="py-16 bg-white border-t border-amber-100/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-[#17191C] via-[#24272D] to-[#17191C] text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
          {/* Subtle Glow circles */}
          <div className="absolute top-0 right-1/4 w-72 h-72 rounded-full bg-[#F36B38]/10 blur-3xl pointer-events-none" />

          {/* Left Text & Features */}
          <div className="max-w-xl z-10">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#E7B96B] block mb-2">
              FoodieGo On The Go
            </span>
            <h3 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Get the FoodieGo Mobile Experience
            </h3>
            <p className="text-xs sm:text-sm text-gray-300 mt-2 leading-relaxed">
              Order your favorite meals with live interactive map tracking, exclusive app-only flash coupons, and one-tap reorders.
            </p>

            <div className="grid grid-cols-2 gap-3 mt-6">
              {[
                'Real-Time GPS Tracking',
                'Instant Kitchen Audio Alerts',
                'Exclusive App Coupons',
                'Seamless One-Tap Checkout'
              ].map((feat, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-white/90">
                  <CheckCircle2 className="w-4 h-4 text-[#F36B38] flex-shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right QR Code & Badges */}
          <div className="flex flex-col sm:flex-row items-center gap-6 z-10 bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-md">
            {/* Simulated QR Code */}
            <div className="w-28 h-28 bg-white p-2 rounded-2xl flex flex-col items-center justify-center shadow-lg">
              <QrCode className="w-20 h-20 text-[#17191C]" />
              <span className="text-[8px] font-bold text-gray-500 uppercase -mt-1">Scan to Install</span>
            </div>

            <div className="space-y-2.5 text-center sm:text-left">
              <span className="text-[11px] font-bold text-white/60 block">Available for iOS & Android</span>
              <button
                type="button"
                className="w-full px-5 py-2.5 bg-white text-[#17191C] hover:bg-gray-100 rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-sm transition"
              >
                <Download className="w-3.5 h-3.5 text-[#F36B38]" />
                <span>Google Play Store</span>
              </button>
              <button
                type="button"
                className="w-full px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 border border-white/20 transition"
              >
                <Download className="w-3.5 h-3.5 text-[#E7B96B]" />
                <span>Apple App Store</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
