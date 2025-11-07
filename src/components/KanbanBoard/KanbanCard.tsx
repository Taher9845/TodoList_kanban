import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Clock } from 'lucide-react';
import Avatar from '../primitives/Avatar';
import type { KanbanTask } from './KanbanBoard.types';

interface KanbanCardProps {
  task: KanbanTask;
  isDragging: boolean;
  onEdit: (task: KanbanTask) => void;
  onDelete: (taskId: string) => void;
  onDuplicate: (task: KanbanTask) => void;
  onDragStart: (e: React.DragEvent, id: string, from: string) => void;
  onDragEnd: () => void;
  index: number;
  columnId: string;
  getSiblingCount: () => number;
  onKeyDown: (
    e: React.KeyboardEvent,
    id: string,
    colId: string,
    cardIndex: number,
    getSiblings: () => number
  ) => void;
}

const PRIORITY_BG: Record<string, string> = {
  low: 'bg-blue-500 text-white',
  medium: 'bg-yellow-500 text-white',
  high: 'bg-orange-500 text-white',
  urgent: 'bg-red-500 text-white',
};

const PRIORITY_BORDER: Record<string, string> = {
  low: 'border-l-blue-500',
  medium: 'border-l-yellow-500',
  high: 'border-l-orange-500',
  urgent: 'border-l-red-500',
};

const KanbanCard = React.memo(function KanbanCard({
  task,
  isDragging,
  onEdit,
  onDelete,
  onDuplicate,
  onDragStart,
  onDragEnd,
  index,
  columnId,
  getSiblingCount,
  onKeyDown,
}: KanbanCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const handleKey = useCallback(
    (e: React.KeyboardEvent) => {
      onKeyDown(e, task.id, columnId, index, getSiblingCount);
      if (e.key === 'Enter') {
        e.preventDefault();
        onEdit(task);
      }
    },
    [task, columnId, index, onKeyDown, getSiblingCount, onEdit]
  );

  const handleEdit = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onEdit(task);
    },
    [onEdit, task]
  );

  const handleDuplicate = useCallback(() => {
    onDuplicate(task);
    setMenuOpen(false);
  }, [onDuplicate, task]);

  const handleDelete = useCallback(() => {
    onDelete(task.id);
    setMenuOpen(false);
  }, [onDelete, task]);

  const hasPriority = columnId !== 'done' && task.priority;
  const borderClass = hasPriority
    ? `border-l-4 ${PRIORITY_BORDER[task.priority!]}`
    : 'border-0';

  return (
    <div
      ref={ref}
      data-task-id={task.id}
      draggable
      onDragStart={(e) => onDragStart(e, task.id, columnId)}
      onDragEnd={onDragEnd}
      onKeyDown={handleKey}
      onClick={handleEdit}
      tabIndex={0}
      role="button"
      aria-label={`Task: ${task.title}. Priority: ${task.priority ?? 'none'}`}
      aria-grabbed={isDragging}
      className={`bg-white rounded-lg p-3 shadow-card ${borderClass} hover:shadow-card-hover transition-all cursor-grab outline-none
      ${isDragging ? 'opacity-50 scale-[1.02] rotate-[1deg] cursor-grabbing' : ''}`}
    >
      <div className="flex items-start justify-between mb-2 gap-2">
        <h4 className="font-medium text-neutral-900 text-sm flex-1 line-clamp-2">
          {task.title}
        </h4>

        {task.priority && (
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-medium ${PRIORITY_BG[task.priority]}`}
          >
            {task.priority}
          </span>
        )}

        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="text-neutral-400 hover:text-neutral-600 p-1 rounded focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            ⋮
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="Task options"
              className="absolute right-0 mt-1 bg-white rounded-lg shadow-lg border border-neutral-200 py-1 z-20 w-36"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={handleEdit}
                className="w-full text-left px-3 py-1.5 text-sm hover:bg-neutral-100"
              >
                ✏️ Edit
              </button>
              <button
                onClick={handleDuplicate}
                className="w-full text-left px-3 py-1.5 text-sm hover:bg-neutral-100"
              >
                📋 Duplicate
              </button>
              <button
                onClick={handleDelete}
                className="w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
              >
                🗑️ Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-neutral-600 mb-2 line-clamp-2">
          {task.description}
        </p>
      )}

      {task.tags?.length ? (
        <div className="flex flex-wrap gap-1 mb-2">
          {task.tags.slice(0, 3).map((tag, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-neutral-100 text-neutral-700 rounded-full text-xs"
            >
              {tag}
            </span>
          ))}
          {task.tags.length > 3 && (
            <span className="text-xs text-neutral-500">
              +{task.tags.length - 3}
            </span>
          )}
        </div>
      ) : null}

      <div className="flex items-center justify-between mt-2 pt-2 border-t border-neutral-100">
        {task.assignee ? <Avatar name={task.assignee} size="sm" /> : <div />}

        {task.dueDate && (
          <div className="flex items-center gap-1 text-xs text-red-600">
            <Clock size={12} />
            <span>
              Due:{' '}
              {new Date(task.dueDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>
        )}
      </div>
    </div>
  );
});

export default KanbanCard;
