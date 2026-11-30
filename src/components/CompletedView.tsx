import { RotateCcw, Trash2 } from 'lucide-react';
import {
  MatrixTask,
  QUADRANTS,
  formatDuration,
  getQuadrantId,
} from '../types/matrix';

interface CompletedViewProps {
  tasks: MatrixTask[];
  onToggleComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onClearCompleted: () => void;
  onBackToMatrix: () => void;
}

export function CompletedView({
  tasks,
  onToggleComplete,
  onDeleteTask,
  onClearCompleted,
  onBackToMatrix,
}: CompletedViewProps) {
  const completedTasks = tasks
    .filter((t) => t.completed)
    .sort((a, b) => {
      const aTime = a.completedAt ? new Date(a.completedAt).getTime() : 0;
      const bTime = b.completedAt ? new Date(b.completedAt).getTime() : 0;
      return bTime - aTime;
    });

  const totalMinutes = completedTasks.reduce(
    (sum, t) => sum + (t.durationMinutes || 0),
    0
  );

  if (completedTasks.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-16 text-center max-w-2xl mx-auto">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          No completed tasks yet
        </h2>
        <p className="text-sm text-slate-600 mt-1.5">
          Check off tasks in your priority matrix or focus queue to track your completed progress here.
        </p>
        <button
          type="button"
          onClick={onBackToMatrix}
          className="mt-5 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
        >
          Go to Matrix
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden max-w-4xl mx-auto">
      <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Completed Tasks
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {completedTasks.length} {completedTasks.length === 1 ? 'task' : 'tasks'} finished
            {totalMinutes > 0 && ` · ${formatDuration(totalMinutes)} completed`}
          </p>
        </div>

        <button
          type="button"
          onClick={onClearCompleted}
          className="px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 border border-red-200 rounded-lg transition-colors whitespace-nowrap"
        >
          Clear Completed
        </button>
      </div>

      <div className="divide-y divide-slate-100">
        {completedTasks.map((task) => {
          const q = QUADRANTS[getQuadrantId(task.urgent, task.important)];
          return (
            <div
              key={task.id}
              className="px-6 py-3.5 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-700 line-through">
                  {task.title}
                </p>
                {task.notes && (
                  <p className="text-xs text-slate-500 mt-0.5">{task.notes}</p>
                )}
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                  <span className={q.accentText}>
                    {q.actionTitle} · {q.ruleLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDuration(task.durationMinutes)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{task.category}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleComplete(task.id)}
                  title="Restore to active matrix"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-md transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Restore</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  title="Delete permanently"
                  aria-label={`Delete "${task.title}"`}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
