import type { DeadlineFilter, TaskCategory, TaskPriority, TaskStatus } from './types';

export const CATEGORY_OPTIONS: Array<{ value: TaskCategory; label: string }> = [
  { value: 'work', label: 'Pekerjaan' },
  { value: 'personal', label: 'Pribadi' },
  { value: 'shopping', label: 'Belanja' },
  { value: 'other', label: 'Lainnya' }
];

export const PRIORITY_OPTIONS: Array<{ value: TaskPriority; label: string }> = [
  { value: 'low', label: 'Rendah' },
  { value: 'medium', label: 'Sedang' },
  { value: 'high', label: 'Tinggi' }
];

export const STATUS_OPTIONS: Array<{ value: TaskStatus; label: string }> = [
  { value: 'todo', label: 'Belum selesai' },
  { value: 'done', label: 'Selesai' }
];

export const DEADLINE_OPTIONS: Array<{ value: DeadlineFilter; label: string }> = [
  { value: 'all', label: 'Semua deadline' },
  { value: 'today', label: 'Hari ini' },
  { value: 'upcoming', label: 'Akan datang' },
  { value: 'overdue', label: 'Terlambat' },
  { value: 'no_due_date', label: 'Tanpa deadline' }
];

export function labelFor<T extends string>(
  options: Array<{ value: T; label: string }>,
  value: string
) {
  const option = options.find((item) => item.value === value);
  if (!option) {
    console.error(`Unknown enum value: ${value}`);
    return 'Tidak diketahui';
  }
  return option.label;
}
