import { useState, type FormEvent } from 'react'
import { Drawer } from '@/components'
import { PRIORITY_LABELS, PRIORITY_ORDER, STATUS_LABELS, STATUS_ORDER } from '@/config'
import { taskApi } from '@/features'
import { useApiError } from '@/hooks'
import type { Priority, Project, Task, TaskStatus } from '@/types'

interface Props {
  /** Project the task belongs to. Leave out on the all-tasks page: a project picker is shown instead. */
  projectId?: number
  /** Projects to pick from when `projectId` is not given. */
  projects?: Project[]
  task?: Task
  defaultStatus?: TaskStatus
  onClose: () => void
  onSaved: () => void
}

type Errors = { project?: string; title?: string; description?: string; due_date?: string }

// Create / edit a task in a side drawer: title, description, status, priority, due date.
export function TaskForm({ projectId, projects = [], task, defaultStatus = 'TODO', onClose, onSaved }: Props) {
  const handleError = useApiError()
  const fixedProject = projectId ?? task?.project_id
  const [pickedProject, setPickedProject] = useState(projects.length === 1 ? String(projects[0].id) : '')
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? defaultStatus)
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'MEDIUM')
  const [dueDate, setDueDate] = useState(task?.due_date ? task.due_date.slice(0, 10) : '')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  const showProjectPicker = fixedProject === undefined

  async function submit(e: FormEvent) {
    e.preventDefault()
    const next: Errors = {}
    const trimmed = title.trim()
    if (showProjectPicker && !pickedProject) next.project = 'Choose a project'
    if (!trimmed) next.title = 'Enter a task title'
    else if (trimmed.length > 200) next.title = 'Use 200 characters or fewer'
    if (description.length > 2000) next.description = 'Use 2000 characters or fewer'
    if (dueDate && Number.isNaN(new Date(dueDate).getTime())) next.due_date = 'Enter a valid date'
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    setFormError('')
    try {
      const input = {
        title: trimmed,
        description: description.trim() || null,
        status,
        priority,
        due_date: dueDate || null,
      }
      const target = fixedProject ?? Number(pickedProject)
      if (task) await taskApi.update(target, task.id, input)
      else await taskApi.create(target, input)
      onSaved()
    } catch (err) {
      setFormError(handleError(err))
      setBusy(false)
    }
  }

  return (
    <Drawer
      title={task ? 'Edit task' : 'New task'}
      subtitle={task ? `Update “${task.title}”.` : 'Fill in the details below to add a task.'}
      onClose={onClose}
    >
      <form className="form" onSubmit={submit} noValidate>
        {showProjectPicker && (
          <div>
            <label className="label" htmlFor="task-project">Project</label>
            <select
              id="task-project"
              className="field field--select"
              style={{ width: '100%' }}
              value={pickedProject}
              onChange={(e) => setPickedProject(e.target.value)}
              aria-invalid={errors.project ? true : undefined}
              aria-describedby={errors.project ? 'task-project-error' : undefined}
            >
              <option value="">Choose a project…</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            {errors.project && <p id="task-project-error" className="field-error">{errors.project}</p>}
            {projects.length === 0 && <p className="field-error">Create a project first, then add tasks to it.</p>}
          </div>
        )}
        <div>
          <label className="label" htmlFor="task-title">Title</label>
          <input
            id="task-title"
            className="field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Fix the login bug"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
            autoFocus
          />
          {errors.title && <p id="task-title-error" className="field-error">{errors.title}</p>}
        </div>
        <div>
          <label className="label" htmlFor="task-description">Description</label>
          <textarea
            id="task-description"
            className="field"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional details"
            aria-invalid={errors.description ? true : undefined}
          />
          {errors.description && <p className="field-error">{errors.description}</p>}
        </div>
        <div className="form__row">
          <div>
            <label className="label" htmlFor="task-status">Status</label>
            <select id="task-status" className="field field--select" value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
              {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="task-priority">Priority</label>
            <select id="task-priority" className="field field--select" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              {PRIORITY_ORDER.map((p) => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="task-due">Due date</label>
          <input
            id="task-due"
            className="field"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            aria-invalid={errors.due_date ? true : undefined}
          />
          {errors.due_date && <p className="field-error">{errors.due_date}</p>}
        </div>
        {formError && <p className="note note--error" role="alert">{formError}</p>}
        <div className="form__actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? 'Saving…' : task ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </Drawer>
  )
}
