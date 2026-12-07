import React, { useState } from "react";

function ServiceIcon({ name }) {
  switch (name) {
    case "home":
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
        </svg>
      );
    case "wrench":
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case "tools":
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
        </svg>
      );
    case "bolt":
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case "paint":
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 3H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM12 11v3m0 0a2 2 0 0 0-2 2v4a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-4a2 2 0 0 0-2-2z" />
        </svg>
      );
    case "sparkles":
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
        </svg>
      );
    case "broom":
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 4l9 9M15.5 8.5L6 18l-2 2 4-1 9.5-9.5" />
        </svg>
      );
    case "snowflake":
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v20M4.93 7.93l14.14 8.14M19.07 7.93L4.93 16.07" />
        </svg>
      );
    default:
      return null;
  }
}

const MAIN_SERVICES = [
  {
    title: "Home Renovation Services",
    desc: "Looking to update a single room or undertake a major renovation, our skilled team will bring your place to life with quality craftsmanship.",
    cardBg: "bg-[#E3A750]/20 border border-[#002F45]/15",
    iconBg: "bg-[#002F45] text-[#E3A750]",
    icon: "home",
  },
  {
    title: "Plumbing Services",
    desc: "From fixing leaks and unclogging drains to installing new fixtures, our expert plumbers handle it all with precision and care.",
    cardBg: "bg-[#BCD4CC]/40 border border-[#002F45]/15",
    iconBg: "bg-[#002F45] text-[#E3A750]",
    icon: "wrench",
  },
  {
    title: "Renovation Services",
    desc: "Tailored interior upgrades, wall paneling, and space modernization with reliable timelines and transparent pricing.",
    cardBg: "bg-[#BCD4CC]/60 border border-[#002F45]/15",
    iconBg: "bg-[#002F45] text-white",
    icon: "tools",
  },
  {
    title: "Electrical & Fixture Care",
    desc: "Safe wiring checks, switchboard replacements, lighting installation, and fault diagnostics by trained technicians.",
    cardBg: "bg-[#E3A750]/20 border border-[#002F45]/15",
    iconBg: "bg-[#002F45] text-white",
    icon: "bolt",
  },
  {
    title: "Painting & Decorating",
    desc: "Smooth wall prep, interior/exterior painting, and clean finishes that refresh your home quickly without mess.",
    cardBg: "bg-[#BCD4CC]/60 border border-[#002F45]/15",
    iconBg: "bg-[#002F45] text-white",
    icon: "paint",
  },
  {
    title: "Maintenance Highlights",
    desc: "Preventive home checkups, seasonal repairs, and quick fixes so small issues never turn into expensive emergencies.",
    cardBg: "bg-[#E3A750]/20 border border-[#002F45]/15",
    iconBg: "bg-[#002F45] text-white",
    icon: "sparkles",
  },
];

const EXTRA_SERVICES = [
  {
    title: "Deep Cleaning & Care",
    desc: "Thorough kitchen, bathroom, and room sanitization with safe, effective products for a fresh living space.",
    cardBg: "bg-[#BCD4CC]/40 border border-[#002F45]/15",
    iconBg: "bg-[#002F45] text-[#E3A750]",
    icon: "broom",
  },
  {
    title: "Appliance & AC Servicing",
    desc: "Routine servicing and repair support for cooling units and everyday household appliances.",
    cardBg: "bg-[#E3A750]/20 border border-[#002F45]/15",
    iconBg: "bg-[#002F45] text-white",
    icon: "snowflake",
  },
];

export default function ServicesSection({ onSelectService }) {
  const [showAll, setShowAll] = useState(false);

  const displayedServices = showAll
    ? [...MAIN_SERVICES, ...EXTRA_SERVICES]
    : MAIN_SERVICES;

  return (
    <section
      id="services"
      style={{ fontFamily: "'Montserrat', sans-serif" }}
      className="max-w-7xl mx-auto px-6 lg:px-12 py-14 lg:py-20"
    >
      {/* Top Heading Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
        <div className="lg:col-span-6">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#E3A750] mb-2">
            OUR SERVICES
          </p>
          <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-extrabold leading-[1.15] tracking-[0.02em] uppercase text-[#002F45]">
            The Services <span className="font-medium">Prepared</span> For You
          </h2>
        </div>

        <div className="lg:col-span-6">
          <p className="text-[15px] sm:text-[17px] font-normal text-[#002F45]/80 leading-[1.65]">
            We offer a wide range of home services to keep your home in top
            shape. Browse our categories and book a verified professional in
            seconds.
          </p>
        </div>
      </div>

      {/* 2-Column Service Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {displayedServices.map((service) => (
          <div
            key={service.title}
            className={`${service.cardBg} rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition hover:-translate-y-0.5`}
          >
            <div>
              <div
                className={`w-11 h-11 rounded-xl ${service.iconBg} flex items-center justify-center mb-4 shadow-2xs`}
              >
                <ServiceIcon name={service.icon} />
              </div>

              <h3 className="text-[18px] sm:text-[20px] font-bold tracking-[0.01em] text-[#002F45] mb-2">
                {service.title}
              </h3>

              <p className="text-[14px] sm:text-[15px] text-[#002F45]/80 leading-[1.6]">
                {service.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}