import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './services/authContext';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import SmartRouteFinderPage from './pages/SmartRouteFinderPage';
import SafetyComparisonPage from './pages/SafetyComparisonPage';
import EmergencySosPage from './pages/EmergencySosPage';
import TrustedContactsPage from './pages/TrustedContactsPage';
import LiveLocationPage from './pages/LiveLocationPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/route-finder"
            element={
              <ProtectedRoute>
                <SmartRouteFinderPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/safety-comparison"
            element={
              <ProtectedRoute>
                <SafetyComparisonPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/emergency-sos"
            element={
              <ProtectedRoute>
                <EmergencySosPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/trusted-contacts"
            element={
              <ProtectedRoute>
                <TrustedContactsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/live-location"
            element={
              <ProtectedRoute>
                <LiveLocationPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
