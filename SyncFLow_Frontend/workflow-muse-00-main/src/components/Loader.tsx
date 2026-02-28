// Loader – spinner overlay
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

interface LoaderProps {
  text?: string;
  inline?: boolean;
}

export default function Loader({ text = 'Optimizing your workflow...', inline = false }: LoaderProps) {
  if (inline) {
    return (
      <div className="flex items-center gap-3 p-4 text-muted-foreground text-sm">
        <div className="w-5 h-5 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
        {text}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center gap-4 py-16"
    >
      <div className="relative">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background: 'var(--gradient-primary)' }}>
          <Zap className="w-6 h-6 text-white" />
        </div>
        <div className="absolute inset-0 rounded-2xl border-2 border-primary/40 animate-ping" />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-foreground">{text}</p>
        <p className="text-xs text-muted-foreground mt-1">Powered by AI</p>
      </div>
      <div className="flex gap-1">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            animate={{ y: [-4, 4, -4] }}
            transition={{ duration: 0.8, delay: i * 0.15, repeat: Infinity }}
            className="w-1.5 h-1.5 rounded-full bg-primary"
          />
        ))}
      </div>
    </motion.div>
  );
}
