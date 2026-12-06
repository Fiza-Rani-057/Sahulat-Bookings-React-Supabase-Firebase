import React from "react";

export default function Hero({ onGetExpertClick }) {
  const handleExploreClick = () => {
    const servicesEl = document.getElementById("services");
    if (servicesEl) {
      servicesEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="home"
      className="w-full bg-[#BCD4CC] pt-10 pb-16 lg:pt-14 lg:pb-24 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-6">
          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#002F45] leading-[1.12] tracking-tight">
            Your Trusted Partner for Home Services
          </h1>

          <p className="text-base sm:text-lg text-[#002F45]/80 max-w-xl leading-relaxed">
            Discover the convenience of professional home services. Experience
            quality and reliability with every service.
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
            <button
              type="button"
              onClick={onGetExpertClick}
              className="bg-[#E3A750] hover:bg-[#d6983f] text-[#002F45] font-semibold text-sm sm:text-base px-6 py-3 rounded-full shadow-sm transition cursor-pointer"
            >
              Get an Expert
            </button>

            <button
              type="button"
              onClick={handleExploreClick}
              className="bg-[#002F45] hover:bg-[#003f5c] text-white font-semibold text-sm sm:text-base px-6 py-3 rounded-full shadow-sm transition cursor-pointer"
            >
              Explore Services
            </button>
          </div>
        </div>

        {/* Right Column: Circular Technician Image */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-72 h-72 sm:w-96 sm:h-96 lg:w-[420px] lg:h-[420px] rounded-full bg-[#E3A750] flex items-end justify-center overflow-hidden shadow-md">
            <img
              src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80"
              alt="Sahulat Home Service Technician"
              className="w-[92%] h-[92%] object-cover object-top rounded-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}