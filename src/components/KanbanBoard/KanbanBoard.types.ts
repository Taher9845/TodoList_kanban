export interface KanbanTask {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  assignee?: string;
  tags?: string[];
  createdAt: Date;
  dueDate?: Date;
}

export interface KanbanColumn {
  id: string;
  title: string;
  color: string;
  taskIds: string[];
  maxTasks?: number;
}

export interface KanbanViewProps {
  initialColumns: KanbanColumn[];
  initialTasks: Record<string, KanbanTask>;
  onTaskMove: (
    taskId: string,
    fromColumn: string,
    toColumn: string,
    newIndex: number
  ) => void;
  onTaskCreate: (columnId: string, task: KanbanTask) => void;
  onTaskUpdate: (taskId: string, updates: Partial<KanbanTask>) => void;
  onTaskDelete: (taskId: string) => void;
}

export const sampleColumns: KanbanColumn[] = [
  {
    id: 'todo',
    title: 'To Do',
    color: '#6b7280',
    taskIds: ['task-1', 'task-2'],
    maxTasks: 10,
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    color: '#3b82f6',
    taskIds: ['task-3'],
    maxTasks: 5,
  },
  {
    id: 'review',
    title: 'Review',
    color: '#f59e0b',
    taskIds: [],
    maxTasks: 3,
  },
  {
    id: 'done',
    title: 'Done',
    color: '#10b981',
    taskIds: ['task-4', 'task-5'],
  },
];

export const sampleTasks: Record<string, KanbanTask> = {
  'task-1': {
    id: 'task-1',
    title: 'Implement drag and drop functionality',
    description:
      'Add drag & drop functionality to Kanban cards with smooth animations',
    status: 'todo',
    priority: 'high',
    assignee: 'John Doe',
    tags: ['frontend', 'feature'],
    createdAt: new Date(),
    dueDate: new Date('2024-12-20'),
  },
  'task-2': {
    id: 'task-2',
    title: 'Design task modal interface',
    description: 'Create a simple modal for editing task details',
    status: 'todo',
    priority: 'medium',
    assignee: 'Jane Smith',
    tags: ['design', 'ui'],
    createdAt: new Date(),
    dueDate: new Date('2024-12-18'),
  },
  'task-3': {
    id: 'task-3',
    title: 'Setup TypeScript configuration',
    status: 'in-progress',
    priority: 'urgent',
    assignee: 'John Doe',
    tags: ['setup', 'typescript'],
    createdAt: new Date(),
  },
  'task-4': {
    id: 'task-4',
    title: 'Create project structure',
    description: 'Organize base folders and prepare initial setup',
    status: 'done',
    priority: 'low',
    assignee: 'Jane Smith',
    tags: ['setup'],
    createdAt: new Date(),
    dueDate: new Date('2025-01-09'),
  },
  'task-5': {
    id: 'task-5',
    title: 'Install dependencies',
    status: 'done',
    priority: 'low',
    assignee: 'John Doe',
    tags: ['setup'],
    createdAt: new Date(),
  },
};
