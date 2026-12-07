import React, { useState } from "react";

const INITIAL_FAQS = [
  {
    question: "What services do you offer?",
    answer:
      "We offer a full range of home services including renovations, plumbing, electrical repairs, painting, and routine household maintenance.",
  },
  {
    question: "How can I pay for the services?",
    answer:
      "You can book online in seconds and pay upon service completion via cash or supported digital payment methods.",
  },
  {
    question: "What should I do to prepare for your visit?",
    answer:
      "Simply clear access around the area that needs attention and share any helpful notes in your booking request.",
  },
  {
    question: "Can I schedule recurring services?",
    answer:
      "Yes, you can schedule regular maintenance visits at intervals that work best for your home.",
  },
  {
    question: "What is your cancellation policy?",
    answer:
      "You can reschedule or cancel your booking before the technician is dispatched without any penalty.",
  },
];

const EXTRA_FAQS = [
  {
    question: "How are service providers verified?",
    answer:
      "Every service provider undergoes an admin verification and approval process before they can accept customer jobs.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);
  const [showAll, setShowAll] = useState(false);

  const faqs = showAll ? [...INITIAL_FAQS, ...EXTRA_FAQS] : INITIAL_FAQS;

  return (
    <section
      id="faq"
      style={{ fontFamily: "'Montserrat', sans-serif" }}
      className="max-w-7xl mx-auto px-6 lg:px-12 py-14 lg:py-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column */}
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#E3A750]">
            SUPPORT &amp; HELP
          </p>

          <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-extrabold leading-[1.15] tracking-[0.02em] uppercase text-[#002F45]">
            Frequently Asked <span className="font-medium">Questions</span>
          </h2>

          <p className="text-[15px] sm:text-[17px] font-normal text-[#002F45]/80 leading-[1.65]">
            Find answers to some of the most common questions we receive from
            our customers. If you don&apos;t find what you&apos;re looking for,
            feel free to contact us directly.
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="bg-[#E3A750] hover:bg-[#d6983f] text-[#002F45] font-bold text-[14px] sm:text-[15px] tracking-[0.04em] px-7 py-3 rounded-full shadow-sm transition cursor-pointer"
            >
              {showAll ? "Show Less" : "See More"}
            </button>
          </div>
        </div>

        {/* Right Column: Accordion */}
        <div className="lg:col-span-7 space-y-3.5">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className={`bg-white border rounded-2xl overflow-hidden transition ${
                  isOpen
                    ? "border-[#002F45]/30 shadow-sm"
                    : "border-[#002F45]/10 shadow-2xs"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left gap-4 cursor-pointer"
                >
                  <span className="text-[15px] sm:text-[16px] font-bold tracking-[0.01em] text-[#002F45]">
                    {faq.question}
                  </span>

                  <span className="w-8 h-8 rounded-lg bg-[#E3A750] text-[#002F45] text-base font-extrabold flex items-center justify-center shrink-0">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-4 pt-3 text-[14px] sm:text-[15px] text-[#002F45]/80 leading-[1.65] border-t border-[#002F45]/10 bg-[#F8FAFC]/60">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}