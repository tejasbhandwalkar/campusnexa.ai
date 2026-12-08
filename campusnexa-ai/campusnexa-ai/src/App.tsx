import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CampusProvider } from '@/context/CampusContext';
import {
  FloatingAiAssistant,
  GlobalSearchModal,
  ProtectedRoute,
  ToastContainer,
} from '@/components/AppComponents';
import { LandingPage } from '@/pages/LandingPage';
import {
  LoginPage,
  NotFoundPage,
  ProfilePage,
  RegisterPage,
  SettingsPage,
  UnauthorizedPage,
} from '@/pages/AuthAndSharedPages';
import {
  AboutPage,
  AcademicsPage,
  AiAssistantPage,
  AiNotesSummarizerPage,
  CampusNavigationPage,
  DigitalLibraryPage,
  DoubtSolverPage,
  EventsNoticesPage,
  FacilitiesPage,
  FacultyDirectoryPage,
  GrievancePortalPage,
  LostFoundPage,
  PlacementsPage,
} from '@/pages/PublicPortalPages';
import {
  StudentAcademicsPage,
  StudentComplaintDetailsPage,
  StudentComplaintsPage,
  StudentDashboardPage,
  StudentNotificationsPage,
  StudentReportPage,
} from '@/pages/StudentPortalPages';
import {
  FacultyAnnouncementsPage,
  FacultyAttendancePage,
  FacultyDashboardPage,
  FacultyDoubtsPage,
  FacultyMarksPage,
  FacultyNotesPage,
  StaffDashboardPage,
  StaffTaskDetailsPage,
  StaffTasksPage,
} from '@/pages/FacultyAndStaffPages';
import {
  AdminAcademicsPage,
  AdminAnalyticsPage,
  AdminCampusTwinPage,
  AdminComplaintDetailsPage,
  AdminComplaintsPage,
  AdminDashboardPage,
  AdminDepartmentsPage,
  AdminEventsPage,
  AdminFacilitiesPage,
  AdminGrievancesPage,
  AdminModerationPage,
  AdminUsersPage,
} from '@/pages/AdminPortalPages';

export const AppRoutes: React.FC = () => (
  <>
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/facilities" element={<FacilitiesPage />} />
      <Route path="/faculty" element={<FacultyDirectoryPage />} />
      <Route path="/academics" element={<AcademicsPage />} />
      <Route path="/library" element={<DigitalLibraryPage />} />
      <Route path="/ai-assistant" element={<AiAssistantPage />} />
      <Route path="/ai-summarizer" element={<AiNotesSummarizerPage />} />
      <Route path="/doubts" element={<DoubtSolverPage />} />
      <Route path="/events" element={<EventsNoticesPage />} />
      <Route path="/lost-found" element={<LostFoundPage />} />
      <Route path="/placements" element={<PlacementsPage />} />
      <Route path="/grievances" element={<GrievancePortalPage />} />
      <Route path="/campus-map" element={<CampusNavigationPage />} />
      <Route path="/about" element={<AboutPage />} />

      <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboardPage /></ProtectedRoute>} />
      <Route path="/student/academics" element={<ProtectedRoute allowedRoles={['student']}><StudentAcademicsPage /></ProtectedRoute>} />
      <Route path="/student/complaints" element={<ProtectedRoute allowedRoles={['student']}><StudentComplaintsPage /></ProtectedRoute>} />
      <Route path="/student/complaints/new" element={<ProtectedRoute allowedRoles={['student']}><StudentReportPage /></ProtectedRoute>} />
      <Route path="/student/complaints/:id" element={<ProtectedRoute allowedRoles={['student']}><StudentComplaintDetailsPage /></ProtectedRoute>} />

      <Route path="/faculty-portal/dashboard" element={<ProtectedRoute allowedRoles={['faculty']}><FacultyDashboardPage /></ProtectedRoute>} />
      <Route path="/faculty-portal/attendance" element={<ProtectedRoute allowedRoles={['faculty']}><FacultyAttendancePage /></ProtectedRoute>} />
      <Route path="/faculty-portal/marks" element={<ProtectedRoute allowedRoles={['faculty']}><FacultyMarksPage /></ProtectedRoute>} />
      <Route path="/faculty-portal/notes" element={<ProtectedRoute allowedRoles={['faculty']}><FacultyNotesPage /></ProtectedRoute>} />
      <Route path="/faculty-portal/doubts" element={<ProtectedRoute allowedRoles={['faculty']}><FacultyDoubtsPage /></ProtectedRoute>} />
      <Route path="/faculty-portal/announcements" element={<ProtectedRoute allowedRoles={['faculty']}><FacultyAnnouncementsPage /></ProtectedRoute>} />

      <Route path="/staff/dashboard" element={<ProtectedRoute allowedRoles={['staff']}><StaffDashboardPage /></ProtectedRoute>} />
      <Route path="/staff/tasks" element={<ProtectedRoute allowedRoles={['staff']}><StaffTasksPage /></ProtectedRoute>} />
      <Route path="/staff/tasks/:id" element={<ProtectedRoute allowedRoles={['staff']}><StaffTaskDetailsPage /></ProtectedRoute>} />

      <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboardPage /></ProtectedRoute>} />
      <Route path="/admin/complaints" element={<ProtectedRoute allowedRoles={['admin']}><AdminComplaintsPage /></ProtectedRoute>} />
      <Route path="/admin/complaints/:id" element={<ProtectedRoute allowedRoles={['admin']}><AdminComplaintDetailsPage /></ProtectedRoute>} />
      <Route path="/admin/campus" element={<ProtectedRoute allowedRoles={['admin']}><AdminCampusTwinPage /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsersPage /></ProtectedRoute>} />
      <Route path="/admin/departments" element={<ProtectedRoute allowedRoles={['admin']}><AdminDepartmentsPage /></ProtectedRoute>} />
      <Route path="/admin/academics" element={<ProtectedRoute allowedRoles={['admin']}><AdminAcademicsPage /></ProtectedRoute>} />
      <Route path="/admin/facilities" element={<ProtectedRoute allowedRoles={['admin']}><AdminFacilitiesPage /></ProtectedRoute>} />
      <Route path="/admin/events" element={<ProtectedRoute allowedRoles={['admin']}><AdminEventsPage /></ProtectedRoute>} />
      <Route path="/admin/moderation" element={<ProtectedRoute allowedRoles={['admin']}><AdminModerationPage /></ProtectedRoute>} />
      <Route path="/admin/grievances" element={<ProtectedRoute allowedRoles={['admin']}><AdminGrievancesPage /></ProtectedRoute>} />
      <Route path="/admin/analytics" element={<ProtectedRoute allowedRoles={['admin']}><AdminAnalyticsPage /></ProtectedRoute>} />

      <Route path="/student/notifications" element={<ProtectedRoute><StudentNotificationsPage /></ProtectedRoute>} />
      <Route path="/notifications" element={<Navigate to="/student/notifications" replace />} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>

    <GlobalSearchModal />
    <FloatingAiAssistant />
    <ToastContainer />
  </>
);

export default function App() {
  return (
    <CampusProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppRoutes />
      </BrowserRouter>
    </CampusProvider>
  );
}
