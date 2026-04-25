import type { AuthSession, CreateTaskPayload, Task, TaskFilters, TaskStatus, UpdateTaskPayload, User } from '../types';

const SESSION_KEY = 'todo.session';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export class ApiError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
}

export function getStoredSession() {
  const raw = window.localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as AuthSession) : null;
}

export function clearStoredSession() {
  window.localStorage.removeItem(SESSION_KEY);
}

async function request<T>(path: string, options: RequestInit = {}) {
  const session = getStoredSession();
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (session?.accessToken) headers.set('Authorization', `${session.tokenType} ${session.accessToken}`);

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (response.status === 204) return undefined as T;

  const contentType = response.headers.get('content-type') ?? '';
  const data = contentType.includes('application/json') ? await response.json() : null;
  if (!response.ok) {
    throw new ApiError(data?.error || 'Terjadi kesalahan. Coba lagi.', data?.code || 'INTERNAL_ERROR');
  }
  return data as T;
}

export async function login(identifier: string, password: string) {
  const session = await request<AuthSession>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password })
  });
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function getCurrentUser() {
  return request<User>('/auth/me');
}

export async function listTasks(filters: TaskFilters) {
  const params = new URLSearchParams({ page: '1', limit: '50' });
  const search = filters.search.trim();
  if (search) params.set('search', search);
  if (filters.status !== 'all') params.set('status', filters.status);
  if (filters.category !== 'all') params.set('category', filters.category);
  if (filters.priority !== 'all') params.set('priority', filters.priority);
  if (filters.deadline !== 'all') params.set('deadline', filters.deadline);
  return request<{ items: Task[]; page: number; limit: number; total: number }>(`/tasks?${params.toString()}`);
}

export async function createTask(payload: CreateTaskPayload) {
  const { title, description, category, priority, dueDate } = payload;

  return request<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify({ title, description, category, priority, dueDate })
  });
}

export async function updateTask(taskId: string, payload: UpdateTaskPayload) {
  return request<Task>(`/tasks/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
}

export async function patchTaskStatus(taskId: string, status: TaskStatus) {
  return request<{ id: string; status: TaskStatus; updatedAt: string }>(`/tasks/${taskId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  });
}

export async function deleteTask(taskId: string) {
  return request<void>(`/tasks/${taskId}`, { method: 'DELETE' });
}
