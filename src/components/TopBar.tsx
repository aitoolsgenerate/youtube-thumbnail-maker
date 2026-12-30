import {
  Download,
  FolderOpen,
  Keyboard,
  Maximize2,
  Minimize2,
  Moon,
  Redo2,
  RotateCcw,
  Save,
  Sun,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useState } from 'react';

interface TopBarProps {
  projectName: string;
  onRenameProject: (name: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onFitZoom: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onSaveProject: () => void;
  onOpenProjects: () => void;
  onOpenShortcuts: () => void;
  onOpenExport: () => void;
  savedCount: number;
}

export function TopBar({
  projectName,
  onRenameProject,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onReset,
  zoom,
  onZoomChange,
  onFitZoom,
  isFullscreen,
  onToggleFullscreen,
  theme,
  onToggleTheme,
  onSaveProject,
  onOpenProjects,
  onOpenShortcuts,
  onOpenExport,
  savedCount,
}: TopBarProps) {
  const [editing, setEditing] = useState(false);

  return (
    <header className="h-14 shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 z-30">
      {/* Left: Brand & Project Title */}
      <div className="flex items-center gap-2.5 min-w-0 shrink">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center shadow-sm shrink-0">
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
            <path d="M8 5.5v13l11-6.5-11-6.5z" />
          </svg>
        </div>
        <span className="hidden lg:inline-block font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
          YouTube Thumbnail Maker
        </span>
        <span className="hidden lg:inline-block text-slate-300 dark:text-slate-700" aria-hidden="true">
          /
        </span>
        {editing ? (
          <input
            autoFocus
            value={projectName}
            onChange={(e) => onRenameProject(e.target.value)}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'Escape') setEditing(false);
            }}
            aria-label="Project name"
            className="h-8 px-2 text-xs sm:text-sm font-medium rounded-md border border-rose-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none w-36 sm:w-48"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            title="Click to rename project"
            className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white truncate max-w-[120px] sm:max-w-[190px] px-1.5 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-text"
          >
            {projectName}
          </button>
        )}
      </div>

      {/* Center: Canvas Actions */}
      <div className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className="h-7 w-7 flex items-center justify-center rounded-md text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none transition-colors"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          className="h-7 w-7 flex items-center justify-center rounded-md text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none transition-colors"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onReset}
          title="Reset design"
          className="h-7 w-7 flex items-center justify-center rounded-md text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-0.5" />
        <button
          type="button"
          onClick={() => onZoomChange(Math.max(0.25, Math.round((zoom - 0.1) * 100) / 100))}
          title="Zoom out"
          className="h-7 w-7 flex items-center justify-center rounded-md text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onFitZoom}
          title="Fit canvas to screen"
          className="h-7 px-2 text-xs font-mono-num font-medium text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => onZoomChange(Math.min(2, Math.round((zoom + 0.1) * 100) / 100))}
          title="Zoom in"
          className="h-7 w-7 flex items-center justify-center rounded-md text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-0.5" />
        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen editor'}
          className="h-7 w-7 flex items-center justify-center rounded-md text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={onOpenShortcuts}
          title="Keyboard shortcuts (?)"
          className="h-7 w-7 flex items-center justify-center rounded-md text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
        >
          <Keyboard className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right: Save, Projects, Theme, Export */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onSaveProject}
          title="Save project to My Projects (Ctrl+S)"
          className="h-9 px-2.5 sm:px-3 flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Save className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Save</span>
        </button>

        <button
          type="button"
          onClick={onOpenProjects}
          title="Open My Projects"
          className="h-9 px-2.5 sm:px-3 flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Projects</span>
          {savedCount > 0 && (
            <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
              {savedCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="h-9 px-3 sm:px-4 flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 text-white text-xs font-semibold shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download</span>
        </button>
      </div>
    </header>
  );
}
