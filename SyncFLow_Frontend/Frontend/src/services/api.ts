// Mock API service – returns demo data instantly or simulates delays
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const DELAY = 1200; // ms to simulate network

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

// ─── Mock data ────────────────────────────────────────────────────────────────

export const MOCK_TASKS = [
  { id: '1', name: 'Review product roadmap deck', deadline: '2025-03-01', priority: 'urgent' as const, completed: false },
  { id: '2', name: 'Prepare sprint demo slides', deadline: '2025-03-03', priority: 'medium' as const, completed: true },
  { id: '3', name: 'Send weekly status report', deadline: '2025-03-05', priority: 'medium' as const, completed: false },
  { id: '4', name: 'Update API documentation', deadline: '2025-03-07', priority: 'low' as const, completed: false },
  { id: '5', name: 'Fix critical login bug', deadline: '2025-02-28', priority: 'urgent' as const, completed: false },
  { id: '6', name: 'Design onboarding flow', deadline: '2025-03-10', priority: 'low' as const, completed: true },
];

export const MOCK_SUMMARY = {
  id: '1',
  text: 'The Q1 planning meeting covered three core product initiatives: mobile redesign, API v2 rollout, and customer onboarding improvements. The team agreed on bi-weekly syncs and outlined resource allocation.',
  keyPoints: [
    'Mobile redesign kicks off March 15th with a 6-week timeline',
    'API v2 enters beta in April – backend team leads',
    'Onboarding NPS target: 72 → 85 by end of Q1',
    'Budget approved for 2 new engineering hires',
  ],
  actionItems: [
    'Schedule kickoff meeting for mobile redesign',
    'Draft API v2 migration guide',
    'Create onboarding survey template',
    'Post job listings for engineers',
  ],
  deadlines: ['March 15 – Mobile redesign kickoff', 'April 1 – API v2 beta', 'March 31 – NPS review'],
  timestamp: Date.now(),
};

export const MOCK_SCHEDULE = [
  { day: 'Mon', tasks: [{ title: 'Sprint planning', priority: 'urgent' as const, duration: '2h' }, { title: 'Code review', priority: 'medium' as const, duration: '1h' }] },
  { day: 'Tue', tasks: [{ title: 'Feature development', priority: 'medium' as const, duration: '4h' }, { title: 'Design review', priority: 'low' as const, duration: '1h' }] },
  { day: 'Wed', tasks: [{ title: 'Bug fixes', priority: 'urgent' as const, duration: '3h' }, { title: 'Team 1:1s', priority: 'low' as const, duration: '2h' }] },
  { day: 'Thu', tasks: [{ title: 'API integration', priority: 'medium' as const, duration: '4h' }] },
  { day: 'Fri', tasks: [{ title: 'Documentation', priority: 'low' as const, duration: '2h' }, { title: 'Demo prep', priority: 'urgent' as const, duration: '2h' }] },
  { day: 'Sat', tasks: [{ title: 'Deep work session', priority: 'medium' as const, duration: '3h' }] },
  { day: 'Sun', tasks: [{ title: 'Weekly review', priority: 'low' as const, duration: '1h' }] },
];

export const MOCK_RESEARCH = {
  topic: 'Artificial Intelligence in Healthcare',
  outline: [
    '1. Introduction to AI in Healthcare',
    '2. Current Applications (Diagnostics, Drug Discovery)',
    '3. Challenges & Ethical Considerations',
    '4. Case Studies: Google DeepMind, IBM Watson',
    '5. Future Outlook & Regulatory Landscape',
  ],
  references: [
    'Topol, E. (2019). Deep Medicine. Basic Books.',
    'Rajpurkar, P. et al. (2022). AI in health and medicine. Nature Medicine.',
    'WHO Report on AI in Health (2021)',
    'FDA Guidance on AI/ML-Based Software (2023)',
  ],
  introduction: 'Artificial intelligence is rapidly transforming healthcare delivery and biomedical research. From radiology AI that detects tumors with superhuman accuracy to drug discovery platforms that compress decade-long pipelines into months, intelligent systems are augmenting every layer of the healthcare ecosystem. This research explores the current state, challenges, and transformative potential of AI-driven healthcare innovation.',
};

export const MOCK_CHART_DATA = [
  { day: 'Mon', completed: 5, total: 8 },
  { day: 'Tue', completed: 7, total: 9 },
  { day: 'Wed', completed: 4, total: 7 },
  { day: 'Thu', completed: 9, total: 10 },
  { day: 'Fri', completed: 6, total: 8 },
  { day: 'Sat', completed: 3, total: 5 },
  { day: 'Sun', completed: 2, total: 3 },
];

export const MOCK_FOCUS_DATA = [
  { day: 'Mon', hours: 3.5 },
  { day: 'Tue', hours: 4.2 },
  { day: 'Wed', hours: 2.8 },
  { day: 'Thu', hours: 5.1 },
  { day: 'Fri', hours: 3.9 },
  { day: 'Sat', hours: 2.2 },
  { day: 'Sun', hours: 1.5 },
];

// ─── API functions ─────────────────────────────────────────────────────────────

export async function summarizeText(text: string, useMock = true) {
  if (useMock) {
    await sleep(DELAY);
    return MOCK_SUMMARY;
  }
  const { data } = await axios.post(`${BASE_URL}/summarize`, { text });
  return data;
}

export async function extractTasks(text: string, useMock = true) {
  if (useMock) {
    await sleep(DELAY);
    return MOCK_TASKS;
  }
  const { data } = await axios.post(`${BASE_URL}/extract-tasks`, { text });
  return data;
}

export async function generateSchedule(hours: number, tasks: unknown[], useMock = true) {
  if (useMock) {
    await sleep(DELAY);
    return MOCK_SCHEDULE;
  }
  const { data } = await axios.post(`${BASE_URL}/schedule`, { hours, tasks });
  return data;
}

export async function generateResearch(topic: string, useMock = true) {
  if (useMock) {
    await sleep(DELAY);
    return { ...MOCK_RESEARCH, topic };
  }
  const { data } = await axios.post(`${BASE_URL}/research`, { topic });
  return data;
}
