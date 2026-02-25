import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import PatientLogin from './pages/PatientLogin';
import PatientSignup from './pages/PatientSignup';
import Dashboard from './pages/Dashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import PatientDashboard from './pages/PatientDashboard';
import Patients from './pages/Patients';
import Summaries from './pages/Summaries';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import DischargeSummary from './pages/DischargeSummary';
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import AdminLists from './pages/AdminLists';
import AdminLogin from './pages/AdminLogin';
import AdminSignup from './pages/AdminSignup';
import AdminLogs from './pages/AdminLogs';
import ProtectedRoute from './components/ProtectedRoute';

import { ToastProvider } from './components/ui/Toast';
import PatientLayout from './layouts/PatientLayout';
import DoctorLayout from './layouts/DoctorLayout';
import PatientOverview from './pages/PatientOverview';
import PatientAppointments from './pages/PatientAppointments';
import PatientReports from './pages/PatientReports';
import PatientHistory from './pages/PatientHistory';
import PatientTests from './pages/PatientTests';
import PatientNotes from './pages/PatientNotes';

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/patient/login" element={<PatientLogin />} />
        <Route path="/patient/signup" element={<PatientSignup />} />

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/signup" element={<AdminSignup />} />

        {/* Doctor Routes */}
        <Route element={<ProtectedRoute allowedRoles={['DOCTOR', 'ADMIN']} />}>
          <Route element={<DoctorLayout />}>
            <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
            <Route path="/patients" element={<Patients />} />
            <Route path="/summaries" element={<Summaries />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/data-entry/:id" element={<DischargeSummary />} />
            <Route path="/doctor/discharge-summary/:id" element={<DischargeSummary />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/admin/doctors" element={<AdminLists type="doctors" />} />
            <Route path="/admin/patients" element={<AdminLists type="patients" />} />
            <Route path="/admin/summaries" element={<AdminLists type="summaries" />} />
            <Route path="/admin/logs" element={<AdminLogs />} />
          </Route>
        </Route>

        {/* Patient Routes */}
        <Route element={<ProtectedRoute allowedRoles={['PATIENT']} />}>
          <Route path="/patient" element={<PatientLayout />}>
            <Route path="dashboard" element={<PatientDashboard />} />
            <Route path="overview" element={<PatientOverview />} />
            <Route path="appointments" element={<PatientAppointments />} />
            <Route path="reports" element={<PatientReports />} />
            <Route path="history" element={<PatientHistory />} />
            <Route path="tests" element={<PatientTests />} />
            <Route path="notes" element={<PatientNotes />} />
          </Route>
        </Route>


        {/* Shared/Legacy optional */}
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
      <ToastProvider />
    </>
  );
}

export default App;
