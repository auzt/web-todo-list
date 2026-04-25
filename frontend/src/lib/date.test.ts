import { describe, expect, it, vi } from 'vitest';
import { deadlineState, todayLocalIsoDate } from './date';
import type { Task } from '../types';

const baseTask: Task = {
  id: '11111111-1111-4111-8111-111111111111',
  userId: '22222222-2222-4222-8222-222222222222',
  title: 'Task',
  description: null,
  category: 'work',
  priority: 'medium',
  dueDate: null,
  status: 'todo',
  createdAt: '2026-04-25T00:00:00Z',
  updatedAt: '2026-04-25T00:00:00Z'
};

describe('deadline helpers', () => {
  it('calculates deadline states for active tasks', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-25T05:00:00Z'));

    expect(todayLocalIsoDate()).toBe('2026-04-25');
    expect(deadlineState({ ...baseTask, dueDate: '2026-04-24' })).toBe('overdue');
    expect(deadlineState({ ...baseTask, dueDate: '2026-04-25' })).toBe('today');
    expect(deadlineState({ ...baseTask, dueDate: '2026-04-26' })).toBe('upcoming');
    expect(deadlineState({ ...baseTask, dueDate: '2026-04-24', status: 'done' })).toBe('complete');

    vi.useRealTimers();
  });
});
