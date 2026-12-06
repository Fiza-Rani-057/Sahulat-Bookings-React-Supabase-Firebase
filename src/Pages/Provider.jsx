import React, { useEffect, useState, useCallback } from "react";
import supabase from "./supabase";

const STATUS_BADGE = {
  Pending: "bg-amber-100 text-amber-800",
  Accepted: "bg-sky-100 text-sky-800",
  "In Progress": "bg-indigo-100 text-indigo-800",
  Completed: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-800",
};

const APPROVAL_BADGE = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
};

export default function ProviderDashboard({ profile, onBackHome, onLogout }) {
  const [providerProfile, setProviderProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [serviceCategory, setServiceCategory] = useState("Plumbing Services");
  const [areasInput, setAreasInput] = useState("DHA, Clifton");
  const [priceRange, setPriceRange] = useState("PKR 1,500 - 4,000");
  const [experienceYears, setExperienceYears] = useState(2);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const loadProviderAndJobs = useCallback(async () => {
    setErrorMsg("");

    const { data: prov, error: provError } = await supabase
      .from("provider_profiles")
      .select("*")
      .eq("user_id", profile.id)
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
  }, [profile.id]);

  useEffect(() => {
    loadProviderAndJobs();

    const channel = supabase
      .channel(`provider-jobs-${profile.id}`)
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
          filter: `user_id=eq.${profile.id}`,
        },
        () => {
          loadProviderAndJobs();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile.id, loadProviderAndJobs]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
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
        user_id: profile.id,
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
    setErrorMsg("");
    setStatusMsg("");

    const { error } = await supabase
      .from("bookings")
      .update({ status: nextStatus })
      .eq("id", jobId);

    if (error) {
      setErrorMsg(`Status update failed: ${error.message}`);
      return;
    }

    setStatusMsg(`Job status updated to ${nextStatus}.`);
    await loadProviderAndJobs();
  };

  const approvalKey = providerProfile?.approval_status || "not submitted";

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#002F45]">
      <header className="bg-[#002F45] text-white">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-extrabold">Sahulat</span>
            <span className="bg-[#E3A750] text-[#002F45] text-xs font-extrabold uppercase px-3 py-1 rounded-full">
              Provider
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
            Welcome, {profile.full_name}
          </h1>
          <p className="text-sm text-[#002F45]/70">
            Manage your service profile, approval status, and incoming customer bookings.
          </p>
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
            Loading provider workspace...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Provider Profile Form */}
            <section className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold">Provider Profile</h2>
                <span
                  className={`text-xs font-extrabold uppercase px-3 py-1 rounded-full ${
                    APPROVAL_BADGE[approvalKey] || "bg-slate-100 text-slate-800"
                  }`}
                >
                  {approvalKey}
                </span>
              </div>

              {approvalKey === "pending" && (
                <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded-xl">
                  Your profile is pending admin approval before appearing to customers.
                </p>
              )}

              {approvalKey === "rejected" && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
                  Your application was rejected. Update details and contact admin for review.
                </p>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Service Category
                  </label>
                  <select
                    value={serviceCategory}
                    onChange={(e) => setServiceCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm bg-white"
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
                  <label className="block text-xs font-bold mb-1">
                    Service Areas (comma separated)
                  </label>
                  <input
                    type="text"
                    value={areasInput}
                    onChange={(e) => setAreasInput(e.target.value)}
                    placeholder="DHA, Clifton, Gulshan"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Price Range</label>
                  <input
                    type="text"
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value)}
                    placeholder="PKR 1,500 - 4,000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#002F45]/20 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-[#E3A750] hover:bg-[#d6983f] disabled:opacity-50 text-[#002F45] font-extrabold text-sm py-3 rounded-full cursor-pointer"
                >
                  {saving
                    ? "Saving..."
                    : providerProfile
                    ? "Update Profile"
                    : "Submit for Approval"}
                </button>
              </form>
            </section>

            {/* Assigned Jobs */}
            <section className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#002F45]/10 space-y-4">
              <h2 className="text-xl font-extrabold">My Jobs ({jobs.length})</h2>

              <div className="space-y-3">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="p-4 rounded-2xl border border-[#002F45]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold tracking-wide">
                          {job.tracking_number}
                        </span>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            STATUS_BADGE[job.status] || "bg-slate-100 text-slate-800"
                          }`}
                        >
                          {job.status}
                        </span>
                      </div>
                      <p className="text-sm font-bold">{job.service_category}</p>
                      <p className="text-xs text-[#002F45]/75">
                        Customer: {job.profiles?.full_name || "Customer"}
                        {job.profiles?.phone ? ` (${job.profiles.phone})` : ""} • Area:{" "}
                        {job.area} • {job.scheduled_slot}
                      </p>
                      {job.notes && (
                        <p className="text-xs text-[#002F45]/80 italic">
                          Notes: {job.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      {job.status === "Pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleJobStatusChange(job.id, "Accepted")}
                            className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#002F45] text-white cursor-pointer"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleJobStatusChange(job.id, "Cancelled")}
                            className="px-3 py-1.5 rounded-full text-xs font-bold bg-red-100 text-red-700 cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {job.status === "Accepted" && (
                        <button
                          type="button"
                          onClick={() => handleJobStatusChange(job.id, "In Progress")}
                          className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#E3A750] text-[#002F45] cursor-pointer"
                        >
                          Start Job
                        </button>
                      )}

                      {job.status === "In Progress" && (
                        <button
                          type="button"
                          onClick={() => handleJobStatusChange(job.id, "Completed")}
                          className="px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-600 text-white cursor-pointer"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {jobs.length === 0 && (
                  <p className="text-sm text-[#002F45]/60">
                    No jobs assigned yet. Once approved, customer bookings in your areas will appear here.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}