import { Crop, Eraser, SlidersHorizontal, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CanvasStage } from './components/CanvasStage';
import { CropModal } from './components/CropModal';
import { EraserModal } from './components/EraserModal';
import { ExportModal } from './components/ExportModal';
import { InspectorPanel } from './components/InspectorPanel';
import { LeftSidebar } from './components/LeftSidebar';
import { ProjectsModal } from './components/ProjectsModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { TopBar } from './components/TopBar';
import { COLOR_SWATCHES, THUMBNAIL_FONTS } from './data/fonts';
import { STICKER_MAP } from './data/stickers';
import { createBlankProject, createDemoProject, instantiateTemplate } from './data/templates';
import type {
  BackgroundConfig,
  CanvasLayer,
  ImageLayer,
  ImageShape,
  PresetDef,
  SavedProjectEntry,
  SidebarTab,
  StickerLayer,
  TemplateDef,
  TextLayer,
  ThumbnailProject,
  UploadedAsset,
} from './types';
import { renderPreviewDataUrl } from './utils/canvasRenderer';
import { clone, createId } from './utils/id';
import {
  deleteSavedProject,
  loadDraft,
  loadSavedProjects,
  loadThemePreference,
  loadUploadedAssets,
  parseProjectJson,
  saveDraft,
  saveThemePreference,
  saveUploadedAssets,
  upsertSavedProject,
} from './utils/storage';

