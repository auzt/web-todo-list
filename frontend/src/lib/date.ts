import type { Task } from '../types';

export function todayLocalIsoDate() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

export function deadlineState(task: Task) {
  if (!task.dueDate) return 'none';
  if (task.status === 'done') return 'complete';
  const today = todayLocalIsoDate();
  if (task.dueDate < today) return 'overdue';
  if (task.dueDate === today) return 'today';
  return 'upcoming';
}
