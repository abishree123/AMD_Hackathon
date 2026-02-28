// StatCard – animated metric card
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

interface StatCardProps {
  title: string;
  value: number | string;
  unit?: string;
  icon: LucideIcon;
  trend?: string;
  color?: 'primary' | 'accent' | 'success' | 'warning' | 'danger';
  animate?: boolean;
}

const colorMap = {
  primary: { icon: 'text-primary', bg: 'bg-primary/10', glow: 'group-hover:shadow-glow-primary' },
  accent: { icon: 'text-accent', bg: 'bg-accent/10', glow: '' },
  success: { icon: 'text-priority-low', bg: 'bg-priority-low/10', glow: '' },
  warning: { icon: 'text-priority-medium', bg: 'bg-priority-medium/10', glow: '' },
  danger: { icon: 'text-priority-urgent', bg: 'bg-priority-urgent/10', glow: '' },
};

export default function StatCard({ title, value, unit, icon: Icon, trend, color = 'primary', animate = false }: StatCardProps) {
  const [displayed, setDisplayed] = useState(animate && typeof value === 'number' ? 0 : value);
  const c = colorMap[color];

  useEffect(() => {
    if (!animate || typeof value !== 'number') { setDisplayed(value); return; }
    let start = 0;
    const end = value as number;
    const step = Math.ceil(end / 30);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setDisplayed(end); clearInterval(timer); }
      else setDisplayed(start);
    }, 30);
    return () => clearInterval(timer);
  }, [value, animate]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.4 }}
      className="stat-card group cursor-default"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${c.bg} ${c.glow} transition-shadow`}>
          <Icon className={`w-4 h-4 ${c.icon}`} />
        </div>
        {trend && (
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-priority-low/10 text-priority-low">
            {trend}
          </span>
        )}
      </div>
      <div className="font-display font-bold text-2xl text-foreground">
        {displayed}{unit && <span className="text-sm text-muted-foreground ml-1">{unit}</span>}
      </div>
      <p className="text-xs text-muted-foreground mt-1">{title}</p>
    </motion.div>
  );
}
