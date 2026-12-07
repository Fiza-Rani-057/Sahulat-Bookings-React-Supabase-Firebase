import React from "react";

const INFO_CARDS = [
  {
    badge: "WE'VE GOT YOU COVERED",
    text: "Discover the convenience of professional home services. We help you book verified experts with quality assurance.",
    img: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=400&q=80",
  },
  {
    badge: "ABOUT US",
    text: "We unite trained technicians and customer-first workflows for dependable maintenance and renovations.",
    img: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=400&q=80",
  },
  {
    badge: "VERIFIED EXPERTS",
    text: "From routine upkeep to urgent repairs, our vetted specialists deliver clean work on schedule.",
    img: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=400&q=80",
  },
];

export default function AboutSection() {
  return (
    <section
      id="about"
      style={{ fontFamily: "'Montserrat', sans-serif" }}
      className="w-full pb-16"
    >
      {/* Top Sage Band: Heading + 4 Photos */}
      <div className="bg-[#BCD4CC] pt-8 pb-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
            <div className="lg:col-span-6">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#002F45]/75 mb-2">
                ABOUT US
              </p>
              <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-extrabold leading-[1.15] tracking-[0.02em] uppercase text-[#002F45]">
                Over a Decade of{" "}
                <span className="font-medium">Excellence</span> in Services
              </h2>
            </div>

            <div className="lg:col-span-6">
              <p className="text-[15px] sm:text-[17px] font-normal text-[#002F45]/85 leading-[1.65]">
                Where quality and customer satisfaction come first. With years of
                hands-on field experience, we&apos;ve built a reputation for
                delivering reliable work tailored to modern homes.
              </p>
            </div>
          </div>

          {/* 4 Action Photos */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <img
              src="https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=600&q=80"
              alt="Electrical wiring inspection"
              className="w-full h-44 sm:h-52 object-cover rounded-2xl shadow-sm"
            />
            <img
              src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80"
              alt="Home maintenance and repair"
              className="w-full h-44 sm:h-52 object-cover rounded-2xl shadow-sm"
            />
            <img
              src="https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80"
              alt="Interior wall painting"
              className="w-full h-44 sm:h-52 object-cover rounded-2xl shadow-sm"
            />
            <img
              src="https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=600&q=80"
              alt="Skilled technician on site"
              className="w-full h-44 sm:h-52 object-cover rounded-2xl shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Overlapping 3 White Strip Cards */}
  <div className="max-w-7xl mx-auto px-6 lg:px-12 mt-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {INFO_CARDS.map((card) => (
            <div
              key={card.badge}
              className="bg-white rounded-2xl p-6 shadow-sm border border-[#002F45]/10 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-3.5">
                  <img
                    src={card.img}
                    alt={card.badge}
                    className="w-11 h-11 rounded-full object-cover border border-[#002F45]/15"
                  />
                  <span className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#002F45] bg-[#BCD4CC]/60 px-2.5 py-1 rounded-md">
                    {card.badge}
                  </span>
                </div>
                <p className="text-[14px] sm:text-[15px] text-[#002F45]/80 leading-[1.6]">
                  {card.text}
                </p>
              </div>

              <a
                href="#services"
                className="inline-flex items-center gap-1.5 text-[13px] font-bold tracking-[0.03em] text-[#002F45] mt-5 hover:text-[#E3A750] transition"
              >
                Learn More <span>→</span>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}