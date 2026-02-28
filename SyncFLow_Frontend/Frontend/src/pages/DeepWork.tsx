// Deep Work Mode – full-screen focus with Pomodoro timer
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Shield, Zap } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import FocusTimer from '@/components/FocusTimer';
import TaskCard from '@/components/TaskCard';

export default function DeepWork() {
  const { state, dispatch, addNotification } = useApp();
  const urgentTasks = state.tasks.filter(t => t.priority === 'urgent' && !t.completed);

  const toggle = () => {
    dispatch({ type: 'TOGGLE_DEEP_WORK' });
    addNotification(
      state.deepWorkEnabled ? 'Exiting deep work mode' : '🧠 Entering deep work — all distractions blocked',
      state.deepWorkEnabled ? 'info' : 'success'
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`min-h-full transition-colors duration-700 ${state.deepWorkEnabled ? 'deep-work-overlay' : ''}`}
    >
      <div className="p-6 max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center pt-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: state.deepWorkEnabled ? 'var(--gradient-primary)' : 'hsl(var(--surface-1))', border: '1px solid hsl(var(--border))' }}>
            <Brain className={`w-6 h-6 ${state.deepWorkEnabled ? 'text-white' : 'text-muted-foreground'}`} />
          </div>
          <h1 className="font-display font-bold text-2xl text-foreground">Deep Work Mode</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {state.deepWorkEnabled ? 'You are in peak focus. Stay locked in.' : 'Activate to enter maximum focus state'}
          </p>
        </div>

        {/* Toggle */}
        <div className="flex justify-center">
          <motion.button
            onClick={toggle}
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.02 }}
            className={`relative px-8 py-4 rounded-2xl text-base font-display font-bold transition-all duration-500 flex items-center gap-3 ${
              state.deepWorkEnabled
                ? 'text-white animate-pulse-glow'
                : 'border border-border text-muted-foreground hover:text-foreground hover:border-primary/50'
            }`}
            style={state.deepWorkEnabled ? {
              background: 'var(--gradient-primary)',
              boxShadow: 'var(--glow-primary)',
            } : {}}
          >
            {state.deepWorkEnabled ? (
              <><Shield className="w-5 h-5" /> Exit Deep Work</>
            ) : (
              <><Zap className="w-5 h-5" /> Activate Deep Work</>
            )}
          </motion.button>
        </div>

        <AnimatePresence>
          {state.deepWorkEnabled && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="space-y-6"
            >
              {/* Timer */}
              <div className="glass-card rounded-2xl p-8">
                <h2 className="font-display font-semibold text-sm text-center text-muted-foreground mb-6 uppercase tracking-widest">
                  Pomodoro Timer
                </h2>
                <FocusTimer />
              </div>

              {/* Urgent tasks only */}
              <div className="glass-card rounded-2xl p-5">
                <h3 className="font-display font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-priority-urgent" />
                  Focus Queue ({urgentTasks.length} urgent)
                </h3>
                {urgentTasks.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">🎉 No urgent tasks — great work!</p>
                ) : (
                  <div className="space-y-2">
                    {urgentTasks.map(t => <TaskCard key={t.id} task={t} />)}
                  </div>
                )}
              </div>

              {/* Tips */}
              <div className="grid grid-cols-3 gap-3">
                {['No notifications', 'Single task focus', '25-min sprints'].map((tip, i) => (
                  <div key={i} className="glass-card rounded-xl p-3 text-center">
                    <p className="text-xs text-muted-foreground">{tip}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
