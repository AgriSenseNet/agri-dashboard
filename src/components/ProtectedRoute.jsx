import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { keycloak } = useAuth();

  if (!keycloak.authenticated) {
    keycloak.login();
    return null;
  }

  if (!keycloak.hasRealmRole('farmer')) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <p className="text-lg font-semibold text-gray-800">Access denied</p>
          <p className="text-sm text-gray-500 mt-1">Your account does not have the required role.</p>
          <button
            onClick={() => keycloak.logout()}
            className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return children;
}
