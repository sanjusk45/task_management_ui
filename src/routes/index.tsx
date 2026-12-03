import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { EmptyState } from '../components/Feedback'
import AdminDashboardPage from '../page/admin/DashboardPage'
import AdminProjectsPage from '../page/admin/ProjectsPage'
import LoginPage from '../page/auth/LoginPage'
import SignupPage from '../page/auth/SignupPage'
import MemberDashboardPage from '../page/member/DashboardPage'
import MemberProjectsPage from '../page/member/ProjectsPage'
import { HomeRedirect, PublicOnly, RequireRole } from './guards'

export const router = createBrowserRouter([
  { path: '/', element: <HomeRedirect /> },
  {
    element: <PublicOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
    ],
  },
  {
    path: '/member',
    element: <RequireRole role="MEMBER" />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard', element: <MemberDashboardPage /> },
          { path: 'projects', element: <MemberProjectsPage /> },
        ],
      },
    ],
  },
  {
    path: '/admin',
    element: <RequireRole role="ADMIN" />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard', element: <AdminDashboardPage /> },
          { path: 'projects', element: <AdminProjectsPage /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: (
      <main className="auth">
        <div className="panel auth__card">
          <EmptyState title="Page not found">Check the address, or go back to the login page.</EmptyState>
          <a className="btn btn--primary btn--block" href="/">Go to start</a>
        </div>
      </main>
    ),
  },
])
