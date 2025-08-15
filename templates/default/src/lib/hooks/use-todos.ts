'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Todo } from '@/lib/db/schema';
import { CreateTodoInput, UpdateTodoInput } from '@/lib/validations/todo';
import { todoQueries } from '@/lib/api/queries';
import { apiClient, ApiError } from '@/lib/api/client';

// Fetch all todos
export function useTodos() {
  return useQuery({
    queryKey: todoQueries.all,
    queryFn: async (): Promise<Todo[]> => {
      return apiClient.get('/todos');
    },
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) {
        return false; // Don't retry 404s
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

// Create todo mutation
export function useCreateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTodoInput): Promise<Todo> => {
      return apiClient.post('/todos', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: todoQueries.all });
    },
    onError: (error) => {
      console.error('Failed to create todo:', error);
    },
  });
}

// Update todo mutation
export function useUpdateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateTodoInput }): Promise<Todo> => {
      return apiClient.patch(`/todos/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: todoQueries.all });
    },
    onError: (error) => {
      console.error('Failed to update todo:', error);
    },
  });
}

// Delete todo mutation
export function useDeleteTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      return apiClient.delete(`/todos/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: todoQueries.all });
    },
    onError: (error) => {
      console.error('Failed to delete todo:', error);
    },
  });
}