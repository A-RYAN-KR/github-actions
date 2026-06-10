export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

export type FilterType = 'ALL' | 'ACTIVE' | 'COMPLETED';

export interface TodoStats {
  total: number;
  completed: number;
  active: number;
  completionRate: number; // percentage
}
