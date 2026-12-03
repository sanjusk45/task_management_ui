export interface Project {
  id: number
  name: string
  description: string | null
  owner_id: number
  created_at: string
  _count?: { tasks: number }
  owner?: { id: number; name: string }
}

export interface ProjectInput {
  name: string
  description?: string | null
}
