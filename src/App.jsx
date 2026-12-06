// import React, { useState } from "react";
// import { AuthProvider, useAuth } from "./Context/AuthContext";
// import Main from "./Pages/SahulatLanding";
// import AuthModal from "./Pages/Login";
// import CustomerDashboard from "./Pages/Customer.jsx"; 
// import ProviderDashboard from "./Pages/Provider.jsx";
// import AdminDashboard from "./Pages/Admin.jsx";

// function SahulatRouter() {
//   const { user, profile, role, loading, refreshProfile, signOut } = useAuth();
//   const [page, setPage] = useState("landing"); // "landing" | "signup" | "dashboard"

//   const openSignUp = () => {
//     setPage("signup");
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };

//   const backToLanding = () => {
//     setPage("landing");
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };

//   const handleLogout = async () => {
//     setPage("landing");
//     await signOut();
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#002F45] font-bold">
//         Loading Sahulat...
//       </div>
//     );
//   }

//   // Logged-in user ko uske role ke dashboard par bhejo (jab tak "Landing Page" na dabaya ho)
//   if (user && profile && page !== "landing") {
//     if (role === "admin") {
//       return (
//         <AdminDashboard
//           profile={profile}
//           onBackHome={backToLanding}
//           onLogout={handleLogout}
//         />
//       );
//     }

//     if (role === "provider") {
//       return (
//         <ProviderDashboard
//           profile={profile}
//           onBackHome={backToLanding}
//           onLogout={handleLogout}
//         />
//       );
//     }

//     return (
//       <CustomerDashboard
//         profile={profile}
//         onBackHome={backToLanding}
//         onLogout={handleLogout}
//       />
//     );
//   }

//   // Agar user pehle se logged in hai aur "Landing Page" se dobara "Book now" dabaye
//   const handleBookClick = () => {
//     if (user && profile) {
//       setPage("dashboard");
//       window.scrollTo({ top: 0, behavior: "smooth" });
//       return;
//     }
//     openSignUp();
//   };

//   if (page === "signup") {
//     return (
//       <AuthModal
//         initialTab="signup"
//         onBackHome={backToLanding}
//         onAuthSuccess={async () => {
//           await refreshProfile();
//           setPage("dashboard");
//           window.scrollTo({ top: 0, behavior: "smooth" });
//         }}
//       />
//     );
//   }

//   return <Main onBookClick={handleBookClick} />;
// }

// export default function App() {
//   return (
//     <AuthProvider>
//       <SahulatRouter />
//     </AuthProvider>
//   );
// }


import CustomerDashboard from "./Pages/Customer";
function App(){
  return(
 <CustomerDashboard/>
  )
  
}
export default App;