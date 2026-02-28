// Research Copilot – AI research plan generator
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical, Copy, BookOpen, Link, AlignLeft, List } from 'lucide-react';
import { generateResearch } from '@/services/api';
import { useApp } from '@/context/AppContext';
import Loader from '@/components/Loader';
import type { ResearchResult } from '@/context/AppContext';

export default function ResearchCopilot() {
  const { state, dispatch, addNotification } = useApp();
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const result = state.researchOutput;

  const generate = async () => {
    if (!topic.trim()) { addNotification('Please enter a research topic', 'error'); return; }
    setLoading(true);
    try {
      const data = await generateResearch(topic, state.useMockData) as ResearchResult;
      dispatch({ type: 'SET_RESEARCH', payload: data });
      addNotification('🔬 Research plan generated!');
    } catch {
      addNotification('Failed to generate research', 'error');
    } finally { setLoading(false); }
  };

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    addNotification('Copied to clipboard!', 'info');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 max-w-4xl space-y-6">
      <div>
        <h1 className="font-display font-bold text-xl text-foreground flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-primary" /> Research Copilot
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">AI-powered research outlines & references</p>
      </div>

      <div className="glass-card rounded-2xl p-5 flex gap-3">
        <input
          value={topic}
          onChange={e => setTopic(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && generate()}
          placeholder="Enter a research topic (e.g. 'AI in Healthcare')"
          className="flex-1 bg-surface-2 border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-all"
        />
        <button
          onClick={generate}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50 whitespace-nowrap transition-all"
          style={{ background: 'var(--gradient-primary)', color: 'white', boxShadow: loading ? 'none' : 'var(--glow-primary)' }}
        >
          <FlaskConical className="w-4 h-4" />
          {loading ? 'Researching...' : 'Generate Plan'}
        </button>
      </div>

      {loading && <Loader text="Researching the topic..." />}

      <AnimatePresence>
        {!loading && result && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xs px-3 py-1 rounded-full bg-primary/15 text-primary font-medium">{result.topic}</span>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Outline */}
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display font-semibold text-sm text-foreground flex items-center gap-2">
                    <List className="w-3.5 h-3.5 text-primary" /> Outline
                  </h3>
                  <button onClick={() => copy(result.outline.join('\n'))} className="text-muted-foreground hover:text-primary"><Copy className="w-3.5 h-3.5" /></button>
                </div>
                <ol className="space-y-1.5">
                  {result.outline.map((item, i) => (
                    <li key={i} className="text-xs text-muted-foreground leading-relaxed">{item}</li>
                  ))}
                </ol>
              </div>

              {/* References */}
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display font-semibold text-sm text-foreground flex items-center gap-2">
                    <Link className="w-3.5 h-3.5 text-accent" /> References
                  </h3>
                  <button onClick={() => copy(result.references.join('\n'))} className="text-muted-foreground hover:text-primary"><Copy className="w-3.5 h-3.5" /></button>
                </div>
                <ul className="space-y-1.5">
                  {result.references.map((ref, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                      <BookOpen className="w-3 h-3 shrink-0 mt-0.5 text-accent/50" />
                      {ref}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Introduction */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display font-semibold text-sm text-foreground flex items-center gap-2">
                  <AlignLeft className="w-3.5 h-3.5 text-primary-glow" /> Draft Introduction
                </h3>
                <button
                  onClick={() => copy(result.introduction)}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed italic">"{result.introduction}"</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
