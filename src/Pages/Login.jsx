import React, { useState, useEffect } from "react";
import supabase from "./supabse";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthModal({
  isOpen = true,
  initialTab = "login",
  onClose,
  onAuthSuccess,
}) {
  const [mode, setMode] = useState(initialTab);
  const [role, setRole] = useState("customer");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialTab);
    setErrors({});
    setStatusMessage("");
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name] || errors.form) {
      setErrors((prev) => ({ ...prev, [name]: "", form: "" }));
    }
    if (statusMessage) {
      setStatusMessage("");
    }
  };

  const validateForm = () => {
    const nextErrors = {};

    if (mode === "signup") {
      if (!formData.fullName.trim()) {
        nextErrors.fullName = "Full name is required.";
      } else if (formData.fullName.trim().length < 3) {
        nextErrors.fullName = "Name must be at least 3 characters.";
      }

      const digitsOnly = formData.phone.replace(/\D/g, "");
      if (!formData.phone.trim()) {
        nextErrors.phone = "Phone number is required.";
      } else if (digitsOnly.length < 10) {
        nextErrors.phone = "Enter a valid phone number (at least 10 digits).";
      }
    }

    if (!formData.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!formData.password) {
      nextErrors.password = "Password is required.";
    } else if (formData.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (mode === "signup") {
      if (!formData.confirmPassword) {
        nextErrors.confirmPassword = "Please confirm your password.";
      } else if (formData.password !== formData.confirmPassword) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm() || submitting) return;

    setSubmitting(true);
    setStatusMessage("");
    setErrors((prev) => ({ ...prev, form: "" }));

    const cleanEmail = formData.email.trim().toLowerCase();

    if (mode === "login") {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: formData.password,
      });

      setSubmitting(false);

      if (error) {
        setErrors({ form: error.message });
        return;
      }

      setStatusMessage("Logged in successfully! Redirecting...");
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
      });

      if (onAuthSuccess) {
        await onAuthSuccess(data.user);
      }
      return;
    }

    // Sign Up flow
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: formData.password,
      options: {
        data: {
          full_name: formData.fullName.trim(),
          phone: formData.phone.trim(),
          role,
        },
      },
    });

    if (error) {
      setSubmitting(false);
      setErrors({ form: error.message });
      return;
    }

    const createdUser = data?.user;

    if (createdUser && data?.session) {
      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          id: createdUser.id,
          email: cleanEmail,
          full_name: formData.fullName.trim(),
          phone: formData.phone.trim(),
          role,
        },
        { onConflict: "id" }
      );

      if (profileError) {
        setSubmitting(false);
        setErrors({
          form: `Account created, but profile setup failed: ${profileError.message}`,
        });
        return;
      }
    }

    setSubmitting(false);
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    });

    if (!data?.session) {
      setStatusMessage(
        "Account created! Check your email to confirm your address, then log in."
      );
      return;
    }

    setStatusMessage("Account created successfully! Redirecting...");
    if (onAuthSuccess) {
      await onAuthSuccess(createdUser);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setStatusMessage("");
  };

  return (
    <div
      style={{ fontFamily: "'Montserrat', sans-serif" }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#002F45]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-white text-[#002F45] rounded-3xl shadow-2xl border border-[#002F45]/10 overflow-hidden">
        {/* Top Header */}
        <div className="bg-[#BCD4CC] px-6 py-5 flex items-center justify-between border-b border-[#002F45]/10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#002F45]/75">
              SAHULAT ACCOUNT
            </p>
            <h2
              id="auth-modal-title"
              className="text-[22px] font-extrabold tracking-[0.02em] uppercase text-[#002F45] mt-0.5"
            >
              {mode === "login" ? (
                <>
                  Welcome <span className="font-medium">Back</span>
                </>
              ) : (
                <>
                  Create <span className="font-medium">Account</span>
                </>
              )}
            </h2>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-8 h-8 rounded-full bg-white/85 hover:bg-white text-[#002F45] font-bold flex items-center justify-center transition cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        <div className="p-6">
          {/* Login / Sign Up Switcher */}
          <div className="grid grid-cols-2 bg-[#F1F5F9] p-1 rounded-full mb-5">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`py-2.5 rounded-full text-[13px] sm:text-[14px] font-bold tracking-[0.03em] transition cursor-pointer ${
                mode === "login"
                  ? "bg-[#002F45] text-white shadow-xs"
                  : "text-[#002F45]/75 hover:text-[#002F45]"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`py-2.5 rounded-full text-[13px] sm:text-[14px] font-bold tracking-[0.03em] transition cursor-pointer ${
                mode === "signup"
                  ? "bg-[#002F45] text-white shadow-xs"
                  : "text-[#002F45]/75 hover:text-[#002F45]"
              }`}
            >
              Sign Up
            </button>
          </div>

          {errors.form && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-[13px] font-semibold">
              {errors.form}
            </div>
          )}

          {statusMessage && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-[13px] font-semibold">
              {statusMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Role Selector on Sign Up */}
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#002F45]/80 mb-1.5">
                  Register As
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRole("customer")}
                    className={`py-2.5 px-3 rounded-xl border text-xs sm:text-[13px] font-bold transition cursor-pointer ${
                      role === "customer"
                        ? "border-[#002F45] bg-[#BCD4CC]/50 text-[#002F45]"
                        : "border-[#002F45]/15 text-[#002F45]/70 hover:border-[#002F45]/40"
                    }`}
                  >
                    Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("provider")}
                    className={`py-2.5 px-3 rounded-xl border text-xs sm:text-[13px] font-bold transition cursor-pointer ${
                      role === "provider"
                        ? "border-[#002F45] bg-[#BCD4CC]/50 text-[#002F45]"
                        : "border-[#002F45]/15 text-[#002F45]/70 hover:border-[#002F45]/40"
                    }`}
                  >
                    Service Provider
                  </button>
                </div>
              </div>
            )}

            {/* Full Name (Sign Up only) */}
            {mode === "signup" && (
              <div>
                <label
                  htmlFor="auth-fullname"
                  className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
                >
                  Full Name
                </label>
                <input
                  id="auth-fullname"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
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
            )}

            {/* Email */}
            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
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

            {/* Phone (Sign Up only) */}
            {mode === "signup" && (
              <div>
                <label
                  htmlFor="auth-phone"
                  className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
                >
                  Phone Number
                </label>
                <input
                  id="auth-phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+92 300 1234567"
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
            )}

            {/* Password */}
            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
              >
                Password
              </label>
              <input
                id="auth-password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 6 characters"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm sm:text-[15px] outline-none transition ${
                  errors.password
                    ? "border-red-500 bg-red-50/40"
                    : "border-[#002F45]/20 focus:border-[#002F45]"
                }`}
              />
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password (Sign Up only) */}
            {mode === "signup" && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs sm:text-[13px] font-bold text-[#002F45] mb-1"
                >
                  Confirm Password
                </label>
                <input
                  id="auth-confirm-password"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter password"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm sm:text-[15px] outline-none transition ${
                    errors.confirmPassword
                      ? "border-red-500 bg-red-50/40"
                      : "border-[#002F45]/20 focus:border-[#002F45]"
                  }`}
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 bg-[#E3A750] hover:bg-[#d6983f] disabled:opacity-50 text-[#002F45] font-extrabold text-[14px] sm:text-[15px] tracking-[0.04em] py-3.5 rounded-full shadow-sm transition cursor-pointer"
            >
              {submitting
                ? mode === "login"
                  ? "Logging in..."
                  : "Creating Account..."
                : mode === "login"
                ? "Login to Sahulat"
                : "Create Account"}
            </button>
          </form>

          {/* Footer Switch Prompt */}
          <p className="mt-5 text-center text-xs sm:text-[13px] text-[#002F45]/75">
            {mode === "login" ? (
              <>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="font-bold text-[#002F45] underline underline-offset-2 cursor-pointer"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-bold text-[#002F45] underline underline-offset-2 cursor-pointer"
                >
                  Login
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}