// Summarizer – AI text summarization page
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Sparkles, CheckSquare, AlertCircle, Copy } from 'lucide-react';
import { summarizeText } from '@/services/api';
import { useApp } from '@/context/AppContext';
import Loader from '@/components/Loader';
import type { Summary } from '@/context/AppContext';

const PLACEHOLDER = `Paste your meeting transcript, article, or any text here...

Example: "The product team met on Tuesday to discuss the Q2 roadmap. Key decisions included prioritizing the mobile app redesign, allocating budget for 2 new engineers, and setting a June launch date for the API v2. Sarah will lead the mobile project while Dev handles API. Next sync is scheduled for March 15th."`;

export default function Summarizer() {
  const { state, dispatch, addNotification } = useApp();
  const [text, setText] = useState('');
  const [result, setResult] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!text.trim()) { addNotification('Please enter some text first', 'error'); return; }
    setLoading(true);
    try {
      const data = await summarizeText(text, state.useMockData) as Summary;
      setResult(data);
      dispatch({ type: 'ADD_SUMMARY', payload: data });
      addNotification('✨ Summary generated successfully!');
    } catch {
      addNotification('Failed to generate summary', 'error');
    } finally { setLoading(false); }
  };

  const copy = (content: string) => {
    navigator.clipboard.writeText(content);
    addNotification('Copied to clipboard!', 'info');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 max-w-4xl space-y-6">
      <div>
        <h1 className="font-display font-bold text-xl text-foreground flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" /> AI Summarizer
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">Transform long text into structured insights</p>
      </div>

      <div className="glass-card rounded-2xl p-5 space-y-4">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={PLACEHOLDER}
          rows={8}
          className="w-full bg-surface-2 border border-border rounded-xl p-4 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
        />
        <div className="flex items-center gap-3">
          <button
            onClick={generate}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50 transition-all"
            style={{ background: 'var(--gradient-primary)', color: 'white', boxShadow: loading ? 'none' : 'var(--glow-primary)' }}
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Generating...' : 'Generate Summary'}
          </button>
          <span className="text-xs text-muted-foreground">{text.length} chars</span>
          <div className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
            <div className={`w-2 h-2 rounded-full ${state.useMockData ? 'bg-priority-medium' : 'bg-priority-low'}`} />
            {state.useMockData ? 'Mock mode' : 'Live API'}
          </div>
        </div>
      </div>

      {loading && <Loader />}

      <AnimatePresence>
        {result && !loading && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {/* Summary */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display font-semibold text-sm text-foreground">Summary</h3>
                <button onClick={() => copy(result.text)} className="text-muted-foreground hover:text-primary transition-colors">
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{result.text}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Key Points */}
              <div className="glass-card rounded-2xl p-5">
                <h3 className="font-display font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-primary" /> Key Points
                </h3>
                <ul className="space-y-2">
                  {result.keyPoints.map((p, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <span className="w-4 h-4 rounded-full bg-primary/15 text-primary text-[9px] flex items-center justify-center shrink-0 mt-0.5 font-bold">{i + 1}</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Items */}
              <div className="glass-card rounded-2xl p-5">
                <h3 className="font-display font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
                  <CheckSquare className="w-3.5 h-3.5 text-accent" /> Action Items
                </h3>
                <ul className="space-y-2">
                  {result.actionItems.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <span className="w-3.5 h-3.5 rounded border border-accent/40 shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Deadlines */}
            {result.deadlines.length > 0 && (
              <div className="glass-card rounded-2xl p-5">
                <h3 className="font-display font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-priority-urgent" /> Deadlines
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.deadlines.map((d, i) => (
                    <span key={i} className="text-xs px-3 py-1 rounded-full priority-urgent">{d}</span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
