import React, { useState } from "react";
import { AuthProvider, useAuth } from "./Context/AuthContext";
import Main from "./Pages/SahulatLanding";
import AuthModal from "./Pages/Login";
import CustomerDashboard from "./Pages/Customer.jsx";
import ProviderDashboard from "./Pages/Provider.jsx";
import AdminDashboard from "./Pages/Admin.jsx";

function SahulatRouter() {
  const { user, profile, role, loading, refreshProfile, signOut } = useAuth();
  const [page, setPage] = useState("landing"); // "landing" | "signup" | "dashboard"

  const openSignUp = () => {
    setPage("signup");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backToLanding = () => {
    setPage("landing");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = async () => {
    setPage("landing");
    await signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#002F45] font-bold">
        Loading Sahulat...
      </div>
    );
  }

  const activeProfile =
    profile ||
    (user
      ? {
          id: user.id,
          email: user.email,
          full_name:
            user.user_metadata?.full_name ||
            user.email?.split("@")[0] ||
            "Sahulat User",
          role: role || user.user_metadata?.role || "customer",
        }
      : null);

  const activeRole = role || activeProfile?.role || "customer";

  // Sirf tab dashboard dikhao jab page === "dashboard" ho aur user active ho
  if (user && activeProfile && page === "dashboard") {
    if (activeRole === "admin") {
      return (
        <AdminDashboard
          profile={activeProfile}
          onBackHome={backToLanding}
          onLogout={handleLogout}
        />
      );
    }

    if (activeRole === "provider") {
      return (
        <ProviderDashboard
          profile={activeProfile}
          onBackHome={backToLanding}
          onLogout={handleLogout}
        />
      );
    }

    return (
      <CustomerDashboard
        profile={activeProfile}
        onBackHome={backToLanding}
        onLogout={handleLogout}
      />
    );
  }

  const handleBookClick = () => {
    if (user && activeProfile) {
      setPage("dashboard");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    openSignUp();
  };

  if (page === "signup") {
    return (
      <AuthModal
        initialTab="signup"
        onClose={backToLanding}
        onAuthSuccess={async () => {
          await refreshProfile();
          setPage("dashboard");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return <Main onBookClick={handleBookClick} />;
}

export default function App() {
  return (
    <AuthProvider>
      <SahulatRouter />
    </AuthProvider>
  );
}