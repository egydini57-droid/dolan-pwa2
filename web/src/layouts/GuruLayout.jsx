import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import Sidebar from "../components/guru/Sidebar.jsx";

export default function GuruLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [authenticated, setAuthenticated] = useState(() => Boolean(localStorage.getItem("dolan-token")));
  if (!authenticated) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }

  const logout = () => {
    localStorage.removeItem("dolan-token");
    localStorage.removeItem("token");
    localStorage.removeItem("dolan-guru");
    setAuthenticated(false);
    navigate("/", { replace: true });
  };

  return (
    <div className="guru-layout">
      <Sidebar onLogout={logout} />
      <div className="guru-workspace"><Outlet /></div>
    </div>
  );
}
