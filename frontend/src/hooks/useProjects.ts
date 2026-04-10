'use client'

import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  fetchProjects,
  createProject as createProjectThunk,
  deleteProject as deleteProjectThunk,
} from '@/store/slices/projectsSlice'

export function useProjects() {
  const dispatch = useAppDispatch()
  const projects = useAppSelector(state => state.projects.items)
  const loading = useAppSelector(state => state.projects.loading)
  const error = useAppSelector(state => state.projects.error)

  useEffect(() => {
    dispatch(fetchProjects())
  }, [dispatch])

  const createProject = async (input: { name: string; description?: string; color?: string }) => {
    const result = await dispatch(createProjectThunk(input)).unwrap()
    return result
  }

  const deleteProject = async (id: string) => {
    await dispatch(deleteProjectThunk(id)).unwrap()
  }

  const refetch = () => { dispatch(fetchProjects()) }

  return { projects, loading, error, createProject, deleteProject, refetch }
}
