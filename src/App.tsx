import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailsPage from './pages/ProjectDetailsPage';
import CalendarPage from './pages/CalendarPage';
import EventQRPage from './pages/EventQRPage';
import AttendanceDashboardPage from './pages/AttendanceDashboardPage';
import ScannerPage from './pages/ScannerPage';
import EventScannerPage from './pages/EventScannerPage';
import EventAttendancePage from './pages/EventAttendancePage';
import MinutesEditorPage from './pages/MinutesEditorPage';
import MinutesViewerPage from './pages/MinutesViewerPage';
import MinutesArchivePage from './pages/MinutesArchivePage';
import VenueBookingPage from './pages/VenueBookingPage';
import ActionItemsDashboard from './pages/ActionItemsDashboard';
import ReportsDashboardPage from './pages/ReportsDashboardPage';
import ReportViewerPage from './pages/ReportViewerPage';
import MemberManagementPage from './pages/MemberManagementPage';
import ProfilePage from './pages/ProfilePage';
import Layout from './components/Layout';
import { useAuthStore } from './store/authStore';
import { SocketProvider } from './contexts/SocketContext';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore((state) => state.token);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <Layout>{children}</Layout>;
};

function App() {
  return (
    <SocketProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Protected routes */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/projects" element={<ProtectedRoute><ProjectsPage /></ProtectedRoute>} />
          <Route path="/projects/:id" element={<ProtectedRoute><ProjectDetailsPage /></ProtectedRoute>} />
          <Route path="/calendar" element={<ProtectedRoute><CalendarPage /></ProtectedRoute>} />
          <Route path="/venue-booking" element={<ProtectedRoute><VenueBookingPage /></ProtectedRoute>} />
          <Route path="/scanner" element={<ProtectedRoute><ScannerPage /></ProtectedRoute>} />
          <Route path="/events/:id/scan" element={<ProtectedRoute><EventScannerPage /></ProtectedRoute>} />
          <Route path="/events/:id/qr" element={<ProtectedRoute><EventQRPage /></ProtectedRoute>} />
          <Route path="/events/:id/attendance" element={<ProtectedRoute><EventAttendancePage /></ProtectedRoute>} />
          <Route path="/minutes" element={<ProtectedRoute><MinutesArchivePage /></ProtectedRoute>} />
          <Route path="/events/:eventId/minutes/edit" element={<ProtectedRoute><MinutesEditorPage /></ProtectedRoute>} />
          <Route path="/events/:eventId/minutes" element={<ProtectedRoute><MinutesViewerPage /></ProtectedRoute>} />
          <Route path="/my-tasks" element={<ProtectedRoute><ActionItemsDashboard /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><ReportsDashboardPage /></ProtectedRoute>} />
          <Route path="/reports/:id" element={<ProtectedRoute><ReportViewerPage /></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute><AttendanceDashboardPage /></ProtectedRoute>} />
          <Route path="/members" element={<ProtectedRoute><MemberManagementPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

          {/* Redirects */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </SocketProvider>
  );
}

export default App;
