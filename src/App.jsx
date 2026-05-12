import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Map from './pages/Map';
import Sensors from './pages/Sensors';
import Irrigation from './pages/Irrigation';
import Alerts from './pages/Alerts';
import DashboardPage from './pages/page';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Navigate to="/" replace />} />
          <Route path="page" element={<DashboardPage />} />
          <Route path="map" element={<Map />} />
          <Route path="sensors" element={<Sensors />} />
          <Route path="irrigation" element={<Irrigation />} />
          <Route path="alerts" element={<Alerts />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
