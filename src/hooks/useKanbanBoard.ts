import { useState, useCallback } from 'react';
import type {
  KanbanViewProps,
  KanbanTask,
  KanbanColumn,
} from '../components/KanbanBoard/KanbanBoard.types';
import type { ExtendedDragEvent } from '../types/drag.types';

export const useKanbanBoard = ({
  initialColumns,
  initialTasks,
  onTaskMove,
  onTaskCreate,
  onTaskUpdate,
  onTaskDelete,
}: KanbanViewProps) => {
  const [columns, setColumns] = useState<KanbanColumn[]>(initialColumns);
  const [tasks, setTasks] = useState<Record<string, KanbanTask>>(initialTasks);
  const [selectedTask, setSelectedTask] = useState<KanbanTask | null>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent, toColumnId: string) => {
      const evt = e as ExtendedDragEvent;
      const id = e.dataTransfer.getData('text/plain');
      if (!id) return;

      const dropIndex = Math.max(0, evt.dropIndex ?? 0);
      let fromColumn: string | null = null;

      for (const col of columns) {
        if (col.taskIds.includes(id)) {
          fromColumn = col.id;
          break;
        }
      }
      if (!fromColumn) return;

      // reorder inside same column
      if (fromColumn === toColumnId) {
        setColumns((prev) =>
          prev.map((col) =>
            col.id === fromColumn
              ? { ...col, taskIds: reorder(col.taskIds, col.taskIds.indexOf(id), dropIndex) }
              : col
          )
        );
        onTaskMove?.(id, fromColumn, toColumnId, dropIndex);
        return;
      }

      // move between columns
      setColumns((prev) =>
        prev.map((col) => {
          if (col.id === fromColumn)
            return { ...col, taskIds: col.taskIds.filter((t) => t !== id) };
          if (col.id === toColumnId) {
            const next = [...col.taskIds];
            next.splice(dropIndex, 0, id);
            return { ...col, taskIds: next };
          }
          return col;
        })
      );

      setTasks((prev) => ({
        ...prev,
        [id]: { ...prev[id], status: toColumnId },
      }));

      onTaskMove?.(id, fromColumn, toColumnId, dropIndex);
    },
    [columns, onTaskMove]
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

      setTasks((prev) => ({ ...prev, [newId]: newTask }));
      setColumns((prev) =>
        prev.map((col) =>
          col.id === columnId ? { ...col, taskIds: [...col.taskIds, newId] } : col
        )
      );

      onTaskCreate?.(columnId, newTask);
      setSelectedTask(newTask);
    },
    [onTaskCreate]
  );

  const handleEditTask = useCallback((task: KanbanTask) => {
    setSelectedTask(task);
  }, []);

  const handleSaveTask = useCallback(
    (taskId: string, updates: Partial<KanbanTask>) => {
      const existing = tasks[taskId];
      if (!existing) return;

      const updated = { ...existing, ...updates };

      if (updates.status && updates.status !== existing.status) {
        setColumns((prev) =>
          prev.map((col) => {
            if (col.id === existing.status)
              return { ...col, taskIds: col.taskIds.filter((id) => id !== taskId) };
            if (col.id === updates.status)
              return { ...col, taskIds: [...col.taskIds, taskId] };
            return col;
          })
        );
      }

      setTasks((prev) => ({ ...prev, [taskId]: updated }));
      onTaskUpdate?.(taskId, updates);
    },
    [tasks, onTaskUpdate]
  );

  const handleDeleteTask = useCallback(
    (taskId: string) => {
      const task = tasks[taskId];
      if (!task) return;

      setTasks((prev) => {
        const copy = { ...prev };
        delete copy[taskId];
        return copy;
      });

      setColumns((prev) =>
        prev.map((col) =>
          col.id === task.status
            ? { ...col, taskIds: col.taskIds.filter((id) => id !== taskId) }
            : col
        )
      );

      onTaskDelete?.(taskId);
      setSelectedTask(null);
    },
    [tasks, onTaskDelete]
  );

  const handleDuplicateTask = useCallback((task: KanbanTask) => {
    const newId = `task-${Date.now()}`;
    const clone: KanbanTask = {
      ...task,
      id: newId,
      title: `${task.title} (Copy)`,
      createdAt: new Date(),
    };

    setTasks((prev) => ({ ...prev, [newId]: clone }));
    setColumns((prev) =>
      prev.map((col) =>
        col.id === task.status
          ? { ...col, taskIds: [...col.taskIds, newId] }
          : col
      )
    );
  }, []);

  const closeModal = useCallback(() => setSelectedTask(null), []);

  return {
    columns,
    tasks,
    selectedTask,
    handleDrop,
    handleAddTask,
    handleEditTask,
    handleSaveTask,
    handleDeleteTask,
    handleDuplicateTask,
    closeModal,
  };
};

function reorder(list: string[], from: number, to: number): string[] {
  if (from === to || from < 0 || to < 0) return list;
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(Math.min(to, copy.length), 0, item);
  return copy;
}
