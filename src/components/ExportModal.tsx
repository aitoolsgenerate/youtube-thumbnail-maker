import { Download, FileJson, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ThumbnailProject } from '../types';
import { exportProjectDataUrl } from '../utils/canvasRenderer';
import { exportProjectJson } from '../utils/storage';

interface ExportModalProps {
  project: ThumbnailProject;
  onImportJsonFile: (file: File) => void;
  onClose: () => void;
}

export function ExportModal({ project, onImportJsonFile, onClose }: ExportModalProps) {
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [quality, setQuality] = useState(92);
  const [filename, setFilename] = useState(
    project.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'youtube-thumbnail'
  );
  const [previewUrl, setPreviewUrl] = useState('');
  const [estSizeKb, setEstSizeKb] = useState<number | null>(null);
  const [downloading, setDownloading] = useState(false);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    exportProjectDataUrl(project, format, quality / 100, 1).then((url) => {
      if (!active) return;
      setPreviewUrl(url);
      const base64Len = url.length - url.indexOf(',') - 1;
      setEstSizeKb(Math.round((base64Len * 3) / 4 / 1024));
    });
    return () => {
      active = false;
    };
  }, [project, format, quality]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const url = await exportProjectDataUrl(project, format, quality / 100, 1);
      const a = document.createElement('a');
      a.href = url;
      const ext = format === 'png' ? 'png' : 'jpg';
      a.download = `${filename || 'youtube-thumbnail'}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Download Thumbnail
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              High-quality 1280 × 720 px export · Zero watermark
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

        <div className="p-5 overflow-y-auto studio-scroll space-y-4">
          <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 checkerboard aspect-video">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Export preview"
                className="w-full h-full object-contain block"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                Rendering preview...
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                File Name
              </span>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-rose-500"
              />
            </label>

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Format
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setFormat('png')}
                  className={`h-9 rounded-lg border text-xs font-semibold transition-colors ${
                    format === 'png'
                      ? 'border-rose-500 bg-rose-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  PNG
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('jpeg')}
                  className={`h-9 rounded-lg border text-xs font-semibold transition-colors ${
                    format === 'jpeg'
                      ? 'border-rose-500 bg-rose-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  JPG
                </button>
              </div>
            </div>
          </div>

          {format === 'jpeg' && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-600 dark:text-slate-400">JPEG Quality</span>
                <span className="font-mono-num text-slate-800 dark:text-slate-200">
                  {quality}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full studio-range"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
            <span className="font-mono-num">
              Resolution: 1280 × 720 px
              {estSizeKb !== null && ` · Est. ${estSizeKb > 1024 ? `${(estSizeKb / 1024).toFixed(2)} MB` : `${estSizeKb} KB`}`}
            </span>
            <span>YouTube limit: 2 MB</span>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportProjectJson(project)}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5"
            >
              <FileJson className="w-3.5 h-3.5" /> Save JSON
            </button>
            <input
              ref={jsonInputRef}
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
              onClick={() => jsonInputRef.current?.click()}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" /> Open JSON
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="ml-auto h-9 px-5 rounded-lg bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              {downloading ? 'Exporting...' : `Download ${format.toUpperCase()}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
