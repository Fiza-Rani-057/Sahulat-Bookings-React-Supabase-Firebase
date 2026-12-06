import React from "react";

export default function Footer({ onBookClick, onDashboardClick }) {
  return (
    <footer id="contact" className="w-full bg-[#002F45] text-white pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-white/15">
        {/* Brand & Contact Info */}
        <div className="lg:col-span-2 space-y-3">
          <a
            href="#home"
            className="text-2xl font-extrabold tracking-tight text-white inline-block"
          >
            Sahulat
          </a>

          <p className="text-sm text-white/75 max-w-xs leading-relaxed">
            Your trusted partner for reliable home maintenance, repairs, and
            verified local service professionals.
          </p>

          <div className="space-y-1 text-xs text-[#E3A750] font-medium pt-1">
            <p>support@sahulat.pk</p>
            <p>+92 300 0000000</p>
          </div>
        </div>

        {/* Company Column */}
        <div className="space-y-2.5 text-sm">
          <p className="font-bold text-[#E3A750]">Company</p>
          <a
            href="#about"
            className="block text-white/75 hover:text-white transition"
          >
            About Us
          </a>
          <a
            href="#services"
            className="block text-white/75 hover:text-white transition"
          >
            Services
          </a>
          <a
            href="#contact"
            className="block text-white/75 hover:text-white transition"
          >
            Contact
          </a>
        </div>

        {/* Location Column */}
        <div className="space-y-2.5 text-sm">
          <p className="font-bold text-[#E3A750]">Location</p>
          <p className="text-white/75">Karachi</p>
          <p className="text-white/75">Lahore</p>
          <p className="text-white/75">Islamabad</p>
        </div>

        {/* Support Column */}
        <div className="space-y-2.5 text-sm">
          <p className="font-bold text-[#E3A750]">Support</p>
          <a
            href="#home"
            className="block text-white/75 hover:text-white transition"
          >
            Help Center
          </a>
          <button
            type="button"
            onClick={onBookClick}
            className="block text-white/75 hover:text-white transition cursor-pointer text-left"
          >
            Book a Service
          </button>
          {onDashboardClick && (
            <button
              type="button"
              onClick={onDashboardClick}
              className="block text-white/75 hover:text-white transition cursor-pointer text-left"
            >
              Role Dashboard
            </button>
          )}
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-white/60 gap-2">
        <p>© {new Date().getFullYear()} Sahulat. All rights reserved.</p>
        <p>Sahulat Home Services</p>
      </div>
    </footer>
  );
}