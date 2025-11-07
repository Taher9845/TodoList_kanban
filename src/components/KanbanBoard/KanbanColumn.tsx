import React, { useRef, useState, useCallback, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import KanbanCard from './KanbanCard';
import ColumnMenu from './columnMenu';
import { getDropIndex } from '../../utils/column.utils';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import type { KanbanColumn as ColumnType, KanbanTask } from './KanbanBoard.types';
import type { ExtendedDragEvent } from '../../types/drag.types';

const ITEM_HEIGHT = 120;
const SPACING = 8;
const BUFFER = 6;

export interface KanbanColumnProps {
  column: ColumnType;
  tasks: KanbanTask[];
  draggedTaskId?: string | null;
  onDragStart: (e: React.DragEvent, id: string, from: string) => void;
  onDragEnd: () => void;
  onDrop: (e: React.DragEvent, toColumnId: string) => void;
  onAddTask: (columnId: string) => void;
  onEditTask: (t: KanbanTask) => void;
  onDeleteTask: (id: string) => void;
  onDuplicateTask: (t: KanbanTask) => void;
  onRenameColumn: (id: string, name: string) => void;
  onSetWipLimit: (id: string, limit: number) => void;
  onDeleteColumn: (id: string) => void;
}

const KanbanColumn = React.memo(function KanbanColumn({
  column,
  tasks,
  draggedTaskId,
  onDragStart,
  onDragEnd,
  onDrop,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
  onRenameColumn,
  onSetWipLimit,
  onDeleteColumn,
}: KanbanColumnProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);

  const { handleKeyDown, moveOver, updatePointer, overColumnId, overIndex, draggedId } =
    useDragAndDrop(() => {});

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const updateHeight = () => setContainerHeight(el.clientHeight);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setScrollTop(0);
    if (ref.current) ref.current.scrollTop = 0;
  }, [tasks.length]);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const totalHeight = useMemo(() => {
    if (tasks.length === 0) return 0;
    return tasks.length * ITEM_HEIGHT + (tasks.length - 1) * SPACING;
  }, [tasks.length]);

  const visibleCount = useMemo(() => {
    if (!containerHeight) return Math.min(tasks.length, 15);
    return Math.min(tasks.length, Math.ceil(containerHeight / ITEM_HEIGHT) + BUFFER);
  }, [containerHeight, tasks.length]);

  const startIndex = useMemo(
    () => Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - BUFFER),
    [scrollTop]
  );

  const endIndex = useMemo(
    () => Math.min(tasks.length, startIndex + visibleCount + BUFFER),
    [startIndex, visibleCount, tasks.length]
  );

  const paddingTop = startIndex * ITEM_HEIGHT + startIndex * SPACING;
  const renderedHeight =
    (endIndex - startIndex) * ITEM_HEIGHT +
    Math.max(0, (endIndex - startIndex - 1) * SPACING);
  const paddingBottom = Math.max(0, totalHeight - paddingTop - renderedHeight);

  const handleDropLocal = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const index = ref.current ? getDropIndex(ref.current, e.clientY) : 0;
      const extendedEvent = e as ExtendedDragEvent;
      extendedEvent.dropIndex = index;
      onDrop(extendedEvent, column.id);
      (e.currentTarget as HTMLElement).classList.remove('ring-2', 'ring-primary-500', 'bg-primary-50');
    },
    [onDrop, column.id]
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      updatePointer(e.clientX, e.clientY);
      const dropIndex = ref.current ? getDropIndex(ref.current, e.clientY) : 0;
      moveOver(column.id, dropIndex);
      e.dataTransfer.dropEffect = 'move';
    },
    [column.id, moveOver, updatePointer]
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    (e.currentTarget as HTMLElement).classList.add('ring-2', 'ring-primary-500', 'bg-primary-50');
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    (e.currentTarget as HTMLElement).classList.remove('ring-2', 'ring-primary-500', 'bg-primary-50');
  }, []);

  const visibleTasks = useMemo(() => tasks.slice(startIndex, endIndex), [tasks, startIndex, endIndex]);
  const showPlaceholder = overColumnId === column.id && typeof overIndex === 'number';
  const placeholderY = overIndex != null ? overIndex * ITEM_HEIGHT : null;
  const overLimit = column.maxTasks ? tasks.length > column.maxTasks : false;

  return (
    <div
      className={`flex-shrink-0 w-[300px] rounded-xl border shadow-card p-4 transition-all duration-300 ease-in-out
        ${overLimit ? 'border-red-400 bg-red-50/40' : 'border-neutral-200 bg-white/90 backdrop-blur-sm'}
        hover:shadow-card-hover`}
      data-column-id={column.id}
      role="region"
      aria-label={`${column.title} column with ${tasks.length} tasks`}
    >
      <div className="flex items-center justify-between mb-3 sticky top-0 bg-inherit z-10 pb-2 border-b border-neutral-200">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: column.color }}
            aria-hidden="true"
          />
          <h3 className="font-semibold text-neutral-900 text-sm">{column.title}</h3>
          <span
            className={`text-xs font-medium rounded-full px-2 py-0.5 ${
              overLimit ? 'bg-red-100 text-red-700' : 'bg-neutral-100 text-neutral-700'
            }`}
          >
            {tasks.length}
            {column.maxTasks ? `/${column.maxTasks}` : ''}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setCollapsed((prev) => !prev)}
            className="text-neutral-500 hover:text-neutral-700 text-xs focus-visible:ring-2 focus-visible:ring-primary-500 rounded px-2 py-1"
            aria-pressed={collapsed}
            aria-label={collapsed ? `Expand ${column.title}` : `Collapse ${column.title}`}
          >
            {collapsed ? 'Expand' : 'Collapse'}
          </button>

          <ColumnMenu
            currentTitle={column.title}
            currentLimit={column.maxTasks}
            onRename={(name) => onRenameColumn(column.id, name)}
            onSetWip={(limit) => onSetWipLimit(column.id, limit)}
            onDelete={() => onDeleteColumn(column.id)}
          />
        </div>
      </div>

      {!collapsed && (
        <div
          ref={ref}
          role="list"
          onScroll={handleScroll}
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDrop={handleDropLocal}
          className="min-h-[220px] max-h-[65vh] overflow-y-auto pb-2 relative"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {tasks.length === 0 ? (
            <div className="text-neutral-400 text-sm h-28 flex items-center justify-center italic">
              No tasks yet
            </div>
          ) : (
            <div style={{ height: totalHeight, position: 'relative' }}>
              <div style={{ height: paddingTop }} />
              <div className="space-y-2">
                {visibleTasks.map((task, i) => {
                  const actualIndex = startIndex + i;
                  return (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                      style={{ minHeight: ITEM_HEIGHT }}
                    >
                      <KanbanCard
                        task={task}
                        isDragging={draggedTaskId === task.id || draggedId === task.id}
                        onEdit={onEditTask}
                        onDelete={onDeleteTask}
                        onDuplicate={onDuplicateTask}
                        onDragStart={onDragStart}
                        onDragEnd={onDragEnd}
                        index={actualIndex}
                        columnId={column.id}
                        getSiblingCount={() => column.taskIds.length}
                        onKeyDown={handleKeyDown}
                      />
                    </motion.div>
                  );
                })}
              </div>
              <div style={{ height: paddingBottom }} />
              {showPlaceholder && placeholderY !== null && (
                <div
                  className="absolute left-0 right-0 pointer-events-none drop-placeholder"
                  style={{ top: placeholderY }}
                  aria-hidden="true"
                />
              )}
            </div>
          )}
        </div>
      )}

      {!collapsed && (
        <button
          onClick={() => onAddTask(column.id)}
          className="w-full mt-3 py-2 border-2 border-dashed border-neutral-300 rounded-lg text-neutral-600 
                     hover:border-primary-500 focus-visible:ring-2 focus-visible:ring-primary-500 text-sm font-medium transition-all"
        >
          + Add Task
        </button>
      )}
    </div>
  );
});

export default KanbanColumn;
