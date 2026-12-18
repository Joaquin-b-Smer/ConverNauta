import React from 'react';
import {
  Archive,
  FolderPlus,
  Loader2,
  Play,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  ConversionOptions,
  Language,
  MediaCategory,
  MediaQueueItem,
  OutputFormat,
} from '../types/media';
import { Translations } from '../i18n/translations';
import { getFormatsForCategory } from '../lib/formats';
import { ConversionCard } from './ConversionCard';
import { SupportInlineHint } from './SupportPrompt';

interface ConversionStudioProps {
  items: MediaQueueItem[];
  lang: Language;
  t: Translations;
  autoPilot: boolean;
  onToggleAutoPilot: () => void;
  isBatchRunning: boolean;
  onAddMore: () => void;
  onConvertAll: () => void;
  onDownloadZip: () => void;
  onClearAll: () => void;
  onBulkSetFormat: (category: MediaCategory, format: OutputFormat) => void;
  onUpdateOptions: (id: string, patch: Partial<ConversionOptions>) => void;
  onConvertOne: (id: string) => void;
  onRemoveOne: (id: string) => void;
  onCompare: (item: MediaQueueItem) => void;
}

export const ConversionStudio: React.FC<ConversionStudioProps> = ({
  items,
  lang,
  t,
  autoPilot,
  onToggleAutoPilot,
  isBatchRunning,
  onAddMore,
  onConvertAll,
  onDownloadZip,
  onClearAll,
  onBulkSetFormat,
  onUpdateOptions,
  onConvertOne,
  onRemoveOne,
  onCompare,
}) => {
  if (items.length === 0) return null;

  const completedCount = items.filter((i) => i.status === 'done').length;
  const convertibleCount = items.filter(
    (i) => i.detection.category !== 'unknown' && i.status !== 'converting'
  ).length;

  // Determine categories that have >= 2 items to offer one-click bulk format selector
  const countsByCategory: Record<MediaCategory, number> = {
    image: 0,
    video: 0,
    audio: 0,
    unknown: 0,
  };
  for (const item of items) {
    countsByCategory[item.detection.category] += 1;
  }

  const bulkCategories = (['image', 'video', 'audio'] as MediaCategory[]).filter(
    (cat) => countsByCategory[cat] >= 2
  );

  return (
    <section
      id="studio"
      className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-[#FACC15]/30 bg-card/60 p-4 shadow-xl shadow-[#FACC15]/[0.04] backdrop-blur-sm sm:p-6">
        {/* Studio Header */}
        <div className="flex flex-col gap-4 border-b border-border/80 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
                {t.studioTitle}
              </h2>
              <span className="inline-flex items-center rounded-full bg-[#FACC15] px-2.5 py-0.5 text-xs font-extrabold text-[#0A0A0A]">
                {items.length}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
              {t.studioSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Auto-Pilot Toggle */}
            <button
              type="button"
              onClick={onToggleAutoPilot}
              title={t.autoPilotTip}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                autoPilot
                  ? 'border-[#FACC15] bg-[#FACC15]/15 text-[#A16207] dark:text-[#FACC15]'
                  : 'border-border bg-background text-muted-foreground hover:border-[#FACC15]/50 hover:text-foreground'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              <span>{t.autoPilotLabel}</span>
              <span
                className={`ml-0.5 inline-block h-2 w-2 rounded-full ${
                  autoPilot ? 'bg-emerald-500' : 'bg-muted-foreground/40'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={onAddMore}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-[#FACC15]/60 hover:bg-secondary/60"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              {t.addMoreFiles}
            </button>

            {completedCount >= 1 && (
              <button
                type="button"
                onClick={onDownloadZip}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3.5 py-2 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-400"
              >
                <Archive className="h-3.5 w-3.5" />
                {t.downloadZip} ({completedCount})
              </button>
            )}

            {convertibleCount > 0 && (
              <button
                type="button"
                disabled={isBatchRunning}
                onClick={onConvertAll}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-4 py-2 text-xs font-extrabold text-[#0A0A0A] shadow-md shadow-[#FACC15]/20 transition-all hover:opacity-95 disabled:opacity-60"
              >
                {isBatchRunning ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
                {isBatchRunning ? t.convertingAll : `${t.convertAll} (${items.length})`}
              </button>
            )}

            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.clearAll}</span>
            </button>
          </div>
        </div>

        {/* Bulk Format Bar when 2+ files share a category */}
        {bulkCategories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-3 rounded-xl border border-border/70 bg-background/60 px-3.5 py-2.5">
            {bulkCategories.map((cat) => {
              const label =
                cat === 'image'
                  ? t.categoriesImages
                  : cat === 'video'
                    ? t.categoriesVideo
                    : t.categoriesAudio;
              return (
                <div key={cat} className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-muted-foreground">
                    {t.bulkApplyLabel} {label} ({countsByCategory[cat]}):
                  </span>
                  {getFormatsForCategory(cat).map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => onBulkSetFormat(cat, fmt.id)}
                      className="rounded-lg border border-border bg-card px-2 py-0.5 text-[11px] font-bold text-foreground transition-colors hover:border-[#FACC15] hover:bg-[#FACC15] hover:text-[#0A0A0A]"
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {/* Queue Cards */}
        {(isBatchRunning || items.some((i) => i.status === 'converting')) && (
          <div className="mt-3 rounded-xl border border-[#FACC15]/25 bg-[#FACC15]/[0.06] px-3 py-2">
            <SupportInlineHint
              lang={lang}
              appName="ConverNauta"
              className="w-full"
              messageEs="Convirtiendo 100% local en tu navegador, gratis. Si te sirve,"
              messageEn="Converting 100% locally in your browser for free. If it helps,"
            />
          </div>
        )}

        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <ConversionCard
              key={item.id}
              item={item}
              lang={lang}
              t={t}
              onUpdateOptions={onUpdateOptions}
              onConvert={onConvertOne}
              onRemove={onRemoveOne}
              onCompare={onCompare}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
