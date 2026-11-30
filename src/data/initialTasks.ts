import { MatrixTask } from '../types/matrix';

const STORAGE_KEY = 'quadra_matrix_tasks_v1';

export const SAMPLE_TASKS: MatrixTask[] = [
  {
    id: 'task-1',
    title: 'Finalize Q4 client proposal deck before afternoon review',
    notes: 'Verify pricing table on slide 8 and attach updated delivery timeline.',
    urgent: true,
    important: true,
    dueTime: '11:30',
    durationMinutes: 60,
    category: 'Work',
    delegateTo: '',
    completed: false,
    completedAt: null,
    createdAt: '2026-11-30T08:00:00.000Z',
    order: 1,
  },
  {
    id: 'task-2',
    title: 'Pay quarterly tax installment before portal cutoff',
    notes: 'Confirmation PDF goes into Finance 2026 folder.',
    urgent: true,
    important: true,
    dueTime: '15:00',
    durationMinutes: 30,
    category: 'Finance',
    delegateTo: '',
    completed: false,
    completedAt: null,
    createdAt: '2026-11-30T08:05:00.000Z',
    order: 2,
  },
  {
    id: 'task-3',
    title: 'Draft product roadmap priorities for December',
    notes: 'Outline 3 key customer milestones and engineering capacity.',
    urgent: false,
    important: true,
    dueTime: '16:30',
    durationMinutes: 90,
    category: 'Work',
    delegateTo: '',
    completed: false,
    completedAt: null,
    createdAt: '2026-11-30T08:10:00.000Z',
    order: 1,
  },
  {
    id: 'task-4',
    title: '45-minute strength & mobility session',
    notes: 'Keep evening slot protected on calendar.',
    urgent: false,
    important: true,
    dueTime: '18:00',
    durationMinutes: 45,
    category: 'Health',
    delegateTo: '',
    completed: false,
    completedAt: null,
    createdAt: '2026-11-30T08:15:00.000Z',
    order: 2,
  },
  {
    id: 'task-5',
    title: 'Send invoice status update to vendor accounting',
    notes: 'Ask Maya to forward the PO receipt and confirm wire date.',
    urgent: true,
    important: false,
    dueTime: '13:00',
    durationMinutes: 15,
    category: 'Work',
    delegateTo: 'Maya',
    completed: false,
    completedAt: null,
    createdAt: '2026-11-30T08:20:00.000Z',
    order: 1,
  },
  {
    id: 'task-6',
    title: 'Pick up dry cleaning and restock household supplies',
    notes: 'Combine into one 20-minute trip or ask partner on way home.',
    urgent: true,
    important: false,
    dueTime: '17:30',
    durationMinutes: 30,
    category: 'Errands',
    delegateTo: 'Sam',
    completed: false,
    completedAt: null,
    createdAt: '2026-11-30T08:25:00.000Z',
    order: 2,
  },
  {
    id: 'task-7',
    title: 'Reorganize desktop reference folders and archive old screenshots',
    notes: 'Only tackle after high-impact tasks are done.',
    urgent: false,
    important: false,
    dueTime: '',
    durationMinutes: 30,
    category: 'Personal',
    delegateTo: '',
    completed: false,
    completedAt: null,
    createdAt: '2026-11-30T08:30:00.000Z',
    order: 1,
  },
  {
    id: 'task-8',
    title: 'Browse non-urgent newsletter backlog',
    notes: 'Unsubscribe from inactive digests instead of reading all.',
    urgent: false,
    important: false,
    dueTime: '',
    durationMinutes: 15,
    category: 'Personal',
    delegateTo: '',
    completed: false,
    completedAt: null,
    createdAt: '2026-11-30T08:35:00.000Z',
    order: 2,
  },
];

export function loadTasks(): MatrixTask[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return SAMPLE_TASKS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return SAMPLE_TASKS;
  } catch {
    return SAMPLE_TASKS;
  }
}

export function saveTasks(tasks: MatrixTask[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors silently
  }
}
