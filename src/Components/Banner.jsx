import React from "react";

export default function EmergencyBanner({ onCallClick, onLearnMoreClick }) {
  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-12 py-10 lg:py-16">
      <div className="bg-[#002F45] text-white rounded-3xl px-7 py-10 sm:px-10 lg:px-14 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-md">
        {/* Left Column: Text & Buttons */}
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight tracking-tight">
            Having Problems? We&apos;ll Fix It Today!
          </h2>

          <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
            Our emergency services are available to handle urgent repairs and
            issues. Don&apos;t wait — reach out to our team for quick, reliable
            help.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onCallClick}
              className="bg-[#E3A750] hover:bg-[#d6983f] text-[#002F45] font-bold text-sm px-6 py-3 rounded-full transition cursor-pointer"
            >
              Call Now
            </button>

            <a
              href="#services"
              onClick={onLearnMoreClick}
              className="border border-white/30 hover:border-white text-white font-semibold text-sm px-6 py-3 rounded-full transition"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* Right Column: Technician Portrait */}
        <div className="lg:col-span-4 flex justify-center lg:justify-end">
          <img
            src="https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=500&q=80"
            alt="Sahulat technician ready for urgent repairs"
            className="w-48 h-48 sm:w-56 sm:h-56 object-cover object-top rounded-2xl border-2 border-[#E3A750]/60 shadow-sm"
          />
        </div>
      </div>
    </section>
  );
}