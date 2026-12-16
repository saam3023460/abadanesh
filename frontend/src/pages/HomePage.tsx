import { Navigate } from "react-router-dom";import { useAuth } from "../auth/AuthContext";

export default function HomePage() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <p style={{ padding: "2rem", direction: "rtl" }}>در حال بارگذاری...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div style={{ padding: "2rem", direction: "rtl", fontFamily: "sans-serif" }}>
      <h1>خوش آمدید، {user.email}</h1>
      <p>نقش: {user.role}</p>
      <button onClick={logout} style={{ padding: "0.5rem 1rem", cursor: "pointer" }}>
        خروج
      </button>
    </div>
  );
}