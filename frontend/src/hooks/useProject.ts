'use client'

import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { fetchProjects } from '@/store/slices/projectsSlice'

export function useProject(id: string) {
  const dispatch = useAppDispatch()
  const project = useAppSelector(state =>
    state.projects.items.find(p => p.id === id) ?? null
  )
  const loading = useAppSelector(state => state.projects.loading)
  const error = useAppSelector(state => state.projects.error)

  useEffect(() => {
    // Load the projects list if it's empty (e.g. direct navigation to a project URL)
    dispatch(fetchProjects())
  }, [dispatch])

  return { project, loading, error }
}
