import { useEffect } from 'react';
import { X } from 'lucide-react';
import { QUADRANTS, QUADRANT_ORDER } from '../types/matrix';

interface MethodModalProps {
  open: boolean;
  onClose: () => void;
}

export function MethodModal({ open, onClose }: MethodModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="guide-modal-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              How the 4-Quadrant Sorting Rule Works
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Evaluate every task on two independent questions: Is it Urgent? Is it Important?
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sorting rules"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {QUADRANT_ORDER.map((qId) => {
            const q = QUADRANTS[qId];
            return (
              <div
                key={qId}
                className={`p-4 rounded-lg border border-slate-200 border-t-2 ${q.accentBorderTop} bg-slate-50/40`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className={`font-display text-base font-semibold ${q.accentText}`}>
                    {q.actionTitle}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{q.indexLabel}</span>
                </div>
                <p className="text-xs font-medium text-slate-800 mt-0.5">
                  {q.ruleLabel}
                </p>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {q.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-600">
            Tip: Drag any task between quadrants or click its move icon as priorities shift during your day.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-end sm:self-auto"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
