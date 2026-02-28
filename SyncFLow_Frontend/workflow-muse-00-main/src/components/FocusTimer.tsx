// FocusTimer – Pomodoro countdown with SVG ring animation
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw } from 'lucide-react';

const TOTAL = 25 * 60; // 25 minutes
const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function FocusTimer() {
  const [timeLeft, setTimeLeft] = useState(TOTAL);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(intervalRef.current!);
            setRunning(false);
            playAlert();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current!);
    }
    return () => clearInterval(intervalRef.current!);
  }, [running]);

  function playAlert() {
    try {
      const ctx = new AudioContext();
      audioRef.current = ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
      osc.start();
      osc.stop(ctx.currentTime + 1);
    } catch (_) {}
  }

  const reset = () => { setRunning(false); setTimeLeft(TOTAL); };
  const progress = (TOTAL - timeLeft) / TOTAL;
  const dashOffset = CIRCUMFERENCE * (1 - (timeLeft / TOTAL));

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Ring */}
      <div className="relative">
        <svg width="140" height="140" viewBox="0 0 140 140" className="-rotate-90">
          <circle cx="70" cy="70" r={RADIUS} fill="none" stroke="hsl(var(--border))" strokeWidth="6" />
          <motion.circle
            cx="70" cy="70" r={RADIUS}
            fill="none"
            stroke="url(#timerGrad)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE - dashOffset}
            animate={{ strokeDashoffset: CIRCUMFERENCE - dashOffset }}
            transition={{ duration: 0.5 }}
          />
          <defs>
            <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(var(--primary))" />
              <stop offset="100%" stopColor="hsl(var(--primary-glow))" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display font-bold text-3xl text-foreground">{mins}:{secs}</span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
            {running ? 'Focus' : timeLeft === 0 ? 'Done!' : 'Paused'}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        <button
          onClick={() => setRunning(r => !r)}
          className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium transition-all"
          style={{ background: 'var(--gradient-primary)', color: 'white', boxShadow: 'var(--glow-primary)' }}
        >
          {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {running ? 'Pause' : 'Start'}
        </button>
        <button
          onClick={reset}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-border text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>
      </div>

      {progress > 0 && (
        <p className="text-xs text-muted-foreground">
          {Math.round(progress * 100)}% complete · {Math.ceil(timeLeft / 60)} min remaining
        </p>
      )}
    </div>
  );
}
