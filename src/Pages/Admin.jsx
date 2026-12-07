import React, { useEffect, useState, useCallback } from "react";
import supabase from "./supabse";

const APPROVAL_BADGE = {
  pending: "bg-amber-100 text-amber-800 border border-amber-200",
  approved: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  rejected: "bg-red-100 text-red-800 border border-red-200",
};

const BOOKING_BADGE = {
  Pending: "bg-amber-100 text-amber-800",
  Accepted: "bg-sky-100 text-sky-800",
  "In Progress": "bg-indigo-100 text-indigo-800",
  Completed: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-800",
};

const SIDEBAR_LINKS = [
  {
    id: "overview",
    label: "Overview",
    subtitle: "Stats & live summary",
  },
  {
    id: "providers",
    label: "Providers",
    subtitle: "Approve & verify accounts",
  },
  {
    id: "bookings",
    label: "Bookings",
    subtitle: "Track & update jobs",
  },
  {
    id: "users",
    label: "Users",
    subtitle: "Customers & providers",
  },
];

export default function AdminDashboard({ profile, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [providers, setProviders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);

  const [filterStatus, setFilterStatus] = useState("all");
  const [bookingFilter, setBookingFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const loadAdminData = useCallback(async () => {
    setErrorMsg("");

    const [
      { data: provs, error: provError },
      { data: bkgs, error: bkgError },
      { data: allUsers, error: usersError },
    ] = await Promise.all([
      supabase
        .from("provider_profiles")
        .select("*, profiles(full_name, email, phone, city)")
        .order("created_at", { ascending: false }),
      supabase
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("profiles")
        .select("*")
        .neq("role", "admin")
        .order("created_at", { ascending: false }),
    ]);

    if (provError) {
      setErrorMsg(`Providers error: ${provError.message}`);
    } else {
      setProviders(provs || []);
    }

    if (bkgError) {
      setErrorMsg((prev) =>
        prev
          ? `${prev} | Bookings error: ${bkgError.message}`
          : `Bookings error: ${bkgError.message}`
      );
    } else {
      setBookings(bkgs || []);
    }

    if (!usersError) {
      setUsers(allUsers || []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadAdminData();

    const channel = supabase
      .channel("admin-realtime-monitor")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "provider_profiles" },
        () => loadAdminData()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings" },
        () => loadAdminData()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => loadAdminData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadAdminData]);

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
    setStatusMsg("");
  };

  const handleApprovalChange = async (providerId, nextStatus) => {
    setUpdatingId(providerId);
    setStatusMsg("");
    setErrorMsg("");

    const { error } = await supabase
      .from("provider_profiles")
      .update({ approval_status: nextStatus })
      .eq("id", providerId);

    setUpdatingId("");

    if (error) {
      setErrorMsg(`Could not update status: ${error.message}`);
      return;
    }

    setStatusMsg(`Provider status updated to "${nextStatus}".`);
    await loadAdminData();
  };

  const handleBookingStatusChange = async (bookingId, nextStatus) => {
    setUpdatingId(bookingId);
    setStatusMsg("");
    setErrorMsg("");

    const { error } = await supabase
      .from("bookings")
      .update({ status: nextStatus })
      .eq("id", bookingId);

    setUpdatingId("");

    if (error) {
      setErrorMsg(`Booking update failed: ${error.message}`);
      return;
    }

    setStatusMsg(`Booking marked as "${nextStatus}".`);
    await loadAdminData();
  };

  const pendingCount = providers.filter(
    (p) => p.approval_status === "pending"
  ).length;
  const approvedCount = providers.filter(
    (p) => p.approval_status === "approved"
  ).length;
  const completedBookings = bookings.filter(
    (b) => b.status === "Completed"
  ).length;

  const getBadgeCount = (id) => {
    if (id === "providers") return pendingCount;
    if (id === "bookings") return bookings.length;
    if (id === "users") return users.length;
    return null;
  };

  const filteredProviders = providers.filter((p) => {
    const matchesStatus =
      filterStatus === "all" || p.approval_status === filterStatus;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      (p.profiles?.full_name || "").toLowerCase().includes(q) ||
      (p.profiles?.email || "").toLowerCase().includes(q) ||
      (p.service_category || "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = bookingFilter === "all" || b.status === bookingFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      (b.tracking_number || "").toLowerCase().includes(q) ||
      (b.service_category || "").toLowerCase().includes(q) ||
      (b.area || "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredUsers = users.filter((u) => {
    if (
      String(u.role || "")
        .trim()
        .toLowerCase() === "admin"
    )
      return false;

    const q = searchQuery.toLowerCase();
    return (
      !q ||
      (u.full_name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.role || "").toLowerCase().includes(q) ||
      (u.city || "").toLowerCase().includes(q)
    );
  });

  const currentNav =
    SIDEBAR_LINKS.find((item) => item.id === activeTab) || SIDEBAR_LINKS[0];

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

      {/* Active Sidebar */}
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
                  Admin
                </span>
              </div>
              <p className="text-xs text-[#BCD4CC] font-semibold mt-1">
                Control &amp; Moderation Panel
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
            aria-label="Admin Sidebar Navigation"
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
                      : "text-white/80 hover:bg-white/10 hover:text-white"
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

        {/* Bottom Admin Account & Logout */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="px-3.5 py-2.5 rounded-2xl bg-white/5 border border-white/10">
            <p className="text-[13px] font-extrabold truncate">
              {profile?.full_name || "Admin User"}
            </p>
            <p className="text-xs text-white/65 truncate">
              {profile?.email || "admin@sahulat.pk"}
            </p>
          </div>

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
        <header className="bg-white border-b border-[#002F45]/10 px-4 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sticky top-0 z-20">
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
                {currentNav.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search records..."
              className="px-4 py-2 rounded-full border border-[#002F45]/15 bg-[#F8FAFC] text-xs sm:text-[13px] w-full sm:w-64 outline-none focus:border-[#002F45]"
            />
            <button
              type="button"
              onClick={loadAdminData}
              className="px-4 py-2 rounded-full bg-[#002F45] hover:bg-[#003f5c] text-white text-xs sm:text-[13px] font-bold transition cursor-pointer shrink-0"
            >
              Refresh
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-8 space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => selectTab("providers")}
              className="bg-white rounded-3xl p-5 border border-[#002F45]/10 text-left hover:border-[#002F45]/30 transition cursor-pointer"
            >
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/65">
                Pending Providers
              </p>
              <p className="text-3xl font-extrabold text-amber-600 mt-1.5">
                {pendingCount}
              </p>
              <p className="text-xs text-[#002F45]/65 mt-1">
                Click to review requests
              </p>
            </button>

            <button
              type="button"
              onClick={() => selectTab("providers")}
              className="bg-white rounded-3xl p-5 border border-[#002F45]/10 text-left hover:border-[#002F45]/30 transition cursor-pointer"
            >
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/65">
                Approved Providers
              </p>
              <p className="text-3xl font-extrabold text-emerald-600 mt-1.5">
                {approvedCount}
              </p>
              <p className="text-xs text-[#002F45]/65 mt-1">
                Verified active providers
              </p>
            </button>

            <button
              type="button"
              onClick={() => selectTab("bookings")}
              className="bg-white rounded-3xl p-5 border border-[#002F45]/10 text-left hover:border-[#002F45]/30 transition cursor-pointer"
            >
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/65">
                Total Bookings
              </p>
              <p className="text-3xl font-extrabold text-[#002F45] mt-1.5">
                {bookings.length}
              </p>
              <p className="text-xs text-[#002F45]/65 mt-1">
                {completedBookings} completed
              </p>
            </button>

            <button
              type="button"
              onClick={() => selectTab("users")}
              className="bg-white rounded-3xl p-5 border border-[#002F45]/10 text-left hover:border-[#002F45]/30 transition cursor-pointer"
            >
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/65">
                Total Users
              </p>
              <p className="text-3xl font-extrabold text-[#002F45] mt-1.5">
                {users.length}
              </p>
              <p className="text-xs text-[#002F45]/65 mt-1">
                Registered profiles
              </p>
            </button>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs sm:text-[13px] font-bold text-red-700">
              {errorMsg}
            </div>
          )}

          {statusMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-[13px] font-bold text-emerald-800">
              {statusMsg}
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-3xl p-10 border border-[#002F45]/10 text-sm font-bold text-center">
              Loading admin records...
            </div>
          ) : (
            <>
              {/* Overview Quick Summary */}
              {activeTab === "overview" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <section className="bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[17px] font-extrabold text-[#002F45]">
                        Recent Provider Requests
                      </h2>
                      <button
                        type="button"
                        onClick={() => selectTab("providers")}
                        className="text-xs sm:text-[13px] font-bold text-[#002F45] underline cursor-pointer"
                      >
                        View all
                      </button>
                    </div>
                    {providers.slice(0, 4).map((prov) => (
                      <div
                        key={prov.id}
                        className="p-3.5 rounded-2xl border border-[#002F45]/10 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold truncate">
                            {prov.profiles?.full_name || "Provider"}
                          </p>
                          <p className="text-xs text-[#002F45]/70 truncate">
                            {prov.service_category}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full shrink-0 ${
                            APPROVAL_BADGE[prov.approval_status] ||
                            "bg-slate-100 text-slate-800"
                          }`}
                        >
                          {prov.approval_status}
                        </span>
                      </div>
                    ))}
                    {providers.length === 0 && (
                      <p className="text-xs sm:text-[13px] text-[#002F45]/65 py-3">
                        No provider applications yet.
                      </p>
                    )}
                  </section>

                  <section className="bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[17px] font-extrabold text-[#002F45]">
                        Recent Bookings
                      </h2>
                      <button
                        type="button"
                        onClick={() => selectTab("bookings")}
                        className="text-xs sm:text-[13px] font-bold text-[#002F45] underline cursor-pointer"
                      >
                        View all
                      </button>
                    </div>
                    {bookings.slice(0, 4).map((bkg) => (
                      <div
                        key={bkg.id}
                        className="p-3.5 rounded-2xl border border-[#002F45]/10 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold truncate">
                            {bkg.tracking_number} • {bkg.service_category}
                          </p>
                          <p className="text-xs text-[#002F45]/70 truncate">
                            {bkg.area} • {bkg.scheduled_slot}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                            BOOKING_BADGE[bkg.status] ||
                            "bg-slate-100 text-slate-800"
                          }`}
                        >
                          {bkg.status}
                        </span>
                      </div>
                    ))}
                    {bookings.length === 0 && (
                      <p className="text-xs sm:text-[13px] text-[#002F45]/65 py-3">
                        No bookings created yet.
                      </p>
                    )}
                  </section>
                </div>
              )}

              {/* Providers Tab */}
              {activeTab === "providers" && (
                <section className="bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-[19px] font-extrabold text-[#002F45]">
                        Provider Applications ({filteredProviders.length})
                      </h2>
                      <p className="text-xs sm:text-[13px] text-[#002F45]/70">
                        Approve or reject service provider requests
                      </p>
                    </div>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-3.5 py-2 rounded-xl border border-[#002F45]/20 text-xs sm:text-[13px] font-bold bg-white w-full sm:w-44"
                    >
                      <option value="all">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    {filteredProviders.map((prov) => (
                      <div
                        key={prov.id}
                        className="p-4 rounded-2xl border border-[#002F45]/10 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-extrabold text-[15px]">
                              {prov.profiles?.full_name || "Provider"}
                            </p>
                            <span
                              className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                                APPROVAL_BADGE[prov.approval_status] ||
                                "bg-slate-100 text-slate-800"
                              }`}
                            >
                              {prov.approval_status}
                            </span>
                          </div>
                          <p className="text-xs sm:text-[13px] text-[#002F45]/80">
                            {prov.service_category} • {prov.price_range} •{" "}
                            {prov.experience_years} yrs exp
                          </p>
                          <p className="text-xs text-[#002F45]/65">
                            Areas: {(prov.areas || []).join(", ") || "N/A"} •{" "}
                            {prov.profiles?.email || ""}
                            {prov.profiles?.phone
                              ? ` • ${prov.profiles.phone}`
                              : ""}
                          </p>
                        </div>

                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={
                              updatingId === prov.id ||
                              prov.approval_status === "approved"
                            }
                            onClick={() =>
                              handleApprovalChange(prov.id, "approved")
                            }
                            className="px-4 py-2 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={
                              updatingId === prov.id ||
                              prov.approval_status === "rejected"
                            }
                            onClick={() =>
                              handleApprovalChange(prov.id, "rejected")
                            }
                            className="px-4 py-2 rounded-full text-xs font-bold bg-red-100 hover:bg-red-200 disabled:opacity-40 text-red-700 cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}

                    {filteredProviders.length === 0 && (
                      <p className="text-sm text-[#002F45]/65 py-4 text-center">
                        No provider profiles found.
                      </p>
                    )}
                  </div>
                </section>
              )}

              {/* Bookings Tab */}
              {activeTab === "bookings" && (
                <section className="bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-[19px] font-extrabold text-[#002F45]">
                        Bookings ({filteredBookings.length})
                      </h2>
                      <p className="text-xs sm:text-[13px] text-[#002F45]/70">
                        View and manage service booking statuses
                      </p>
                    </div>
                    <select
                      value={bookingFilter}
                      onChange={(e) => setBookingFilter(e.target.value)}
                      className="px-3.5 py-2 rounded-xl border border-[#002F45]/20 text-xs sm:text-[13px] font-bold bg-white w-full sm:w-44"
                    >
                      <option value="all">All Bookings</option>
                      <option value="Pending">Pending</option>
                      <option value="Accepted">Accepted</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#002F45]/15 text-xs uppercase tracking-[0.06em] text-[#002F45]/75">
                          <th className="py-3 pr-4">Tracking ID</th>
                          <th className="py-3 pr-4">Service</th>
                          <th className="py-3 pr-4">Area</th>
                          <th className="py-3 pr-4">Time Slot</th>
                          <th className="py-3 pr-4">Status</th>
                          <th className="py-3">Update</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBookings.map((bkg) => (
                          <tr
                            key={bkg.id}
                            className="border-b border-[#002F45]/10"
                          >
                            <td className="py-3 pr-4 font-extrabold">
                              {bkg.tracking_number}
                            </td>
                            <td className="py-3 pr-4">
                              {bkg.service_category}
                            </td>
                            <td className="py-3 pr-4">{bkg.area}</td>
                            <td className="py-3 pr-4">{bkg.scheduled_slot}</td>
                            <td className="py-3 pr-4">
                              <span
                                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                                  BOOKING_BADGE[bkg.status] ||
                                  "bg-slate-100 text-slate-800"
                                }`}
                              >
                                {bkg.status}
                              </span>
                            </td>
                            <td className="py-3">
                              <select
                                disabled={updatingId === bkg.id}
                                value={bkg.status}
                                onChange={(e) =>
                                  handleBookingStatusChange(
                                    bkg.id,
                                    e.target.value
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-lg border border-[#002F45]/20 text-xs font-semibold bg-white"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Accepted">Accepted</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}

                        {filteredBookings.length === 0 && (
                          <tr>
                            <td
                              colSpan="6"
                              className="py-6 text-center text-sm text-[#002F45]/65"
                            >
                              No bookings found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Users Tab */}
              {activeTab === "users" && (
                <section className="bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-4">
                  <h2 className="text-[19px] font-extrabold text-[#002F45]">
                    Registered Users ({filteredUsers.length})
                  </h2>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#002F45]/15 text-xs uppercase tracking-[0.06em] text-[#002F45]/75">
                          <th className="py-3 pr-4">Name</th>
                          <th className="py-3 pr-4">Email</th>
                          <th className="py-3 pr-4">Phone</th>
                          <th className="py-3 pr-4">City</th>
                          <th className="py-3">Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((u) => (
                          <tr
                            key={u.id}
                            className="border-b border-[#002F45]/10"
                          >
                            <td className="py-3 pr-4 font-bold">
                              {u.full_name || "N/A"}
                            </td>
                            <td className="py-3 pr-4">{u.email}</td>
                            <td className="py-3 pr-4">{u.phone || "—"}</td>
                            <td className="py-3 pr-4">{u.city || "—"}</td>
                            <td className="py-3">
                              <span className="text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#BCD4CC]/60 text-[#002F45]">
                                {u.role}
                              </span>
                            </td>
                          </tr>
                        ))}

                        {filteredUsers.length === 0 && (
                          <tr>
                            <td
                              colSpan="5"
                              className="py-6 text-center text-sm text-[#002F45]/65"
                            >
                              No users found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}