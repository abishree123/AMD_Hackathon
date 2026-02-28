// Dashboard – stats, charts, recent tasks
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, AlertTriangle, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import StatCard from '@/components/StatCard';
import TaskCard from '@/components/TaskCard';
import { useApp } from '@/context/AppContext';
import { MOCK_CHART_DATA, MOCK_FOCUS_DATA, MOCK_TASKS } from '@/services/api';
import { useEffect } from 'react';

const chartStyle = {
  tooltip: { backgroundColor: 'hsl(224,20%,10%)', border: '1px solid hsl(224,20%,16%)', borderRadius: 12, color: '#e2e8f0', fontSize: 12 },
};

export default function Dashboard() {
  const { state, dispatch } = useApp();

  useEffect(() => {
    if (state.tasks.length === 0) dispatch({ type: 'SET_TASKS', payload: MOCK_TASKS });
  }, []);

  const completed = state.tasks.filter(t => t.completed).length;
  const urgent = state.tasks.filter(t => t.priority === 'urgent' && !t.completed).length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="p-6 space-y-6"
    >
      <div>
        <h1 className="font-display font-bold text-xl text-foreground">Dashboard</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Your productivity overview</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Tasks Completed Today" value={completed} icon={CheckCircle2} color="success" trend="+2 today" animate />
        <StatCard title="Focus Hours" value={4.5} unit="h" icon={Clock} color="primary" trend="+1.2h" animate />
        <StatCard title="Urgent Tasks" value={urgent} icon={AlertTriangle} color="danger" />
        <StatCard title="Productivity Score" value={state.productivityScore} unit="%" icon={TrendingUp} color="accent" animate />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Bar chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-card rounded-2xl p-5">
          <h3 className="font-display font-semibold text-sm text-foreground mb-4">Weekly Task Completion</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={MOCK_CHART_DATA} barSize={10}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(224,20%,16%)" />
              <XAxis dataKey="day" tick={{ fill: 'hsl(213,20%,50%)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'hsl(213,20%,50%)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={chartStyle.tooltip} cursor={{ fill: 'hsl(263,70%,58%,0.05)' }} />
              <Bar dataKey="total" fill="hsl(224,20%,18%)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="completed" fill="hsl(263,70%,58%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Line chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card rounded-2xl p-5">
          <h3 className="font-display font-semibold text-sm text-foreground mb-4">Focus Time This Week</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={MOCK_FOCUS_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(224,20%,16%)" />
              <XAxis dataKey="day" tick={{ fill: 'hsl(213,20%,50%)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'hsl(213,20%,50%)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={chartStyle.tooltip} />
              <Line type="monotone" dataKey="hours" stroke="hsl(217,91%,60%)" strokeWidth={2} dot={{ fill: 'hsl(217,91%,60%)', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent tasks */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="glass-card rounded-2xl p-5">
        <h3 className="font-display font-semibold text-sm text-foreground mb-4">Active Tasks</h3>
        {state.tasks.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground text-sm">
            No tasks yet – extract some from your emails!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {state.tasks.slice(0, 6).map(t => <TaskCard key={t.id} task={t} />)}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
