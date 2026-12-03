import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout, EmptyState } from '@/components'
import {
  AdminDashboardPage,
  LoginPage,
  MemberDashboardPage,
  ProjectsPage,
  SignupPage,
  TasksPage,
} from '@/page'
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
          { path: 'projects', element: <ProjectsPage /> },
          { path: 'projects/:projectId', element: <TasksPage /> },
          { path: 'tasks', element: <TasksPage /> },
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
          { path: 'projects', element: <ProjectsPage /> },
          { path: 'projects/:projectId', element: <TasksPage /> },
          { path: 'tasks', element: <TasksPage /> },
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
