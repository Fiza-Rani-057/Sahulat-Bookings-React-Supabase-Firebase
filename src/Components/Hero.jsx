import React from "react";
import Serviceimg from "../assets/service.png";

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
      style={{ fontFamily: "'Montserrat', sans-serif" }}
      className="w-full bg-[#BCD4CC] pt-12 pb-16 lg:pt-16 lg:pb-24 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-6">
          <h1 className="text-[36px] sm:text-[46px] lg:text-[54px] font-extrabold text-[#002F45] leading-[1.12] tracking-[0.02em] uppercase">
            Your Trusted <span className="font-medium">Partner</span> For Home
            Services
          </h1>

          <p className="text-[16px] sm:text-[18px] font-normal text-[#002F45]/85 max-w-xl leading-[1.65]">
            Discover the convenience of professional home services. Experience
            quality and reliability with every service.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-2">
            <button
              type="button"
              onClick={onGetExpertClick}
              className="bg-[#E3A750] hover:bg-[#d6983f] text-[#002F45] font-bold text-[15px] sm:text-[16px] tracking-[0.04em] px-7 py-3.5 rounded-full shadow-sm transition cursor-pointer"
            >
              Get an Expert
            </button>

            <button
              type="button"
              onClick={handleExploreClick}
              className="bg-[#002F45] hover:bg-[#003f5c] text-white font-bold text-[15px] sm:text-[16px] tracking-[0.04em] px-7 py-3.5 rounded-full shadow-sm transition cursor-pointer"
            >
              Explore Services
            </button>
          </div>
        </div>

        {/* Right Column: Clean Framed Image */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
     <div className="relative w-full max-w-[500px]p-3 s">
            <img
              src={Serviceimg}
              alt="Sahulat Home Service Technician"
              className="w-full h-72 sm:h-88 lg:h-[380px] object-cover object-top rounded-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
}