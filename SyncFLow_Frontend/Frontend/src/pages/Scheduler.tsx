// Scheduler – AI-generated weekly plan with calendar grid
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, Zap } from 'lucide-react';
import { generateSchedule } from '@/services/api';
import { useApp } from '@/context/AppContext';
import Loader from '@/components/Loader';
import type { ScheduleBlock } from '@/context/AppContext';

const priorityPillClass = {
  urgent: 'priority-urgent',
  medium: 'priority-medium',
  low: 'priority-low',
};

export default function Scheduler() {
  const { state, dispatch, addNotification } = useApp();
  const [hours, setHours] = useState(6);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const data = await generateSchedule(hours, state.tasks, state.useMockData) as ScheduleBlock[];
      dispatch({ type: 'SET_SCHEDULE', payload: data });
      addNotification('📅 Weekly schedule generated!');
    } catch {
      addNotification('Failed to generate schedule', 'error');
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6">
      <div>
        <h1 className="font-display font-bold text-xl text-foreground flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-primary" /> AI Scheduler
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">Auto-generate your optimal weekly plan</p>
      </div>

      <div className="glass-card rounded-2xl p-5 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <label className="text-sm text-muted-foreground">Available hours/day:</label>
          <div className="flex items-center gap-2 bg-surface-2 border border-border rounded-xl px-3 py-2">
            <button onClick={() => setHours(h => Math.max(1, h - 1))} className="text-muted-foreground hover:text-foreground w-5 text-lg leading-none">−</button>
            <span className="font-display font-bold text-foreground w-6 text-center">{hours}</span>
            <button onClick={() => setHours(h => Math.min(12, h + 1))} className="text-muted-foreground hover:text-foreground w-5 text-lg leading-none">+</button>
          </div>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50 transition-all ml-auto"
          style={{ background: 'var(--gradient-primary)', color: 'white', boxShadow: loading ? 'none' : 'var(--glow-primary)' }}
        >
          <Zap className="w-4 h-4" />
          {loading ? 'Generating...' : 'Generate Plan'}
        </button>
      </div>

      {loading && <Loader text="Building your optimal schedule..." />}

      <AnimatePresence>
        {!loading && state.schedule.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {state.schedule.map((day, di) => (
                <motion.div
                  key={day.day}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: di * 0.06 }}
                  className="glass-card rounded-2xl p-3 space-y-2"
                >
                  <div className="text-center">
                    <span className="text-xs font-display font-bold text-muted-foreground uppercase tracking-wide">{day.day}</span>
                  </div>
                  <div className="space-y-1.5">
                    {day.tasks.map((task, ti) => (
                      <motion.div
                        key={ti}
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: di * 0.06 + ti * 0.04 }}
                        className={`text-[10px] font-medium px-2 py-1.5 rounded-lg leading-tight ${priorityPillClass[task.priority]}`}
                      >
                        <div>{task.title}</div>
                        <div className="opacity-70 mt-0.5">{task.duration}</div>
                      </motion.div>
                    ))}
                  </div>
                  {day.tasks.length === 0 && (
                    <p className="text-[10px] text-muted-foreground text-center py-2">Free day</p>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!loading && state.schedule.length === 0 && (
        <div className="glass-card rounded-2xl p-12 text-center">
          <CalendarDays className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Set your available hours and generate a plan</p>
        </div>
      )}
    </motion.div>
  );
}
