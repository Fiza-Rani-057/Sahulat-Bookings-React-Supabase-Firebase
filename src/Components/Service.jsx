import React, { useState } from "react";

const MAIN_SERVICES = [
  {
    title: "Home Renovation Services",
    desc: "Looking to update a single room or undertake a major renovation, our skilled team will bring your place to life with quality craftsmanship.",
    cardBg: "bg-white border border-[#002F45]/10",
    iconBg: "bg-[#E3A750]/20 text-[#002F45]",
    icon: "🏠",
  },
  {
    title: "Plumbing Services",
    desc: "From fixing leaks and unclogging drains to installing new fixtures, our expert plumbers handle it all with precision and care.",
    cardBg: "bg-white border border-[#002F45]/10",
    iconBg: "bg-[#E3A750]/20 text-[#002F45]",
    icon: "🔧",
  },
  {
    title: "Renovation Services",
    desc: "Tailored interior upgrades, wall paneling, and space modernization with reliable timelines and transparent pricing.",
    cardBg: "bg-[#BCD4CC]/55 border border-[#002F45]/10",
    iconBg: "bg-[#002F45] text-white",
    icon: "🛠️",
  },
  {
    title: "Electrical & Fixture Care",
    desc: "Safe wiring checks, switchboard replacements, lighting installation, and fault diagnostics by trained technicians.",
    cardBg: "bg-[#BCD4CC]/55 border border-[#002F45]/10",
    iconBg: "bg-[#002F45] text-white",
    icon: "⚡",
  },
  {
    title: "Painting & Decorating",
    desc: "Smooth wall prep, interior/exterior painting, and clean finishes that refresh your home quickly without mess.",
    cardBg: "bg-[#BCD4CC]/55 border border-[#002F45]/10",
    iconBg: "bg-[#002F45] text-white",
    icon: "🎨",
  },
  {
    title: "Maintenance Highlights",
    desc: "Preventive home checkups, seasonal repairs, and quick fixes so small issues never turn into expensive emergencies.",
    cardBg: "bg-[#BCD4CC]/55 border border-[#002F45]/10",
    iconBg: "bg-[#002F45] text-white",
    icon: "✨",
  },
];

const EXTRA_SERVICES = [
  {
    title: "Deep Cleaning & Care",
    desc: "Thorough kitchen, bathroom, and room sanitization with safe, effective products for a fresh living space.",
    cardBg: "bg-white border border-[#002F45]/10",
    iconBg: "bg-[#E3A750]/20 text-[#002F45]",
    icon: "🧹",
  },
  {
    title: "Appliance & AC Servicing",
    desc: "Routine servicing and repair support for cooling units and everyday household appliances.",
    cardBg: "bg-[#BCD4CC]/55 border border-[#002F45]/10",
    iconBg: "bg-[#002F45] text-white",
    icon: "❄️",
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
      className="max-w-7xl mx-auto px-6 lg:px-12 py-14 lg:py-20"
    >
      {/* Top Heading Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
        <div className="lg:col-span-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#E3A750] mb-2">
            OUR SERVICES
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight text-[#002F45]">
            The services that we&apos;ve prepared for you
          </h2>
        </div>

        <div className="lg:col-span-6">
          <p className="text-sm sm:text-base text-[#002F45]/75 leading-relaxed">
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
                className={`w-11 h-11 rounded-xl ${service.iconBg} flex items-center justify-center text-xl mb-4`}
              >
                {service.icon}
              </div>

              <h3 className="text-lg font-bold text-[#002F45] mb-2">
                {service.title}
              </h3>

              <p className="text-sm text-[#002F45]/75 leading-relaxed">
                {service.desc}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectService && onSelectService(service.title)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#002F45] mt-6 hover:opacity-75 transition cursor-pointer w-fit"
            >
              Learn More <span>→</span>
            </button>
          </div>
        ))}
      </div>

    </section>
  );
}