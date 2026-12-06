import React, { useState } from 'react';
import { ArrowRight, Download, SlidersHorizontal, X } from 'lucide-react';
import { MediaQueueItem } from '../types/media';
import { Translations } from '../i18n/translations';
import { formatBytes } from '../lib/formats';
import { triggerDownload } from '../lib/converter';

interface CompareModalProps {
  item: MediaQueueItem | null;
  onClose: () => void;
  t: Translations;
}

export const CompareModal: React.FC<CompareModalProps> = ({ item, onClose, t }) => {
  const [sliderPos, setSliderPos] = useState(50);

  if (!item || !item.result || !item.metadata.previewUrl) return null;

  const origSize = item.file.size;
  const newSize = item.result.size;
  const diffPct = origSize > 0 ? Math.round(((origSize - newSize) / origSize) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.compareModalTitle}
        className="w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FACC15]/15 text-[#CA8A04] dark:text-[#FACC15]">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-foreground">{t.compareModalTitle}</h3>
              <p className="text-xs text-muted-foreground">{t.compareHint}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label={t.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Interactive Split Slider */}
        <div className="relative mx-auto flex h-[52vh] max-h-[520px] w-full select-none items-center justify-center overflow-hidden bg-zinc-950/90">
          {/* Converted (Right / Full background) */}
          <img
            src={item.result.url}
            alt={t.afterLabel}
            className="h-full w-full object-contain"
            draggable={false}
          />

          {/* Original (Left clipped) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          >
            <img
              src={item.metadata.previewUrl}
              alt={t.beforeLabel}
              className="h-full w-full object-contain"
              draggable={false}
            />
          </div>

          {/* Vertical Divider Line */}
          <div
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#FACC15] shadow-[0_0_12px_rgba(250,204,21,0.9)]"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#0A0A0A] bg-[#FACC15] text-[#0A0A0A] shadow-lg">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
          </div>

          {/* Labels */}
          <span className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            {t.beforeLabel}: {item.detection.detectedFormat} • {formatBytes(origSize)}
          </span>
          <span className="pointer-events-none absolute right-3 top-3 rounded-lg bg-[#FACC15] px-2.5 py-1 text-xs font-bold text-[#0A0A0A] shadow-md">
            {t.afterLabel}: {item.options.targetFormat.toUpperCase()} • {formatBytes(newSize)}
          </span>

          {/* Transparent full-area range input for mouse + touch */}
          <input
            type="range"
            min={0}
            max={100}
            value={sliderPos}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            aria-label="Compare slider"
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>

        {/* Footer summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-secondary/30 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-muted-foreground">{formatBytes(origSize)}</span>
            <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="font-bold text-foreground">{formatBytes(newSize)}</span>
            {diffPct !== 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  diffPct > 0
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                }`}
              >
                {diffPct > 0 ? `-${diffPct}% ${t.savedText}` : `+${Math.abs(diffPct)}% ${t.largerText}`}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              {t.close}
            </button>
            <button
              type="button"
              onClick={() => triggerDownload(item.result!.url, item.result!.filename)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-4 py-2 text-xs font-bold text-[#0A0A0A] shadow-sm shadow-[#FACC15]/25 transition-opacity hover:opacity-95"
            >
              <Download className="h-3.5 w-3.5" />
              {t.downloadBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
