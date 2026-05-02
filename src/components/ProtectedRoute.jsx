import { Navigate, useLocation } from "react-router-dom";
import { canAccessRoute } from "../utils/routeAccess";

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!canAccessRoute(role, location.pathname)) {
    return <Navigate to="/" replace />;
  }

  return children;
}