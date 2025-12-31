import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import DashboardLayout from "./layouts/DashboardLayout";
import RoleGuard from "./components/RoleGuard";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/Card";

import UserManagement from "./pages/admin/UserManagement";
import SystemConfig from "./pages/admin/SystemConfig";
import CandidateDashboard from "./pages/hr/CandidateDashboard";
import QuestionBank from "./pages/technical/QuestionBank";

// Public Pages
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import InterviewRoom from "./pages/meeting/InterviewRoom";

// HR Pages
import InterviewList from "./pages/hr/InterviewList";
import ReportsPage from "./pages/hr/ReportsPage";
import { HRProvider } from "./context/HRContext";
import { TechnicalProvider } from "./context/TechnicalContext";

const Dashboard = () => (
  <div className="space-y-6">
    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">Dashboard</h1>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Total Candidates</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold text-primary">1,234</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Interviews</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold text-secondary">42</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Pending Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold text-accent">7</p>
        </CardContent>
      </Card>
    </div>
  </div>
);

// Protected Route Wrapper
const ProtectedRoute = () => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
};

import { ToastProvider } from "./context/ToastContext";
import { ErrorBoundary } from "./components/ErrorBoundary";

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />

              {/* Interview Room (Standalone) */}
              <Route path="/meeting/:roomId" element={<InterviewRoom />} />

              {/* Application Routes - Protected */}
              <Route path="/dashboard" element={<ProtectedRoute />}>
                <Route element={
                  <HRProvider>
                    <TechnicalProvider>
                      <DashboardLayout />
                    </TechnicalProvider>
                  </HRProvider>
                }>
                  <Route index element={<Dashboard />} />
                  <Route path="users" element={<RoleGuard allowedRoles={["Admin"]}><UserManagement /></RoleGuard>} />
                  <Route path="config" element={<RoleGuard allowedRoles={["Admin"]}><SystemConfig /></RoleGuard>} />
                  <Route path="candidates" element={<RoleGuard allowedRoles={["HR", "Admin"]}><CandidateDashboard /></RoleGuard>} />
                  <Route path="interviews" element={<RoleGuard allowedRoles={["HR", "Admin"]}><InterviewList /></RoleGuard>} />
                  <Route path="reports" element={<RoleGuard allowedRoles={["HR", "Admin"]}><ReportsPage /></RoleGuard>} />
                  <Route path="questions" element={<RoleGuard allowedRoles={["Technical", "Admin"]}><QuestionBank /></RoleGuard>} />
                </Route>
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
