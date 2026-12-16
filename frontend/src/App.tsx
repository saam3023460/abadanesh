import { Navigate, Route, Routes } from "react-router-dom";import LoginPage from "./pages/LoginPage";
import { useAuth } from "./auth/AuthContext";

function HomePage() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <p style={{ padding: "2rem", direction: "rtl" }}>در حال بارگذاری...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div style={{ padding: "2rem", direction: "rtl", fontFamily: "sans-serif" }}>
      <h1>خوش آمدید، {user.full_name || user.email}</h1>
      <p>نقش: {user.role}</p>
      <button onClick={logout} style={{ padding: "0.5rem 1rem", cursor: "pointer" }}>
        خروج
      </button>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<HomePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}