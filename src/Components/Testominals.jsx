import React from "react";

const REVIEWS = [
  {
    num: "01",
    title: "Above & Beyond",
    quote:
      "Fast booking, polite technician, and clean work from start to finish. Everything was fixed on the first visit.",
    name: "Sarah K.",
    role: "Homeowner",
    cardStyle: "bg-white border-[#002F45]/10",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
  },
  {
    num: "02",
    title: "Seamless Experience",
    quote:
      "They were prompt and professional. Our renovation and repair tasks were completed smoothly and on time.",
    name: "Emily R.",
    role: "Verified Client",
    cardStyle: "bg-[#BCD4CC]/35 border-[#002F45]/15",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80",
  },
  {
    num: "03",
    title: "Reliable Support",
    quote:
      "Clear updates, fair estimates, and skilled staff. Definitely my go-to platform for home maintenance.",
    name: "Robert T.",
    role: "Repeat Customer",
    cardStyle: "bg-white border-[#002F45]/10",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
  },
];

export default function Testimonials() {
  return (
    <section
      id="testimonials"
      style={{ fontFamily: "'Montserrat', sans-serif" }}
      className="max-w-7xl mx-auto px-6 lg:px-12 py-14 lg:py-20"
    >
      {/* Centered Heading */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#E3A750] mb-2">
          CUSTOMER HIGHLIGHTS
        </p>
        <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-extrabold leading-[1.15] tracking-[0.02em] uppercase text-[#002F45]">
          Client <span className="font-medium">Testimonials</span>
        </h2>
      </div>

      {/* 3 Review Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {REVIEWS.map((item) => (
          <div
            key={item.num}
            className={`${item.cardStyle} rounded-2xl p-6 sm:p-7 border shadow-sm flex flex-col justify-between transition hover:-translate-y-0.5`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="w-9 h-9 rounded-full bg-[#E3A750] text-[#002F45] text-xs font-extrabold flex items-center justify-center shadow-2xs">
                  {item.num}
                </span>
                <span className="text-sm tracking-wider text-[#E3A750]">
                  ★★★★★
                </span>
              </div>

              <h3 className="text-[18px] sm:text-[19px] font-bold tracking-[0.01em] text-[#002F45] mb-2.5">
                {item.title}
              </h3>

              <p className="text-[14px] sm:text-[15px] text-[#002F45]/80 leading-[1.65]">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>

            <div className="flex items-center gap-3.5 mt-6 pt-4 border-t border-[#002F45]/10">
              <img
                src={item.avatar}
                alt={item.name}
                className="w-11 h-11 rounded-full object-cover ring-2 ring-[#E3A750]/60"
              />
              <div>
                <p className="text-[14px] sm:text-[15px] font-bold text-[#002F45]">
                  {item.name}
                </p>
                <p className="text-xs sm:text-[13px] font-medium text-[#002F45]/65">
                  {item.role}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}