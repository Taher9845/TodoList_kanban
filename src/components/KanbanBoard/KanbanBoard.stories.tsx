import React from 'react';
import KanbanBoard from './KanbanBoard';
import type { Meta, StoryObj } from '@storybook/react';
import type { KanbanTask, KanbanColumn } from './KanbanBoard.types';
import { sampleColumns, sampleTasks } from './KanbanBoard.types';

const meta: Meta<typeof KanbanBoard> = {
  title: 'Components/KanbanBoard',
  component: KanbanBoard,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A clean, interactive Kanban board with drag & drop, keyboard controls, task modals, and basic WIP limits. Built using React + TypeScript + Tailwind.',
      },
    },
  },
  argTypes: {
    onTaskMove: { action: 'task moved' },
    onTaskCreate: { action: 'task created' },
    onTaskUpdate: { action: 'task updated' },
    onTaskDelete: { action: 'task deleted' },
  },
};
export default meta;

type Story = StoryObj<typeof KanbanBoard>;

export const Default: Story = {
  render: (args) => (
    <KanbanBoard
      {...args}
      initialColumns={sampleColumns}
      initialTasks={sampleTasks}
    />
  ),
};

export const Empty: Story = {
  render: (args) => {
    const noTasks: KanbanColumn[] = sampleColumns.map((col) => ({
      ...col,
      taskIds: [],
    }));

    return (
      <KanbanBoard
        {...args}
        initialColumns={noTasks}
        initialTasks={{}}
      />
    );
  },
};

const makeTasks = (count: number): Record<string, KanbanTask> => {
  const result: Record<string, KanbanTask> = {};

  for (let i = 0; i < count; i++) {
    const id = `task-${i + 1}`;
    result[id] = {
      id,
      title: `Task ${i + 1}`,
      description: i % 2 === 0 ? 'Testing virtualization rendering speed.' : '',
      status: ['todo', 'in-progress', 'review', 'done'][i % 4],
      priority: ['low', 'medium', 'high', 'urgent'][i % 4] as KanbanTask['priority'],
      assignee: ['John', 'Jane', 'Alex', 'Sam'][i % 4],
      tags: ['frontend', 'ui', 'backend'].slice(0, (i % 3) + 1),
      createdAt: new Date(),
    };
  }

  return result;
};

export const LargeDataset: Story = {
  render: (args) => {
    const generated = makeTasks(100);
    const newCols: KanbanColumn[] = sampleColumns.map((col) => ({
      ...col,
      taskIds: Object.values(generated)
        .filter((t) => t.status === col.id)
        .map((t) => t.id),
    }));

    return (
      <KanbanBoard
        {...args}
        initialColumns={newCols}
        initialTasks={generated}
      />
    );
  },
};

export const PriorityExamples: Story = {
  render: (args) => {
    const tasks: Record<string, KanbanTask> = {
      low: {
        id: 't1',
        title: 'Documentation Task',
        description: 'Minor updates to docs.',
        status: 'todo',
        priority: 'low',
        assignee: 'Chris',
        tags: ['docs'],
        createdAt: new Date(),
      },
      medium: {
        id: 't2',
        title: 'UI Polish',
        description: 'Tweak button padding and colors.',
        status: 'todo',
        priority: 'medium',
        assignee: 'Nina',
        tags: ['frontend'],
        createdAt: new Date(),
      },
      high: {
        id: 't3',
        title: 'Fix login issue',
        description: 'Users can’t reset passwords.',
        status: 'in-progress',
        priority: 'high',
        assignee: 'Alex',
        tags: ['bug', 'auth'],
        createdAt: new Date(),
      },
      urgent: {
        id: 't4',
        title: 'Production Hotfix',
        description: 'Payment flow fails on live.',
        status: 'review',
        priority: 'urgent',
        assignee: 'Sam',
        tags: ['critical', 'backend'],
        createdAt: new Date(),
        dueDate: new Date(Date.now() + 86400000),
      },
    };

    const cols: KanbanColumn[] = sampleColumns.map((c) => ({
      ...c,
      taskIds: Object.values(tasks)
        .filter((t) => t.status === c.id)
        .map((t) => t.id),
    }));

    return (
      <KanbanBoard
        {...args}
        initialColumns={cols}
        initialTasks={tasks}
      />
    );
  },
};

