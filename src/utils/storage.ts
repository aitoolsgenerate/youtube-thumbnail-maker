import type { SavedProjectEntry, ThumbnailProject, UploadedAsset } from '../types';

const PROJECTS_KEY = 'ytm_saved_projects_v1';
const DRAFT_KEY = 'ytm_current_draft_v1';
const THEME_KEY = 'ytm_theme_mode_v1';
const UPLOADS_KEY = 'ytm_uploaded_assets_v1';

export function loadSavedProjects(): SavedProjectEntry[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProjectsList(entries: SavedProjectEntry[]): boolean {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(entries));
    return true;
  } catch {
    // Quota exceeded — trim oldest preview thumbnails gracefully
    try {
      const trimmed = entries.map((entry, idx) =>
        idx >= 12 ? { ...entry, previewDataUrl: '' } : entry
      );
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(trimmed));
      return true;
    } catch {
      return false;
    }
  }
}

export function upsertSavedProject(
  project: ThumbnailProject,
  previewDataUrl: string
): SavedProjectEntry[] {
  const existing = loadSavedProjects();
  const entry: SavedProjectEntry = {
    project: { ...project, updatedAt: Date.now() },
    previewDataUrl,
  };
  const idx = existing.findIndex((item) => item.project.id === project.id);
  const next =
    idx >= 0
      ? [entry, ...existing.filter((_, i) => i !== idx)]
      : [entry, ...existing];
  saveProjectsList(next);
  return next;
}

export function deleteSavedProject(id: string): SavedProjectEntry[] {
  const next = loadSavedProjects().filter((item) => item.project.id !== id);
  saveProjectsList(next);
  return next;
}

export function saveDraft(project: ThumbnailProject): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(project));
  } catch {
    // Ignore storage quota warnings on large inline image drafts
  }
}

export function loadDraft(): ThumbnailProject | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ThumbnailProject;
    if (!parsed || !parsed.background || !Array.isArray(parsed.layers)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function loadThemePreference(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

export function saveThemePreference(mode: 'dark' | 'light'): void {
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    // ignore
  }
}

export function loadUploadedAssets(): UploadedAsset[] {
  try {
    const raw = localStorage.getItem(UPLOADS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUploadedAssets(assets: UploadedAsset[]): void {
  try {
    localStorage.setItem(UPLOADS_KEY, JSON.stringify(assets.slice(0, 20)));
  } catch {
    // Storage full
  }
}

export function exportProjectJson(project: ThumbnailProject): void {
  const payload = JSON.stringify(
    {
      format: 'youtube-thumbnail-maker-project',
      version: 1,
      project,
    },
    null,
    2
  );
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName =
    project.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'thumbnail-project';
  link.href = url;
  link.download = `${safeName}.ytm.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseProjectJson(text: string): ThumbnailProject {
  const parsed = JSON.parse(text);
  const candidate = parsed?.project ?? parsed;
  if (
    !candidate ||
    typeof candidate !== 'object' ||
    !candidate.background ||
    !Array.isArray(candidate.layers)
  ) {
    throw new Error('Invalid project file format.');
  }
  return {
    id: typeof candidate.id === 'string' ? candidate.id : `proj_${Date.now()}`,
    name: typeof candidate.name === 'string' ? candidate.name : 'Imported Thumbnail',
    category: typeof candidate.category === 'string' ? candidate.category : undefined,
    createdAt: typeof candidate.createdAt === 'number' ? candidate.createdAt : Date.now(),
    updatedAt: Date.now(),
    background: candidate.background,
    layers: candidate.layers,
  };
}
