import { Plus } from 'lucide-react';

export type ActiveTab = 'matrix' | 'focus' | 'completed';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenGuide: () => void;
  onOpenComposer: () => void;
}

export function Header({
  activeTab,
  onSelectTab,
  onOpenGuide,
  onOpenComposer,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('matrix')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          Quadra
        </button>

        {/* Zone 2: Clean single-line text navigation */}
        <nav
          aria-label="Primary"
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => onSelectTab('matrix')}
            className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              activeTab === 'matrix'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Matrix
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('focus')}
            className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              activeTab === 'focus'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Focus Queue
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('completed')}
            className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              activeTab === 'completed'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Completed
          </button>
          <button
            type="button"
            onClick={onOpenGuide}
            className="py-1 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 border-b-2 border-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Sorting Rules
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenComposer}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Task</span>
          </button>
        </div>
      </div>
    </header>
  );
}
