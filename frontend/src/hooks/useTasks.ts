'use client'

import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  fetchTasks,
  createTask as createTaskThunk,
  updateTask as updateTaskThunk,
  deleteTask as deleteTaskThunk,
} from '@/store/slices/tasksSlice'
import type { Task } from '@/types'

export function useTasks(projectId: string, statusFilter?: string) {
  const dispatch = useAppDispatch()
  const tasks = useAppSelector(state => state.tasks.byProjectId[projectId] ?? [])
  const loading = useAppSelector(state => state.tasks.loading)
  const error = useAppSelector(state => state.tasks.error)

  useEffect(() => {
    dispatch(fetchTasks({ projectId, statusFilter }))
  }, [dispatch, projectId, statusFilter])

  const createTask = async (input: {
    title: string
    description?: string
    priority?: string
    dueDate?: string
  }) => {
    const result = await dispatch(createTaskThunk({ projectId, input })).unwrap()
    return result.task
  }

  const updateTask = async (
    taskId: string,
    input: Partial<Pick<Task, 'status' | 'title' | 'priority' | 'description' | 'dueDate'>>
  ) => {
    const result = await dispatch(updateTaskThunk({ projectId, taskId, input })).unwrap()
    return result.task
  }

  const deleteTask = async (taskId: string) => {
    await dispatch(deleteTaskThunk({ projectId, taskId })).unwrap()
  }

  const refetch = () => { dispatch(fetchTasks({ projectId, statusFilter })) }

  return { tasks, loading, error, createTask, updateTask, deleteTask, refetch }
}
