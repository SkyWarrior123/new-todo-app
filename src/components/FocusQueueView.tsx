import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Check } from 'lucide-react';
import {
  MatrixTask,
  QUADRANTS,
  QUADRANT_ORDER,
  formatDuration,
  getQuadrantId,
} from '../types/matrix';

interface FocusQueueViewProps {
  tasks: MatrixTask[];
  onToggleComplete: (id: string) => void;
  onEditTask: (task: MatrixTask) => void;
  onBackToMatrix: () => void;
}

export function FocusQueueView({
  tasks,
  onToggleComplete,
  onEditTask,
  onBackToMatrix,
}: FocusQueueViewProps) {
  const activeOrderedTasks = QUADRANT_ORDER.flatMap((qId) =>
    tasks
      .filter((t) => !t.completed && getQuadrantId(t.urgent, t.important) === qId)
      .sort((a, b) => a.order - b.order)
  );

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(
    activeOrderedTasks[0]?.id ?? null
  );
  const [presetMinutes, setPresetMinutes] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [running, setRunning] = useState<boolean>(false);

  const activeTask =
    activeOrderedTasks.find((t) => t.id === selectedTaskId) ??
    activeOrderedTasks[0] ??
    null;

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running]);

  const handleSelectPreset = (mins: number) => {
    setRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleResetTimer = () => {
    setRunning(false);
    setSecondsLeft(presetMinutes * 60);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedClock = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  if (activeOrderedTasks.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-16 text-center max-w-2xl mx-auto">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Your focus queue is clear
        </h2>
        <p className="text-sm text-slate-600 mt-1.5">
          All sorted tasks are completed. Return to the 4-quadrant matrix to add or plan your next priorities.
        </p>
        <button
          type="button"
          onClick={onBackToMatrix}
          className="mt-5 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
        >
          Back to Matrix
        </button>
      </div>
    );
  }

  const activeQuadrant = activeTask
    ? QUADRANTS[getQuadrantId(activeTask.urgent, activeTask.important)]
    : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Active Task & Focus Timer */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <span className="text-xs font-semibold text-slate-500">
            Current Priority Focus
          </span>
          {activeQuadrant && (
            <span className={`text-xs font-semibold ${activeQuadrant.accentText}`}>
              {activeQuadrant.actionTitle} · {activeQuadrant.ruleLabel}
            </span>
          )}
        </div>

        {activeTask && (
          <div className="mt-5">
            <h2 className="font-display text-xl font-semibold text-slate-900 leading-snug">
              {activeTask.title}
            </h2>
            {activeTask.notes && (
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {activeTask.notes}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
              {activeTask.dueTime && <span>Due {activeTask.dueTime}</span>}
              {activeTask.dueTime && <span aria-hidden="true">·</span>}
              <span>{formatDuration(activeTask.durationMinutes)}</span>
              <span aria-hidden="true">·</span>
              <span>{activeTask.category}</span>
            </div>
          </div>
        )}

        {/* Timer */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-medium text-slate-500">Focus Timer</span>
            <div className="flex items-center gap-1">
              {[15, 25, 45].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectPreset(m)}
                  className={`px-2.5 py-1 text-xs font-medium rounded tabular-nums transition-colors ${
                    presetMinutes === m
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="font-mono text-5xl font-medium tracking-tight text-slate-900 tabular-nums py-3">
            {formattedClock}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
            >
              {running ? (
                <>
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>{secondsLeft === 0 ? 'Restart' : 'Start Focus'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetTimer}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset</span>
            </button>

            {activeTask && (
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  onToggleComplete(activeTask.id);
                }}
                className="ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Mark Complete</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Priority Ordered Queue */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Daily Execution Order
            </h3>
            <p className="text-xs text-slate-500">
              Automatically sequenced: Do First, then Schedule, Delegate, and Eliminate
            </p>
          </div>
          <span className="text-xs font-medium text-slate-600 tabular-nums">
            {activeOrderedTasks.length} remaining
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {activeOrderedTasks.map((task, idx) => {
            const q = QUADRANTS[getQuadrantId(task.urgent, task.important)];
            const isSelected = activeTask?.id === task.id;
            return (
              <div
                key={task.id}
                className={`px-5 py-3.5 flex items-start gap-3 transition-colors ${
                  isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/60'
                }`}
              >
                <span className="font-mono text-xs text-slate-400 mt-0.5 w-6 shrink-0 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedTaskId(task.id)}
                  className="flex-1 text-left min-w-0 focus:outline-none"
                >
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="text-sm font-medium text-slate-900">
                      {task.title}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 tabular-nums">
                    <span className={`font-medium ${q.accentText}`}>
                      {q.actionTitle} · {q.ruleLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDuration(task.durationMinutes)}</span>
                    {task.dueTime && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Due {task.dueTime}</span>
                      </>
                    )}
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditTask(task)}
                    className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleComplete(task.id)}
                    className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 hover:border-slate-300 bg-white rounded"
                  >
                    Done
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
