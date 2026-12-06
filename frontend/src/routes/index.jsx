import React, { Suspense, lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { ROUTES } from './routePaths'
import MainLayout from '../layouts/MainLayout'
import ProtectedRoute from './ProtectedRoute'
import Home from '../pages/Home'

// Code-split secondary routes; keep Home eager to eliminate Suspense CLS & boost LCP
const Login = lazy(() => import('../pages/Login'))
const Register = lazy(() => import('../pages/Register'))
const ForgotPassword = lazy(() => import('../pages/ForgotPassword'))
const JobList = lazy(() => import('../pages/JobList'))
const JobEditor = lazy(() => import('../pages/JobEditor'))
const UploadCV = lazy(() => import('../pages/UploadCV'))
const CVEditor = lazy(() => import('../pages/CVEditor'))
const CVManager = lazy(() => import('../pages/CVManager'))
const SavedJob = lazy(() => import('../pages/SavedJob'))
const SetInfomation = lazy(() => import('../pages/SetInfomation'))
const JobDetail = lazy(() => import('../pages/JobDetail'))
const EmployerProfile = lazy(() => import('../pages/EmployerProfile'))
const StudentProfile = lazy(() => import('../pages/StudentProfile'))
const EmployerDetail = lazy(() => import('../pages/EmployerDetail'))
const JobManager = lazy(() => import('../pages/JobManager'))
const AppliedJob = lazy(() => import('../pages/AppliedJob'))
const Security = lazy(() => import('../pages/Security'))
const Notify = lazy(() => import('../pages/Notify'))
const Contact = lazy(() => import('../pages/Contact'))
const AboutPage = lazy(() => import('../pages/AboutPage'))
const JobInvites = lazy(() => import('../pages/JobInvites'))
const NotFound = lazy(() => import('../pages/NotFound'))

// Admin portal (completely code-split from user bundle)
const AdminLayout = lazy(() => import('../layouts/AdminLayout'))
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'))
const AdminAccounts = lazy(() => import('../pages/admin/AdminAccounts'))
const AdminEmployers = lazy(() => import('../pages/admin/AdminEmployers'))
const AdminProjects = lazy(() => import('../pages/admin/AdminProjects'))
const AdminCategories = lazy(() => import('../pages/admin/AdminCategories'))
const AdminReports = lazy(() => import('../pages/admin/AdminReports'))
const AdminContacts = lazy(() => import('../pages/admin/AdminContacts'))
const AdminNotifications = lazy(() => import('../pages/admin/AdminNotifications'))

const RouteFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-canvas" role="status" aria-label="Đang tải trang">
    <div className="flex flex-col items-center gap-3">
      <div className="h-9 w-9 rounded-full border-3 border-brand/20 border-t-brand animate-spin" />
      <span className="text-sm font-medium text-ink-muted">Đang tải...</span>
    </div>
  </div>
)

const withSuspense = (element) => (
  <Suspense fallback={<RouteFallback />}>
    {element}
  </Suspense>
)

export const router = createBrowserRouter([
  {
    path: ROUTES.HOME,
    element: <MainLayout />,
    children: [
      { index: true, element: withSuspense(<Home />) },
      // JOB ROUTES
      { path: ROUTES.JOB_LIST, element: withSuspense(<JobList />) },
      { path: ROUTES.CREATE_JOB, element: withSuspense(<ProtectedRoute><JobEditor /></ProtectedRoute>) },
      { path: ROUTES.UPDATE_JOB, element: withSuspense(<ProtectedRoute><JobEditor /></ProtectedRoute>) },
      { path: ROUTES.JOB_DETAIL, element: withSuspense(<JobDetail />) },
      { path: ROUTES.SAVED_JOB, element: withSuspense(<ProtectedRoute><SavedJob /></ProtectedRoute>) },
      { path: ROUTES.APPLIED_JOB, element: withSuspense(<ProtectedRoute allowedRoles={['student']}><AppliedJob /></ProtectedRoute>) },
      { path: ROUTES.JOB_MANAGER, element: withSuspense(<ProtectedRoute><JobManager /></ProtectedRoute>) },
      // CV ROUTES
      { path: ROUTES.UPLOAD_CV, element: withSuspense(<ProtectedRoute allowedRoles={['student']}><UploadCV /></ProtectedRoute>) },
      { path: ROUTES.CREATE_CV, element: withSuspense(<ProtectedRoute allowedRoles={['student']}><CVEditor /></ProtectedRoute>) },
      { path: ROUTES.CV_MANAGER, element: withSuspense(<ProtectedRoute allowedRoles={['student']}><CVManager /></ProtectedRoute>) },
      { path: ROUTES.UPDATE_CV, element: withSuspense(<ProtectedRoute allowedRoles={['student']}><CVEditor /></ProtectedRoute>) },
      // INFORMATION ROUTES
      { path: ROUTES.SET_INFORMATION, element: withSuspense(<ProtectedRoute><SetInfomation /></ProtectedRoute>) },
      { path: ROUTES.EMPLOYER_DETAIL, element: withSuspense(<EmployerDetail />) },
      { path: ROUTES.CONTACT, element: withSuspense(<Contact />) },
      { path: ROUTES.ABOUT, element: withSuspense(<AboutPage />) },
      // SECURITY & NOTIFICATIONS & INVITES
      { path: ROUTES.SECURITY, element: withSuspense(<ProtectedRoute><Security /></ProtectedRoute>) },
      { path: ROUTES.NOTIFY, element: withSuspense(<ProtectedRoute><Notify /></ProtectedRoute>) },
      { path: ROUTES.JOB_INVITES, element: withSuspense(<ProtectedRoute allowedRoles={['student']}><JobInvites /></ProtectedRoute>) },
      { path: '*', element: withSuspense(<NotFound />) }
    ]
  },

  // ADMIN PORTAL
  {
    path: ROUTES.ADMIN,
    element: withSuspense(
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: withSuspense(<AdminDashboard />) },
      { path: 'accounts', element: withSuspense(<AdminAccounts />) },
      { path: 'employers', element: withSuspense(<AdminEmployers />) },
      { path: 'projects', element: withSuspense(<AdminProjects />) },
      { path: 'categories', element: withSuspense(<AdminCategories />) },
      { path: 'reports', element: withSuspense(<AdminReports />) },
      { path: 'contacts', element: withSuspense(<AdminContacts />) },
      { path: 'notifications', element: withSuspense(<AdminNotifications />) }
    ]
  },

  // PROFILE ONBOARDING ROUTES
  {
    path: ROUTES.EMPLOYER_PROFILE,
    element: withSuspense(<ProtectedRoute allowedRoles={['employer']}><EmployerProfile /></ProtectedRoute>)
  },
  {
    path: ROUTES.STUDENT_PROFILE,
    element: withSuspense(<ProtectedRoute allowedRoles={['student']}><StudentProfile /></ProtectedRoute>)
  },

  // AUTH ROUTES
  { path: ROUTES.LOGIN, element: withSuspense(<Login />) },
  { path: ROUTES.REGISTER, element: withSuspense(<Register />) },
  { path: ROUTES.FORGOT_PASSWORD, element: withSuspense(<ForgotPassword />) }
])
