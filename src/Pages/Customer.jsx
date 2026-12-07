import React, { useEffect, useState, useMemo, useCallback } from "react";
import supabase from "./supabse";

const STATUS_BADGE = {
  Pending: "bg-amber-100 text-amber-800 border border-amber-200",
  Accepted: "bg-sky-100 text-sky-800 border border-sky-200",
  "In Progress": "bg-indigo-100 text-indigo-800 border border-indigo-200",
  Completed: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  Cancelled: "bg-red-100 text-red-800 border border-red-200",
};

const SIDEBAR_LINKS = [
  {
    id: "overview",
    label: "Overview",
    subtitle: "Stats & recent bookings",
  },
  {
    id: "book",
    label: "Book a Service",
    subtitle: "Browse verified providers",
  },
  {
    id: "bookings",
    label: "My Bookings",
    subtitle: "Live status & tracking",
  },
  {
    id: "profile",
    label: "My Profile",
    subtitle: "Account & contact info",
  },
];

export default function CustomerDashboard({ profile, onBackHome, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
      .select(
        "*, provider_profiles(service_category, price_range, profiles(full_name))"
      )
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
    const stillVisible = filteredProviders.some(
      (p) => p.id === selectedProviderId
    );
    if (!stillVisible) {
      setSelectedProviderId(filteredProviders[0].id);
    }
  }, [filteredProviders, selectedProviderId]);

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
    setFeedback("");
  };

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
        area:
          areaFilter.trim() || chosen.areas?.[0] || profile?.city || "Karachi",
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

  const activeBookingsCount = bookings.filter((b) =>
    ["Pending", "Accepted", "In Progress"].includes(b.status)
  ).length;
  const completedBookingsCount = bookings.filter(
    (b) => b.status === "Completed"
  ).length;

  const getBadgeCount = (id) => {
    if (id === "book") return providers.length;
    if (id === "bookings") return bookings.length;
    return null;
  };

  if (!customerId) {
    return (
      <div
        style={{ fontFamily: "'Montserrat', sans-serif" }}
        className="min-h-screen flex items-center justify-center bg-[#F1F5F9] text-[#002F45] text-sm font-bold"
      >
        Loading customer profile...
      </div>
    );
  }

  const currentNav =
    SIDEBAR_LINKS.find((item) => item.id === activeTab) || SIDEBAR_LINKS[0];

  const initials = (profile?.full_name || "C")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const renderRecentBookingsTable = () => (
    <section className="bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[19px] font-extrabold text-[#002F45]">
            Recent Bookings
          </h2>
          <p className="text-xs sm:text-[13px] text-[#002F45]/70 mt-0.5">
            Latest service requests and live statuses
          </p>
        </div>
        <button
          type="button"
          onClick={() => selectTab("bookings")}
          className="text-xs sm:text-[13px] font-extrabold text-[#002F45] underline cursor-pointer"
        >
          View all ({bookings.length})
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#002F45]/15 text-xs uppercase tracking-[0.06em] text-[#002F45]/75">
              <th className="py-3 pr-4">Tracking ID</th>
              <th className="py-3 pr-4">Service</th>
              <th className="py-3 pr-4">Area</th>
              <th className="py-3 pr-4">Time Slot</th>
              <th className="py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.slice(0, 5).map((b) => (
              <tr key={b.id} className="border-b border-[#002F45]/10">
                <td className="py-3 pr-4 font-extrabold text-[#002F45]">
                  {b.tracking_number}
                </td>
                <td className="py-3 pr-4">{b.service_category}</td>
                <td className="py-3 pr-4">{b.area}</td>
                <td className="py-3 pr-4">{b.scheduled_slot}</td>
                <td className="py-3">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      STATUS_BADGE[b.status] || "bg-slate-100 text-slate-800"
                    }`}
                  >
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr>
                <td
                  colSpan="5"
                  className="py-6 text-center text-sm text-[#002F45]/65"
                >
                  No recent bookings yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderBookingFormSection = () => (
    <section className="bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-5">
      <div>
        <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#002F45]">
          Approved Providers &amp; Booking
        </h2>
        <p className="text-xs sm:text-[13px] text-[#002F45]/70 mt-0.5">
          Select a verified technician and confirm your preferred time slot
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm font-semibold bg-white text-[#002F45] outline-none focus:border-[#002F45]"
        >
          <option value="All">All Categories</option>
          <option value="Plumbing Services">Plumbing Services</option>
          <option value="Electrical & Fixture Care">
            Electrical &amp; Fixture Care
          </option>
          <option value="Home Renovation Services">
            Home Renovation Services
          </option>
          <option value="Painting & Decorating">
            Painting &amp; Decorating
          </option>
        </select>

        <input
          type="text"
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
          placeholder="Filter by area (e.g. DHA, Gulshan)"
          className="px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm text-[#002F45] outline-none focus:border-[#002F45]"
        />
      </div>

      <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
        {filteredProviders.map((prov) => {
          const isSelected = selectedProviderId === prov.id;
          return (
            <div
              key={prov.id}
              onClick={() => setSelectedProviderId(prov.id)}
              className={`p-4 rounded-2xl border-2 cursor-pointer transition ${
                isSelected
                  ? "border-[#002F45] bg-[#BCD4CC]/45"
                  : "border-[#002F45]/10 hover:border-[#002F45]/40 bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-extrabold text-[15px] text-[#002F45]">
                  {prov.profiles?.full_name || "Verified Provider"}
                </p>
                <span className="text-xs font-extrabold bg-[#E3A750] text-[#002F45] px-3 py-1 rounded-full">
                  {prov.price_range}
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-[#002F45]/80 mt-1 font-medium">
                {prov.service_category} • Areas:{" "}
                {(prov.areas || []).join(", ") || "Karachi"}
              </p>
            </div>
          );
        })}
        {filteredProviders.length === 0 && (
          <p className="text-sm text-[#002F45]/65 py-4 text-center">
            No approved providers match this filter.
          </p>
        )}
      </div>

      <form
        onSubmit={handleBookService}
        className="space-y-3.5 pt-3 border-t border-[#002F45]/10"
      >
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-[0.08em] text-[#002F45] mb-1.5">
            Preferred Time Slot
          </label>
          <select
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm font-semibold bg-white text-[#002F45] outline-none focus:border-[#002F45]"
          >
            <option>Today, 2:00 PM - 4:00 PM</option>
            <option>Today, 5:00 PM - 7:00 PM</option>
            <option>Tomorrow, 10:00 AM - 12:00 PM</option>
            <option>Tomorrow, 3:00 PM - 5:00 PM</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase tracking-[0.08em] text-[#002F45] mb-1.5">
            Issue Details (Optional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe the repair or service needed"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm text-[#002F45] outline-none focus:border-[#002F45]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !selectedProviderId}
          className="w-full bg-[#E3A750] hover:bg-[#d6983f] disabled:bg-[#E3A750] disabled:opacity-75 text-[#002F45] font-extrabold text-sm sm:text-[15px] tracking-[0.03em] py-3.5 rounded-full shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
        >
          {submitting ? "Creating Booking..." : "Confirm Booking"}
        </button>
      </form>
    </section>
  );

  const renderBookingsListSection = () => (
    <section className="bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-4">
      <div>
        <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#002F45]">
          My Bookings ({bookings.length})
        </h2>
        <p className="text-xs sm:text-[13px] text-[#002F45]/70 mt-0.5">
          Real-time status updates for your service requests
        </p>
      </div>

      <div className="space-y-3">
        {bookings.map((b) => (
          <div
            key={b.id}
            className="p-4 rounded-2xl border border-[#002F45]/12 bg-[#F8FAFC] space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold tracking-[0.05em] text-[#002F45] bg-[#BCD4CC]/60 px-2.5 py-0.5 rounded-md">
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

            <p className="text-[15px] font-extrabold text-[#002F45]">
              {b.service_category}
            </p>
            <p className="text-xs sm:text-[13px] text-[#002F45]/75">
              Area: {b.area} • Slot: {b.scheduled_slot}
            </p>
            {b.provider_profiles?.profiles?.full_name && (
              <p className="text-xs sm:text-[13px] text-[#002F45]/75">
                Provider:{" "}
                <span className="font-bold">
                  {b.provider_profiles.profiles.full_name}
                </span>
              </p>
            )}

            {(b.status === "Pending" || b.status === "Accepted") && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => handleCancelBooking(b.id)}
                  className="px-3.5 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  Cancel Booking
                </button>
              </div>
            )}
          </div>
        ))}
        {bookings.length === 0 && (
          <p className="text-sm text-[#002F45]/65 py-4 text-center">
            No bookings yet.
          </p>
        )}
      </div>
    </section>
  );

  const renderProfileSection = () => (
    <section className="w-full min-h-[100vh] bg-white rounded-3xl border border-[#002F45]/10 overflow-hidden shadow-2xs flex flex-col justify-between">
      <div>
        {/* Top WhatsApp-style Profile Banner */}
        <div className="bg-[#002F45] text-white px-6 py-9 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-[#E3A750] text-[#002F45] flex items-center justify-center text-2xl font-extrabold shadow-md ring-4 ring-white/15">
            {initials}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold mt-4">
            {profile?.full_name || "Customer"}
          </h2>
          <span className="mt-2 inline-block bg-[#BCD4CC] text-[#002F45] text-xs font-extrabold uppercase tracking-[0.08em] px-3.5 py-1 rounded-full">
            Verified Customer
          </span>
        </div>

        {/* About / Status Strip */}
        <div className="px-6 py-5 bg-[#F8FAFC] border-b border-[#002F45]/10">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/60">
            About
          </p>
          <p className="text-sm sm:text-[15px] font-semibold text-[#002F45] mt-1">
            Booking trusted home &amp; repair services on Sahulat
          </p>
        </div>

        {/* Info Rows */}
        <div className="divide-y divide-[#002F45]/10 px-6">
          <div className="py-4 flex items-center justify-between gap-4 text-sm">
            <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#002F45]/65">
              Email
            </span>
            <span className="font-bold text-[#002F45] truncate">
              {profile?.email || "—"}
            </span>
          </div>

          <div className="py-4 flex items-center justify-between gap-4 text-sm">
            <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#002F45]/65">
              Phone
            </span>
            <span className="font-bold text-[#002F45]">
              {profile?.phone || "Not added"}
            </span>
          </div>

          <div className="py-4 flex items-center justify-between gap-4 text-sm">
            <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#002F45]/65">
              City
            </span>
            <span className="font-bold text-[#002F45]">
              {profile?.city || "Karachi"}
            </span>
          </div>

          <div className="py-4 flex items-center justify-between gap-4 text-sm">
            <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#002F45]/65">
              Total Bookings
            </span>
            <span className="font-extrabold text-[#002F45]">
              {bookings.length}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Account Footer */}
      <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#002F45]/10 flex items-center justify-between text-xs sm:text-[13px] text-[#002F45]/75 font-semibold">
        <span>Sahulat Customer Account</span>
        <span>Active</span>
      </div>
    </section>
  );

  return (
    <div
      style={{ fontFamily: "'Montserrat', sans-serif" }}
      className="min-h-screen bg-[#F1F5F9] text-[#002F45] flex"
    >
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/45 z-30 lg:hidden"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-[#002F45] text-white flex flex-col justify-between transform transition-transform duration-200 ease-out shrink-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="px-6 py-6 border-b border-white/10 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold tracking-tight">
                  Sahulat
                </span>
                <span className="bg-[#E3A750] text-[#002F45] text-[11px] font-extrabold uppercase tracking-[0.1em] px-2.5 py-0.5 rounded-full">
                  Customer
                </span>
              </div>
              <p className="text-xs text-[#BCD4CC] font-semibold mt-1">
                Home Services Portal
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-sm font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Navigation Menu */}
          <nav
            className="p-4 space-y-1.5"
            aria-label="Customer Sidebar Navigation"
          >
            {SIDEBAR_LINKS.map((item) => {
              const isActive = activeTab === item.id;
              const badgeVal = getBadgeCount(item.id);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-left transition cursor-pointer ${
                    isActive
                      ? "bg-[#E3A750] text-[#002F45] shadow-sm"
                      : "text-white/85 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <div>
                    <p className="text-[14px] font-extrabold leading-tight">
                      {item.label}
                    </p>
                    <p
                      className={`text-xs mt-0.5 ${
                        isActive
                          ? "text-[#002F45]/80 font-semibold"
                          : "text-white/60"
                      }`}
                    >
                      {item.subtitle}
                    </p>
                  </div>

                  {typeof badgeVal === "number" && (
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-extrabold ${
                        isActive
                          ? "bg-[#002F45] text-white"
                          : "bg-white/15 text-white"
                      }`}
                    >
                      {badgeVal}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile & Actions */}
        <div className="p-4 border-t border-white/10 space-y-2.5">
          <div className="px-3.5 py-2.5 rounded-2xl bg-white/10">
            <p className="text-[13px] font-extrabold truncate">
              {profile?.full_name || "Customer"}
            </p>
            <p className="text-xs text-[#BCD4CC] truncate">
              {profile?.email || ""}
            </p>
          </div>

          {onBackHome && (
            <button
              type="button"
              onClick={onBackHome}
              className="w-full py-2.5 rounded-full bg-[#BCD4CC] hover:bg-[#a9c7bd] text-[#002F45] text-xs sm:text-[13px] font-extrabold tracking-[0.03em] transition cursor-pointer"
            >
              Back to Home
            </button>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="w-full py-2.5 rounded-full bg-[#E3A750] hover:bg-[#d6983f] text-[#002F45] text-xs sm:text-[13px] font-extrabold tracking-[0.03em] transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white border-b border-[#002F45]/10 px-4 sm:px-8 py-4 flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden px-3.5 py-2 rounded-xl bg-[#002F45] text-white text-xs font-bold cursor-pointer"
            >
              ☰ Menu
            </button>

            <div>
              <h1 className="text-[20px] sm:text-[24px] font-extrabold tracking-[0.02em] uppercase text-[#002F45]">
                {currentNav.label}
              </h1>
              <p className="text-xs sm:text-[13px] text-[#002F45]/70">
                Welcome back, {profile?.full_name || "Customer"}
              </p>
            </div>
          </div>

          <span className="hidden sm:inline-block text-xs sm:text-[13px] font-extrabold bg-[#BCD4CC]/50 text-[#002F45] px-4 py-1.5 rounded-full">
            {profile?.city || "Karachi"}
          </span>
        </header>

        <main className="p-4 sm:p-8 space-y-6">
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => selectTab("bookings")}
              className="bg-white rounded-3xl p-5 border border-[#002F45]/10 text-left hover:border-[#002F45]/30 transition cursor-pointer"
            >
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/65">
                Active Requests
              </p>
              <p className="text-3xl font-extrabold text-[#002F45] mt-1.5">
                {activeBookingsCount}
              </p>
              <p className="text-xs text-[#002F45]/65 mt-1">
                Pending or in progress
              </p>
            </button>

            <button
              type="button"
              onClick={() => selectTab("bookings")}
              className="bg-white rounded-3xl p-5 border border-[#002F45]/10 text-left hover:border-[#002F45]/30 transition cursor-pointer"
            >
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/65">
                Completed Jobs
              </p>
              <p className="text-3xl font-extrabold text-emerald-700 mt-1.5">
                {completedBookingsCount}
              </p>
              <p className="text-xs text-[#002F45]/65 mt-1">
                Successfully finished services
              </p>
            </button>

            <button
              type="button"
              onClick={() => selectTab("book")}
              className="bg-white rounded-3xl p-5 border border-[#002F45]/10 text-left hover:border-[#002F45]/30 transition cursor-pointer"
            >
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/65">
                Verified Providers
              </p>
              <p className="text-3xl font-extrabold text-[#002F45] mt-1.5">
                {providers.length}
              </p>
              <p className="text-xs text-[#002F45]/65 mt-1">
                Approved &amp; ready to book
              </p>
            </button>
          </div>

          {feedback && (
            <div className="p-4 rounded-2xl bg-[#BCD4CC] border border-[#002F45]/25 text-sm font-extrabold text-[#002F45]">
              {feedback}
            </div>
          )}

          {activeTab === "overview" && renderRecentBookingsTable()}

          {activeTab === "book" && renderBookingFormSection()}

          {activeTab === "bookings" && renderBookingsListSection()}

          {activeTab === "profile" && renderProfileSection()}
        </main>
      </div>
    </div>
  );
}