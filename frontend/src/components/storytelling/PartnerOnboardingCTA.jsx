import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Bike, ArrowRight, ShieldCheck, DollarSign } from 'lucide-react';

export default function PartnerOnboardingCTA() {
  return (
    <section className="py-16 bg-[#FFF7ED]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* 1. Restaurant Partner Card */}
          <div className="relative rounded-3xl p-8 bg-gradient-to-br from-[#17191C] to-[#2D3139] text-white overflow-hidden shadow-xl flex flex-col justify-between">
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-[#F36B38]/20 text-[#F36B38] flex items-center justify-center mb-5">
                <Store className="w-6 h-6" />
              </div>

              <span className="text-[10px] uppercase font-black tracking-widest text-[#E7B96B] block mb-1">
                For Kitchen Owners
              </span>
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
                Partner Your Restaurant with FoodieGo
              </h3>
              <p className="text-xs text-white/80 mt-2 leading-relaxed max-w-sm">
                Scale your culinary business, manage real-time orders, edit menu availability with 1 click, and reach thousands of hungry Bengaluru foodies.
              </p>

              <div className="flex items-center gap-4 mt-6 text-xs text-white/70">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Verified Payouts</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-[#E7B96B]" />
                  <span>Direct NEFT Settlements</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 relative z-10">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#F36B38] hover:bg-[#ea580c] text-white text-xs font-black rounded-2xl shadow-md transition hover:scale-105 active:scale-95"
              >
                <span>Register Your Restaurant</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 2. Delivery Partner Card */}
          <div className="relative rounded-3xl p-8 bg-gradient-to-br from-[#1E3A8A] to-[#1E293B] text-white overflow-hidden shadow-xl flex flex-col justify-between">
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-5">
                <Bike className="w-6 h-6" />
              </div>

              <span className="text-[10px] uppercase font-black tracking-widest text-[#E7B96B] block mb-1">
                For Delivery Riders
              </span>
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
                Ride & Earn with FoodieGo
              </h3>
              <p className="text-xs text-white/80 mt-2 leading-relaxed max-w-sm">
                Enjoy flexible working hours, attractive incentive programs, comprehensive medical insurance, and weekly earnings deposited straight to your bank account.
              </p>

              <div className="flex items-center gap-4 mt-6 text-xs text-white/70">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Flexible Hours</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-[#E7B96B]" />
                  <span>Weekly Bonus Payouts</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 relative z-10">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-2xl shadow-md transition hover:scale-105 active:scale-95"
              >
                <span>Sign Up as Delivery Partner</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
