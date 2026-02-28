// Toast notification stack
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function ToastStack() {
  const { state, dispatch } = useApp();

  const icons = {
    success: <CheckCircle className="w-4 h-4 text-priority-low" />,
    error: <XCircle className="w-4 h-4 text-priority-urgent" />,
    info: <Info className="w-4 h-4 text-accent" />,
  };

  const borders = {
    success: 'border-priority-low/30',
    error: 'border-priority-urgent/30',
    info: 'border-accent/30',
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {state.notifications.map(n => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className={`glass-card rounded-xl px-4 py-3 flex items-center gap-3 text-sm pointer-events-auto min-w-[260px] max-w-xs border ${borders[n.type]}`}
          >
            {icons[n.type]}
            <span className="text-foreground flex-1 text-xs">{n.message}</span>
            <button
              onClick={() => dispatch({ type: 'REMOVE_NOTIFICATION', payload: n.id })}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-3 h-3" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
