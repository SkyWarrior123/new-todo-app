import { useState, useRef, useEffect } from 'react';
import {
  Check,
  GripVertical,
  Pencil,
  Trash2,
  ArrowRightLeft,
} from 'lucide-react';
import {
  MatrixTask,
  QuadrantId,
  QUADRANTS,
  QUADRANT_ORDER,
  formatDuration,
  getQuadrantId,
} from '../types/matrix';

interface TaskItemProps {
  task: MatrixTask;
  onToggleComplete: (id: string) => void;
  onEdit: (task: MatrixTask) => void;
  onMoveQuadrant: (id: string, targetQuadrant: QuadrantId) => void;
  onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: () => void;
}

export function TaskItem({
  task,
  onToggleComplete,
  onEdit,
  onMoveQuadrant,
  onDelete,
  onDragStart,
  onDragEnd,
}: TaskItemProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const currentQuadrant = getQuadrantId(task.urgent, task.important);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const metaParts: string[] = [];
  if (task.dueTime) {
    metaParts.push(`Due ${task.dueTime}`);
  }
  if (task.durationMinutes > 0) {
    metaParts.push(formatDuration(task.durationMinutes));
  }
  metaParts.push(task.category);
  if (task.delegateTo.trim()) {
    metaParts.push(`Assign: ${task.delegateTo.trim()}`);
  }

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      className={`group relative flex items-start gap-2.5 px-4 py-3 border-b border-slate-100 last:border-b-0 transition-colors ${
        task.completed ? 'bg-slate-50/70' : 'bg-white hover:bg-slate-50/80'
      }`}
    >
      {/* Drag Handle */}
      <span
        className="mt-0.5 text-slate-300 group-hover:text-slate-400 cursor-grab active:cursor-grabbing shrink-0 hidden sm:inline-flex"
        title="Drag to another quadrant"
        aria-hidden="true"
      >
        <GripVertical className="w-4 h-4" />
      </span>

      {/* Completion Checkbox */}
      <button
        type="button"
        onClick={() => onToggleComplete(task.id)}
        aria-label={task.completed ? `Mark "${task.title}" active` : `Complete "${task.title}"`}
        className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
          task.completed
            ? 'bg-slate-900 border-slate-900 text-white'
            : 'bg-white border-slate-300 hover:border-slate-500 text-transparent'
        }`}
      >
        <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
      </button>

      {/* Main Content */}
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onEdit(task)}
          className={`text-left w-full text-sm font-medium leading-snug focus:outline-none focus-visible:underline ${
            task.completed
              ? 'line-through text-slate-400'
              : 'text-slate-900 hover:text-blue-700'
          }`}
        >
          {task.title}
        </button>

        {task.notes.trim() && (
          <p
            className={`mt-1 text-xs leading-relaxed break-words ${
              task.completed ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            {task.notes}
          </p>
        )}

        {/* Unboxed tabular metadata with subtle typographic separators */}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 tabular-nums">
          {metaParts.map((part, idx) => (
            <span key={part} className="inline-flex items-center gap-2">
              {idx > 0 && (
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
              )}
              <span>{part}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-1 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            title="Move to another quadrant"
            aria-label={`Move "${task.title}" to another quadrant`}
            aria-expanded={menuOpen}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-60 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-20">
              <div className="px-3 py-1.5 text-xs font-medium text-slate-500 border-b border-slate-100">
                Sort into quadrant
              </div>
              {QUADRANT_ORDER.map((qId) => {
                const q = QUADRANTS[qId];
                const isCurrent = qId === currentQuadrant;
                return (
                  <button
                    key={qId}
                    type="button"
                    disabled={isCurrent}
                    onClick={() => {
                      onMoveQuadrant(task.id, qId);
                      setMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors ${
                      isCurrent
                        ? 'bg-slate-50 text-slate-400 cursor-default'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">
                      <span className="font-semibold">{q.actionTitle}</span>
                      <span className="text-slate-500"> · {q.ruleLabel}</span>
                    </span>
                    {isCurrent && (
                      <Check className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onEdit(task)}
          title="Edit details"
          aria-label={`Edit "${task.title}"`}
          className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onDelete(task.id)}
          title="Delete task"
          aria-label={`Delete "${task.title}"`}
          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
