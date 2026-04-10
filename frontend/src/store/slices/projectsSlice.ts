import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '@/lib/api'
import type { Project } from '@/types'

interface ProjectsState {
  items: Project[]
  loading: boolean
  error: string | null
}

const initialState: ProjectsState = {
  items: [],
  loading: false,
  error: null,
}

export const fetchProjects = createAsyncThunk(
  'projects/fetchProjects',
  async () => api.get<Project[]>('/projects')
)

export const createProject = createAsyncThunk(
  'projects/createProject',
  async (input: { name: string; description?: string; color?: string }) =>
    api.post<Project>('/projects', input)
)

export const deleteProject = createAsyncThunk(
  'projects/deleteProject',
  async (id: string) => {
    await api.delete(`/projects/${id}`)
    return id
  }
)

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      // fetchProjects
      .addCase(fetchProjects.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message ?? 'Failed to load projects'
      })
      // createProject
      .addCase(createProject.fulfilled, (state, action) => {
        state.items.unshift(action.payload)
      })
      // deleteProject
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.items = state.items.filter(p => p.id !== action.payload)
      })
  },
})

export default projectsSlice.reducer
