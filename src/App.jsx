import React, { useState } from "react";
import Main from "./Pages/SahulatLanding";
import AuthModal from "./Pages/Login";

function App() {
  // "landing" | "signup"
  const [page, setPage] = useState("landing");

  const openSignUp = () => {
    setPage("signup");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backToLanding = () => {
    setPage("landing");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (page === "signup") {
    return (
      <AuthModal
        initialTab="signup"
        onBackHome={backToLanding}
        onAuthSuccess={(user) => {
          console.log("Signed up user:", user);
        }}
      />
    );
  }

  return <Main onBookClick={openSignUp} />;
}

export default App;