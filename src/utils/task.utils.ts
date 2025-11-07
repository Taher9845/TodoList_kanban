export const isOverdue = (dueDate?: Date | string | null): boolean => {
  if (!dueDate) return false;
  const d = new Date(dueDate);
  return !isNaN(d.getTime()) && new Date() > d;
};

export const getInitials = (name?: string): string => {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  return parts.map(p => p[0]?.toUpperCase() ?? '').join('').slice(0, 2);
};

export const getPriorityColor = (priority?: string): string => {
  const colorMap: Record<string, string> = {
    low: 'border-l-4 border-blue-400 bg-blue-50/60',
    medium: 'border-l-4 border-yellow-400 bg-yellow-50/60',
    high: 'border-l-4 border-orange-400 bg-orange-50/60',
    urgent: 'border-l-4 border-red-500 bg-red-50/60',
  };
  return colorMap[priority ?? 'medium'];
};

export const reorderTasks = (list: string[], from: number, to: number): string[] => {
  const arr = [...list];
  const start = Math.max(0, Math.min(from, arr.length - 1));
  const end = Math.max(0, Math.min(to, arr.length - 1));
  const [item] = arr.splice(start, 1);
  if (!item) return arr;
  arr.splice(end, 0, item);
  return arr;
};

export const moveTaskBetweenColumns = (
  source: string[],
  dest: string[],
  fromIndex: number,
  toIndex: number
) => {
  const src = [...source];
  const dst = [...dest];
  const [item] = src.splice(fromIndex, 1);
  if (!item) return { source: src, destination: dst };
  const pos = Math.max(0, Math.min(toIndex, dst.length));
  dst.splice(pos, 0, item);
  return { source: src, destination: dst };
};

export const priorityColorClasses = getPriorityColor;
