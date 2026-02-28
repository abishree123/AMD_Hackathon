// TaskCard – individual task with priority badge & completion
import { motion } from 'framer-motion';
import { CalendarDays } from 'lucide-react';
import { Task } from '@/context/AppContext';
import { useApp } from '@/context/AppContext';

interface TaskCardProps {
  task: Task;
}

const priorityLabel = {
  urgent: 'Urgent',
  medium: 'Medium',
  low: 'Low',
};

export default function TaskCard({ task }: TaskCardProps) {
  const { dispatch } = useApp();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: task.completed ? 0.5 : 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      className="glass-card rounded-xl p-3.5 flex items-start gap-3 group hover:border-primary/30 transition-all"
    >
      {/* Checkbox */}
      <button
        onClick={() => dispatch({ type: 'TOGGLE_TASK', payload: task.id })}
        className={`mt-0.5 w-4.5 h-4.5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
          task.completed
            ? 'bg-primary border-primary'
            : 'border-border hover:border-primary'
        }`}
        style={{ width: 18, height: 18 }}
      >
        {task.completed && (
          <motion.svg
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            viewBox="0 0 12 10" width="10" height="10"
          >
            <motion.path
              d="M1 5 L4 8 L11 1"
              stroke="white" strokeWidth="2" fill="none"
              strokeLinecap="round" strokeLinejoin="round"
            />
          </motion.svg>
        )}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
          {task.name}
        </p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full priority-${task.priority}`}>
            {priorityLabel[task.priority]}
          </span>
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <CalendarDays className="w-3 h-3" />
            {task.deadline}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
