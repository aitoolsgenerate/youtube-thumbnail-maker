import { Copy, FilePlus2, FolderOpen, Sparkles, Trash2, Upload, X } from 'lucide-react';
import { useRef } from 'react';
import type { SavedProjectEntry } from '../types';

interface ProjectsModalProps {
  entries: SavedProjectEntry[];
  activeProjectId: string;
  onLoadProject: (entry: SavedProjectEntry) => void;
  onDuplicateProject: (entry: SavedProjectEntry) => void;
  onDeleteProject: (id: string) => void;
  onNewBlank: () => void;
  onLoadDemo: () => void;
  onImportJsonFile: (file: File) => void;
  onClose: () => void;
}

export function ProjectsModal({
  entries,
  activeProjectId,
  onLoadProject,
  onDuplicateProject,
  onDeleteProject,
  onNewBlank,
  onLoadDemo,
  onImportJsonFile,
  onClose,
}: ProjectsModalProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl max-h-[88vh] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              My Projects
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Saved locally in your browser · No account required
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2 bg-slate-50 dark:bg-slate-900/60">
          <button
            type="button"
            onClick={() => {
              onNewBlank();
              onClose();
            }}
            className="h-8 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" /> New Blank
          </button>
          <button
            type="button"
            onClick={() => {
              onLoadDemo();
              onClose();
            }}
            className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Sample Demo Project
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportJsonFile(file);
                e.target.value = '';
                onClose();
              }
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" /> Import JSON
          </button>
        </div>

        <div className="flex-1 overflow-y-auto studio-scroll p-5">
          {entries.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <FolderOpen className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No saved projects yet
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Click &ldquo;Save&rdquo; in the top bar at any time to store your thumbnail here for later editing.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {entries.map((entry) => {
                const isCurrent = entry.project.id === activeProjectId;
                return (
                  <div
                    key={entry.project.id}
                    className={`rounded-xl overflow-hidden border ${
                      isCurrent
                        ? 'border-rose-500'
                        : 'border-slate-200 dark:border-slate-800'
                    } bg-slate-50 dark:bg-slate-900/60 flex flex-col`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onLoadProject(entry);
                        onClose();
                      }}
                      className="aspect-video w-full bg-slate-200 dark:bg-slate-800 overflow-hidden cursor-pointer"
                    >
                      {entry.previewDataUrl ? (
                        <img
                          src={entry.previewDataUrl}
                          alt={entry.project.name}
                          className="w-full h-full object-cover block"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                          No preview
                        </div>
                      )}
                    </button>
                    <div className="p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {entry.project.name}
                        </div>
                        <div className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">
                          {new Date(entry.project.updatedAt).toLocaleDateString()} ·{' '}
                          {entry.project.layers.length} layers
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onDuplicateProject(entry)}
                          title="Duplicate project"
                          className="w-7 h-7 flex items-center justify-center rounded text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProject(entry.project.id)}
                          title="Delete project"
                          className="w-7 h-7 flex items-center justify-center rounded text-slate-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
