import React from "react";

const REVIEWS = [
  {
    num: "01",
    title: "Above & Beyond",
    quote:
      "Fast booking, polite technician, and clean work from start to finish. Everything was fixed on the first visit.",
    name: "Sarah K.",
    role: "Homeowner",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
  },
  {
    num: "02",
    title: "Testimonial",
    quote:
      "They were prompt and professional. Our renovation and repair tasks were completed smoothly and on time.",
    name: "Emily R.",
    role: "Verified Client",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80",
  },
  {
    num: "03",
    title: "Support",
    quote:
      "Clear updates, fair estimates, and skilled staff. Definitely my go-to platform for home maintenance.",
    name: "Robert T.",
    role: "Repeat Customer",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
  },
];

export default function Testimonials() {
  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-12 py-14 lg:py-20">
      {/* Centered Heading */}
      <div className="text-center max-w-xl mx-auto mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-[#E3A750] mb-1">
          CUSTOMER HIGHLIGHTS
        </p>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[#002F45]">
          Testimonials
        </h2>
      </div>

      {/* 3 Review Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {REVIEWS.map((item) => (
          <div
            key={item.num}
            className="bg-white rounded-2xl p-6 border border-[#002F45]/10 shadow-sm flex flex-col justify-between transition hover:-translate-y-0.5"
          >
            <div>
              <div className="w-8 h-8 rounded-full bg-[#E3A750] text-[#002F45] text-xs font-extrabold flex items-center justify-center mb-4">
                {item.num}
              </div>

              <h3 className="text-base font-bold text-[#002F45] mb-2">
                {item.title}
              </h3>

              <p className="text-sm text-[#002F45]/75 leading-relaxed">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>

            <div className="flex items-center gap-3 mt-6 pt-4 border-t border-[#002F45]/10">
              <img
                src={item.avatar}
                alt={item.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="text-sm font-bold text-[#002F45]">{item.name}</p>
                <p className="text-xs font-semibold text-[#E3A750]">
                  ★★★★★{" "}
                  <span className="text-[#002F45]/60 font-normal">
                    · {item.role}
                  </span>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}