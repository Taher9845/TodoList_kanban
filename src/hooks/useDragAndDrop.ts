import { useState, useRef, useCallback } from 'react';

interface DragState {
  draggedId: string | null;
  overColumnId: string | null;
  overIndex: number | null;
  pointerX: number;
  pointerY: number;
}

export function useDragAndDrop(
  onDrop: (taskId: string, toColumn: string, toIndex: number) => void
) {
  const [state, setState] = useState<DragState>({
    draggedId: null,
    overColumnId: null,
    overIndex: null,
    pointerX: 0,
    pointerY: 0,
  });

  const dragStartColumn = useRef<string | null>(null);
  const liveRegion = useRef<HTMLElement | null>(null);
  const lastPointerUpdate = useRef<number>(0);

  const announce = useCallback((message: string) => {
    if (!liveRegion.current) {
      const region = document.createElement('div');
      region.setAttribute('aria-live', 'assertive');
      region.className = 'sr-only';
      document.body.appendChild(region);
      liveRegion.current = region;
    }
    liveRegion.current.textContent = message;
  }, []);

  const reset = useCallback(() => {
    setState({
      draggedId: null,
      overColumnId: null,
      overIndex: null,
      pointerX: 0,
      pointerY: 0,
    });
    dragStartColumn.current = null;
  }, []);

  const handleKeyDown = useCallback(
    (
      e: React.KeyboardEvent,
      taskId: string,
      columnId: string,
      index: number,
      getCount: () => number
    ) => {
      const count = getCount();

      // Pick up or drop
      if (e.key === ' ') {
        e.preventDefault();

        if (!state.draggedId) {
          setState({
            draggedId: taskId,
            overColumnId: columnId,
            overIndex: index,
            pointerX: 0,
            pointerY: 0,
          });
          dragStartColumn.current = columnId;
          announce(`Picked up ${taskId}`);
          return;
        }

        if (state.draggedId === taskId) {
          if (state.overColumnId && state.overIndex !== null) {
            onDrop(taskId, state.overColumnId, state.overIndex);
            announce(`Dropped into ${state.overColumnId}`);
          }
          reset();
          return;
        }
      }

      if (state.draggedId !== taskId) return;

      // Move navigation
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setState((prev) => ({
            ...prev,
            overIndex: Math.min((prev.overIndex ?? 0) + 1, count),
          }));
          announce('Moved down');
          break;

        case 'ArrowUp':
          e.preventDefault();
          setState((prev) => ({
            ...prev,
            overIndex: Math.max((prev.overIndex ?? 0) - 1, 0),
          }));
          announce('Moved up');
          break;

        case 'Home':
          e.preventDefault();
          setState((prev) => ({ ...prev, overIndex: 0 }));
          announce('Moved to top');
          break;

        case 'End':
          e.preventDefault();
          setState((prev) => ({ ...prev, overIndex: count }));
          announce('Moved to bottom');
          break;

        case 'Escape':
          e.preventDefault();
          announce('Cancelled drag');
          reset();
          break;
      }
    },
    [state, onDrop, reset, announce]
  );

  const moveOver = useCallback((columnId: string, index: number) => {
    setState((prev) => ({ ...prev, overColumnId: columnId, overIndex: index }));
  }, []);

  const updatePointer = useCallback((x: number, y: number) => {
    const now = performance.now();
    if (now - lastPointerUpdate.current < 16) return; // ~60fps
    lastPointerUpdate.current = now;
    setState((prev) => ({ ...prev, pointerX: x, pointerY: y }));
  }, []);

  const handleDragStart = useCallback((id: string, columnId?: string) => {
    setState((prev) => ({ ...prev, draggedId: id }));
    if (columnId) dragStartColumn.current = columnId;
  }, []);

  const handleDragEnd = useCallback(() => {
    reset();
  }, [reset]);

  return {
    handleKeyDown,
    moveOver,
    updatePointer,
    handleDragStart,
    handleDragEnd,
    draggedId: state.draggedId,
    overColumnId: state.overColumnId,
    overIndex: state.overIndex,
    pointerX: state.pointerX,
    pointerY: state.pointerY,
  };
}
