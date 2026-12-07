import React, { useEffect, useState } from "react";

const NAV_LINKS = [
  { id: "home", label: "Home", href: "#home" },
  { id: "about", label: "About", href: "#about" },
  { id: "services", label: "Services", href: "#services" },
  { id: "contact", label: "Contact", href: "#contact" },
];

export default function Navbar({ onBookClick }) {
  const [activeLink, setActiveLink] = useState("home");

  useEffect(() => {
    const syncHash = () => {
      const currentHash = window.location.hash.replace("#", "");
      if (currentHash && NAV_LINKS.some((item) => item.id === currentHash)) {
        setActiveLink(currentHash);
      }
    };

    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  return (
    <header className="w-full bg-[#BCD4CC] border-b border-[#002F45]/15 sticky top-0 z-30 backdrop-blur-xs">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 h-22 flex items-center justify-between">
        <a
          href="#home"
          onClick={() => setActiveLink("home")}
          className="text-3xl font-extrabold tracking-tight text-[#002F45] flex items-center gap-1"
        >
          <span>Sahulat</span>
          <span className="w-2.5 h-2.5 rounded-full bg-[#E3A750] inline-block translate-y-0.5" />
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-2 lg:gap-4 text-[16px] font-bold"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeLink === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setActiveLink(link.id)}
                className={`px-4 py-2 rounded-full transition duration-200 ${
                  isActive
                    ? "bg-[#002F45] text-[#E3A750] shadow-xs"
                    : "text-[#002F45] hover:bg-[#002F45]/10"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onBookClick}
          className="bg-[#E3A750] hover:bg-[#d6983f] active:scale-[0.98] text-[#002F45] font-extrabold text-[15px] px-7 py-3 rounded-full shadow-sm transition cursor-pointer"
        >
          Book now
        </button>
      </div>
    </header>
  );
}