export const Interactive: Story = {
  parameters: {
    docs: {
      description: {
        story: 'This interactive story supports live task updates and reordering.',
      },
    },
  },
  render: (args) => {
    const [cols, setCols] = React.useState(sampleColumns);
    const [tasks, setTasks] = React.useState(sampleTasks);

    const move = (taskId: string, from: string, to: string, index: number) => {
      args.onTaskMove(taskId, from, to, index);

      setCols((prev) =>
        prev.map((col) => {
          if (col.id === from)
            return { ...col, taskIds: col.taskIds.filter((id) => id !== taskId) };
          if (col.id === to) {
            const ids = [...col.taskIds];
            ids.splice(index, 0, taskId);
            return { ...col, taskIds: ids };
          }
          return col;
        })
      );

      setTasks((prev) => ({
        ...prev,
        [taskId]: { ...prev[taskId], status: to },
      }));
    };

    const create = (columnId: string, task: KanbanTask) => {
      args.onTaskCreate(columnId, task);
      setTasks((t) => ({ ...t, [task.id]: task }));
      setCols((c) =>
        c.map((col) =>
          col.id === columnId ? { ...col, taskIds: [...col.taskIds, task.id] } : col
        )
      );
    };

    const update = (taskId: string, changes: Partial<KanbanTask>) => {
      args.onTaskUpdate(taskId, changes);
      setTasks((prev) => ({ ...prev, [taskId]: { ...prev[taskId], ...changes } }));
    };

    const remove = (taskId: string) => {
      args.onTaskDelete(taskId);
      const t = tasks[taskId];
      if (!t) return;
      setTasks((prev) => {
        const copy = { ...prev };
        delete copy[taskId];
        return copy;
      });
      setCols((cols) =>
        cols.map((col) =>
          col.id === t.status ? { ...col, taskIds: col.taskIds.filter((id) => id !== taskId) } : col
        )
      );
    };

    return (
      <KanbanBoard
        {...args}
        initialColumns={cols}
        initialTasks={tasks}
        onTaskMove={move}
        onTaskCreate={create}
        onTaskUpdate={update}
        onTaskDelete={remove}
      />
    );
  },
};

export const Mobile: Story = {
  parameters: {
    layout: 'fullscreen',
    viewport: { defaultViewport: 'mobile1' },
  },
  render: (args) => (
    <KanbanBoard
      {...args}
      initialColumns={sampleColumns}
      initialTasks={sampleTasks}
    />
  ),
};

export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Use Tab / Shift+Tab to move focus, Space to pick/drop tasks, Arrow keys to reorder, and Enter to open edit modal.',
      },
    },
  },
  render: (args) => (
    <div className="p-4">
      <div className="mb-4 p-4 bg-primary-50 border border-primary-200 rounded-lg text-sm">
        <h3 className="font-semibold text-primary-800 mb-2">Keyboard Controls:</h3>
        <ul className="list-disc list-inside space-y-1 text-primary-700">
          <li><kbd className="kbd">Tab</kbd> / <kbd className="kbd">Shift+Tab</kbd> — Move focus</li>
          <li><kbd className="kbd">Space</kbd> — Pick up / Drop task</li>
          <li><kbd className="kbd">Enter</kbd> — Edit task</li>
          <li><kbd className="kbd">Escape</kbd> — Cancel / Close</li>
        </ul>
      </div>

      <KanbanBoard
        {...args}
        initialColumns={sampleColumns}
        initialTasks={sampleTasks}
      />
    </div>
  ),
};
