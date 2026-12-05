import React from 'react';
import { Link } from 'react-router-dom';
import { Utensils, ShieldCheck, Heart, Store, Bike, Phone, Mail, MapPin } from 'lucide-react';

export default function PremiumFooter() {
  return (
    <footer className="bg-[#17191C] text-white pt-16 pb-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          {/* Col 1: Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#F36B38] to-[#E7B96B] flex items-center justify-center text-white shadow-md shadow-[#F36B38]/30">
                <Utensils className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-black bg-gradient-to-r from-[#F36B38] via-[#E7B96B] to-[#F36B38] bg-clip-text text-transparent">
                  FoodieGo
                </span>
                <span className="block text-[9px] uppercase font-black tracking-widest text-[#77716B] -mt-1">
                  Bengaluru
                </span>
              </div>
            </Link>

            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              Bengaluru's premier interactive food delivery platform. Celebrating culinary heritage from iconic eateries to your dining table with live kitchen craftsmanship.
            </p>

            <div className="flex items-center gap-2 pt-2 text-xs text-[#E7B96B]">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>FSSAI License: 11223344556677 • 100% Hygiene Certified</span>
            </div>
          </div>

          {/* Col 2: Top Cuisines */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#E7B96B]">
              Top Cuisines
            </h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li><span className="hover:text-white transition cursor-pointer">South Indian Dosa & Idli</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Hyderabadi Dum Biryani</span></li>
              <li><span className="hover:text-white transition cursor-pointer">North Indian Curries & Naan</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Artisan Wood-Fired Pizza</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Filter Coffee & Beverages</span></li>
            </ul>
          </div>

          {/* Col 3: Bengaluru Locations */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#E7B96B]">
              Popular Zones
            </h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li><span className="hover:text-white transition cursor-pointer">Koramangala 5th Block</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Indiranagar 100 Feet Rd</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Whitefield & ITPL</span></li>
              <li><span className="hover:text-white transition cursor-pointer">HSR Layout Sector 1</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Basavanagudi Gandhi Bazaar</span></li>
            </ul>
          </div>

          {/* Col 4: Partner Portals */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#E7B96B]">
              Partner Programs
            </h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <Link to="/restaurant/dashboard" className="hover:text-[#F36B38] transition flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#F36B38]" />
                  <span>Restaurant Partner Hub</span>
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <Bike className="w-3.5 h-3.5 text-blue-400" />
                  <span>Delivery Partner Sign-Up</span>
                </Link>
              </li>
              <li>
                <span className="hover:text-white transition cursor-pointer">Kitchen Partner Guidelines</span>
              </li>
              <li>
                <span className="hover:text-white transition cursor-pointer">Enterprise Food Catering</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} FoodieGo Bengaluru. Handcrafted with passion.</p>
          <p className="flex items-center gap-1">
            Built with React Three Fiber, Three.js, Spring Boot & MongoDB Atlas
          </p>
        </div>
      </div>
    </footer>
  );
}
