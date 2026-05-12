import { createContext, useContext, useEffect, useState } from 'react';
import keycloak, { initKeycloak } from '../keycloak';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    initKeycloak()
      .then(() => setInitialized(true))
      .catch(() => setInitialized(true));

    const interval = setInterval(() => {
      keycloak.updateToken(30).catch(() => keycloak.login());
    }, 30_000);

    return () => clearInterval(interval);
  }, []);

  if (!initialized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Connecting to Keycloak…</p>
        </div>
      </div>
    );
  }

  return <AuthContext.Provider value={{ keycloak }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
