import React, { useEffect, useState } from "react";
import Login from "./components/Login";
import AdminDashboard from "./components/AdminDashboard";
import AgentDashboard from "./components/AgentDashboard";

import "./styles.css";

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Restore user from localStorage on refresh
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const user_id = localStorage.getItem("user_id");
    const email = localStorage.getItem("email");

    if (token && role) {
      setUser({ token, role, user_id, email });
    }
  }, []);

  function handleLogout() {
    // Clear storage + state
    localStorage.clear();
    setUser(null);
  }

  // If not logged in → show login page
  if (!user) {
    return <Login onLogin={setUser} />;
  }

  // If logged in → show appropriate dashboard
  return (
    <div className="app-container">
      {user.role === "admin" ? (
        <AdminDashboard admin={user} onLogout={handleLogout} />
      ) : (
        <AgentDashboard agent={user} onLogout={handleLogout} />
      )}
    </div>
  );
}
