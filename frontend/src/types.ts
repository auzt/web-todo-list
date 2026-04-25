export type UserId = string;
export type TaskId = string;
export type AuthToken = string;

export type TaskCategory = 'work' | 'personal' | 'shopping' | 'other';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'done';
export type DeadlineFilter = 'all' | 'today' | 'upcoming' | 'overdue' | 'no_due_date';

export interface User {
  id: UserId;
  name: string;
  identifier: string;
  createdAt: string;
}

export interface Task {
  id: TaskId;
  userId: UserId;
  title: string;
  description: string | null;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string | null;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFilters {
  search: string;
  status: 'all' | TaskStatus;
  category: 'all' | TaskCategory;
  priority: 'all' | TaskPriority;
  deadline: DeadlineFilter;
}

export interface AuthSession {
  accessToken: AuthToken;
  tokenType: 'Bearer';
  expiresIn: number;
  user: User;
}

export interface TaskBasePayload {
  title: string;
  description: string | null;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string | null;
}

export type CreateTaskPayload = TaskBasePayload;

export interface UpdateTaskPayload extends TaskBasePayload {
  status: TaskStatus;
}
