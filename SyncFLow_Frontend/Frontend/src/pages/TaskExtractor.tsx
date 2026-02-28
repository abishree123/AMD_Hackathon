// Task Extractor – extract tasks from email/text
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ListTodo, Wand2 } from 'lucide-react';
import { extractTasks } from '@/services/api';
import { useApp } from '@/context/AppContext';
import TaskCard from '@/components/TaskCard';
import Loader from '@/components/Loader';
import type { Task } from '@/context/AppContext';

const SAMPLE = `Hi team,

Please make sure to complete the following before end of month:
1. Review and approve the Q2 budget proposal by March 1st - this is URGENT
2. Schedule interviews for the 3 engineering candidates by next Wednesday
3. Update the product changelog with all features shipped this sprint
4. Send the investor update email by Friday - critical deadline
5. Clean up the staging environment when you get a chance`;

export default function TaskExtractor() {
  const { state, dispatch, addNotification } = useApp();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [extracted, setExtracted] = useState<Task[]>([]);

  const extract = async () => {
    if (!text.trim()) { addNotification('Please enter some text first', 'error'); return; }
    setLoading(true);
    try {
      const data = await extractTasks(text, state.useMockData) as Task[];
      setExtracted(data);
      dispatch({ type: 'ADD_TASKS', payload: data });
      addNotification(`✅ Extracted ${data.length} tasks!`);
    } catch {
      addNotification('Failed to extract tasks', 'error');
    } finally { setLoading(false); }
  };

  const displayTasks = extracted.length > 0 ? extracted : state.tasks;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 max-w-4xl space-y-6">
      <div>
        <h1 className="font-display font-bold text-xl text-foreground flex items-center gap-2">
          <ListTodo className="w-5 h-5 text-primary" /> Task Extractor
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">Paste emails or text to extract actionable tasks</p>
      </div>

      <div className="glass-card rounded-2xl p-5 space-y-4">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={SAMPLE}
          rows={7}
          className="w-full bg-surface-2 border border-border rounded-xl p-4 text-sm text-foreground placeholder:text-muted-foreground/60 resize-none focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
        />
        <div className="flex gap-3">
          <button
            onClick={extract}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50 transition-all"
            style={{ background: 'var(--gradient-primary)', color: 'white', boxShadow: loading ? 'none' : 'var(--glow-primary)' }}
          >
            <Wand2 className="w-4 h-4" />
            {loading ? 'Extracting...' : 'Extract Tasks'}
          </button>
          <button
            onClick={() => setText(SAMPLE)}
            className="px-4 py-2.5 rounded-xl text-sm border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all"
          >
            Load Sample
          </button>
        </div>
      </div>

      {loading && <Loader text="Extracting tasks from your text..." />}

      <AnimatePresence>
        {!loading && displayTasks.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-semibold text-sm text-foreground">
                {displayTasks.length} Tasks Found
              </h3>
              <div className="flex gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full priority-urgent inline-block" style={{ background: 'hsl(var(--priority-urgent)/0.3)' }} />Urgent: {displayTasks.filter(t => t.priority === 'urgent').length}</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full priority-medium inline-block" style={{ background: 'hsl(var(--priority-medium)/0.3)' }} />Medium: {displayTasks.filter(t => t.priority === 'medium').length}</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full priority-low inline-block" style={{ background: 'hsl(var(--priority-low)/0.3)' }} />Low: {displayTasks.filter(t => t.priority === 'low').length}</span>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-2">
              {displayTasks.map(t => <TaskCard key={t.id} task={t} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
