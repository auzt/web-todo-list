import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS, STATUS_OPTIONS } from '../constants';
import { validateDescription, validateTitle } from '../lib/validation';
import type { Task, TaskCategory, TaskPriority, TaskStatus, UpdateTaskPayload } from '../types';

interface TaskFormProps {
  task: Task | null;
  loading: boolean;
  onClose: () => void;
  onSubmit: (payload: UpdateTaskPayload) => Promise<void>;
}

export function TaskForm({ task, loading, onClose, onSubmit }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('work');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [error, setError] = useState('');

  useEffect(() => {
    setTitle(task?.title ?? '');
    setDescription(task?.description ?? '');
    setCategory(task?.category ?? 'work');
    setPriority(task?.priority ?? 'medium');
    setDueDate(task?.dueDate ?? '');
    setStatus(task?.status ?? 'todo');
    setError('');
  }, [task]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const titleError = validateTitle(title);
    const descriptionError = validateDescription(description);
    if (titleError || descriptionError) {
      setError(titleError || descriptionError);
      return;
    }
    await onSubmit({
      title: title.trim(),
      description: description.trim() ? description.trim() : null,
      category,
      priority,
      dueDate: dueDate || null,
      status
    });
  }

  return (
    <div className="fixed inset-0 z-20 flex items-end bg-slate-900/35 p-0 sm:items-center sm:justify-center sm:p-6">
      <form
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-lg bg-white p-5 shadow-panel sm:max-w-2xl sm:rounded-lg sm:p-6"
        onSubmit={handleSubmit}
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-ink">{task ? 'Edit task' : 'Tambah task'}</h2>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Tutup form">
            <X size={18} aria-hidden />
          </button>
        </div>

        {error ? (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <div className="mt-5 grid gap-4">
          <label className="space-y-2">
            <span className="label">Title</span>
            <input className="field" value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} />
          </label>

          <label className="space-y-2">
            <span className="label">Description</span>
            <textarea
              className="field min-h-24 resize-y"
              value={description}
              maxLength={500}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="label">Kategori</span>
              <select className="field" value={category} onChange={(event) => setCategory(event.target.value as TaskCategory)}>
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className="label">Prioritas</span>
              <select className="field" value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)}>
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className="label">Deadline</span>
              <input className="field" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
            </label>

            <label className="space-y-2">
              <span className="label">Status</span>
              <select className="field" value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)}>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="btn-secondary" type="button" onClick={onClose} disabled={loading}>
            Batal
          </button>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Menyimpan...' : 'Simpan task'}
          </button>
        </div>
      </form>
    </div>
  );
}
