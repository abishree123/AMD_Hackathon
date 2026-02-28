// AppContext – global state with useReducer
import React, { createContext, useContext, useReducer, ReactNode } from 'react';

export interface Task {
  id: string;
  name: string;
  deadline: string;
  priority: 'urgent' | 'medium' | 'low';
  completed: boolean;
  source?: string;
}

export interface Summary {
  id: string;
  text: string;
  keyPoints: string[];
  actionItems: string[];
  deadlines: string[];
  timestamp: number;
}

export interface ScheduleBlock {
  day: string;
  tasks: { title: string; priority: 'urgent' | 'medium' | 'low'; duration: string }[];
}

export interface ResearchResult {
  topic: string;
  outline: string[];
  references: string[];
  introduction: string;
}

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  timestamp: number;
}

interface AppState {
  tasks: Task[];
  summaries: Summary[];
  researchOutput: ResearchResult | null;
  schedule: ScheduleBlock[];
  deepWorkEnabled: boolean;
  productivityScore: number;
  loading: boolean;
  notifications: Notification[];
  useMockData: boolean;
}

type Action =
  | { type: 'SET_TASKS'; payload: Task[] }
  | { type: 'ADD_TASKS'; payload: Task[] }
  | { type: 'TOGGLE_TASK'; payload: string }
  | { type: 'ADD_SUMMARY'; payload: Summary }
  | { type: 'SET_RESEARCH'; payload: ResearchResult }
  | { type: 'SET_SCHEDULE'; payload: ScheduleBlock[] }
  | { type: 'TOGGLE_DEEP_WORK' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'REMOVE_NOTIFICATION'; payload: string }
  | { type: 'TOGGLE_MOCK_MODE' }
  | { type: 'UPDATE_SCORE'; payload: number };

const initialState: AppState = {
  tasks: [],
  summaries: [],
  researchOutput: null,
  schedule: [],
  deepWorkEnabled: false,
  productivityScore: 72,
  loading: false,
  notifications: [],
  useMockData: true,
};

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_TASKS':
      return { ...state, tasks: action.payload };
    case 'ADD_TASKS':
      return { ...state, tasks: [...state.tasks, ...action.payload] };
    case 'TOGGLE_TASK': {
      const tasks = state.tasks.map(t =>
        t.id === action.payload ? { ...t, completed: !t.completed } : t
      );
      const completed = tasks.filter(t => t.completed).length;
      const score = Math.min(100, Math.round((completed / Math.max(tasks.length, 1)) * 100));
      return { ...state, tasks, productivityScore: score };
    }
    case 'ADD_SUMMARY':
      return { ...state, summaries: [action.payload, ...state.summaries] };
    case 'SET_RESEARCH':
      return { ...state, researchOutput: action.payload };
    case 'SET_SCHEDULE':
      return { ...state, schedule: action.payload };
    case 'TOGGLE_DEEP_WORK':
      return { ...state, deepWorkEnabled: !state.deepWorkEnabled };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.payload, ...state.notifications.slice(0, 4)] };
    case 'REMOVE_NOTIFICATION':
      return { ...state, notifications: state.notifications.filter(n => n.id !== action.payload) };
    case 'TOGGLE_MOCK_MODE':
      return { ...state, useMockData: !state.useMockData };
    case 'UPDATE_SCORE':
      return { ...state, productivityScore: action.payload };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  addNotification: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const addNotification = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const notification: Notification = {
      id: Date.now().toString(),
      message,
      type,
      timestamp: Date.now(),
    };
    dispatch({ type: 'ADD_NOTIFICATION', payload: notification });
    setTimeout(() => dispatch({ type: 'REMOVE_NOTIFICATION', payload: notification.id }), 4000);
  };

  return (
    <AppContext.Provider value={{ state, dispatch, addNotification }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
