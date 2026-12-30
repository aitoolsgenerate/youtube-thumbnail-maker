import { X } from 'lucide-react';

const SHORTCUTS = [
  { keys: 'Ctrl / Cmd + Z', desc: 'Undo last change' },
  { keys: 'Ctrl / Cmd + Y', desc: 'Redo change' },
  { keys: 'Ctrl / Cmd + S', desc: 'Save to My Projects' },
  { keys: 'Ctrl / Cmd + D', desc: 'Duplicate selected layer' },
  { keys: 'Delete / Backspace', desc: 'Delete selected layer' },
  { keys: 'Arrow Keys', desc: 'Nudge layer by 2 px (Shift: 12 px)' },
  { keys: 'Shift + Drag Rotate', desc: 'Snap rotation to 15° steps' },
  { keys: 'Double-click Text', desc: 'Edit text inline on canvas' },
  { keys: 'Escape', desc: 'Deselect layer / close modal' },
  { keys: '?', desc: 'Open keyboard shortcuts' },
];

export function ShortcutsModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Keyboard Shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 divide-y divide-slate-100 dark:divide-slate-800/70">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="py-2 flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-600 dark:text-slate-300">{s.desc}</span>
              <kbd className="font-mono-num text-[10px] font-medium px-2 py-1 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                {s.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
