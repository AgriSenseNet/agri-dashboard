import { Navigate, useLocation } from "react-router-dom";
import { canAccessRoute } from "../utils/routeAccess";

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // If allowedRoles is specified, check against it directly
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  // Otherwise check against the roleRoutes config
  if (!canAccessRoute(role, location.pathname)) {
    return <Navigate to="/" replace />;
  }

  return children;
}