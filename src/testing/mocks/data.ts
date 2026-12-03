import type { Project, Task, User } from '../../types'

const day = 24 * 60 * 60 * 1000
// Dates are relative to "now" so overdue tasks stay overdue whenever you run the app.
const daysFromNow = (d: number) => new Date(Date.now() + d * day).toISOString()

export const MOCK_PASSWORD = 'Password123'

export const mockUsers: User[] = [
  { id: 1, name: 'Sanjai Kumar', email: 'admin@example.com', role: 'ADMIN', created_at: daysFromNow(-60) },
  { id: 2, name: 'Alice Member', email: 'alice@example.com', role: 'MEMBER', created_at: daysFromNow(-45) },
  { id: 3, name: 'Bob Member', email: 'bob@example.com', role: 'MEMBER', created_at: daysFromNow(-30) },
]

export const mockProjects: Project[] = [
  { id: 1, name: 'Website Redesign', description: 'Refresh the marketing site before the January batch opens.', owner_id: 2, created_at: daysFromNow(-20) },
  { id: 2, name: 'Student Portal', description: 'Attendance, fee receipts and certificate downloads.', owner_id: 2, created_at: daysFromNow(-12) },
  { id: 3, name: 'Mobile App', description: 'Ship v1 of the learner app for Android.', owner_id: 3, created_at: daysFromNow(-18) },
  { id: 4, name: 'Interview Prep Kit', description: 'Question banks and mock interview schedule.', owner_id: 1, created_at: daysFromNow(-8) },
  { id: 5, name: 'Placement Drive Tracker', description: 'Track company visits, shortlists and offer letters.', owner_id: 3, created_at: daysFromNow(-6) },
  { id: 6, name: 'Alumni Newsletter', description: 'Monthly mail with batch success stories.', owner_id: 2, created_at: daysFromNow(-5) },
  { id: 7, name: 'Lab Booking System', description: 'Slot booking for the four computer labs.', owner_id: 3, created_at: daysFromNow(-3) },
  { id: 8, name: 'Fee Reminder Automation', description: 'SMS and email reminders before due dates.', owner_id: 1, created_at: daysFromNow(-2) },
]

let n = 0
const t = (
  project_id: number,
  title: string,
  status: Task['status'],
  priority: Task['priority'],
  due: number | null,
  assigned_to: number | null,
  description: string | null = null,
): Task => {
  n += 1
  return {
    id: n,
    project_id,
    title,
    description,
    status,
    priority,
    due_date: due === null ? null : daysFromNow(due),
    assigned_to,
    created_at: daysFromNow(-10),
    updated_at: daysFromNow(-2),
  }
}

export const mockTasks: Task[] = [
  t(1, 'Design homepage hero', 'DONE', 'HIGH', -5, 2, 'Final layout approved by the director.'),
  t(1, 'Build pricing page', 'IN_PROGRESS', 'MEDIUM', 3, 2),
  t(1, 'Fix navbar overlap on mobile', 'TODO', 'HIGH', -2, 3, 'Menu covers the logo below 380px.'),
  t(1, 'Write launch blog post', 'TODO', 'LOW', 10, null),
  t(1, 'Compress course banner images', 'IN_PROGRESS', 'LOW', 6, 2),
  t(1, 'Add batch timings table', 'TODO', 'MEDIUM', 4, 2),
  t(2, 'Attendance report export', 'IN_PROGRESS', 'HIGH', 1, 2),
  t(2, 'Fee receipt PDF layout', 'TODO', 'MEDIUM', 7, 2),
  t(2, 'Certificate download link', 'DONE', 'MEDIUM', -8, 2),
  t(2, 'Password reset email', 'TODO', 'HIGH', -1, 2, 'Reset link currently expires too fast.'),
  t(3, 'Set up CI pipeline', 'DONE', 'MEDIUM', -7, 3),
  t(3, 'Login screen', 'IN_PROGRESS', 'HIGH', 1, 3),
  t(3, 'Push notifications', 'TODO', 'MEDIUM', 14, null),
  t(3, 'Offline course list', 'TODO', 'LOW', 21, 3),
  t(4, 'Collect 50 React questions', 'IN_PROGRESS', 'MEDIUM', 5, 1),
  t(4, 'Schedule mock interviews', 'TODO', 'HIGH', 2, 1),
  t(4, 'Print feedback forms', 'DONE', 'LOW', -3, 1),
  t(5, 'Import company contact list', 'DONE', 'MEDIUM', -4, 3),
  t(5, 'Shortlist tracking sheet', 'IN_PROGRESS', 'HIGH', 2, 3),
  t(5, 'Offer letter templates', 'TODO', 'MEDIUM', 9, null),
  t(6, 'Collect alumni stories', 'IN_PROGRESS', 'LOW', 8, 2),
  t(6, 'Design newsletter layout', 'TODO', 'MEDIUM', 12, 2),
  t(7, 'Lab slot calendar view', 'TODO', 'HIGH', 5, 3),
  t(7, 'Booking conflict check', 'TODO', 'HIGH', -1, 3, 'Two batches can book the same slot.'),
  t(8, 'Choose SMS provider', 'DONE', 'MEDIUM', -6, 1),
  t(8, 'Reminder schedule rules', 'IN_PROGRESS', 'MEDIUM', 4, 1),
]
