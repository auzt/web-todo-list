import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTask, updateTask } from './mockApi';
import type { CreateTaskPayload } from '../types';

const taskResponse = {
  id: 'task-1',
  userId: 'user-1',
  title: 'Review kontrak',
  description: 'Pastikan body sesuai backend',
  category: 'work',
  priority: 'high',
  dueDate: '2026-04-25',
  status: 'todo',
  createdAt: '2026-04-25T00:00:00Z',
  updatedAt: '2026-04-25T00:00:00Z'
};

function mockLocalStorage() {
  const store = new Map<string, string>();

  return {
    getItem: vi.fn((key: string) => store.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => store.set(key, value)),
    removeItem: vi.fn((key: string) => store.delete(key))
  };
}

describe('task API client', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { localStorage: mockLocalStorage() });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(taskResponse), { status: 201, headers: { 'content-type': 'application/json' } }))
    );
  });

  it('does not send status when creating a task', async () => {
    await createTask({
      title: 'Review kontrak',
      description: 'Pastikan body sesuai backend',
      category: 'work',
      priority: 'high',
      dueDate: '2026-04-25',
      status: 'done'
    } as unknown as CreateTaskPayload);

    const [, options] = vi.mocked(fetch).mock.calls[0];
    expect(JSON.parse(options?.body as string)).toEqual({
      title: 'Review kontrak',
      description: 'Pastikan body sesuai backend',
      category: 'work',
      priority: 'high',
      dueDate: '2026-04-25'
    });
  });

  it('keeps status when updating a task', async () => {
    await updateTask('task-1', {
      title: 'Review kontrak',
      description: 'Pastikan body sesuai backend',
      category: 'work',
      priority: 'high',
      dueDate: '2026-04-25',
      status: 'done'
    });

    const [, options] = vi.mocked(fetch).mock.calls[0];
    expect(JSON.parse(options?.body as string)).toEqual({
      title: 'Review kontrak',
      description: 'Pastikan body sesuai backend',
      category: 'work',
      priority: 'high',
      dueDate: '2026-04-25',
      status: 'done'
    });
  });
});
