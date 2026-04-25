import { Check, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS, STATUS_OPTIONS, labelFor } from '../constants';
import { deadlineState } from '../lib/date';
import type { Task } from '../types';

interface TaskCardProps {
  task: Task;
  busy: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggle: (task: Task) => void;
}

const priorityClass = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-amber-100 text-amber-800',
  high: 'bg-rose-100 text-rose-800'
};

export function TaskCard({ task, busy, onEdit, onDelete, onToggle }: TaskCardProps) {
  const state = deadlineState(task);
  const dueLabel = task.dueDate ? task.dueDate : 'Tanpa deadline';
  const dueClass =
    state === 'overdue'
      ? 'text-red-700'
      : state === 'today'
        ? 'text-amber-700'
        : state === 'upcoming'
          ? 'text-teal-700'
          : 'text-slate-500';

  return (
    <article className="rounded-lg border border-line bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${task.status === 'done' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
              {labelFor(STATUS_OPTIONS, task.status)}
            </span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityClass[task.priority]}`}>
              {labelFor(PRIORITY_OPTIONS, task.priority)}
            </span>
            <span className="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-800">
              {labelFor(CATEGORY_OPTIONS, task.category)}
            </span>
          </div>
          <h3 className={`mt-3 break-words text-lg font-semibold text-ink ${task.status === 'done' ? 'line-through decoration-slate-400' : ''}`}>
            {task.title}
          </h3>
          {task.description ? <p className="mt-2 break-words text-sm leading-6 text-slate-600">{task.description}</p> : null}
          <p className={`mt-3 text-sm font-medium ${dueClass}`}>{state === 'overdue' ? `Terlambat: ${dueLabel}` : dueLabel}</p>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
          <button className="icon-btn" type="button" onClick={() => onToggle(task)} disabled={busy} aria-label="Ubah status">
            {task.status === 'done' ? <RotateCcw size={17} aria-hidden /> : <Check size={17} aria-hidden />}
          </button>
          <button className="icon-btn" type="button" onClick={() => onEdit(task)} disabled={busy} aria-label="Edit task">
            <Pencil size={17} aria-hidden />
          </button>
          <button className="icon-btn" type="button" onClick={() => onDelete(task)} disabled={busy} aria-label="Hapus task">
            <Trash2 size={17} aria-hidden />
          </button>
        </div>
      </div>
    </article>
  );
}
