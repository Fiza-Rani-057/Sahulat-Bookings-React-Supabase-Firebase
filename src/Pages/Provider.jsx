import React, { useEffect, useState, useCallback } from "react";
import supabase from "./supabse";

const STATUS_BADGE = {
  Pending: "bg-amber-100 text-amber-800 border border-amber-200",
  Accepted: "bg-sky-100 text-sky-800 border border-sky-200",
  "In Progress": "bg-indigo-100 text-indigo-800 border border-indigo-200",
  Completed: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  Cancelled: "bg-red-100 text-red-800 border border-red-200",
};

const APPROVAL_BADGE = {
  pending: "bg-amber-100 text-amber-800 border border-amber-200",
  approved: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  rejected: "bg-red-100 text-red-800 border border-red-200",
  "not submitted": "bg-slate-100 text-slate-800 border border-slate-200",
};

const SIDEBAR_LINKS = [
  {
    id: "overview",
    label: "Overview",
    subtitle: "Stats & customer bookings",
  },
  {
    id: "profile-setup",
    label: "Service Profile",
    subtitle: "Category, areas & pricing",
  },
  {
    id: "jobs",
    label: "My Jobs",
    subtitle: "Customer bookings table",
  },
  {
    id: "account",
    label: "My Profile",
    subtitle: "Account & approval status",
  },
];

