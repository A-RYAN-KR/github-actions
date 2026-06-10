import { Todo, FilterType, TodoStats } from './types';

/**
 * Filter list of todos based on selected tab/type.
 */
export function filterTodos(todos: Todo[], filter: FilterType): Todo[] {
  switch (filter) {
    case 'ACTIVE':
      return todos.filter(todo => !todo.completed);
    case 'COMPLETED':
      return todos.filter(todo => todo.completed);
    case 'ALL':
    default:
      return todos;
  }
}

/**
 * Calculate completion analytics metrics for display.
 */
export function calculateStats(todos: Todo[]): TodoStats {
  const total = todos.length;
  const completed = todos.filter(todo => todo.completed).length;
  const active = total - completed;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    active,
    completionRate
  };
}
