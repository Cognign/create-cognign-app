'use client';

import { useTodos } from '@/lib/hooks/use-todos';
import { TodoItem } from './todo-item';

export function TodoList() {
  const { data: todos, isLoading, error } = useTodos();

  if (isLoading) {
    return <div className="text-center py-8">Loading todos...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Failed to load todos</div>;
  }

  if (!todos || todos.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">No todos yet. Create your first one!</div>;
  }

  return (
    <div className="space-y-3">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </div>
  );
}