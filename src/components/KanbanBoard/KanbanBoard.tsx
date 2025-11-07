import React, { useCallback, useRef, useState, Suspense, lazy, useMemo } from 'react';
import KanbanColumn from './KanbanColumn';
import SearchBar from './SearchBar';
import type {
  KanbanViewProps,
  KanbanTask,
  KanbanColumn as KanbanColumnType,
} from './KanbanBoard.types';
import { getDropIndex } from '../../utils/column.utils';
import type { ExtendedDragEvent } from '../../types/drag.types';

const TaskModal = lazy(() => import('./TaskModal'));

export default function KanbanBoard({
  initialColumns,
  initialTasks,
  onTaskMove,
  onTaskCreate,
  onTaskUpdate,
  onTaskDelete,
}: KanbanViewProps) {
  const [columns, setColumns] = useState<KanbanColumnType[]>(initialColumns);
  const [tasks, setTasks] = useState<Record<string, KanbanTask>>(initialTasks);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<KanbanTask | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const draggedFromRef = useRef<string | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent, id: string, from: string) => {
    setDraggedTaskId(id);
    draggedFromRef.current = from;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedTaskId(null);
    draggedFromRef.current = null;
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, toColumnId: string) => {
      e.preventDefault();
      const extendedEvent = e as ExtendedDragEvent;
      const id = e.dataTransfer.getData('text/plain') || draggedTaskId;
      if (!id) return;

      const from =
        draggedFromRef.current ?? columns.find((c) => c.taskIds.includes(id))?.id ?? '';
      if (!from) return;

      const columnElement = (e.currentTarget as HTMLElement).closest('[data-column-id]') as HTMLElement | null;
      const dropIndex = extendedEvent.dropIndex ?? (columnElement ? getDropIndex(columnElement, e.clientY) : 0);

      if (from === toColumnId) {
        setColumns((curr) =>
          curr.map((col) => {
            if (col.id !== from) return col;
            const ids = col.taskIds.filter((i) => i !== id);
            ids.splice(dropIndex, 0, id);
            return { ...col, taskIds: ids };
          })
        );
      } else {
        setColumns((curr) =>
          curr.map((col) => {
            if (col.id === from) return { ...col, taskIds: col.taskIds.filter((i) => i !== id) };
            if (col.id === toColumnId) {
              const ids = [...col.taskIds];
              ids.splice(dropIndex, 0, id);
              return { ...col, taskIds: ids };
            }
            return col;
          })
        );
        setTasks((curr) => ({
          ...curr,
          [id]: { ...curr[id], status: toColumnId },
        }));
        onTaskMove(id, from, toColumnId, dropIndex);
      }

      handleDragEnd();
    },
    [draggedTaskId, columns, onTaskMove, handleDragEnd]
  );

  const handleAddTask = useCallback(
    (columnId: string) => {
      const newId = `task-${Date.now()}`;
      const newTask: KanbanTask = {
        id: newId,
        title: 'New Task',
        status: columnId,
        createdAt: new Date(),
        tags: [],
      };
      setTasks((curr) => ({ ...curr, [newId]: newTask }));
      setColumns((curr) =>
        curr.map((c) => (c.id === columnId ? { ...c, taskIds: [...c.taskIds, newId] } : c))
      );
      onTaskCreate(columnId, newTask);
      setSelectedTask(newTask);
    },
    [onTaskCreate]
  );

  const handleSave = useCallback(
    (taskId: string, updates: Partial<KanbanTask>) => {
      const task = tasks[taskId];
      if (!task) return;

      if (updates.status && updates.status !== task.status) {
        setColumns((curr) =>
          curr.map((col) => {
            if (col.id === task.status)
              return { ...col, taskIds: col.taskIds.filter((i) => i !== taskId) };
            if (col.id === updates.status)
              return { ...col, taskIds: [...col.taskIds, taskId] };
            return col;
          })
        );
      }

      setTasks((curr) => ({
        ...curr,
        [taskId]: { ...task, ...updates },
      }));
      onTaskUpdate(taskId, updates);
    },
    [tasks, onTaskUpdate]
  );

  const handleDelete = useCallback(
    (taskId: string) => {
      const task = tasks[taskId];
      if (!task) return;

      setTasks((curr) => {
        const copy = { ...curr };
        delete copy[taskId];
        return copy;
      });

      setColumns((curr) =>
        curr.map((col) =>
          col.id === task.status
            ? { ...col, taskIds: col.taskIds.filter((i) => i !== taskId) }
            : col
        )
      );
      onTaskDelete(taskId);
    },
    [tasks, onTaskDelete]
  );

  const handleDuplicate = useCallback((task: KanbanTask) => {
    const newId = `task-${Date.now()}`;
    const copy: KanbanTask = {
      ...task,
      id: newId,
      title: `${task.title} (Copy)`,
      createdAt: new Date(),
    };
    setTasks((curr) => ({ ...curr, [newId]: copy }));
    setColumns((curr) =>
      curr.map((c) => (c.id === task.status ? { ...c, taskIds: [...c.taskIds, newId] } : c))
    );
  }, []);

  const filteredTasks = useMemo(() => {
    if (!searchQuery) return tasks;
    const query = searchQuery.toLowerCase();
    return Object.fromEntries(
      Object.entries(tasks).filter(
        ([, t]) =>
          t.title.toLowerCase().includes(query) ||
          t.assignee?.toLowerCase().includes(query) ||
          t.tags?.some((tag) => tag.toLowerCase().includes(query))
      )
    );
  }, [tasks, searchQuery]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-start justify-between mb-6 gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">Kanban Board</h1>
            <p className="text-neutral-600 text-sm">Drag and drop tasks between columns</p>
          </div>
          <div className="flex-shrink-0">
            <SearchBar onSearch={setSearchQuery} />
          </div>
        </div>

        <div
          className="flex gap-4 overflow-x-auto snap-x py-4 sm:flex-row flex-col"
          role="region"
          aria-label="Kanban board"
        >
          {columns.map((col) => {
            const columnTasks = col.taskIds
              .map((id) => filteredTasks[id])
              .filter(Boolean) as KanbanTask[];

            return (
              <div
                key={col.id}
                data-column-id={col.id}
                className="flex-shrink-0 w-[280px] md:w-[300px] lg:w-[320px] snap-start"
                aria-label={`${col.title} column with ${col.taskIds.length} tasks`}
              >
                <KanbanColumn
                  column={col}
                  tasks={columnTasks}
                  draggedTaskId={draggedTaskId}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDrop={handleDrop}
                  onAddTask={handleAddTask}
                  onEditTask={setSelectedTask}
                  onDeleteTask={handleDelete}
                  onDuplicateTask={handleDuplicate}
                  onRenameColumn={(id, newName) =>
                    setColumns((cols) =>
                      cols.map((c) => (c.id === id ? { ...c, title: newName } : c))
                    )
                  }
                  onSetWipLimit={(id, newLimit) =>
                    setColumns((cols) =>
                      cols.map((c) => (c.id === id ? { ...c, maxTasks: newLimit } : c))
                    )
                  }
                  onDeleteColumn={(id) =>
                    setColumns((cols) => cols.filter((c) => c.id !== id))
                  }
                />
              </div>
            );
          })}
        </div>

        {selectedTask && (
          <Suspense fallback={<div className="text-center text-neutral-500">Loading task...</div>}>
            <TaskModal
              task={selectedTask}
              columns={columns}
              onClose={() => setSelectedTask(null)}
              onSave={handleSave}
              onDelete={handleDelete}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
}
