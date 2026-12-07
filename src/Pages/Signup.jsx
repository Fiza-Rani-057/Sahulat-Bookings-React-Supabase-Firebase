import React, { useState } from "react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUpPage({
  onSwitchToLogin,
  onSignUpSuccess,
  onBackHome,
}) {
  const [role, setRole] = useState("customer"); // "customer" | "provider"
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    specialty: "Plumbing Services",
    experience: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const nextValue = type === "checkbox" ? checked : value;

    setFormData((prev) => ({ ...prev, [name]: nextValue }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (successMessage) {
      setSuccessMessage("");
    }
  };

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setErrors((prev) => ({
      ...prev,
      specialty: "",
      experience: "",
    }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    } else if (formData.fullName.trim().length < 3) {
      nextErrors.fullName = "Full name must be at least 3 characters.";
    }

    if (!formData.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (!formData.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (phoneDigits.length < 10) {
      nextErrors.phone = "Enter a valid phone number (minimum 10 digits).";
    }

    if (!formData.city.trim()) {
      nextErrors.city = "City is required.";
    }

    if (role === "provider") {
      if (!formData.specialty.trim()) {
        nextErrors.specialty = "Please select your primary service category.";
      }
      if (!formData.experience.trim()) {
        nextErrors.experience = "Years of experience is required.";
      } else if (
        Number.isNaN(Number(formData.experience)) ||
        Number(formData.experience) < 0
      ) {
        nextErrors.experience = "Enter valid years of experience (0 or more).";
      }
    }

    if (!formData.password) {
      nextErrors.password = "Password is required.";
    } else if (formData.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (!formData.agreeTerms) {
      nextErrors.agreeTerms = "Please accept the terms and conditions.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const accountData = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      city: formData.city.trim(),
      role,
      status: role === "provider" ? "pending_approval" : "active",
      ...(role === "provider"
        ? {
            specialty: formData.specialty,
            experience: Number(formData.experience),
          }
        : {}),
    };

    setSuccessMessage(
      role === "provider"
        ? "Provider account created! Awaiting admin approval before accepting jobs."
        : "Customer account created successfully!"
    );

    if (onSignUpSuccess) {
      onSignUpSuccess(accountData);
    }
  };

  return (
    <div
      style={{ fontFamily: "'Montserrat', sans-serif" }}
      className="min-h-screen bg-[#F8FAFC] text-[#002F45] flex flex-col"
    >
      {/* Top Bar */}
      <header className="w-full bg-[#BCD4CC] border-b border-[#002F45]/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="text-3xl font-extrabold tracking-tight text-[#002F45] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Sahulat</span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#E3A750] inline-block translate-y-0.5" />
          </button>

          <div className="flex items-center gap-3.5">
            <span className="hidden sm:inline text-[14px] font-medium text-[#002F45]/80">
              Already registered?
            </span>
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="bg-[#002F45] hover:bg-[#003f5c] text-white font-bold text-[14px] tracking-[0.03em] px-6 py-2.5 rounded-full transition cursor-pointer"
            >
              Login
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Info Panel */}
        <div className="lg:col-span-5 bg-[#002F45] text-white rounded-3xl p-7 sm:p-9 space-y-6 shadow-md">
          <span className="inline-block bg-[#E3A750] text-[#002F45] text-xs font-extrabold uppercase tracking-[0.16em] px-3.5 py-1.5 rounded-full">
            JOIN SAHULAT
          </span>

          <h1 className="text-[30px] sm:text-[36px] font-extrabold leading-[1.15] tracking-[0.02em] uppercase">
            Create Your <span className="font-medium">Account</span> In Minutes
          </h1>

          <p className="text-[15px] sm:text-[16px] font-normal text-white/80 leading-[1.65]">
            Book trusted home maintenance professionals or register as a service
            provider to manage assigned requests seamlessly.
          </p>

          <div className="space-y-4 pt-3 border-t border-white/15 text-[14px]">
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#E3A750] text-[#002F45] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <p className="text-white/85 leading-[1.55]">
                <strong className="text-white font-bold">Customers:</strong>{" "}
                Post service requests and track booking status in real time.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#E3A750] text-[#002F45] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <p className="text-white/85 leading-[1.55]">
                <strong className="text-white font-bold">
                  Service Providers:
                </strong>{" "}
                Complete verification and take on approved home jobs.
              </p>
            </div>
          </div>
        </div>

        {/* Right Sign Up Form Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-9 border border-[#002F45]/10 shadow-sm">
          <div className="mb-6">
            <h2 className="text-[24px] sm:text-[28px] font-extrabold tracking-[0.02em] uppercase text-[#002F45]">
              Sign <span className="font-medium">Up</span>
            </h2>
            <p className="text-[14px] sm:text-[15px] text-[#002F45]/75 mt-1 leading-[1.6]">
              Fill in your details below to get started.
            </p>
          </div>

          {/* Role Toggle */}
          <div className="mb-6">
            <label className="block text-xs font-bold uppercase tracking-[0.12em] text-[#002F45]/80 mb-2">
              Select Account Role
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleRoleChange("customer")}
                className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  role === "customer"
                    ? "border-[#002F45] bg-[#BCD4CC]/45 text-[#002F45]"
                    : "border-[#002F45]/15 text-[#002F45]/70 hover:border-[#002F45]/40"
                }`}
              >
                <p className="text-[14px] sm:text-[15px] font-extrabold">
                  Customer
                </p>
                <p className="text-xs sm:text-[13px] opacity-80 mt-0.5">
                  Book home repairs &amp; maintenance
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange("provider")}
                className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  role === "provider"
                    ? "border-[#002F45] bg-[#BCD4CC]/45 text-[#002F45]"
                    : "border-[#002F45]/15 text-[#002F45]/70 hover:border-[#002F45]/40"
                }`}
              >
                <p className="text-[14px] sm:text-[15px] font-extrabold">
                  Service Provider
                </p>
                <p className="text-xs sm:text-[13px] opacity-80 mt-0.5">
                  Offer technical &amp; home services
                </p>
              </button>
            </div>
          </div>

          {successMessage && (
            <div className="mb-5 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[13px] sm:text-[14px] font-semibold">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="signup-fullname"
                  className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
                >
                  Full Name *
                </label>
                <input
                  id="signup-fullname"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="e.g. Ayesha Khan"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm sm:text-[15px] outline-none transition ${
                    errors.fullName
                      ? "border-red-500 bg-red-50/40"
                      : "border-[#002F45]/20 focus:border-[#002F45]"
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.fullName}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
                >
                  Email Address *
                </label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm sm:text-[15px] outline-none transition ${
                    errors.email
                      ? "border-red-500 bg-red-50/40"
                      : "border-[#002F45]/20 focus:border-[#002F45]"
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Phone */}
              <div>
                <label
                  htmlFor="signup-phone"
                  className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
                >
                  Phone Number *
                </label>
                <input
                  id="signup-phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+92 300 0000000"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm sm:text-[15px] outline-none transition ${
                    errors.phone
                      ? "border-red-500 bg-red-50/40"
                      : "border-[#002F45]/20 focus:border-[#002F45]"
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.phone}
                  </p>
                )}
              </div>

              {/* City */}
              <div>
                <label
                  htmlFor="signup-city"
                  className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
                >
                  City *
                </label>
                <input
                  id="signup-city"
                  name="city"
                  type="text"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g. Karachi"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm sm:text-[15px] outline-none transition ${
                    errors.city
                      ? "border-red-500 bg-red-50/40"
                      : "border-[#002F45]/20 focus:border-[#002F45]"
                  }`}
                />
                {errors.city && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.city}
                  </p>
                )}
              </div>
            </div>

            {/* Extra Fields for Service Provider */}
            {role === "provider" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label
                    htmlFor="signup-specialty"
                    className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
                  >
                    Primary Service *
                  </label>
                  <select
                    id="signup-specialty"
                    name="specialty"
                    value={formData.specialty}
                    onChange={handleChange}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm sm:text-[15px] bg-white outline-none transition ${
                      errors.specialty
                        ? "border-red-500 bg-red-50/40"
                        : "border-[#002F45]/20 focus:border-[#002F45]"
                    }`}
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
                    <option value="Maintenance Highlights">
                      Maintenance Highlights
                    </option>
                  </select>
                  {errors.specialty && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.specialty}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="signup-experience"
                    className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
                  >
                    Experience (Years) *
                  </label>
                  <input
                    id="signup-experience"
                    name="experience"
                    type="number"
                    min="0"
                    value={formData.experience}
                    onChange={handleChange}
                    placeholder="e.g. 3"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm sm:text-[15px] outline-none transition ${
                      errors.experience
                        ? "border-red-500 bg-red-50/40"
                        : "border-[#002F45]/20 focus:border-[#002F45]"
                    }`}
                  />
                  {errors.experience && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.experience}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
                >
                  Password *
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
                    className={`w-full px-3.5 py-2.5 pr-16 rounded-xl border text-sm sm:text-[15px] outline-none transition ${
                      errors.password
                        ? "border-red-500 bg-red-50/40"
                        : "border-[#002F45]/20 focus:border-[#002F45]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#002F45]/70 hover:text-[#002F45] cursor-pointer"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.password}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
                >
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    id="signup-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat password"
                    className={`w-full px-3.5 py-2.5 pr-16 rounded-xl border text-sm sm:text-[15px] outline-none transition ${
                      errors.confirmPassword
                        ? "border-red-500 bg-red-50/40"
                        : "border-[#002F45]/20 focus:border-[#002F45]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#002F45]/70 hover:text-[#002F45] cursor-pointer"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {/* Terms Checkbox */}
            <div>
              <label className="inline-flex items-start gap-2.5 text-xs sm:text-[13px] text-[#002F45]/80 cursor-pointer">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                  className="mt-0.5 h-4 w-4 rounded border-[#002F45]/30 accent-[#002F45]"
                />
                <span>
                  I agree to Sahulat&apos;s Terms of Service and Privacy Policy.
                </span>
              </label>
              {errors.agreeTerms && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.agreeTerms}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full mt-2 bg-[#E3A750] hover:bg-[#d6983f] text-[#002F45] font-extrabold text-[14px] sm:text-[15px] tracking-[0.04em] py-3.5 rounded-full shadow-sm transition cursor-pointer"
            >
              Create {role === "provider" ? "Service Provider" : "Customer"}{" "}
              Account
            </button>
          </form>

          <p className="mt-6 text-center text-xs sm:text-[14px] text-[#002F45]/75">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-bold text-[#002F45] underline underline-offset-2 cursor-pointer"
            >
              Log in here
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}