export type QuadrantId = 'q1' | 'q2' | 'q3' | 'q4';

export type TaskCategory = 'Work' | 'Personal' | 'Health' | 'Finance' | 'Errands';

export interface MatrixTask {
  id: string;
  title: string;
  notes: string;
  urgent: boolean;
  important: boolean;
  dueTime: string; // e.g. "10:30" or "Today" or ""
  durationMinutes: number; // e.g. 15, 30, 45, 60, 90, 120
  category: TaskCategory;
  delegateTo: string;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  order: number;
}

export interface QuadrantMeta {
  id: QuadrantId;
  indexLabel: string;
  actionTitle: string;
  ruleLabel: string;
  description: string;
  urgent: boolean;
  important: boolean;
  accentText: string;
  accentBorderTop: string;
  accentBgSubtle: string;
  accentButton: string;
  emptyHint: string;
}

export const QUADRANTS: Record<QuadrantId, QuadrantMeta> = {
  q1: {
    id: 'q1',
    indexLabel: 'Q1',
    actionTitle: 'Do First',
    ruleLabel: 'Urgent & Important',
    description: 'Immediate priorities and critical deadlines requiring your focus today.',
    urgent: true,
    important: true,
    accentText: 'text-red-700',
    accentBorderTop: 'border-t-red-600',
    accentBgSubtle: 'bg-red-50/70',
    accentButton: 'bg-red-600 hover:bg-red-700 text-white',
    emptyHint: 'No urgent and important tasks right now.',
  },
  q2: {
    id: 'q2',
    indexLabel: 'Q2',
    actionTitle: 'Schedule',
    ruleLabel: 'Important, Not Urgent',
    description: 'High-value work, planning, and personal goals to block time for.',
    urgent: false,
    important: true,
    accentText: 'text-blue-700',
    accentBorderTop: 'border-t-blue-600',
    accentBgSubtle: 'bg-blue-50/70',
    accentButton: 'bg-blue-600 hover:bg-blue-700 text-white',
    emptyHint: 'Schedule meaningful deep work or long-term priorities here.',
  },
  q3: {
    id: 'q3',
    indexLabel: 'Q3',
    actionTitle: 'Delegate',
    ruleLabel: 'Urgent, Not Important',
    description: 'Time-sensitive requests and interruptions to hand off or batch quickly.',
    urgent: true,
    important: false,
    accentText: 'text-amber-700',
    accentBorderTop: 'border-t-amber-600',
    accentBgSubtle: 'bg-amber-50/70',
    accentButton: 'bg-amber-600 hover:bg-amber-700 text-white',
    emptyHint: 'Nothing queued to delegate or batch right now.',
  },
  q4: {
    id: 'q4',
    indexLabel: 'Q4',
    actionTitle: 'Eliminate',
    ruleLabel: 'Neither Urgent nor Important',
    description: 'Low-impact busywork and distractions to drop or defer.',
    urgent: false,
    important: false,
    accentText: 'text-slate-600',
    accentBorderTop: 'border-t-slate-400',
    accentBgSubtle: 'bg-slate-100/80',
    accentButton: 'bg-slate-700 hover:bg-slate-800 text-white',
    emptyHint: 'Clear space—no low-priority clutter listed here.',
  },
};

export const QUADRANT_ORDER: QuadrantId[] = ['q1', 'q2', 'q3', 'q4'];

export const TASK_CATEGORIES: TaskCategory[] = [
  'Work',
  'Personal',
  'Health',
  'Finance',
  'Errands',
];

export const DURATION_OPTIONS: { label: string; minutes: number }[] = [
  { label: '15m', minutes: 15 },
  { label: '30m', minutes: 30 },
  { label: '45m', minutes: 45 },
  { label: '1h', minutes: 60 },
  { label: '1.5h', minutes: 90 },
  { label: '2h', minutes: 120 },
];

export function getQuadrantId(urgent: boolean, important: boolean): QuadrantId {
  if (urgent && important) return 'q1';
  if (!urgent && important) return 'q2';
  if (urgent && !important) return 'q3';
  return 'q4';
}

export function formatDuration(minutes: number): string {
  if (minutes <= 0) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}
