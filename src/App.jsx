import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Map from './pages/Map';
import Sensors from './pages/Sensors';
import Irrigation from './pages/Irrigation';
import Alerts from './pages/Alerts';
import Login from './pages/Login';
import DashboardPage from './pages/page';
import ZoneView from './pages/ZoneView';

import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC */}
        <Route path="/login" element={<Login />} />

        {/* PROTECTED WRAPPER */}
        <Route path="/" element={
          <ProtectedRoute allowedRoles={["admin", "farmer", "analyst"]}>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />

          <Route path="dashboard" element={<Navigate to="/" replace />} />

          <Route path="page" element={<DashboardPage />} />

          <Route path="zones" element={
            <ProtectedRoute allowedRoles={["admin", "farmer", "analyst"]}>
              <ZoneView />
            </ProtectedRoute>
          } />

          <Route path="map" element={
            <ProtectedRoute allowedRoles={["admin", "farmer"]}>
              <Map />
            </ProtectedRoute>
          } />

          <Route path="sensors" element={
            <ProtectedRoute allowedRoles={["admin", "analyst"]}>
              <Sensors />
            </ProtectedRoute>
          } />

          <Route path="irrigation" element={
            <ProtectedRoute allowedRoles={["admin", "farmer"]}>
              <Irrigation />
            </ProtectedRoute>
          } />

          <Route path="alerts" element={
            <ProtectedRoute allowedRoles={["admin", "farmer", "analyst"]}>
              <Alerts />
            </ProtectedRoute>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