export default function ProviderDashboard({ profile, onBackHome, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [providerProfile, setProviderProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [serviceCategory, setServiceCategory] = useState("Plumbing Services");
  const [areasInput, setAreasInput] = useState("DHA, Clifton");
  const [priceRange, setPriceRange] = useState("PKR 1,500 - 4,000");
  const [experienceYears, setExperienceYears] = useState(2);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingJobId, setUpdatingJobId] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const providerUserId = profile?.id;

  const loadProviderAndJobs = useCallback(async () => {
    if (!providerUserId) return;
    setErrorMsg("");

    const { data: prov, error: provError } = await supabase
      .from("provider_profiles")
      .select("*")
      .eq("user_id", providerUserId)
      .maybeSingle();

    if (provError) {
      setErrorMsg(`Failed to load provider profile: ${provError.message}`);
      setLoading(false);
      return;
    }

    setProviderProfile(prov || null);

    if (prov) {
      setServiceCategory(prov.service_category);
      setAreasInput((prov.areas || []).join(", "));
      setPriceRange(prov.price_range);
      setExperienceYears(prov.experience_years);

      const { data: jobRows, error: jobsError } = await supabase
        .from("bookings")
        .select("*, profiles!bookings_customer_id_fkey(full_name, phone)")
        .eq("provider_id", prov.id)
        .order("created_at", { ascending: false });

      if (jobsError) {
        setErrorMsg(`Failed to load jobs: ${jobsError.message}`);
      } else {
        setJobs(jobRows || []);
      }
    } else {
      setJobs([]);
    }

    setLoading(false);
  }, [providerUserId]);

  useEffect(() => {
    if (!providerUserId) return;

    loadProviderAndJobs();

    const channel = supabase
      .channel(`provider-jobs-${providerUserId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookings",
        },
        () => {
          loadProviderAndJobs();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "provider_profiles",
          filter: `user_id=eq.${providerUserId}`,
        },
        () => {
          loadProviderAndJobs();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [providerUserId, loadProviderAndJobs]);

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
    setStatusMsg("");
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!providerUserId) return;

    setSaving(true);
    setStatusMsg("");
    setErrorMsg("");

    const areasArray = areasInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (areasArray.length === 0) {
      setSaving(false);
      setErrorMsg("Please enter at least one service area.");
      return;
    }

    if (providerProfile) {
      const { error } = await supabase
        .from("provider_profiles")
        .update({
          service_category: serviceCategory,
          areas: areasArray,
          price_range: priceRange.trim(),
          experience_years: Number(experienceYears) || 0,
        })
        .eq("id", providerProfile.id);

      setSaving(false);
      if (error) {
        setErrorMsg(`Update failed: ${error.message}`);
        return;
      }
      setStatusMsg("Provider profile updated.");
    } else {
      const { error } = await supabase.from("provider_profiles").insert({
        user_id: providerUserId,
        service_category: serviceCategory,
        areas: areasArray,
        price_range: priceRange.trim(),
        experience_years: Number(experienceYears) || 0,
        approval_status: "pending",
      });

      setSaving(false);
      if (error) {
        setErrorMsg(`Submission failed: ${error.message}`);
        return;
      }
      setStatusMsg("Profile submitted! Status is Pending until Admin approves.");
    }

    await loadProviderAndJobs();
  };

  const handleJobStatusChange = async (jobId, nextStatus) => {
    setUpdatingJobId(jobId);
    setErrorMsg("");
    setStatusMsg("");

    const { error } = await supabase
      .from("bookings")
      .update({ status: nextStatus })
      .eq("id", jobId);

    setUpdatingJobId("");

    if (error) {
      setErrorMsg(`Status update failed: ${error.message}`);
      return;
    }

    setStatusMsg(`Job status updated to ${nextStatus}.`);
    await loadProviderAndJobs();
  };

  const approvalKey = providerProfile?.approval_status || "not submitted";
  const pendingJobsCount = jobs.filter((j) => j.status === "Pending").length;
  const activeJobsCount = jobs.filter((j) =>
    ["Accepted", "In Progress"].includes(j.status)
  ).length;
  const completedJobsCount = jobs.filter(
    (j) => j.status === "Completed"
  ).length;

  const getBadgeCount = (id) => {
    if (id === "jobs") return jobs.length;
    return null;
  };

  const currentNav =
    SIDEBAR_LINKS.find((item) => item.id === activeTab) || SIDEBAR_LINKS[0];

  const initials = (profile?.full_name || "P")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const renderProviderFormSection = () => (
    <section className="w-full min-h-[100vh] bg-white rounded-3xl p-6 sm:p-8 border border-[#002F45]/10 flex flex-col justify-between">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#002F45]">
              Service Profile Setup
            </h2>
            <p className="text-xs sm:text-[13px] text-[#002F45]/70 mt-0.5">
              Configure your service category, areas, and price range
            </p>
          </div>
          <span
            className={`text-xs font-extrabold uppercase tracking-[0.06em] px-3 py-1 rounded-full ${
              APPROVAL_BADGE[approvalKey] || "bg-slate-100 text-slate-800"
            }`}
          >
            {approvalKey}
          </span>
        </div>

        {approvalKey === "pending" && (
          <p className="text-xs sm:text-[13px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 p-3.5 rounded-xl">
            Your profile is pending admin approval before appearing to customers.
          </p>
        )}

        {approvalKey === "rejected" && (
          <p className="text-xs sm:text-[13px] font-semibold text-red-700 bg-red-50 border border-red-200 p-3.5 rounded-xl">
            Your application was rejected. Update details and contact admin for review.
          </p>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-xs sm:text-[13px] font-bold mb-1 text-[#002F45]">
              Service Category
            </label>
            <select
              value={serviceCategory}
              onChange={(e) => setServiceCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm sm:text-[15px] font-semibold bg-white text-[#002F45] outline-none focus:border-[#002F45]"
            >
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
          </div>

          <div>
            <label className="block text-xs sm:text-[13px] font-bold mb-1 text-[#002F45]">
              Service Areas (comma separated)
            </label>
            <input
              type="text"
              value={areasInput}
              onChange={(e) => setAreasInput(e.target.value)}
              placeholder="DHA, Clifton, Gulshan"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm sm:text-[15px] text-[#002F45] outline-none focus:border-[#002F45]"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-[13px] font-bold mb-1 text-[#002F45]">
              Price Range
            </label>
            <input
              type="text"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              placeholder="PKR 1,500 - 4,000"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm sm:text-[15px] text-[#002F45] outline-none focus:border-[#002F45]"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-[13px] font-bold mb-1 text-[#002F45]">
              Experience (Years)
            </label>
            <input
              type="number"
              min="0"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm sm:text-[15px] text-[#002F45] outline-none focus:border-[#002F45]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#E3A750] hover:bg-[#d6983f] disabled:bg-[#E3A750] disabled:opacity-75 text-[#002F45] font-extrabold text-sm sm:text-[15px] tracking-[0.03em] py-3.5 rounded-full shadow-sm transition cursor-pointer"
          >
            {saving
              ? "Saving..."
              : providerProfile
              ? "Update Profile"
              : "Submit for Approval"}
          </button>
        </form>
      </div>

      <div className="pt-6 mt-6 border-t border-[#002F45]/10 flex items-center justify-between text-xs sm:text-[13px] text-[#002F45]/75 font-semibold">
        <span>Sahulat Provider Service Settings</span>
        <span className="uppercase">{approvalKey}</span>
      </div>
    </section>
  );

  const renderJobsTableSection = () => (
    <section className="bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-4">
      <div>
        <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#002F45]">
          My Jobs ({jobs.length})
        </h2>
        <p className="text-xs sm:text-[13px] text-[#002F45]/70 mt-0.5">
          Customer bookings and live status controls
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#002F45]/15 text-xs uppercase tracking-[0.06em] text-[#002F45]/75">
              <th className="py-3 pr-4">Tracking ID</th>
              <th className="py-3 pr-4">Customer</th>
              <th className="py-3 pr-4">Service</th>
              <th className="py-3 pr-4">Area &amp; Slot</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Change Status</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id} className="border-b border-[#002F45]/10">
                <td className="py-3.5 pr-4 font-extrabold text-[#002F45]">
                  {job.tracking_number}
                </td>
                <td className="py-3.5 pr-4">
                  <p className="font-bold text-[#002F45]">
                    {job.profiles?.full_name || "Customer"}
                  </p>
                  {job.profiles?.phone && (
                    <p className="text-xs text-[#002F45]/65">
                      {job.profiles.phone}
                    </p>
                  )}
                </td>
                <td className="py-3.5 pr-4">
                  <p className="font-semibold text-[#002F45]">
                    {job.service_category}
                  </p>
                  {job.notes && (
                    <p className="text-xs text-[#002F45]/65 italic">
                      {job.notes}
                    </p>
                  )}
                </td>
                <td className="py-3.5 pr-4 text-xs sm:text-[13px] text-[#002F45]/80">
                  <p className="font-semibold">{job.area}</p>
                  <p>{job.scheduled_slot}</p>
                </td>
                <td className="py-3.5 pr-4">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      STATUS_BADGE[job.status] || "bg-slate-100 text-slate-800"
                    }`}
                  >
                    {job.status}
                  </span>
                </td>
                <td className="py-3.5">
                  <select
                    disabled={updatingJobId === job.id}
                    value={job.status}
                    onChange={(e) =>
                      handleJobStatusChange(job.id, e.target.value)
                    }
                    className="px-3 py-1.5 rounded-xl border border-[#002F45]/20 bg-white text-xs font-bold text-[#002F45] outline-none focus:border-[#002F45] cursor-pointer"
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

            {jobs.length === 0 && (
              <tr>
                <td
                  colSpan="6"
                  className="py-6 text-center text-sm text-[#002F45]/65"
                >
                  No customer bookings assigned yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderAccountSection = () => (
    <section className="w-full min-h-[100vh] bg-white rounded-3xl border border-[#002F45]/10 overflow-hidden shadow-2xs flex flex-col justify-between">
      <div>
        <div className="bg-[#002F45] text-white px-6 py-9 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-[#E3A750] text-[#002F45] flex items-center justify-center text-2xl font-extrabold shadow-md ring-4 ring-white/15">
            {initials}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold mt-4">
            {profile?.full_name || "Provider"}
          </h2>
          <span
            className={`mt-2 inline-block text-xs font-extrabold uppercase tracking-[0.08em] px-3.5 py-1 rounded-full ${
              APPROVAL_BADGE[approvalKey] || "bg-[#BCD4CC] text-[#002F45]"
            }`}
          >
            Status: {approvalKey}
          </span>
        </div>

        <div className="px-6 py-5 bg-[#F8FAFC] border-b border-[#002F45]/10">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/60">
            Service Summary
          </p>
          <p className="text-sm sm:text-[15px] font-semibold text-[#002F45] mt-1">
            {providerProfile
              ? `${providerProfile.service_category} (${providerProfile.price_range})`
              : "Complete your service profile to submit for admin approval"}
          </p>
        </div>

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
              Service Areas
            </span>
            <span className="font-bold text-[#002F45]">
              {(providerProfile?.areas || []).join(", ") || "Not set"}
            </span>
          </div>

          <div className="py-4 flex items-center justify-between gap-4 text-sm">
            <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#002F45]/65">
              Total Jobs
            </span>
            <span className="font-extrabold text-[#002F45]">{jobs.length}</span>
          </div>
        </div>
      </div>

      <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#002F45]/10 flex items-center justify-between text-xs sm:text-[13px] text-[#002F45]/75 font-semibold">
        <span>Sahulat Provider Account</span>
        <span className="uppercase">{approvalKey}</span>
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

      {/* Active Provider Sidebar */}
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
                  Provider
                </span>
              </div>
              <p className="text-xs text-[#BCD4CC] font-semibold mt-1">
                Service Partner Portal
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

          {/* Navigation Links */}
          <nav
            className="p-4 space-y-1.5"
            aria-label="Provider Sidebar Navigation"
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

        {/* Bottom Provider Info & Actions */}
        <div className="p-4 border-t border-white/10 space-y-2.5">
          <div className="px-3.5 py-2.5 rounded-2xl bg-white/10">
            <p className="text-[13px] font-extrabold truncate">
              {profile?.full_name || "Provider"}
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
        {/* Top Header */}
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
                Welcome, {profile?.full_name || "Provider"}
              </p>
            </div>
          </div>

          <span
            className={`text-xs font-extrabold uppercase tracking-[0.06em] px-3.5 py-1 rounded-full ${
              APPROVAL_BADGE[approvalKey] || "bg-slate-100 text-slate-800"
            }`}
          >
            {approvalKey}
          </span>
        </header>

        <main className="p-4 sm:p-8 space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => selectTab("jobs")}
              className="bg-white rounded-3xl p-5 border border-[#002F45]/10 text-left hover:border-[#002F45]/30 transition cursor-pointer"
            >
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/65">
                Pending Requests
              </p>
              <p className="text-3xl font-extrabold text-amber-600 mt-1.5">
                {pendingJobsCount}
              </p>
              <p className="text-xs text-[#002F45]/65 mt-1">
                Awaiting status update
              </p>
            </button>

            <button
              type="button"
              onClick={() => selectTab("jobs")}
              className="bg-white rounded-3xl p-5 border border-[#002F45]/10 text-left hover:border-[#002F45]/30 transition cursor-pointer"
            >
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/65">
                Active Jobs
              </p>
              <p className="text-3xl font-extrabold text-[#002F45] mt-1.5">
                {activeJobsCount}
              </p>
              <p className="text-xs text-[#002F45]/65 mt-1">
                Accepted or in progress
              </p>
            </button>

            <button
              type="button"
              onClick={() => selectTab("jobs")}
              className="bg-white rounded-3xl p-5 border border-[#002F45]/10 text-left hover:border-[#002F45]/30 transition cursor-pointer"
            >
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/65">
                Completed Jobs
              </p>
              <p className="text-3xl font-extrabold text-emerald-700 mt-1.5">
                {completedJobsCount}
              </p>
              <p className="text-xs text-[#002F45]/65 mt-1">
                Finished bookings
              </p>
            </button>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm font-bold text-red-700">
              {errorMsg}
            </div>
          )}

          {statusMsg && (
            <div className="p-4 rounded-2xl bg-[#BCD4CC] border border-[#002F45]/25 text-sm font-extrabold text-[#002F45]">
              {statusMsg}
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-3xl p-8 border border-[#002F45]/10 text-sm font-bold text-center">
              Loading provider workspace...
            </div>
          ) : (
            <>
              {activeTab === "overview" && renderJobsTableSection()}

              {activeTab === "profile-setup" && renderProviderFormSection()}

              {activeTab === "jobs" && renderJobsTableSection()}

              {activeTab === "account" && renderAccountSection()}
            </>
          )}
        </main>
      </div>
    </div>
  );
}