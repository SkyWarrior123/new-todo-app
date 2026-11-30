import { useState, useEffect, useMemo } from 'react';
import { Search, Printer, RotateCcw, Trash2, Plus } from 'lucide-react';
import {
  MatrixTask,
  QuadrantId,
  QUADRANTS,
  QUADRANT_ORDER,
  TASK_CATEGORIES,
  DURATION_OPTIONS,
  TaskCategory,
  formatDuration,
  getQuadrantId,
} from './types/matrix';
import { loadTasks, saveTasks, SAMPLE_TASKS } from './data/initialTasks';
import { Header, ActiveTab } from './components/Header';
import { QuadrantCard } from './components/QuadrantCard';
import { TaskComposer, TaskFormValues } from './components/TaskComposer';
import { FocusQueueView } from './components/FocusQueueView';
import { CompletedView } from './components/CompletedView';
import { MethodModal } from './components/MethodModal';

type StatusFilter = 'active' | 'all' | 'completed';

export default function App() {
  const [tasks, setTasks] = useState<MatrixTask[]>(() => loadTasks());
  const [activeTab, setActiveTab] = useState<ActiveTab>('matrix');
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<MatrixTask | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('active');
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | 'All'>('All');

  // Quick-sort bar state (always accessible at top of Matrix)
  const [quickTitle, setQuickTitle] = useState('');
  const [quickNotes, setQuickNotes] = useState('');
  const [quickUrgent, setQuickUrgent] = useState(true);
  const [quickImportant, setQuickImportant] = useState(true);
  const [quickDueTime, setQuickDueTime] = useState('');
  const [quickDuration, setQuickDuration] = useState(30);
  const [quickCategory, setQuickCategory] = useState<TaskCategory>('Work');
  const [quickDelegate, setQuickDelegate] = useState('');
  const [showQuickDetails, setShowQuickDetails] = useState(false);

  // Drag-and-drop state
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dropTargetQuadrant, setDropTargetQuadrant] = useState<QuadrantId | null>(null);

  // Two-step confirmation for clearing all tasks
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  const createTask = (values: TaskFormValues) => {
    const qId = getQuadrantId(values.urgent, values.important);
    const maxOrder = tasks
      .filter((t) => getQuadrantId(t.urgent, t.important) === qId)
      .reduce((max, t) => Math.max(max, t.order), 0);

    const newTask: MatrixTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: values.title,
      notes: values.notes,
      urgent: values.urgent,
      important: values.important,
      dueTime: values.dueTime,
      durationMinutes: values.durationMinutes,
      category: values.category,
      delegateTo: values.delegateTo,
      completed: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
      order: maxOrder + 1,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleSaveComposer = (values: TaskFormValues, existingId?: string) => {
    if (existingId) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === existingId
            ? {
                ...t,
                title: values.title,
                notes: values.notes,
                urgent: values.urgent,
                important: values.important,
                dueTime: values.dueTime,
                durationMinutes: values.durationMinutes,
                category: values.category,
                delegateTo: values.delegateTo,
              }
            : t
        )
      );
    } else {
      createTask(values);
    }
    setEditingTask(null);
  };

  const handleQuickSortSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    createTask({
      title: quickTitle.trim(),
      notes: quickNotes.trim(),
      urgent: quickUrgent,
      important: quickImportant,
      dueTime: quickDueTime,
      durationMinutes: quickDuration,
      category: quickCategory,
      delegateTo: quickDelegate.trim(),
    });
    setQuickTitle('');
    setQuickNotes('');
    setQuickDueTime('');
    setQuickDelegate('');
  };

  const handleToggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : null,
            }
          : t
      )
    );
  };

  const handleMoveQuadrant = (id: string, targetQuadrant: QuadrantId) => {
    const target = QUADRANTS[targetQuadrant];
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              urgent: target.urgent,
              important: target.important,
            }
          : t
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearCompleted = () => {
    setTasks((prev) => prev.filter((t) => !t.completed));
  };

  const handleClearAllTasks = () => {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      window.setTimeout(() => setConfirmClearAll(false), 3500);
      return;
    }
    setTasks([]);
    setConfirmClearAll(false);
  };

  const handleLoadSamples = () => {
    setTasks(SAMPLE_TASKS);
    setConfirmClearAll(false);
  };

  // Drag handlers
  const handleDragStartTask = (
    e: React.DragEvent<HTMLDivElement>,
    taskId: string
  ) => {
    setDraggingTaskId(taskId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragEndTask = () => {
    setDraggingTaskId(null);
    setDropTargetQuadrant(null);
  };

  const handleDragOverQuadrant = (
    e: React.DragEvent<HTMLElement>,
    qId: QuadrantId
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dropTargetQuadrant !== qId) {
      setDropTargetQuadrant(qId);
    }
  };

  const handleDragLeaveQuadrant = (qId: QuadrantId) => {
    if (dropTargetQuadrant === qId) {
      setDropTargetQuadrant(null);
    }
  };

  const handleDropOnQuadrant = (
    e: React.DragEvent<HTMLElement>,
    qId: QuadrantId
  ) => {
    e.preventDefault();
    const taskId = draggingTaskId || e.dataTransfer.getData('text/plain');
    if (taskId) {
      handleMoveQuadrant(taskId, qId);
    }
    setDraggingTaskId(null);
    setDropTargetQuadrant(null);
  };

  // Filtered tasks for matrix
  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (categoryFilter !== 'All' && task.category !== categoryFilter) return false;
      if (q) {
        const hay = `${task.title} ${task.notes} ${task.category} ${task.delegateTo}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, searchQuery, statusFilter, categoryFilter]);

  const tasksByQuadrant = useMemo(() => {
    const grouped: Record<QuadrantId, MatrixTask[]> = {
      q1: [],
      q2: [],
      q3: [],
      q4: [],
    };
    for (const task of filteredTasks) {
      const qId = getQuadrantId(task.urgent, task.important);
      grouped[qId].push(task);
    }
    for (const qId of QUADRANT_ORDER) {
      grouped[qId].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.order - b.order;
      });
    }
    return grouped;
  }, [filteredTasks]);

  // Daily summary metrics (tabular numerals)
  const summary = useMemo(() => {
    const active = tasks.filter((t) => !t.completed);
    const done = tasks.filter((t) => t.completed);
    const q1Count = active.filter((t) => t.urgent && t.important).length;
    const totalMins = active.reduce((sum, t) => sum + (t.durationMinutes || 0), 0);
    return {
      activeCount: active.length,
      doneCount: done.length,
      q1Count,
      totalMins,
    };
  }, [tasks]);

  const quickTargetQuadrant = QUADRANTS[getQuadrantId(quickUrgent, quickImportant)];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenGuide={() => setGuideOpen(true)}
        onOpenComposer={() => {
          setEditingTask(null);
          setComposerOpen(true);
        }}
      />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6">
        {/* Page Context & Tabular Summary Strip */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              {activeTab === 'matrix' && 'Daily Priority Matrix'}
              {activeTab === 'focus' && 'Focus Execution Queue'}
              {activeTab === 'completed' && 'Completed Log'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {todayFormatted}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600 tabular-nums">
            <span>
              <strong className="font-semibold text-slate-900">{summary.activeCount}</strong>{' '}
              active
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              <strong className="font-semibold text-red-700">{summary.q1Count}</strong>{' '}
              urgent &amp; important
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              <strong className="font-semibold text-slate-900">
                {formatDuration(summary.totalMins)}
              </strong>{' '}
              planned
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              <strong className="font-semibold text-slate-900">{summary.doneCount}</strong>{' '}
              done
            </span>
          </div>
        </div>

        {activeTab === 'matrix' && (
          <>
            {/* Quick-Sort Entry Bar */}
            <section
              aria-label="Quick sort new task"
              className="no-print bg-white border border-slate-200 rounded-xl p-4 mb-5"
            >
              <form onSubmit={handleQuickSortSubmit} className="space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                  {/* Task Title Input */}
                  <div className="flex-1 min-w-0">
                    <label htmlFor="quick-task-input" className="sr-only">
                      Task title
                    </label>
                    <input
                      id="quick-task-input"
                      type="text"
                      value={quickTitle}
                      onChange={(e) => setQuickTitle(e.target.value)}
                      placeholder="Write a task to sort into your matrix..."
                      className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  {/* Interactive Urgent & Important Rule Toggles */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setQuickUrgent((v) => !v)}
                      aria-pressed={quickUrgent}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        quickUrgent
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {quickUrgent ? 'Urgent: Yes' : 'Urgent: No'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setQuickImportant((v) => !v)}
                      aria-pressed={quickImportant}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        quickImportant
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {quickImportant ? 'Important: Yes' : 'Important: No'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowQuickDetails((s) => !s)}
                      aria-expanded={showQuickDetails}
                      className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {showQuickDetails ? 'Hide Details' : '+ Details'}
                    </button>

                    <button
                      type="submit"
                      disabled={!quickTitle.trim()}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 ${quickTargetQuadrant.accentButton}`}
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add to {quickTargetQuadrant.actionTitle}</span>
                    </button>
                  </div>
                </div>

                {/* Live Rule Readout & Expandable Detail Fields */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Sorting rule:{' '}
                    <span className={`font-semibold ${quickTargetQuadrant.accentText}`}>
                      {quickTargetQuadrant.ruleLabel}
                    </span>{' '}
                    ({quickTargetQuadrant.actionTitle})
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    {QUADRANT_ORDER.map((qId) => {
                      const q = QUADRANTS[qId];
                      const active = qId === quickTargetQuadrant.id;
                      return (
                        <button
                          key={qId}
                          type="button"
                          onClick={() => {
                            setQuickUrgent(q.urgent);
                            setQuickImportant(q.important);
                          }}
                          className={`text-xs transition-colors ${
                            active
                              ? `font-semibold underline underline-offset-4 ${q.accentText}`
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {q.indexLabel}: {q.actionTitle}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {showQuickDetails && (
                  <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
                    <div className="lg:col-span-5">
                      <label htmlFor="quick-notes-input" className="sr-only">
                        Task details
                      </label>
                      <input
                        id="quick-notes-input"
                        type="text"
                        value={quickNotes}
                        onChange={(e) => setQuickNotes(e.target.value)}
                        placeholder="Details, deliverables, or context..."
                        className="w-full px-3 py-1.5 text-xs text-slate-900 bg-slate-50/70 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:border-slate-900"
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <label htmlFor="quick-due-input" className="sr-only">
                        Target time
                      </label>
                      <input
                        id="quick-due-input"
                        type="time"
                        value={quickDueTime}
                        onChange={(e) => setQuickDueTime(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs text-slate-800 bg-slate-50/70 border border-slate-200 rounded-md tabular-nums focus:bg-white focus:outline-none focus:border-slate-900"
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <label htmlFor="quick-duration-select" className="sr-only">
                        Duration
                      </label>
                      <select
                        id="quick-duration-select"
                        value={quickDuration}
                        onChange={(e) => setQuickDuration(Number(e.target.value))}
                        className="w-full px-3 py-1.5 text-xs text-slate-800 bg-slate-50/70 border border-slate-200 rounded-md tabular-nums focus:bg-white focus:outline-none focus:border-slate-900"
                      >
                        {DURATION_OPTIONS.map((opt) => (
                          <option key={opt.minutes} value={opt.minutes}>
                            Effort: {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="lg:col-span-3 flex items-center gap-2">
                      <select
                        value={quickCategory}
                        onChange={(e) => setQuickCategory(e.target.value as TaskCategory)}
                        aria-label="Category"
                        className="flex-1 px-3 py-1.5 text-xs text-slate-800 bg-slate-50/70 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:border-slate-900"
                      >
                        {TASK_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={quickDelegate}
                        onChange={(e) => setQuickDelegate(e.target.value)}
                        placeholder="Assignee..."
                        aria-label="Assignee"
                        className="w-28 px-2.5 py-1.5 text-xs text-slate-800 bg-slate-50/70 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:border-slate-900"
                      />
                    </div>
                  </div>
                )}
              </form>
            </section>

            {/* Filter & Action Toolbar */}
            <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Search */}
                <div className="relative w-full sm:w-64">
                  <Search
                    className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tasks across all 4 quadrants..."
                    aria-label="Search tasks"
                    className="w-full pl-8 pr-3 py-1.5 text-xs text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900"
                  />
                </div>

                {/* Status Filter Segmented Control */}
                <div
                  role="group"
                  aria-label="Filter by completion status"
                  className="inline-flex items-center p-0.5 bg-slate-200/70 rounded-lg"
                >
                  {(
                    [
                      { id: 'active', label: 'Active' },
                      { id: 'all', label: 'All' },
                      { id: 'completed', label: 'Done' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStatusFilter(item.id)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        statusFilter === item.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* Category Select */}
                <select
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(e.target.value as TaskCategory | 'All')
                  }
                  aria-label="Filter by category"
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900"
                >
                  <option value="All">All Categories</option>
                  {TASK_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Workspace Utilities */}
              <div className="flex flex-wrap items-center gap-2">
                {summary.doneCount > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCompleted}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Clear Done ({summary.doneCount})
                  </button>
                )}

                {tasks.length === 0 ? (
                  <button
                    type="button"
                    onClick={handleLoadSamples}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Load Sample Day</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleClearAllTasks}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      confirmClearAll
                        ? 'text-white bg-red-600 border-red-600 hover:bg-red-700'
                        : 'text-slate-600 hover:text-red-700 bg-white border-slate-200 hover:border-red-200'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{confirmClearAll ? 'Click Again to Clear All' : 'Clear All'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Print</span>
                </button>
              </div>
            </div>

            {/* 2x2 Priority Matrix Grid — All 4 Quadrants Visible At Once */}
            <div className="space-y-3">
              {/* Desktop Column Axis Headers */}
              <div className="hidden lg:grid lg:grid-cols-[28px_1fr_1fr] gap-4 items-center">
                <div aria-hidden="true" />
                <div className="text-center py-1 border-b border-slate-200 text-xs font-semibold tracking-wide text-slate-600">
                  Urgent
                </div>
                <div className="text-center py-1 border-b border-slate-200 text-xs font-semibold tracking-wide text-slate-600">
                  Not Urgent
                </div>
              </div>

              {/* Row 1: Important (Q1 & Q2) */}
              <div className="grid grid-cols-1 lg:grid-cols-[28px_1fr_1fr] gap-4 items-stretch">
                <div className="hidden lg:flex items-center justify-center border-r border-slate-200 pr-1">
                  <span className="-rotate-90 whitespace-nowrap text-xs font-semibold tracking-wide text-slate-600">
                    Important
                  </span>
                </div>

                <QuadrantCard
                  quadrantId="q1"
                  tasks={tasksByQuadrant.q1}
                  isDropTarget={dropTargetQuadrant === 'q1'}
                  onQuickAdd={createTask}
                  onToggleComplete={handleToggleComplete}
                  onEditTask={(task) => {
                    setEditingTask(task);
                    setComposerOpen(true);
                  }}
                  onMoveQuadrant={handleMoveQuadrant}
                  onDeleteTask={handleDeleteTask}
                  onDragStartTask={handleDragStartTask}
                  onDragEndTask={handleDragEndTask}
                  onDragOverQuadrant={handleDragOverQuadrant}
                  onDragLeaveQuadrant={handleDragLeaveQuadrant}
                  onDropOnQuadrant={handleDropOnQuadrant}
                />

                <QuadrantCard
                  quadrantId="q2"
                  tasks={tasksByQuadrant.q2}
                  isDropTarget={dropTargetQuadrant === 'q2'}
                  onQuickAdd={createTask}
                  onToggleComplete={handleToggleComplete}
                  onEditTask={(task) => {
                    setEditingTask(task);
                    setComposerOpen(true);
                  }}
                  onMoveQuadrant={handleMoveQuadrant}
                  onDeleteTask={handleDeleteTask}
                  onDragStartTask={handleDragStartTask}
                  onDragEndTask={handleDragEndTask}
                  onDragOverQuadrant={handleDragOverQuadrant}
                  onDragLeaveQuadrant={handleDragLeaveQuadrant}
                  onDropOnQuadrant={handleDropOnQuadrant}
                />
              </div>

              {/* Row 2: Not Important (Q3 & Q4) */}
              <div className="grid grid-cols-1 lg:grid-cols-[28px_1fr_1fr] gap-4 items-stretch">
                <div className="hidden lg:flex items-center justify-center border-r border-slate-200 pr-1">
                  <span className="-rotate-90 whitespace-nowrap text-xs font-semibold tracking-wide text-slate-500">
                    Not Important
                  </span>
                </div>

                <QuadrantCard
                  quadrantId="q3"
                  tasks={tasksByQuadrant.q3}
                  isDropTarget={dropTargetQuadrant === 'q3'}
                  onQuickAdd={createTask}
                  onToggleComplete={handleToggleComplete}
                  onEditTask={(task) => {
                    setEditingTask(task);
                    setComposerOpen(true);
                  }}
                  onMoveQuadrant={handleMoveQuadrant}
                  onDeleteTask={handleDeleteTask}
                  onDragStartTask={handleDragStartTask}
                  onDragEndTask={handleDragEndTask}
                  onDragOverQuadrant={handleDragOverQuadrant}
                  onDragLeaveQuadrant={handleDragLeaveQuadrant}
                  onDropOnQuadrant={handleDropOnQuadrant}
                />

                <QuadrantCard
                  quadrantId="q4"
                  tasks={tasksByQuadrant.q4}
                  isDropTarget={dropTargetQuadrant === 'q4'}
                  onQuickAdd={createTask}
                  onToggleComplete={handleToggleComplete}
                  onEditTask={(task) => {
                    setEditingTask(task);
                    setComposerOpen(true);
                  }}
                  onMoveQuadrant={handleMoveQuadrant}
                  onDeleteTask={handleDeleteTask}
                  onDragStartTask={handleDragStartTask}
                  onDragEndTask={handleDragEndTask}
                  onDragOverQuadrant={handleDragOverQuadrant}
                  onDragLeaveQuadrant={handleDragLeaveQuadrant}
                  onDropOnQuadrant={handleDropOnQuadrant}
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'focus' && (
          <FocusQueueView
            tasks={tasks}
            onToggleComplete={handleToggleComplete}
            onEditTask={(task) => {
              setEditingTask(task);
              setComposerOpen(true);
            }}
            onBackToMatrix={() => setActiveTab('matrix')}
          />
        )}

        {activeTab === 'completed' && (
          <CompletedView
            tasks={tasks}
            onToggleComplete={handleToggleComplete}
            onDeleteTask={handleDeleteTask}
            onClearCompleted={handleClearCompleted}
            onBackToMatrix={() => setActiveTab('matrix')}
          />
        )}
      </main>

      <TaskComposer
        open={composerOpen}
        editingTask={editingTask}
        onClose={() => {
          setComposerOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveComposer}
      />

      <MethodModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
