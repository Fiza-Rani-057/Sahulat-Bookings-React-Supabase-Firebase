import React, { useState } from "react";

export default function Navbar({ onBookClick, onDashboardClick }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="w-full bg-[#BCD4CC] sticky top-0 z-50 border-b border-[#002F45]/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
        {/* Brand Name */}
        <a
          href="#home"
          className="text-2xl font-extrabold tracking-tight text-[#002F45]"
        >
          Sahulat
        </a>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#002F45]/85">
          <a href="#home" className="hover:text-[#002F45] transition">
            Home
          </a>
          <a href="#about" className="hover:text-[#002F45] transition">
            About Us
          </a>
          <a href="#services" className="hover:text-[#002F45] transition">
            Services
          </a>
          <a href="#contact" className="hover:text-[#002F45] transition">
            Contact
          </a>
        </nav>

        {/* Desktop Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {onDashboardClick && (
            <button
              type="button"
              onClick={onDashboardClick}
              className="text-xs font-semibold px-4 py-2 rounded-full border border-[#002F45]/25 text-[#002F45] hover:bg-[#002F45]/10 transition cursor-pointer"
            >
              Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={onBookClick}
            className="bg-[#E3A750] hover:bg-[#d6983f] text-[#002F45] font-semibold text-sm px-6 py-2.5 rounded-full transition cursor-pointer"
          >
            Book now
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="md:hidden px-3 py-1.5 rounded-lg text-lg font-bold text-[#002F45] hover:bg-[#002F45]/10"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Dropdown Menu (Button menu ke andar) */}
      {menuOpen && (
        <div className="md:hidden bg-[#BCD4CC] border-t border-[#002F45]/15 px-6 py-5 space-y-3">
          <a
            href="#home"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 text-sm font-semibold text-[#002F45]"
          >
            Home
          </a>
          <a
            href="#about"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 text-sm font-semibold text-[#002F45]"
          >
            About Us
          </a>
          <a
            href="#services"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 text-sm font-semibold text-[#002F45]"
          >
            Services
          </a>
          <a
            href="#contact"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 text-sm font-semibold text-[#002F45]"
          >
            Contact
          </a>

          <div className="pt-2 flex flex-col gap-2.5">
            {onDashboardClick && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDashboardClick();
                }}
                className="w-full py-2.5 rounded-full border border-[#002F45]/30 text-sm font-semibold text-[#002F45]"
              >
                Dashboard
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                if (onBookClick) onBookClick();
              }}
              className="w-full bg-[#E3A750] text-[#002F45] font-semibold text-sm py-3 rounded-full"
            >
              Book now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}