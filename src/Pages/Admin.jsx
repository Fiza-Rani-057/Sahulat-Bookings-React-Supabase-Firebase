import React, { useEffect, useState, useCallback } from "react";
import supabase from "./supabase";
const APPROVAL_BADGE = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
};

const BOOKING_BADGE = {
  Pending: "bg-amber-100 text-amber-800",
  Accepted: "bg-sky-100 text-sky-800",
  "In Progress": "bg-indigo-100 text-indigo-800",
  Completed: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-800",
};

export default function AdminDashboard({ profile, onBackHome, onLogout }) {
  const [providers, setProviders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const loadAdminData = useCallback(async () => {
    setErrorMsg("");

    const [{ data: provs, error: provError }, { data: bkgs, error: bkgError }] =
      await Promise.all([
        supabase
          .from("provider_profiles")
          .select("*, profiles(full_name, email, phone, city)")
          .order("created_at", { ascending: false }),
        supabase
          .from("bookings")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

    if (provError) {
      setErrorMsg(`Failed to load providers: ${provError.message}`);
    } else {
      setProviders(provs || []);
    }

    if (bkgError) {
      setErrorMsg((prev) =>
        prev ? `${prev} | Bookings error: ${bkgError.message}` : `Failed to load bookings: ${bkgError.message}`
      );
    } else {
      setBookings(bkgs || []);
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
        () => {
          loadAdminData();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings" },
        () => {
          loadAdminData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadAdminData]);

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
      setErrorMsg(`Could not update approval status: ${error.message}`);
      return;
    }

    setStatusMsg(`Provider marked as ${nextStatus}.`);
    await loadAdminData();
  };

  const filteredProviders =
    filterStatus === "all"
      ? providers
      : providers.filter((p) => p.approval_status === filterStatus);

  const pendingCount = providers.filter((p) => p.approval_status === "pending").length;
  const approvedCount = providers.filter((p) => p.approval_status === "approved").length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#002F45]">
      <header className="bg-[#002F45] text-white">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-extrabold">Sahulat</span>
            <span className="bg-[#E3A750] text-[#002F45] text-xs font-extrabold uppercase px-3 py-1 rounded-full">
              Admin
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
          <h1 className="text-2xl sm:text-3xl font-extrabold">Admin Control Panel</h1>
          <p className="text-sm text-[#002F45]/70">
            Signed in as {profile.full_name}. Review provider onboarding requests and monitor bookings.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-3xl p-5 border border-[#002F45]/10">
            <p className="text-xs font-bold uppercase text-[#002F45]/60">Pending Approvals</p>
            <p className="text-2xl font-extrabold mt-1">{pendingCount}</p>
          </div>
          <div className="bg-white rounded-3xl p-5 border border-[#002F45]/10">
            <p className="text-xs font-bold uppercase text-[#002F45]/60">Approved Providers</p>
            <p className="text-2xl font-extrabold mt-1">{approvedCount}</p>
          </div>
          <div className="bg-white rounded-3xl p-5 border border-[#002F45]/10">
            <p className="text-xs font-bold uppercase text-[#002F45]/60">Total Bookings</p>
            <p className="text-2xl font-extrabold mt-1">{bookings.length}</p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm font-bold text-red-700">
            {errorMsg}
          </div>
        )}

        {statusMsg && (
          <div className="p-4 rounded-2xl bg-[#BCD4CC]/50 border border-[#002F45]/20 text-sm font-bold">
            {statusMsg}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-3xl p-8 border border-[#002F45]/10 text-sm font-bold">
            Loading admin records...
          </div>
        ) : (
          <>
            {/* Provider Approvals */}
            <section className="bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold">
                  Provider Applications ({filteredProviders.length})
                </h2>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-[#002F45]/20 text-xs font-bold bg-white w-full sm:w-44"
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
                        <p className="font-extrabold text-sm">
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
                      <p className="text-xs text-[#002F45]/75">
                        {prov.service_category} • {prov.price_range} • {prov.experience_years} yrs exp
                      </p>
                      <p className="text-xs text-[#002F45]/65">
                        Areas: {(prov.areas || []).join(", ") || "N/A"} •{" "}
                        {prov.profiles?.email || ""}
                        {prov.profiles?.phone ? ` • ${prov.profiles.phone}` : ""}
                      </p>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={updatingId === prov.id || prov.approval_status === "approved"}
                        onClick={() => handleApprovalChange(prov.id, "approved")}
                        className="px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={updatingId === prov.id || prov.approval_status === "rejected"}
                        onClick={() => handleApprovalChange(prov.id, "rejected")}
                        className="px-4 py-1.5 rounded-full text-xs font-bold bg-red-100 hover:bg-red-200 disabled:opacity-45 text-red-700 cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}

                {filteredProviders.length === 0 && (
                  <p className="text-sm text-[#002F45]/60">
                    No provider profiles in this filter.
                  </p>
                )}
              </div>
            </section>

            {/* All Bookings */}
            <section className="bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-4">
              <h2 className="text-xl font-extrabold">All Bookings ({bookings.length})</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#002F45]/15 text-xs uppercase text-[#002F45]/70">
                      <th className="py-2.5 pr-4">Tracking ID</th>
                      <th className="py-2.5 pr-4">Service</th>
                      <th className="py-2.5 pr-4">Area</th>
                      <th className="py-2.5 pr-4">Time Slot</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((bkg) => (
                      <tr key={bkg.id} className="border-b border-[#002F45]/10">
                        <td className="py-3 pr-4 font-extrabold">{bkg.tracking_number}</td>
                        <td className="py-3 pr-4">{bkg.service_category}</td>
                        <td className="py-3 pr-4">{bkg.area}</td>
                        <td className="py-3 pr-4">{bkg.scheduled_slot}</td>
                        <td className="py-3">
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                              BOOKING_BADGE[bkg.status] || "bg-slate-100 text-slate-800"
                            }`}
                          >
                            {bkg.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {bookings.length === 0 && (
                      <tr>
                        <td colSpan="5" className="py-4 text-sm text-[#002F45]/60">
                          No bookings created yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}