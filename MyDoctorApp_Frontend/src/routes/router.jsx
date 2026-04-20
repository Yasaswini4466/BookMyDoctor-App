import { createBrowserRouter, Navigate } from 'react-router-dom';
import {
  FiGrid, FiCalendar, FiList, FiUsers, FiMessageSquare, FiUser,
  FiClock, FiCheckCircle, FiBarChart2, FiUserPlus, FiStar, FiThumbsUp,
} from 'react-icons/fi';

// Pages
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ForgotPassword from '../pages/ForgotPassword';
import VerifyOtp from '../pages/VerifyOtp';
import ResetPassword from '../pages/ResetPassword';

// Patient
import PatientDashboard from '../pages/patient/PatientDashboard';
import BookAppointment from '../pages/patient/BookAppointment';
import MyAppointments from '../pages/patient/MyAppointments';
import DoctorsList from '../pages/patient/DoctorsList';
import DoctorDetail from '../pages/patient/DoctorDetail';
import Feedback from '../pages/patient/Feedback';

// Doctor
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import DoctorAppointments from '../pages/doctor/DoctorAppointments';
import Availability from '../pages/doctor/Availability';
import DoctorFeedbacks from '../pages/doctor/DoctorFeedbacks';

// Admin
import AdminDashboard from '../pages/admin/AdminDashboard';
import ManageDoctors from '../pages/admin/ManageDoctors';
import ManagePatients from '../pages/admin/ManagePatients';
import ManageAppointments from '../pages/admin/ManageAppointments';
import Reports from '../pages/admin/Reports';
import AdminFeedbacks from '../pages/admin/AdminFeedbacks';

// Shared
import ProfilePage from '../pages/shared/ProfilePage';

// Components
import DashboardLayout from '../components/DashboardLayout';
import PatientLayout from '../components/PatientLayout';
import ProtectedRoute from './ProtectedRoute';

// ─── Sidebar configs ─────────────────────────────────────

export const patientSidebarItems = [
  { path: '/patient/dashboard', label: 'Dashboard', icon: <FiGrid /> },
  { path: '/patient/book-appointment', label: 'Book Appointment', icon: <FiCalendar /> },
  { path: '/patient/my-appointments', label: 'My Appointments', icon: <FiList /> },
  { path: '/patient/doctors', label: 'Doctors', icon: <FiUsers /> },
  { path: '/patient/feedback', label: 'Feedback', icon: <FiMessageSquare /> },
  { path: '/patient/profile', label: 'Profile', icon: <FiUser /> },
];

export const doctorSidebarItems = [
  { path: '/doctor/dashboard', label: 'Dashboard', icon: <FiGrid /> },
  { path: '/doctor/appointments', label: 'My Appointments', icon: <FiCalendar /> },
  { path: '/doctor/availability', label: 'Availability', icon: <FiClock /> },
  { path: '/doctor/feedbacks', label: 'My Feedbacks', icon: <FiStar /> },
  { path: '/doctor/profile', label: 'Profile', icon: <FiUser /> },
];

export const adminSidebarItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: <FiGrid /> },
  { path: '/admin/doctors', label: 'Doctors', icon: <FiUsers /> },
  { path: '/admin/patients', label: 'Patients', icon: <FiUserPlus /> },
  { path: '/admin/appointments', label: 'Appointments', icon: <FiCalendar /> },
  { path: '/admin/feedbacks', label: 'Feedbacks', icon: <FiThumbsUp /> },
  { path: '/admin/reports', label: 'Reports', icon: <FiBarChart2 /> },
  { path: '/admin/profile', label: 'Profile', icon: <FiUser /> },
];

// ─── Router ─────────────────────────────────────────────

const router = createBrowserRouter([
  // Public routes
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPassword /> },
  { path: '/verify-otp', element: <VerifyOtp /> },
  { path: '/reset-password', element: <ResetPassword /> },

  // Patient routes — PatientLayout includes the AI assistant
  {
    path: '/patient',
    element: (
      <ProtectedRoute allowedRoles={['patient']}>
        <PatientLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <PatientDashboard /> },
      { path: 'book-appointment', element: <BookAppointment /> },
      { path: 'my-appointments', element: <MyAppointments /> },
      { path: 'doctors', element: <DoctorsList /> },
      { path: 'doctors/:doctorId', element: <DoctorDetail /> },
      { path: 'feedback', element: <Feedback /> },
      { path: 'profile', element: <ProfilePage /> },
    ],
  },

  // Doctor routes
  {
    path: '/doctor',
    element: (
      <ProtectedRoute allowedRoles={['doctor']}>
        <DashboardLayout sidebarItems={doctorSidebarItems} pageTitle="Doctor Panel" />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <DoctorDashboard /> },
      { path: 'appointments', element: <DoctorAppointments /> },
      { path: 'availability', element: <Availability /> },
      { path: 'feedbacks', element: <DoctorFeedbacks /> },
      { path: 'profile', element: <ProfilePage /> },
    ],
  },

  // Admin routes
  {
    path: '/admin',
    element: (
      <ProtectedRoute allowedRoles={['admin']}>
        <DashboardLayout sidebarItems={adminSidebarItems} pageTitle="Admin Panel" />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <AdminDashboard /> },
      { path: 'doctors', element: <ManageDoctors /> },
      { path: 'patients', element: <ManagePatients /> },
      { path: 'appointments', element: <ManageAppointments /> },
      { path: 'feedbacks', element: <AdminFeedbacks /> },
      { path: 'reports', element: <Reports /> },
      { path: 'profile', element: <ProfilePage /> },
    ],
  },

  // Catch all
  { path: '*', element: <Navigate to="/" replace /> },
]);

export default router;
