export interface User {
  id: string
  email: string
  name: string
  createdAt: string
}

export interface Project {
  id: string
  name: string
  description?: string
  color: string
  ownerId: string
  createdAt: string
  _count?: { tasks: number }
}

export interface Task {
  id: string
  title: string
  description?: string
  status: 'TODO' | 'IN_PROGRESS' | 'DONE'
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  dueDate?: string
  projectId: string
  createdAt: string
  updatedAt: string
}
