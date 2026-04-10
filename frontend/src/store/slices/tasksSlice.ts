import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '@/lib/api'
import type { Task } from '@/types'

interface TasksState {
  byProjectId: Record<string, Task[]>
  loading: boolean
  error: string | null
}

const initialState: TasksState = {
  byProjectId: {},
  loading: false,
  error: null,
}

export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async ({ projectId, statusFilter }: { projectId: string; statusFilter?: string }) => {
    const query = statusFilter && statusFilter !== 'ALL' ? `?status=${statusFilter}` : ''
    const tasks = await api.get<Task[]>(`/projects/${projectId}/tasks${query}`)
    return { projectId, tasks }
  }
)

export const createTask = createAsyncThunk(
  'tasks/createTask',
  async ({
    projectId,
    input,
  }: {
    projectId: string
    input: { title: string; description?: string; priority?: string; dueDate?: string }
  }) => {
    const task = await api.post<Task>(`/projects/${projectId}/tasks`, input)
    return { projectId, task }
  }
)

export const updateTask = createAsyncThunk(
  'tasks/updateTask',
  async ({
    projectId,
    taskId,
    input,
  }: {
    projectId: string
    taskId: string
    input: Partial<Pick<Task, 'status' | 'title' | 'priority' | 'description' | 'dueDate'>>
  }) => {
    const task = await api.patch<Task>(`/tasks/${taskId}`, input)
    return { projectId, task }
  }
)

export const deleteTask = createAsyncThunk(
  'tasks/deleteTask',
  async ({ projectId, taskId }: { projectId: string; taskId: string }) => {
    await api.delete(`/tasks/${taskId}`)
    return { projectId, taskId }
  }
)

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      // fetchTasks
      .addCase(fetchTasks.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false
        const { projectId, tasks } = action.payload
        state.byProjectId[projectId] = tasks
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message ?? 'Failed to load tasks'
      })
      // createTask
      .addCase(createTask.fulfilled, (state, action) => {
        const { projectId, task } = action.payload
        const existing = state.byProjectId[projectId] ?? []
        state.byProjectId[projectId] = [task, ...existing]
      })
      // updateTask
      .addCase(updateTask.fulfilled, (state, action) => {
        const { projectId, task } = action.payload
        const tasks = state.byProjectId[projectId]
        if (tasks) {
          state.byProjectId[projectId] = tasks.map(t => (t.id === task.id ? task : t))
        }
      })
      // deleteTask
      .addCase(deleteTask.fulfilled, (state, action) => {
        const { projectId, taskId } = action.payload
        const tasks = state.byProjectId[projectId]
        if (tasks) {
          state.byProjectId[projectId] = tasks.filter(t => t.id !== taskId)
        }
      })
  },
})

export default tasksSlice.reducer
