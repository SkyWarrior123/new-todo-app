import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import {
  MatrixTask,
  QuadrantId,
  QUADRANTS,
  QUADRANT_ORDER,
  TASK_CATEGORIES,
  DURATION_OPTIONS,
  TaskCategory,
  getQuadrantId,
} from '../types/matrix';

export interface TaskFormValues {
  title: string;
  notes: string;
  urgent: boolean;
  important: boolean;
  dueTime: string;
  durationMinutes: number;
  category: TaskCategory;
  delegateTo: string;
}

interface TaskComposerProps {
  open: boolean;
  editingTask: MatrixTask | null;
  defaultQuadrant?: QuadrantId;
  onClose: () => void;
  onSave: (values: TaskFormValues, existingId?: string) => void;
}

export function TaskComposer({
  open,
  editingTask,
  defaultQuadrant = 'q1',
  onClose,
  onSave,
}: TaskComposerProps) {
  const initialMeta = QUADRANTS[defaultQuadrant];
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [urgent, setUrgent] = useState(initialMeta.urgent);
  const [important, setImportant] = useState(initialMeta.important);
  const [dueTime, setDueTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [category, setCategory] = useState<TaskCategory>('Work');
  const [delegateTo, setDelegateTo] = useState('');
  const [error, setError] = useState('');

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setNotes(editingTask.notes);
      setUrgent(editingTask.urgent);
      setImportant(editingTask.important);
      setDueTime(editingTask.dueTime);
      setDurationMinutes(editingTask.durationMinutes);
      setCategory(editingTask.category);
      setDelegateTo(editingTask.delegateTo);
    } else {
      const q = QUADRANTS[defaultQuadrant];
      setTitle('');
      setNotes('');
      setUrgent(q.urgent);
      setImportant(q.important);
      setDueTime('');
      setDurationMinutes(30);
      setCategory('Work');
      setDelegateTo('');
    }
    setError('');
    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(timer);
  }, [open, editingTask, defaultQuadrant]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const selectedQuadrantId = getQuadrantId(urgent, important);
  const selectedQuadrant = QUADRANTS[selectedQuadrantId];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a task title.');
      titleInputRef.current?.focus();
      return;
    }
    onSave(
      {
        title: title.trim(),
        notes: notes.trim(),
        urgent,
        important,
        dueTime,
        durationMinutes,
        category,
        delegateTo: delegateTo.trim(),
      },
      editingTask?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="composer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 shrink-0">
          <div>
            <h2
              id="composer-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              {editingTask ? 'Edit Task Details' : 'Sort New Daily Task'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Target quadrant:{' '}
              <span className={`font-semibold ${selectedQuadrant.accentText}`}>
                {selectedQuadrant.actionTitle} · {selectedQuadrant.ruleLabel}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task form"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Task Title */}
          <div>
            <label
              htmlFor="task-title-input"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Task Title
            </label>
            <input
              ref={titleInputRef}
              id="task-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Prepare quarterly budget review"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
            />
            {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
          </div>

          {/* Interactive Sorting Rule Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700">
                Sorting Rule (Urgency & Importance)
              </span>
              <span className="text-xs text-slate-500">
                Toggle criteria or pick a quadrant directly
              </span>
            </div>

            {/* Two-Axis Criteria Toggles */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              <button
                type="button"
                onClick={() => setUrgent((v) => !v)}
                aria-pressed={urgent}
                className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  urgent
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Urgent</span>
                  <span className="font-mono text-xs opacity-80">
                    {urgent ? 'YES' : 'NO'}
                  </span>
                </div>
                <p
                  className={`text-[11px] mt-0.5 ${
                    urgent ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  Needs immediate attention today
                </p>
              </button>

              <button
                type="button"
                onClick={() => setImportant((v) => !v)}
                aria-pressed={important}
                className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  important
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Important</span>
                  <span className="font-mono text-xs opacity-80">
                    {important ? 'YES' : 'NO'}
                  </span>
                </div>
                <p
                  className={`text-[11px] mt-0.5 ${
                    important ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  Drives meaningful goals & outcomes
                </p>
              </button>
            </div>

            {/* Direct 2x2 Quadrant Picker */}
            <div className="grid grid-cols-2 gap-2">
              {QUADRANT_ORDER.map((qId) => {
                const q = QUADRANTS[qId];
                const isSelected = qId === selectedQuadrantId;
                return (
                  <button
                    key={qId}
                    type="button"
                    onClick={() => {
                      setUrgent(q.urgent);
                      setImportant(q.important);
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isSelected
                        ? `${q.accentBgSubtle} border-slate-900 ring-1 ring-slate-900`
                        : 'bg-slate-50/50 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold ${q.accentText}`}>
                        {q.actionTitle}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {q.indexLabel}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {q.ruleLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Details / Notes */}
          <div>
            <label
              htmlFor="task-notes-input"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Details & Next Steps
            </label>
            <textarea
              id="task-notes-input"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add context, links, or exact deliverables..."
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 resize-none"
            />
          </div>

          {/* Time, Duration, Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="task-due-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Target Time
              </label>
              <input
                id="task-due-input"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="task-category-select"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Category
              </label>
              <select
                id="task-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
              >
                {TASK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-delegate-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {selectedQuadrantId === 'q3' ? 'Delegate To' : 'Assignee (Optional)'}
              </label>
              <input
                id="task-delegate-input"
                type="text"
                value={delegateTo}
                onChange={(e) => setDelegateTo(e.target.value)}
                placeholder={selectedQuadrantId === 'q3' ? 'Name or team' : 'Optional'}
                className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>

          {/* Duration Segmented Buttons */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Estimated Effort
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {DURATION_OPTIONS.map((opt) => (
                <button
                  key={opt.minutes}
                  type="button"
                  onClick={() => setDurationMinutes(opt.minutes)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border tabular-nums transition-colors ${
                    durationMinutes === opt.minutes
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {editingTask ? 'Save Changes' : `Add to ${selectedQuadrant.actionTitle}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