const MAX_HISTORY = 35;

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => loadThemePreference());
  const [project, setProject] = useState<ThumbnailProject>(() => {
    const draft = loadDraft();
    return draft || createDemoProject();
  });
  const [history, setHistory] = useState<ThumbnailProject[]>([]);
  const [future, setFuture] = useState<ThumbnailProject[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<SidebarTab>('templates');
  const [drawerOpen, setDrawerOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [zoom, setZoom] = useState(0.68);
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [savedProjects, setSavedProjects] = useState<SavedProjectEntry[]>(() =>
    loadSavedProjects()
  );
  const [uploads, setUploads] = useState<UploadedAsset[]>(() => loadUploadedAssets());
  const [toast, setToast] = useState<string | null>(null);

  // Modals
  const [showExport, setShowExport] = useState(false);
  const [showProjects, setShowProjects] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showMobileInspector, setShowMobileInspector] = useState(false);
  const [eraserLayer, setEraserLayer] = useState<ImageLayer | null>(null);
  const [cropLayer, setCropLayer] = useState<ImageLayer | null>(null);

  const fitZoomFnRef = useRef<(() => void) | null>(null);
  const pendingSnapshotRef = useRef<ThumbnailProject | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  // Sync Tailwind v4 class-based dark mode
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    saveThemePreference(theme);
  }, [theme]);

  // Wait for Google Fonts so canvas previews render in accurate typography
  useEffect(() => {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => setFontsReady(true));
    } else {
      setFontsReady(true);
    }
  }, []);

  // Auto-save working draft to LocalStorage
  useEffect(() => {
    const id = window.setTimeout(() => saveDraft(project), 400);
    return () => window.clearTimeout(id);
  }, [project]);

  // Persist uploads metadata
  useEffect(() => {
    saveUploadedAssets(uploads);
  }, [uploads]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const commitProject = useCallback(
    (updater: (prev: ThumbnailProject) => ThumbnailProject) => {
      setProject((prev) => {
        setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), clone(prev)]);
        setFuture([]);
        pendingSnapshotRef.current = null;
        return updater(prev);
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setFuture((f) => [clone(project), ...f.slice(0, MAX_HISTORY - 1)]);
      setProject(previous);
      pendingSnapshotRef.current = null;
      return h.slice(0, -1);
    });
  }, [project]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), clone(project)]);
      setProject(next);
      pendingSnapshotRef.current = null;
      return f.slice(1);
    });
  }, [project]);

  const handleUpdateLayer = useCallback(
    (id: string, patch: Partial<CanvasLayer>, commit = true) => {
      if (!commit) {
        if (!pendingSnapshotRef.current) {
          pendingSnapshotRef.current = clone(project);
        }
        if (Object.keys(patch).length === 0) return;
        setProject((prev) => ({
          ...prev,
          updatedAt: Date.now(),
          layers: prev.layers.map((l) => (l.id === id ? ({ ...l, ...patch } as CanvasLayer) : l)),
        }));
      } else {
        const snap = pendingSnapshotRef.current;
        pendingSnapshotRef.current = null;
        if (snap) {
          setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), snap]);
          setFuture([]);
        } else if (Object.keys(patch).length > 0) {
          setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), clone(project)]);
          setFuture([]);
        }
        if (Object.keys(patch).length > 0) {
          setProject((prev) => ({
            ...prev,
            updatedAt: Date.now(),
            layers: prev.layers.map((l) =>
              l.id === id ? ({ ...l, ...patch } as CanvasLayer) : l
            ),
          }));
        }
      }
    },
    [project]
  );

  const handleUpdateBackground = useCallback(
    (patch: Partial<BackgroundConfig>, commit = true) => {
      if (!commit) {
        if (!pendingSnapshotRef.current) {
          pendingSnapshotRef.current = clone(project);
        }
        if (Object.keys(patch).length === 0) return;
        setProject((prev) => ({
          ...prev,
          updatedAt: Date.now(),
          background: { ...prev.background, ...patch },
        }));
      } else {
        const snap = pendingSnapshotRef.current;
        pendingSnapshotRef.current = null;
        if (snap) {
          setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), snap]);
          setFuture([]);
        } else if (Object.keys(patch).length > 0) {
          setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), clone(project)]);
          setFuture([]);
        }
        if (Object.keys(patch).length > 0) {
          setProject((prev) => ({
            ...prev,
            updatedAt: Date.now(),
            background: { ...prev.background, ...patch },
          }));
        }
      }
    },
    [project]
  );

  const handleDeleteLayer = useCallback(
    (id: string) => {
      commitProject((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        layers: prev.layers.filter((l) => l.id !== id),
      }));
      setSelectedId((cur) => (cur === id ? null : cur));
    },
    [commitProject]
  );

  const handleDuplicateLayer = useCallback(
    (id: string) => {
      const existing = project.layers.find((l) => l.id === id);
      if (!existing) return;
      const copy: CanvasLayer = {
        ...clone(existing),
        id: createId(existing.type === 'text' ? 'txt' : existing.type === 'image' ? 'img' : 'stk'),
        name: `${existing.name} Copy`,
        x: Math.min(1220, existing.x + 28),
        y: Math.min(680, existing.y + 28),
        locked: false,
      };
      commitProject((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        layers: [...prev.layers, copy],
      }));
      setSelectedId(copy.id);
    },
    [project.layers, commitProject]
  );

  const handleMoveLayerOrder = useCallback(
    (id: string, dir: 'up' | 'down') => {
      commitProject((prev) => {
        const idx = prev.layers.findIndex((l) => l.id === id);
        if (idx === -1) return prev;
        const targetIdx = dir === 'up' ? idx + 1 : idx - 1;
        if (targetIdx < 0 || targetIdx >= prev.layers.length) return prev;
        const next = [...prev.layers];
        const [item] = next.splice(idx, 1);
        next.splice(targetIdx, 0, item);
        return { ...prev, updatedAt: Date.now(), layers: next };
      });
    },
    [commitProject]
  );

  const handleSaveToProjects = useCallback(() => {
    const preview = renderPreviewDataUrl(project, 320);
    const updated = upsertSavedProject(project, preview);
    setSavedProjects(updated);
    showToast('Saved to My Projects');
  }, [project, showToast]);

  const handleAddText = (kind: 'heading' | 'subtitle' | 'badge' | 'outline' | 'neon') => {
    const base: TextLayer = {
      id: createId('txt'),
      type: 'text',
      name:
        kind === 'heading'
          ? 'Headline'
          : kind === 'subtitle'
          ? 'Subtitle'
          : kind === 'badge'
          ? 'Highlight Tag'
          : kind === 'outline'
          ? 'Bold Impact'
          : 'Neon Glow',
      x: 640,
      y: kind === 'subtitle' ? 460 : 340,
      width: 560,
      height: 120,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      text:
        kind === 'heading'
          ? 'YOUR HEADLINE'
          : kind === 'subtitle'
          ? 'Clear & catchy subtitle text'
          : kind === 'badge'
          ? 'MUST WATCH'
          : kind === 'outline'
          ? 'EPIC RESULT!'
          : 'NEXT LEVEL',
      fontFamily:
        kind === 'subtitle'
          ? '"Poppins", Arial, sans-serif'
          : kind === 'neon'
          ? '"Bangers", Impact, sans-serif'
          : kind === 'badge'
          ? '"Montserrat", Arial, sans-serif'
          : '"Anton", Impact, sans-serif',
      fontSize: kind === 'subtitle' ? 44 : kind === 'badge' ? 42 : 124,
      fontWeight: kind === 'subtitle' ? 700 : 900,
      italic: false,
      align: 'center',
      color:
        kind === 'outline'
          ? '#FACC15'
          : kind === 'neon'
          ? '#22D3EE'
          : '#FFFFFF',
      letterSpacing: kind === 'badge' ? 2 : 0,
      lineHeight: 0.98,
      bgEnabled: kind === 'badge',
      bgColor: '#E11D48',
      bgOpacity: 1,
      bgPaddingX: 28,
      bgPaddingY: 12,
      bgRadius: 10,
      strokeEnabled: kind === 'outline' || kind === 'neon',
      strokeColor: '#000000',
      strokeWidth: kind === 'outline' ? 12 : 8,
      shadowEnabled: kind !== 'badge',
      shadowColor: kind === 'neon' ? '#A855F7' : 'rgba(0,0,0,0.65)',
      shadowBlur: kind === 'neon' ? 28 : 16,
      shadowOffsetX: 0,
      shadowOffsetY: kind === 'neon' ? 0 : 8,
    };
    commitProject((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      layers: [...prev.layers, base],
    }));
    setSelectedId(base.id);
    if (window.innerWidth < 768) setDrawerOpen(false);
  };

  const handleAddSticker = (stickerId: string) => {
    const def = STICKER_MAP.get(stickerId);
    if (!def) return;
    const layer: StickerLayer = {
      id: createId('stk'),
      type: 'sticker',
      name: def.name,
      stickerId: def.id,
      x: 640,
      y: 360,
      width: def.defaultWidth,
      height: def.defaultHeight,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      primaryColor: def.defaultPrimary,
      secondaryColor: def.defaultSecondary,
      label: def.defaultLabel,
      strokeEnabled: false,
      strokeColor: '#000000',
      strokeWidth: 6,
      shadowEnabled: def.category !== 'shapes',
      shadowColor: 'rgba(0,0,0,0.5)',
      shadowBlur: 16,
      shadowOffsetX: 0,
      shadowOffsetY: 6,
    };
    commitProject((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      layers: [...prev.layers, layer],
    }));
    setSelectedId(layer.id);
    if (window.innerWidth < 768) setDrawerOpen(false);
  };

  const handleAddUploadToCanvas = (asset: UploadedAsset) => {
    const maxW = 460;
    const maxH = 420;
    const scale = Math.min(maxW / Math.max(1, asset.width), maxH / Math.max(1, asset.height), 1);
    const layer: ImageLayer = {
      id: createId('img'),
      type: 'image',
      name: asset.name,
      x: 640,
      y: 360,
      width: Math.max(80, Math.round(asset.width * scale)),
      height: Math.max(80, Math.round(asset.height * scale)),
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      src: asset.src,
      originalSrc: asset.src,
      shape: 'rect',
      cornerRadius: 20,
      borderEnabled: false,
      borderColor: '#FFFFFF',
      borderWidth: 6,
      shadowEnabled: true,
      shadowColor: 'rgba(0,0,0,0.55)',
      shadowBlur: 22,
      shadowOffsetX: 0,
      shadowOffsetY: 10,
      brightness: 100,
      contrast: 100,
      saturation: 100,
      blur: 0,
    };
    commitProject((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      layers: [...prev.layers, layer],
    }));
    setSelectedId(layer.id);
    if (window.innerWidth < 768) setDrawerOpen(false);
  };

  const handleUploadFiles = (files: FileList, target: 'layer' | 'background') => {
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        const src = String(reader.result || '');
        const img = new Image();
        img.onload = () => {
          if (target === 'background') {
            handleUpdateBackground({ mode: 'image', imageSrc: src }, true);
            showToast('Background image updated');
            return;
          }
          const asset: UploadedAsset = {
            id: createId('asset'),
            name: file.name.replace(/\.[^.]+$/, ''),
            src,
            width: img.naturalWidth,
            height: img.naturalHeight,
            addedAt: Date.now(),
          };
          setUploads((prev) => [asset, ...prev]);
          handleAddUploadToCanvas(asset);
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleApplyTemplate = (tpl: TemplateDef) => {
    const fresh = instantiateTemplate(tpl);
    commitProject(() => fresh);
    setSelectedId(null);
    showToast(`Applied "${tpl.name}"`);
    if (window.innerWidth < 768) setDrawerOpen(false);
  };

  const handleApplyPreset = (preset: PresetDef) => {
    commitProject((prev) => {
      const nextLayers = prev.layers.map((layer) => {
        if (layer.type !== 'text') return layer;
        const isHeading = layer.fontSize >= 60;
        if (isHeading) {
          return {
            ...layer,
            fontFamily: preset.headingStyle.fontFamily,
            color: preset.headingStyle.color,
            strokeEnabled: preset.headingStyle.strokeEnabled,
            strokeColor: preset.headingStyle.strokeColor,
            strokeWidth: preset.headingStyle.strokeWidth,
            shadowEnabled: preset.headingStyle.shadowEnabled,
            shadowColor: preset.headingStyle.shadowColor,
            shadowBlur: preset.headingStyle.shadowBlur,
            shadowOffsetX: preset.headingStyle.shadowOffsetX,
            shadowOffsetY: preset.headingStyle.shadowOffsetY,
            bgEnabled: preset.headingStyle.bgEnabled,
            bgColor: preset.headingStyle.bgColor,
          };
        }
        return {
          ...layer,
          fontFamily: preset.subtitleStyle.fontFamily,
          color: preset.subtitleStyle.color,
          bgEnabled: preset.subtitleStyle.bgEnabled,
          bgColor: preset.subtitleStyle.bgColor,
          strokeEnabled: preset.subtitleStyle.strokeEnabled,
          strokeColor: preset.subtitleStyle.strokeColor,
          strokeWidth: preset.subtitleStyle.strokeWidth,
        };
      });
      return {
        ...prev,
        updatedAt: Date.now(),
        background: { ...prev.background, ...preset.background },
        layers: nextLayers,
      };
    });
    showToast(`Applied ${preset.name} preset`);
  };

  const handleImportJsonFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = parseProjectJson(String(reader.result || ''));
        commitProject(() => imported);
        setSelectedId(null);
        showToast(`Opened "${imported.name}"`);
      } catch {
        showToast('Could not read project JSON file');
      }
    };
    reader.readAsText(file);
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleResetDesign = () => {
    commitProject(() => createBlankProject('Untitled Thumbnail'));
    setSelectedId(null);
    showToast('Canvas reset');
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (showExport) setShowExport(false);
        else if (showProjects) setShowProjects(false);
        else if (showShortcuts) setShowShortcuts(false);
        else if (eraserLayer) setEraserLayer(null);
        else if (cropLayer) setCropLayer(null);
        else if (showMobileInspector) setShowMobileInspector(false);
        else setSelectedId(null);
        return;
      }

      if (inInput) return;

      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((mod && e.key.toLowerCase() === 'y') || (mod && e.shiftKey && e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        handleRedo();
      } else if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveToProjects();
      } else if (mod && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault();
        handleDuplicateLayer(selectedId);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        handleDeleteLayer(selectedId);
      } else if (e.key === '?') {
        setShowShortcuts((s) => !s);
      } else if (selectedId && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        const layer = project.layers.find((l) => l.id === selectedId);
        if (!layer || layer.locked) return;
        e.preventDefault();
        const step = e.shiftKey ? 12 : 2;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        handleUpdateLayer(selectedId, { x: layer.x + dx, y: layer.y + dy }, true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    selectedId,
    project.layers,
    showExport,
    showProjects,
    showShortcuts,
    eraserLayer,
    cropLayer,
    showMobileInspector,
    handleUndo,
    handleRedo,
    handleSaveToProjects,
    handleDuplicateLayer,
    handleDeleteLayer,
    handleUpdateLayer,
  ]);

  const selectedLayer = project.layers.find((l) => l.id === selectedId) || null;

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-100 dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100">
      <TopBar
        projectName={project.name}
        onRenameProject={(name) => setProject((prev) => ({ ...prev, name, updatedAt: Date.now() }))}
        canUndo={history.length > 0}
        canRedo={future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onReset={handleResetDesign}
        zoom={zoom}
        onZoomChange={setZoom}
        onFitZoom={() => fitZoomFnRef.current?.()}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onSaveProject={handleSaveToProjects}
        onOpenProjects={() => setShowProjects(true)}
        onOpenShortcuts={() => setShowShortcuts(true)}
        onOpenExport={() => setShowExport(true)}
        savedCount={savedProjects.length}
      />

      <main className="flex-1 min-h-0 flex relative pb-14 md:pb-0">
        <LeftSidebar
          activeTab={activeTab}
          onTabChange={(tab) => {
            if (activeTab === tab && drawerOpen) {
              setDrawerOpen(false);
            } else {
              setActiveTab(tab);
              setDrawerOpen(true);
            }
          }}
          drawerOpen={drawerOpen}
          onCloseDrawer={() => setDrawerOpen(false)}
          background={project.background}
          onUpdateBackground={handleUpdateBackground}
          layers={project.layers}
          selectedId={selectedId}
          onSelectLayer={setSelectedId}
          onMoveLayerOrder={handleMoveLayerOrder}
          onUpdateLayer={handleUpdateLayer}
          onDeleteLayer={handleDeleteLayer}
          onApplyTemplate={handleApplyTemplate}
          onApplyPreset={handleApplyPreset}
          onAddText={handleAddText}
          onAddSticker={handleAddSticker}
          uploads={uploads}
          onUploadFiles={handleUploadFiles}
          onAddUploadToCanvas={handleAddUploadToCanvas}
          onDeleteUpload={(id) => setUploads((prev) => prev.filter((a) => a.id !== id))}
          fontsReady={fontsReady}
        />

        <CanvasStage
          project={project}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onUpdateLayer={handleUpdateLayer}
          onDeleteLayer={handleDeleteLayer}
          onDuplicateLayer={handleDuplicateLayer}
          onMoveLayerOrder={handleMoveLayerOrder}
          zoom={zoom}
          onZoomChange={setZoom}
          onFitZoomReady={(fn) => {
            fitZoomFnRef.current = fn;
          }}
          showSafeZone={showSafeZone}
          showGrid={showGrid}
          snapEnabled={snapEnabled}
          canUndo={history.length > 0}
          canRedo={future.length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
          fontsReady={fontsReady}
        />

        <InspectorPanel
          selectedLayer={selectedLayer}
          onUpdateLayer={handleUpdateLayer}
          onDuplicateLayer={handleDuplicateLayer}
          onDeleteLayer={handleDeleteLayer}
          onOpenEraser={(layer) => setEraserLayer(layer)}
          onOpenCrop={(layer) => setCropLayer(layer)}
          showGrid={showGrid}
          onToggleGrid={() => setShowGrid((g) => !g)}
          showSafeZone={showSafeZone}
          onToggleSafeZone={() => setShowSafeZone((s) => !s)}
          snapEnabled={snapEnabled}
          onToggleSnap={() => setSnapEnabled((s) => !s)}
          onOpenBackgroundTab={() => {
            setActiveTab('background');
            setDrawerOpen(true);
          }}
        />

        {/* Mobile/Tablet floating inspector trigger when a layer is selected */}
        {selectedLayer && (
          <button
            type="button"
            onClick={() => setShowMobileInspector(true)}
            className="lg:hidden fixed right-4 bottom-20 z-30 h-10 px-3.5 rounded-full bg-rose-600 text-white text-xs font-semibold shadow-lg flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Edit
          </button>
        )}
      </main>

      {/* Mobile Inspector Drawer */}
      {showMobileInspector && selectedLayer && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 flex items-end">
          <div className="w-full max-h-[68vh] bg-white dark:bg-slate-950 rounded-t-2xl border-t border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-semibold">Edit {selectedLayer.name}</span>
              <button
                type="button"
                onClick={() => setShowMobileInspector(false)}
                className="w-7 h-7 flex items-center justify-center rounded-md text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto studio-scroll space-y-4">
              {selectedLayer.type === 'text' && (
                <>
                  <textarea
                    rows={2}
                    value={selectedLayer.text}
                    onChange={(e) =>
                      handleUpdateLayer(selectedLayer.id, { text: e.target.value }, true)
                    }
                    className="w-full p-2 text-xs rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                  />
                  <select
                    value={selectedLayer.fontFamily}
                    onChange={(e) =>
                      handleUpdateLayer(selectedLayer.id, { fontFamily: e.target.value }, true)
                    }
                    className="w-full h-9 px-2 text-xs rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                  >
                    {THUMBNAIL_FONTS.map((f) => (
                      <option key={f.label} value={f.family}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_SWATCHES.slice(0, 8).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleUpdateLayer(selectedLayer.id, { color: c }, true)}
                        className="w-7 h-7 rounded border border-slate-300 dark:border-slate-700"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <label className="block space-y-1 text-xs">
                    <span>Size: {selectedLayer.fontSize}px</span>
                    <input
                      type="range"
                      min={18}
                      max={240}
                      value={selectedLayer.fontSize}
                      onChange={(e) =>
                        handleUpdateLayer(selectedLayer.id, { fontSize: Number(e.target.value) }, true)
                      }
                      className="w-full studio-range"
                    />
                  </label>
                </>
              )}
              {selectedLayer.type === 'image' && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileInspector(false);
                      setEraserLayer(selectedLayer);
                    }}
                    className="py-2.5 rounded-lg bg-rose-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Eraser className="w-3.5 h-3.5" /> Erase BG
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileInspector(false);
                      setCropLayer(selectedLayer);
                    }}
                    className="py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Crop className="w-3.5 h-3.5" /> Crop
                  </button>
                </div>
              )}
              {selectedLayer.type === 'sticker' && (
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_SWATCHES.slice(0, 10).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => handleUpdateLayer(selectedLayer.id, { primaryColor: c }, true)}
                      className="w-7 h-7 rounded border border-slate-300 dark:border-slate-700"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {eraserLayer && (
        <EraserModal
          layer={eraserLayer}
          onApply={(newSrc) => {
            handleUpdateLayer(eraserLayer.id, { src: newSrc }, true);
            setEraserLayer(null);
            showToast('Background erased');
          }}
          onClose={() => setEraserLayer(null)}
        />
      )}

      {cropLayer && (
        <CropModal
          layer={cropLayer}
          onApply={(newSrc, w, h, shape: ImageShape) => {
            handleUpdateLayer(cropLayer.id, { src: newSrc, width: w, height: h, shape }, true);
            setCropLayer(null);
            showToast('Image cropped');
          }}
          onClose={() => setCropLayer(null)}
        />
      )}

      {showExport && (
        <ExportModal
          project={project}
          onImportJsonFile={handleImportJsonFile}
          onClose={() => setShowExport(false)}
        />
      )}

      {showProjects && (
        <ProjectsModal
          entries={savedProjects}
          activeProjectId={project.id}
          onLoadProject={(entry) => {
            commitProject(() => clone(entry.project));
            setSelectedId(null);
            showToast(`Loaded "${entry.project.name}"`);
          }}
          onDuplicateProject={(entry) => {
            const copyProj: ThumbnailProject = {
              ...clone(entry.project),
              id: createId('proj'),
              name: `${entry.project.name} (Copy)`,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            };
            const updated = upsertSavedProject(copyProj, entry.previewDataUrl);
            setSavedProjects(updated);
            showToast('Project duplicated');
          }}
          onDeleteProject={(id) => {
            const updated = deleteSavedProject(id);
            setSavedProjects(updated);
            showToast('Project deleted');
          }}
          onNewBlank={() => {
            commitProject(() => createBlankProject('Untitled Thumbnail'));
            setSelectedId(null);
          }}
          onLoadDemo={() => {
            commitProject(() => createDemoProject());
            setSelectedId(null);
            showToast('Sample demo loaded');
          }}
          onImportJsonFile={handleImportJsonFile}
          onClose={() => setShowProjects(false)}
        />
      )}

      {showShortcuts && <ShortcutsModal onClose={() => setShowShortcuts(false)} />}

      {/* Subtle transient toast notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-16 md:bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium shadow-xl pointer-events-none"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
