import roleRoutes from "../config/roleRoutes";

export function canAccessRoute(role, path) {
  if (!role) return false;

  const allowed = roleRoutes[role]?.allowedRoutes || [];

  return allowed.includes(path);
}