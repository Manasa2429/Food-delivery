import React from 'react';
import { Link } from 'react-router-dom';
import { Utensils } from 'lucide-react';

export default function FoodWalaFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="about-section" className="bg-[#080808] text-white border-t border-white/10 pt-16 pb-12 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-14 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" onClick={scrollToTop} className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#F47B20] via-[#ea580c] to-[#D6A34A] flex items-center justify-center text-white shadow-lg shadow-[#F47B20]/30">
                <Utensils className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-[#F7EFE2] to-[#D6A34A] bg-clip-text text-transparent">
                  FoodWala
                </span>
                <span className="block text-[8px] uppercase tracking-widest text-[#D6A34A] -mt-1 font-semibold">
                  Cinematic Dining
                </span>
              </div>
            </Link>

            <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
              FoodWala brings together the finest heritage restaurants, tiffin rooms, and contemporary culinary ateliers across Bengaluru. Delivering hot, authentic food with cinematic elegance.
            </p>

            <div className="pt-2 text-xs text-zinc-500 font-medium tabular-nums">
              <span>FSSAI License No: 11223344556677</span>
            </div>
          </div>

          {/* Column 1: Company */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Company</h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link to="/" onClick={scrollToTop} className="hover:text-white transition">About Us</Link>
              </li>
              <li>
                <Link to="/" onClick={scrollToTop} className="hover:text-white transition">FoodWala Corporate</Link>
              </li>
              <li>
                <Link to="/" onClick={scrollToTop} className="hover:text-white transition">Careers</Link>
              </li>
              <li>
                <Link to="/" onClick={scrollToTop} className="hover:text-white transition">Team & Chefs</Link>
              </li>
              <li>
                <Link to="/" onClick={scrollToTop} className="hover:text-white transition">FoodWala Blog</Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Contact & Support */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Contact & Support</h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link to="/" onClick={scrollToTop} className="hover:text-white transition">Help & Support</Link>
              </li>
              <li>
                <Link to="/" onClick={scrollToTop} className="hover:text-white transition">Partner With Us</Link>
              </li>
              <li>
                <Link to="/" onClick={scrollToTop} className="hover:text-white transition">Ride With Us (Delivery)</Link>
              </li>
              <li>
                <Link to="/" onClick={scrollToTop} className="hover:text-white transition">Restaurant Dashboard</Link>
              </li>
              <li>
                <Link to="/" onClick={scrollToTop} className="hover:text-white transition">Press & Media</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Bengaluru Locations */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">We Deliver In</h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>Indiranagar</li>
              <li>Koramangala</li>
              <li>Whitefield</li>
              <li>HSR Layout</li>
              <li>Jayanagar</li>
              <li>Malleshwaram</li>
              <li>MG Road & Central</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span>© 2026 FoodWala Technologies Pvt. Ltd. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6">
            <Link to="/" onClick={scrollToTop} className="hover:text-zinc-300 transition">Privacy Policy</Link>
            <Link to="/" onClick={scrollToTop} className="hover:text-zinc-300 transition">Terms of Service</Link>
            <Link to="/" onClick={scrollToTop} className="hover:text-zinc-300 transition">Cookie Policy</Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="text-[#F47B20] hover:underline font-bold"
            >
              Back to Top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
