import React, { useEffect, useRef, useState, useCallback } from 'react';
import type { KanbanTask, KanbanColumn } from './KanbanBoard.types';

interface TaskModalProps {
  task: KanbanTask | null;
  columns: KanbanColumn[];
  onClose: () => void;
  onSave: (taskId: string, updates: Partial<KanbanTask>) => void;
  onDelete: (taskId: string) => void;
}

export default function TaskModal({
  task,
  columns,
  onClose,
  onSave,
  onDelete,
}: TaskModalProps) {
  const [form, setForm] = useState<Partial<KanbanTask>>(task || {});
  const modalRef = useRef<HTMLDivElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (task) setForm(task);
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const modal = modalRef.current;
    prevFocusRef.current = document.activeElement as HTMLElement | null;

    const getFocusableElements = (): HTMLElement[] =>
      modal
        ? Array.from(
            modal.querySelectorAll<HTMLElement>(
              'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            )
          ).filter((el) => el.offsetParent !== null)
        : [];

    const focusables = getFocusableElements();
    (focusables[0] ?? modal)?.focus();

    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Tab') {
        const items = getFocusableElements();
        if (items.length === 0) return;

        const index = items.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && (index <= 0 || document.activeElement === modal)) {
          e.preventDefault();
          items[items.length - 1].focus();
        } else if (!e.shiftKey && index === items.length - 1) {
          e.preventDefault();
          items[0].focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeydown);
    return () => {
      document.removeEventListener('keydown', handleKeydown);
      prevFocusRef.current?.focus?.();
    };
  }, [task, onClose]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!task) return;
      onSave(task.id, form);
      onClose();
    },
    [task, form, onSave, onClose]
  );

  if (!task) return null;

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl w-full max-w-2xl p-6 shadow-2xl relative animate-scaleIn"
      >
        <div className="flex items-center justify-between mb-5 border-b pb-3">
          <h2 id="modal-title" className="text-xl font-semibold text-neutral-900">
            Edit Task
          </h2>
          <div id="modal-description" className="sr-only">
            Update task details below. Press Tab to navigate fields or Escape to close.
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="text-neutral-500 hover:text-neutral-800 text-2xl leading-none rounded-full p-1 focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Title *</label>
            <input
              required
              type="text"
              value={form.title ?? ''}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Enter task title"
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={form.description ?? ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe this task..."
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-neutral-700 mb-1 block">Priority</label>
              <select
                value={form.priority ?? 'medium'}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as KanbanTask['priority'] })
                }
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-neutral-700 mb-1 block">
                Status / Column
              </label>
              <select
                value={form.status ?? columns[0]?.id}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              >
                {columns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-neutral-700 mb-1 block">Assignee</label>
              <input
                type="text"
                placeholder="Enter assignee name"
                value={form.assignee ?? ''}
                onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-neutral-700 mb-1 block">Due Date</label>
              <input
                type="date"
                value={
                  form.dueDate
                    ? new Date(form.dueDate).toISOString().split('T')[0]
                    : ''
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    dueDate: e.target.value ? new Date(e.target.value) : undefined,
                  })
                }
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-neutral-700 mb-1 block">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              placeholder="e.g., frontend, UI, urgent"
              value={(form.tags ?? []).join(', ')}
              onChange={(e) =>
                setForm({
                  ...form,
                  tags: e.target.value
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean),
                })
              }
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t mt-4">
            <button
              type="button"
              onClick={() => {
                if (confirm('Are you sure you want to delete this task?')) {
                  onDelete(task.id);
                  onClose();
                }
              }}
              className="text-red-600 hover:text-red-700 font-medium text-sm"
            >
              Delete Task
            </button>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-neutral-300 text-neutral-600 hover:bg-neutral-100 transition-all text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
