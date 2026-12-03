import { useState, type FormEvent } from 'react'
import { Drawer } from '@/components'
import { projectApi } from '@/features'
import { useApiError } from '@/hooks'
import type { Project } from '@/types'

interface Props {
  project?: Project
  onClose: () => void
  onSaved: () => void
}

// Create / edit a project in a side drawer.
export function ProjectForm({ project, onClose, onSaved }: Props) {
  const handleError = useApiError()
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [nameError, setNameError] = useState('')
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return setNameError('Enter a project name')
    if (trimmed.length > 150) return setNameError('Use 150 characters or fewer')
    setNameError('')
    setFormError('')
    setBusy(true)
    try {
      const input = { name: trimmed, description: description.trim() || null }
      if (project) await projectApi.update(project.id, input)
      else await projectApi.create(input)
      onSaved()
    } catch (err) {
      setFormError(handleError(err))
      setBusy(false)
    }
  }

  return (
    <Drawer
      title={project ? 'Edit project' : 'New project'}
      subtitle={project ? `Update “${project.name}”.` : 'Give the project a name; you can add tasks to it next.'}
      onClose={onClose}
    >
      <form className="form" onSubmit={submit} noValidate>
        <div>
          <label className="label" htmlFor="project-name">Project name</label>
          <input
            id="project-name"
            className="field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Website Redesign"
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? 'project-name-error' : undefined}
            autoFocus
          />
          {nameError && <p id="project-name-error" className="field-error">{nameError}</p>}
        </div>
        <div>
          <label className="label" htmlFor="project-description">Description</label>
          <textarea
            id="project-description"
            className="field"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional: what is this project about?"
          />
        </div>
        {formError && <p className="note note--error" role="alert">{formError}</p>}
        <div className="form__actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? 'Saving…' : project ? 'Save changes' : 'Create project'}
          </button>
        </div>
      </form>
    </Drawer>
  )
}
