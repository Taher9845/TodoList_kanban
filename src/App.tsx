import KanbanBoard from './components/KanbanBoard/KanbanBoard';
import { sampleColumns, sampleTasks } from './components/KanbanBoard/KanbanBoard.types';
import './styles/globals.css';

export default function App() {
  return (
    <div className="p-6">
      <KanbanBoard
        initialColumns={sampleColumns}
        initialTasks={sampleTasks}
        onTaskMove={(taskId, from, to, index) => {
          console.log('Task moved:', { taskId, from, to, index });
        }}
        onTaskCreate={(columnId, task) => {
          console.log('Task created:', { columnId, task });
        }}
        onTaskUpdate={(taskId, updates) => {
          console.log('Task updated:', { taskId, updates });
        }}
        onTaskDelete={(taskId) => {
          console.log('Task deleted:', taskId);
        }}
      />
    </div>
  );
}