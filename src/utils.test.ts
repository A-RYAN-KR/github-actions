import { describe, it, expect } from 'vitest';
import { filterTodos, calculateStats } from './utils';
import { Todo } from './types';

const mockTodos: Todo[] = [
  { id: '1', text: 'Learn TypeScript', completed: true, createdAt: new Date().toISOString() },
  { id: '2', text: 'Build a premium UI', completed: false, createdAt: new Date().toISOString() },
  { id: '3', text: 'Configure CI/CD workflow', completed: false, createdAt: new Date().toISOString() }
];

describe('Todo Filters', () => {
  it('should return all todos when filter is ALL', () => {
    const result = filterTodos(mockTodos, 'ALL');
    expect(result).toHaveLength(3);
  });

  it('should return only active todos when filter is ACTIVE', () => {
    const result = filterTodos(mockTodos, 'ACTIVE');
    expect(result).toHaveLength(2);
    expect(result.every(t => !t.completed)).toBe(true);
  });

  it('should return only completed todos when filter is COMPLETED', () => {
    const result = filterTodos(mockTodos, 'COMPLETED');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });
});

describe('Todo Stats Calculation', () => {
  it('should compute metrics correctly', () => {
    const stats = calculateStats(mockTodos);
    expect(stats.total).toBe(3);
    expect(stats.completed).toBe(1);
    expect(stats.active).toBe(2);
    expect(stats.completionRate).toBe(33);
  });

  it('should handle empty todo array safely', () => {
    const stats = calculateStats([]);
    expect(stats.total).toBe(0);
    expect(stats.completed).toBe(0);
    expect(stats.active).toBe(0);
    expect(stats.completionRate).toBe(0);
  });
});
