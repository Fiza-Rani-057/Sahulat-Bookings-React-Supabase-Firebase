import React from "react";

export default function Footer({ onBookClick, onDashboardClick }) {
  return (
    <footer
      id="contact"
      style={{ fontFamily: "'Montserrat', sans-serif" }}
      className="w-full bg-[#002F45] text-white pt-16 pb-10"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/15">
        {/* Brand & Contact Info */}
        <div className="lg:col-span-2 space-y-4">
          <a
            href="#home"
            className="text-3xl font-extrabold tracking-tight text-white inline-flex items-center gap-1.5"
          >
            <span>Sahulat</span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#E3A750] inline-block translate-y-0.5" />
          </a>

          <p className="text-[15px] text-white/80 max-w-sm leading-[1.65]">
            Your trusted partner for reliable home maintenance, repairs, and
            verified local service professionals.
          </p>

          <div className="space-y-1.5 text-[14px] text-[#E3A750] font-semibold tracking-[0.02em] pt-1">
            <p>support@sahulat.pk</p>
            <p>+92 300 0000000</p>
          </div>
        </div>

        {/* Company Column */}
        <div className="space-y-3 text-[15px]">
          <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-[#E3A750] mb-3">
            Company
          </p>
          <a
            href="#about"
            className="block text-white/80 hover:text-[#E3A750] transition"
          >
            About Us
          </a>
          <a
            href="#services"
            className="block text-white/80 hover:text-[#E3A750] transition"
          >
            Services
          </a>
          <a
            href="#contact"
            className="block text-white/80 hover:text-[#E3A750] transition"
          >
            Contact
          </a>
        </div>

        {/* Location Column */}
        <div className="space-y-3 text-[15px]">
          <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-[#E3A750] mb-3">
            Location
          </p>
          <p className="text-white/80">Karachi</p>
          <p className="text-white/80">Lahore</p>
          <p className="text-white/80">Islamabad</p>
        </div>

        {/* Support Column */}
        <div className="space-y-3 text-[15px]">
          <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-[#E3A750] mb-3">
            Support
          </p>
          <a
            href="#home"
            className="block text-white/80 hover:text-[#E3A750] transition"
          >
            Help Center
          </a>
          <button
            type="button"
            onClick={onBookClick}
            className="block text-white/80 hover:text-[#E3A750] transition cursor-pointer text-left"
          >
            Book a Service
          </button>
          {onDashboardClick && (
            <button
              type="button"
              onClick={onDashboardClick}
              className="block text-white/80 hover:text-[#E3A750] transition cursor-pointer text-left"
            >
              Role Dashboard
            </button>
          )}
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-7 flex flex-col sm:flex-row items-center justify-between text-[13px] sm:text-[14px] text-white/70 gap-3">
        <p>© {new Date().getFullYear()} Sahulat. All rights reserved.</p>
        <p>Sahulat Home Services</p>
      </div>
    </footer>
  );
}