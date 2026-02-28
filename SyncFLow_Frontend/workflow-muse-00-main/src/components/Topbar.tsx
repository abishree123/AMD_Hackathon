// Topbar – greeting, score badge, deep work toggle, notifications
import { Bell, Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function Topbar() {
  const { state, dispatch, addNotification } = useApp();

  const handleDeepWork = () => {
    dispatch({ type: 'TOGGLE_DEEP_WORK' });
    addNotification(
      state.deepWorkEnabled ? 'Deep Work mode deactivated' : '🧠 Deep Work mode activated – stay focused!',
      state.deepWorkEnabled ? 'info' : 'success'
    );
  };

  const scoreColor =
    state.productivityScore >= 80 ? 'text-priority-low' :
    state.productivityScore >= 50 ? 'text-priority-medium' :
    'text-priority-urgent';

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-border shrink-0 bg-card/50 backdrop-blur-sm">
      <div>
        <p className="text-xs text-muted-foreground">{getGreeting()},</p>
        <h2 className="font-display font-semibold text-sm text-foreground">Aishu ✨</h2>
      </div>

      <div className="flex items-center gap-3">
        {/* Score badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-surface-1 text-xs">
          <span className="text-muted-foreground">Score</span>
          <span className={`font-display font-bold ${scoreColor}`}>{state.productivityScore}%</span>
        </div>

        {/* Deep Work toggle */}
        <button
          onClick={handleDeepWork}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all duration-300 ${
            state.deepWorkEnabled
              ? 'border-primary bg-primary/15 text-primary animate-pulse-glow'
              : 'border-border bg-surface-1 text-muted-foreground hover:border-primary/50'
          }`}
        >
          {state.deepWorkEnabled ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          {state.deepWorkEnabled ? 'Deep Work ON' : 'Deep Work'}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button className="w-8 h-8 rounded-full border border-border bg-surface-1 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors">
            <Bell className="w-3.5 h-3.5" />
          </button>
          {state.notifications.length > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center text-white"
              style={{ background: 'hsl(var(--primary))' }}
            >
              {state.notifications.length}
            </motion.span>
          )}
        </div>
      </div>
    </header>
  );
}
