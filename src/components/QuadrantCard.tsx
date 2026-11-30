import { useState, useRef, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import {
  MatrixTask,
  QuadrantId,
  QUADRANTS,
  TASK_CATEGORIES,
  DURATION_OPTIONS,
  TaskCategory,
  formatDuration,
} from '../types/matrix';
import { TaskItem } from './TaskItem';
import { TaskFormValues } from './TaskComposer';

interface QuadrantCardProps {
  quadrantId: QuadrantId;
  tasks: MatrixTask[];
  isDropTarget: boolean;
  onQuickAdd: (values: TaskFormValues) => void;
  onToggleComplete: (id: string) => void;
  onEditTask: (task: MatrixTask) => void;
  onMoveQuadrant: (id: string, targetQuadrant: QuadrantId) => void;
  onDeleteTask: (id: string) => void;
  onDragStartTask: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEndTask: () => void;
  onDragOverQuadrant: (e: React.DragEvent<HTMLElement>, qId: QuadrantId) => void;
  onDragLeaveQuadrant: (qId: QuadrantId) => void;
  onDropOnQuadrant: (e: React.DragEvent<HTMLElement>, qId: QuadrantId) => void;
}

export function QuadrantCard({
  quadrantId,
  tasks,
  isDropTarget,
  onQuickAdd,
  onToggleComplete,
  onEditTask,
  onMoveQuadrant,
  onDeleteTask,
  onDragStartTask,
  onDragEndTask,
  onDragOverQuadrant,
  onDragLeaveQuadrant,
  onDropOnQuadrant,
}: QuadrantCardProps) {
  const meta = QUADRANTS[quadrantId];
  const [addingInline, setAddingInline] = useState(false);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [category, setCategory] = useState<TaskCategory>('Work');
  const [delegateTo, setDelegateTo] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (addingInline) {
      inputRef.current?.focus();
    }
  }, [addingInline]);

  const activeTasks = tasks.filter((t) => !t.completed);
  const totalMinutes = activeTasks.reduce((acc, t) => acc + (t.durationMinutes || 0), 0);

  const handleInlineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onQuickAdd({
      title: title.trim(),
      notes: notes.trim(),
      urgent: meta.urgent,
      important: meta.important,
      dueTime,
      durationMinutes,
      category,
      delegateTo: delegateTo.trim(),
    });
    setTitle('');
    setNotes('');
    setDueTime('');
    setDelegateTo('');
    setAddingInline(false);
  };

  return (
    <section
      aria-label={`${meta.actionTitle} — ${meta.ruleLabel}`}
      onDragOver={(e) => onDragOverQuadrant(e, quadrantId)}
      onDragLeave={() => onDragLeaveQuadrant(quadrantId)}
      onDrop={(e) => onDropOnQuadrant(e, quadrantId)}
      className={`flex flex-col bg-white border rounded-xl border-t-2 ${meta.accentBorderTop} transition-colors min-h-[300px] ${
        isDropTarget
          ? 'border-slate-900 bg-slate-50/70 ring-1 ring-slate-900'
          : 'border-slate-200'
      }`}
    >
      {/* Quadrant Header */}
      <div className="px-4 py-3.5 border-b border-slate-100 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-xs font-medium text-slate-400">
              {meta.indexLabel}
            </span>
            <h2 className={`font-display text-base font-semibold ${meta.accentText}`}>
              {meta.actionTitle}
            </h2>
            <span className="text-xs text-slate-500 font-medium truncate">
              · {meta.ruleLabel}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 leading-snug">
            {meta.description}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right text-xs text-slate-500 tabular-nums hidden sm:block">
            <span className="font-medium text-slate-700">{activeTasks.length}</span>{' '}
            {activeTasks.length === 1 ? 'task' : 'tasks'}
            {totalMinutes > 0 && (
              <>
                <span aria-hidden="true" className="mx-1.5 text-slate-300">
                  ·
                </span>
                <span>{formatDuration(totalMinutes)}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setAddingInline((prev) => !prev)}
            aria-expanded={addingInline}
            aria-label={`Add task to ${meta.actionTitle}`}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              addingInline
                ? 'bg-slate-100 text-slate-700 border-slate-200'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            {addingInline ? (
              <>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Inline Detail Entry Form */}
      {addingInline && (
        <form
          onSubmit={handleInlineSubmit}
          className="px-4 py-3 bg-slate-50/90 border-b border-slate-200 space-y-2.5"
        >
          <input
            ref={inputRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`Add to ${meta.ruleLabel}...`}
            className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
          />

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Details or next step (optional)"
            className="w-full px-3 py-1.5 text-xs text-slate-800 bg-white border border-slate-200 rounded-md focus:outline-none focus:border-slate-900"
          />

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              aria-label="Due time"
              className="px-2 py-1.5 text-xs text-slate-700 bg-white border border-slate-200 rounded-md tabular-nums focus:outline-none focus:border-slate-900"
            />

            <select
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              aria-label="Estimated duration"
              className="px-2 py-1.5 text-xs text-slate-700 bg-white border border-slate-200 rounded-md tabular-nums focus:outline-none focus:border-slate-900"
            >
              {DURATION_OPTIONS.map((opt) => (
                <option key={opt.minutes} value={opt.minutes}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              aria-label="Category"
              className="px-2 py-1.5 text-xs text-slate-700 bg-white border border-slate-200 rounded-md focus:outline-none focus:border-slate-900"
            >
              {TASK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {quadrantId === 'q3' && (
              <input
                type="text"
                value={delegateTo}
                onChange={(e) => setDelegateTo(e.target.value)}
                placeholder="Delegate to..."
                className="px-2 py-1.5 text-xs text-slate-700 bg-white border border-slate-200 rounded-md w-28 focus:outline-none focus:border-slate-900"
              />
            )}

            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAddingInline(false)}
                className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!title.trim()}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors disabled:opacity-40 ${meta.accentButton}`}
              >
                Save Task
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Task List */}
      <div className="flex-1 flex flex-col">
        {tasks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center">
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
              {meta.emptyHint}
            </p>
            {!addingInline && (
              <button
                type="button"
                onClick={() => setAddingInline(true)}
                className="mt-3 text-xs font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4"
              >
                + Add a task here
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onEdit={onEditTask}
                onMoveQuadrant={onMoveQuadrant}
                onDelete={onDeleteTask}
                onDragStart={onDragStartTask}
                onDragEnd={onDragEndTask}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
