import { useEffect, useMemo, useState } from 'react';
import { LogOut, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  ApiError,
  clearStoredSession,
  createTask,
  deleteTask,
  getCurrentUser,
  getStoredSession,
  listTasks,
  patchTaskStatus,
  updateTask
} from '../api/mockApi';
import { TaskCard } from '../components/TaskCard';
import { TaskForm } from '../components/TaskForm';
import { CATEGORY_OPTIONS, DEADLINE_OPTIONS, PRIORITY_OPTIONS } from '../constants';
import type { Task, TaskCategory, TaskFilters, TaskPriority, TaskStatus, UpdateTaskPayload, User } from '../types';

const defaultFilters: TaskFilters = {
  search: '',
  status: 'all',
  category: 'all',
  priority: 'all',
  deadline: 'all'
};

export function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filters, setFilters] = useState<TaskFilters>(defaultFilters);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [busyTaskId, setBusyTaskId] = useState('');

  const hasFilter = useMemo(() => JSON.stringify(filters) !== JSON.stringify(defaultFilters), [filters]);

  useEffect(() => {
    if (!getStoredSession()) {
      navigate('/login', { replace: true });
      return;
    }
    getCurrentUser()
      .then(setUser)
      .catch(handleAuthError);
  }, [navigate]);

  useEffect(() => {
    if (!getStoredSession()) return;
    let alive = true;
    setLoading(true);
    setError('');
    listTasks(filters)
      .then((response) => {
        if (alive) setTasks(response.items);
      })
      .catch((err) => {
        if (alive) handleApiError(err);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [filters]);

  function handleAuthError() {
    clearStoredSession();
    navigate('/login', { replace: true });
  }

  function handleApiError(err: unknown) {
    if (err instanceof ApiError && err.code === 'UNAUTHORIZED') {
      handleAuthError();
      return;
    }
    setError(err instanceof Error ? err.message : 'Terjadi kesalahan. Coba lagi.');
  }

  async function refreshTasks() {
    const response = await listTasks(filters);
    setTasks(response.items);
  }

  function logout() {
    clearStoredSession();
    navigate('/login', { replace: true });
  }

  function openCreateForm() {
    setEditingTask(null);
    setFormOpen(true);
  }

  function openEditForm(task: Task) {
    setEditingTask(task);
    setFormOpen(true);
  }

  async function handleSave(payload: UpdateTaskPayload) {
    setSaving(true);
    setError('');
    try {
      if (editingTask) {
        await updateTask(editingTask.id, payload);
      } else {
        const { status: _status, ...createPayload } = payload;
        await createTask(createPayload);
      }
      setFormOpen(false);
      setEditingTask(null);
      await refreshTasks();
    } catch (err) {
      handleApiError(err);
      if (err instanceof ApiError && err.code === 'TASK_NOT_FOUND') {
        setFormOpen(false);
        await refreshTasks();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(task: Task) {
    setBusyTaskId(task.id);
    setError('');
    try {
      await patchTaskStatus(task.id, task.status === 'done' ? 'todo' : 'done');
      await refreshTasks();
    } catch (err) {
      handleApiError(err);
      if (err instanceof ApiError && err.code === 'TASK_NOT_FOUND') await refreshTasks();
    } finally {
      setBusyTaskId('');
    }
  }

  async function handleDelete(task: Task) {
    const confirmed = window.confirm(`Hapus task "${task.title}"?`);
    if (!confirmed) return;
    setBusyTaskId(task.id);
    setError('');
    try {
      await deleteTask(task.id);
      await refreshTasks();
    } catch (err) {
      handleApiError(err);
      if (err instanceof ApiError && err.code === 'TASK_NOT_FOUND') await refreshTasks();
    } finally {
      setBusyTaskId('');
    }
  }

  return (
    <main className="min-h-screen bg-paper">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-ink">TaskFlow Todo</h1>
            <p className="text-sm text-slate-600">{user ? `Halo, ${user.name}` : 'Dashboard todo pribadi'}</p>
          </div>
          <button className="btn-secondary self-start sm:self-auto" type="button" onClick={logout}>
            <LogOut size={17} aria-hidden />
            Logout
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6">
        <section className="rounded-lg border border-line bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <label className="min-w-0 flex-1 space-y-2">
              <span className="label">Search</span>
              <span className="relative block">
                <Search className="pointer-events-none absolute left-3 top-2.5 text-slate-400" size={18} aria-hidden />
                <input
                  className="field pl-10"
                  value={filters.search}
                  maxLength={120}
                  onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value.slice(0, 120) }))}
                  placeholder="Cari title atau description"
                />
              </span>
            </label>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <FilterSelect
                label="Status"
                value={filters.status}
                onChange={(value) => setFilters((current) => ({ ...current, status: value as TaskFilters['status'] }))}
                options={[
                  { value: 'all', label: 'Semua status' },
                  { value: 'todo', label: 'Belum selesai' },
                  { value: 'done', label: 'Selesai' }
                ]}
              />
              <FilterSelect
                label="Kategori"
                value={filters.category}
                onChange={(value) => setFilters((current) => ({ ...current, category: value as 'all' | TaskCategory }))}
                options={[{ value: 'all', label: 'Semua kategori' }, ...CATEGORY_OPTIONS]}
              />
              <FilterSelect
                label="Prioritas"
                value={filters.priority}
                onChange={(value) => setFilters((current) => ({ ...current, priority: value as 'all' | TaskPriority }))}
                options={[{ value: 'all', label: 'Semua prioritas' }, ...PRIORITY_OPTIONS]}
              />
              <FilterSelect
                label="Deadline"
                value={filters.deadline}
                onChange={(value) => setFilters((current) => ({ ...current, deadline: value as TaskFilters['deadline'] }))}
                options={DEADLINE_OPTIONS}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="inline-flex items-center gap-2 text-sm text-slate-600">
              <SlidersHorizontal size={16} aria-hidden />
              {loading ? 'Memuat task...' : `${tasks.length} task tampil`}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              {hasFilter ? (
                <button className="btn-secondary" type="button" onClick={() => setFilters(defaultFilters)}>
                  Reset filter
                </button>
              ) : null}
              <button className="btn-primary" type="button" onClick={openCreateForm}>
                <Plus size={18} aria-hidden />
                Tambah task
              </button>
            </div>
          </div>
        </section>

        {error ? (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </div>
        ) : null}

        <section className="mt-5 grid gap-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-lg border border-line bg-white" />
            ))
          ) : tasks.length ? (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                busy={busyTaskId === task.id}
                onEdit={openEditForm}
                onDelete={handleDelete}
                onToggle={handleToggle}
              />
            ))
          ) : (
            <div className="rounded-lg border border-dashed border-line bg-white px-4 py-12 text-center">
              <h2 className="text-lg font-semibold text-ink">{hasFilter ? 'Tidak ada hasil yang cocok' : 'Belum ada task'}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                {hasFilter ? 'Coba longgarkan search atau filter yang aktif.' : 'Tambahkan task pertama untuk mulai mengelola pekerjaan harian.'}
              </p>
              {!hasFilter ? (
                <button className="btn-primary mt-5" type="button" onClick={openCreateForm}>
                  <Plus size={18} aria-hidden />
                  Tambah task
                </button>
              ) : null}
            </div>
          )}
        </section>
      </div>

      {formOpen ? (
        <TaskForm
          task={editingTask}
          loading={saving}
          onClose={() => {
            setFormOpen(false);
            setEditingTask(null);
          }}
          onSubmit={handleSave}
        />
      ) : null}
    </main>
  );
}

interface FilterSelectProps {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}

function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
  return (
    <label className="space-y-2">
      <span className="label">{label}</span>
      <select className="field min-w-36" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
