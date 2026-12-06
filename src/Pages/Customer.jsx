import React, { useEffect, useState, useMemo, useCallback } from "react";
import supabase from "./supabse";

const STATUS_BADGE = {
  Pending: "bg-amber-100 text-amber-800",
  Accepted: "bg-sky-100 text-sky-800",
  "In Progress": "bg-indigo-100 text-indigo-800",
  Completed: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-800",
};

export default function CustomerDashboard({ profile, onBackHome, onLogout }) {
  const [providers, setProviders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [areaFilter, setAreaFilter] = useState("");
  const [selectedProviderId, setSelectedProviderId] = useState("");
  const [slot, setSlot] = useState("Today, 2:00 PM - 4:00 PM");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  const customerId = profile?.id;

  const fetchProviders = useCallback(async () => {
    const { data, error } = await supabase
      .from("provider_profiles")
      .select("*, profiles(full_name, city)")
      .eq("approval_status", "approved");

    if (!error && data) {
      setProviders(data);
    }
  }, []);

  const fetchBookings = useCallback(async () => {
    if (!customerId) return;

    const { data, error } = await supabase
      .from("bookings")
      .select("*, provider_profiles(service_category, price_range, profiles(full_name))")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setBookings(data);
    }
  }, [customerId]);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  useEffect(() => {
    if (!customerId) return;

    fetchBookings();

    const channel = supabase
      .channel(`customer-bookings-rt-${customerId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookings",
          filter: `customer_id=eq.${customerId}`,
        },
        () => {
          fetchBookings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [customerId, fetchBookings]);

  const filteredProviders = useMemo(() => {
    return providers.filter((p) => {
      const matchesCat =
        categoryFilter === "All" || p.service_category === categoryFilter;
      const matchesArea =
        !areaFilter.trim() ||
        (p.areas || []).some((a) =>
          a.toLowerCase().includes(areaFilter.trim().toLowerCase())
        );
      return matchesCat && matchesArea;
    });
  }, [providers, categoryFilter, areaFilter]);

  useEffect(() => {
    if (filteredProviders.length === 0) {
      setSelectedProviderId("");
      return;
    }
    const stillVisible = filteredProviders.some((p) => p.id === selectedProviderId);
    if (!stillVisible) {
      setSelectedProviderId(filteredProviders[0].id);
    }
  }, [filteredProviders, selectedProviderId]);

  const handleBookService = async (e) => {
    e.preventDefault();
    if (!customerId) {
      setFeedback("Profile session not ready. Please sign in again.");
      return;
    }

    const chosen = filteredProviders.find((p) => p.id === selectedProviderId);
    if (!chosen) return;

    setSubmitting(true);
    setFeedback("");

    const { data, error } = await supabase
      .from("bookings")
      .insert({
        customer_id: customerId,
        provider_id: chosen.id,
        service_category: chosen.service_category,
        area: areaFilter.trim() || chosen.areas?.[0] || profile?.city || "Karachi",
        scheduled_slot: slot,
        notes: notes.trim() || null,
        status: "Pending",
      })
      .select()
      .single();

    setSubmitting(false);

    if (error) {
      setFeedback(`Booking failed: ${error.message}`);
      return;
    }

    setNotes("");
    setFeedback(`Booking created! Tracking ID: ${data.tracking_number}`);
    fetchBookings();
  };

  const handleCancelBooking = async (bookingId) => {
    await supabase
      .from("bookings")
      .update({ status: "Cancelled" })
      .eq("id", bookingId);
    fetchBookings();
  };

  if (!customerId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#002F45] font-bold">
        Loading customer profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#002F45]">
      <header className="bg-[#002F45] text-white">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-extrabold">Sahulat</span>
            <span className="bg-[#E3A750] text-[#002F45] text-xs font-extrabold uppercase px-3 py-1 rounded-full">
              Customer
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="border border-white/25 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-full cursor-pointer"
            >
              Landing Page
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="bg-[#E3A750] text-[#002F45] text-xs sm:text-sm font-bold px-4 py-2 rounded-full cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Welcome, {profile?.full_name || "Customer"}
          </h1>
          <p className="text-sm text-[#002F45]/70">
            Browse approved providers, pick a time slot, and track live booking updates.
          </p>
        </div>

        {feedback && (
          <div className="p-4 rounded-2xl bg-[#BCD4CC]/50 border border-[#002F45]/20 text-sm font-bold">
            {feedback}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Browse & Book */}
          <section className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-5">
            <h2 className="text-xl font-extrabold">Approved Providers &amp; Booking</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm bg-white"
              >
                <option value="All">All Categories</option>
                <option value="Plumbing Services">Plumbing Services</option>
                <option value="Electrical & Fixture Care">Electrical &amp; Fixture Care</option>
                <option value="Home Renovation Services">Home Renovation Services</option>
                <option value="Painting & Decorating">Painting &amp; Decorating</option>
              </select>

              <input
                type="text"
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value)}
                placeholder="Filter by area (e.g. DHA, Gulshan)"
                className="px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm"
              />
            </div>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {filteredProviders.map((prov) => (
                <div
                  key={prov.id}
                  onClick={() => setSelectedProviderId(prov.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition ${
                    selectedProviderId === prov.id
                      ? "border-[#002F45] bg-[#BCD4CC]/40"
                      : "border-[#002F45]/10 hover:border-[#002F45]/35"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-extrabold text-sm">
                      {prov.profiles?.full_name || "Verified Provider"}
                    </p>
                    <span className="text-xs font-bold bg-[#E3A750] text-[#002F45] px-2.5 py-0.5 rounded-full">
                      {prov.price_range}
                    </span>
                  </div>
                  <p className="text-xs text-[#002F45]/75 mt-1">
                    {prov.service_category} • Areas: {(prov.areas || []).join(", ")}
                  </p>
                </div>
              ))}
              {filteredProviders.length === 0 && (
                <p className="text-sm text-[#002F45]/60 py-4">
                  No approved providers match this filter.
                </p>
              )}
            </div>

            <form onSubmit={handleBookService} className="space-y-3 pt-2 border-t border-[#002F45]/10">
              <div>
                <label className="block text-xs font-bold mb-1">Time Slot</label>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm bg-white"
                >
                  <option>Today, 2:00 PM - 4:00 PM</option>
                  <option>Today, 5:00 PM - 7:00 PM</option>
                  <option>Tomorrow, 10:00 AM - 12:00 PM</option>
                  <option>Tomorrow, 3:00 PM - 5:00 PM</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Issue Details (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe the repair or service needed"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !selectedProviderId}
                className="w-full bg-[#E3A750] hover:bg-[#d6983f] disabled:opacity-50 text-[#002F45] font-extrabold text-sm py-3 rounded-full cursor-pointer"
              >
                {submitting ? "Creating Booking..." : "Confirm Booking"}
              </button>
            </form>
          </section>

          {/* My Bookings */}
          <section className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-4">
            <h2 className="text-xl font-extrabold">My Bookings</h2>
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl border border-[#002F45]/10 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold tracking-wide text-[#002F45]">
                      {b.tracking_number}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        STATUS_BADGE[b.status] || "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <p className="text-sm font-bold">{b.service_category}</p>
                  <p className="text-xs text-[#002F45]/70">
                    Area: {b.area} • Slot: {b.scheduled_slot}
                  </p>
                  {(b.status === "Pending" || b.status === "Accepted") && (
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(b.id)}
                      className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              ))}
              {bookings.length === 0 && (
                <p className="text-sm text-[#002F45]/60">No bookings yet.</p>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}