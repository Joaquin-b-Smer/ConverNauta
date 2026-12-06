import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  Music,
  RefreshCw,
  Scissors,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ConversionOptions,
  Language,
  MediaQueueItem,
  OutputFormat,
} from '../types/media';
import { Translations } from '../i18n/translations';
import {
  formatBytes,
  formatDuration,
  getFormatMeta,
  getFormatsForCategory,
  getPresetsForCategory,
} from '../lib/formats';
import { triggerDownload } from '../lib/converter';

interface ConversionCardProps {
  item: MediaQueueItem;
  lang: Language;
  t: Translations;
  onUpdateOptions: (id: string, patch: Partial<ConversionOptions>) => void;
  onConvert: (id: string) => void;
  onRemove: (id: string) => void;
  onCompare: (item: MediaQueueItem) => void;
}

export const ConversionCard: React.FC<ConversionCardProps> = ({
  item,
  lang,
  t,
  onUpdateOptions,
  onConvert,
  onRemove,
  onCompare,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const { detection, metadata, options, status, progress, result, error, statusNote } = item;
  const formats = getFormatsForCategory(detection.category);
  const presets = getPresetsForCategory(detection.category);
  const targetMeta = getFormatMeta(options.targetFormat);

  const isAudioOutput = targetMeta.group === 'audio';
  const isGifOutput = options.targetFormat === 'gif' && detection.category === 'video';
  const isVideoOutput = detection.category === 'video' && targetMeta.group === 'video';

  const categoryLabel =
    detection.category === 'image'
      ? t.categoryImage
      : detection.category === 'video'
        ? t.categoryVideo
        : detection.category === 'audio'
          ? t.categoryAudio
          : t.categoryUnknown;

  const detectedByLabel =
    detection.detectedBy === 'magic-bytes'
      ? t.detectedByMagic
      : detection.detectedBy === 'mime'
        ? t.detectedByMime
        : t.detectedByExt;

  const diffPct =
    result && item.file.size > 0
      ? Math.round(((item.file.size - result.size) / item.file.size) * 100)
      : 0;

  const canCompare =
    status === 'done' &&
    result &&
    detection.category === 'image' &&
    targetMeta.group === 'image' &&
    options.targetFormat !== 'ico' &&
    Boolean(metadata.previewUrl);

  return (
    <div className="rounded-2xl border border-border bg-card p-4 transition-all duration-200 hover:border-[#FACC15]/45 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {/* Preview Thumbnail / Media Badge */}
        <div className="relative flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary/50 lg:h-28 lg:w-32">
          {detection.category === 'image' && metadata.previewUrl ? (
            <img
              src={metadata.previewUrl}
              alt={item.file.name}
              className="h-full w-full object-contain p-1.5"
            />
          ) : detection.category === 'video' && metadata.previewUrl ? (
            <video
              src={metadata.previewUrl}
              muted
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-[#CA8A04] dark:text-[#FACC15]">
              {detection.category === 'audio' ? (
                <Music className="h-8 w-8" />
              ) : detection.category === 'video' ? (
                <Film className="h-8 w-8" />
              ) : (
                <ImageIcon className="h-8 w-8" />
              )}
              <span className="text-[11px] font-bold uppercase tracking-wider">
                {detection.detectedFormat}
              </span>
            </div>
          )}

          <span className="absolute left-2 top-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#FACC15] backdrop-blur-sm">
            {categoryLabel}
          </span>
        </div>

        {/* Main Content & Controls */}
        <div className="min-w-0 flex-1 space-y-3.5">
          {/* Top Row: Filename + Inspector Chips + Remove */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h4 className="truncate text-sm font-bold text-foreground sm:text-base" title={item.file.name}>
                {item.file.name}
              </h4>

              {/* Media Inspector Chips */}
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="h-3 w-3" />
                  {detection.detectedFormat} • {detectedByLabel}
                </span>

                <span className="rounded-md bg-secondary/80 px-2 py-0.5 font-medium text-muted-foreground">
                  {formatBytes(item.file.size)}
                </span>

                {metadata.width && metadata.height && (
                  <span className="rounded-md bg-secondary/80 px-2 py-0.5 font-medium text-muted-foreground">
                    {metadata.width}×{metadata.height}px
                  </span>
                )}

                {metadata.duration !== undefined && (
                  <span className="rounded-md bg-secondary/80 px-2 py-0.5 font-medium text-muted-foreground">
                    {formatDuration(metadata.duration)}
                  </span>
                )}

                {detection.extensionMismatch && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="h-3 w-3" />
                    {t.extMismatchWarning}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onRemove(item.id)}
              title={t.removeBtn}
              aria-label={t.removeBtn}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          {/* Large local video friendly tip (>150 MB) */}
          {detection.category === 'video' && item.file.size > 150 * 1024 * 1024 && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{t.largeVideoHint}</span>
            </div>
          )}

          {/* Inline Audio Preview Player for Audio Files */}
          {detection.category === 'audio' && metadata.previewUrl && (
            <audio
              controls
              src={result ? result.url : metadata.previewUrl}
              className="h-8 w-full max-w-md opacity-90"
            />
          )}

          {/* Auto-detected Format Selector */}
          {detection.category !== 'unknown' && (
            <div className="space-y-2.5">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    {t.targetFormat}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAdvanced((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#CA8A04] transition-opacity hover:opacity-80 dark:text-[#FACC15]"
                  >
                    {t.advancedToggle}
                    {showAdvanced ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {formats.map((fmt) => {
                    const active = options.targetFormat === fmt.id;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        disabled={status === 'converting'}
                        onClick={() =>
                          onUpdateOptions(item.id, {
                            targetFormat: fmt.id as OutputFormat,
                            activePresetId: undefined,
                            squareCrop: fmt.id === 'ico' ? true : false,
                          })
                        }
                        className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                          active
                            ? 'bg-[#FACC15] text-[#0A0A0A] shadow-sm shadow-[#FACC15]/25'
                            : 'border border-border bg-background text-muted-foreground hover:border-[#FACC15]/60 hover:text-foreground'
                        }`}
                      >
                        <span>{fmt.label}</span>
                        {fmt.badge && (
                          <span
                            className={`rounded px-1 py-0.2 text-[9px] font-extrabold uppercase ${
                              active
                                ? 'bg-black/15 text-[#0A0A0A]'
                                : fmt.crossMedia
                                  ? 'bg-[#FACC15]/15 text-[#CA8A04] dark:text-[#FACC15]'
                                  : 'bg-secondary text-muted-foreground'
                            }`}
                          >
                            {fmt.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Smart Presets Pill Row */}
              {presets.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                    <Sparkles className="h-3 w-3 text-[#EAB308] dark:text-[#FACC15]" />
                    {t.presetsLabel}:
                  </span>
                  {presets.map((preset) => {
                    const isPresetActive = options.activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        disabled={status === 'converting'}
                        onClick={() =>
                          onUpdateOptions(item.id, {
                            ...preset.options,
                            activePresetId: preset.id,
                          })
                        }
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                          isPresetActive
                            ? 'border border-[#FACC15] bg-[#FACC15]/20 text-[#A16207] dark:text-[#FACC15]'
                            : 'border border-border/80 bg-secondary/50 text-muted-foreground hover:border-[#FACC15]/50 hover:text-foreground'
                        }`}
                      >
                        {preset.name[lang]}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Collapsible Advanced Settings */}
              {showAdvanced && (
                <div className="grid gap-3 rounded-xl border border-border/80 bg-background/70 p-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {/* Image-specific controls */}
                  {detection.category === 'image' && (
                    <>
                      {options.targetFormat !== 'png' &&
                        options.targetFormat !== 'bmp' &&
                        options.targetFormat !== 'ico' && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-medium text-muted-foreground">{t.qualityLabel}</span>
                              <span className="font-bold text-foreground">{options.quality}%</span>
                            </div>
                            <input
                              type="range"
                              min={20}
                              max={100}
                              value={options.quality}
                              onChange={(e) =>
                                onUpdateOptions(item.id, {
                                  quality: Number(e.target.value),
                                  activePresetId: undefined,
                                })
                              }
                              className="convernauta-range w-full"
                            />
                          </div>
                        )}

                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-muted-foreground">
                          {t.resizeLabel}
                        </label>
                        <select
                          value={options.maxWidth ?? ''}
                          onChange={(e) =>
                            onUpdateOptions(item.id, {
                              maxWidth: e.target.value ? Number(e.target.value) : null,
                              activePresetId: undefined,
                            })
                          }
                          className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                        >
                          <option value="">{t.originalSize}</option>
                          <option value="2560">2560 px (2K)</option>
                          <option value="1920">1920 px (Full HD)</option>
                          <option value="1280">1280 px (HD)</option>
                          <option value="800">800 px (Web)</option>
                          <option value="512">512 px (Sticker)</option>
                          <option value="256">256 px (Icon)</option>
                        </select>
                      </div>

                      <label className="flex cursor-pointer items-center gap-2 self-end rounded-lg border border-border/80 bg-card px-3 py-2 text-xs font-medium text-foreground">
                        <input
                          type="checkbox"
                          checked={options.stripMetadata}
                          onChange={(e) =>
                            onUpdateOptions(item.id, { stripMetadata: e.target.checked })
                          }
                          className="accent-[#FACC15]"
                        />
                        <span>{t.stripExifLabel}</span>
                      </label>
                    </>
                  )}

                  {/* Video output controls */}
                  {(isVideoOutput || isGifOutput) && (
                    <>
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-muted-foreground">
                          {t.resolutionLabel}
                        </label>
                        <select
                          value={options.videoResolution}
                          onChange={(e) =>
                            onUpdateOptions(item.id, {
                              videoResolution: e.target.value as ConversionOptions['videoResolution'],
                              activePresetId: undefined,
                            })
                          }
                          className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                        >
                          <option value="original">{t.originalSize}</option>
                          <option value="1080">1080p Full HD</option>
                          <option value="720">720p HD</option>
                          <option value="480">480p SD</option>
                        </select>
                      </div>

                      {isVideoOutput && (
                        <>
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-medium text-muted-foreground">{t.qualityLabel}</span>
                              <span className="font-bold text-foreground">{options.quality}%</span>
                            </div>
                            <input
                              type="range"
                              min={30}
                              max={100}
                              value={options.quality}
                              onChange={(e) =>
                                onUpdateOptions(item.id, {
                                  quality: Number(e.target.value),
                                  targetSizeMB: null,
                                  activePresetId: undefined,
                                })
                              }
                              className="convernauta-range w-full"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="block text-xs font-medium text-muted-foreground">
                              {t.targetSizeLabel}
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={500}
                              step={0.5}
                              value={options.targetSizeMB ?? ''}
                              placeholder={t.targetSizePlaceholder}
                              onChange={(e) =>
                                onUpdateOptions(item.id, {
                                  targetSizeMB: e.target.value ? Number(e.target.value) : null,
                                  activePresetId: undefined,
                                })
                              }
                              className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                            />
                          </div>
                        </>
                      )}

                      {isGifOutput && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-muted-foreground">{t.gifFpsLabel}</span>
                            <span className="font-bold text-foreground">{options.gifFps} FPS</span>
                          </div>
                          <input
                            type="range"
                            min={6}
                            max={24}
                            value={options.gifFps}
                            onChange={(e) =>
                              onUpdateOptions(item.id, { gifFps: Number(e.target.value) })
                            }
                            className="convernauta-range w-full"
                          />
                        </div>
                      )}
                    </>
                  )}

                  {/* Audio output controls */}
                  {isAudioOutput && (
                    <>
                      {options.targetFormat !== 'wav' && options.targetFormat !== 'flac' && (
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-muted-foreground">
                            {t.bitrateLabel}
                          </label>
                          <select
                            value={options.audioBitrate}
                            onChange={(e) =>
                              onUpdateOptions(item.id, {
                                audioBitrate: e.target.value,
                                activePresetId: undefined,
                              })
                            }
                            className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                          >
                            <option value="96k">96 kbps (Voice / Light)</option>
                            <option value="128k">128 kbps (Standard)</option>
                            <option value="192k">192 kbps (High)</option>
                            <option value="320k">320 kbps (Studio)</option>
                          </select>
                        </div>
                      )}

                      <label className="flex cursor-pointer items-center gap-2 self-end rounded-lg border border-border/80 bg-card px-3 py-2 text-xs font-medium text-foreground">
                        <input
                          type="checkbox"
                          checked={options.audioMono}
                          onChange={(e) =>
                            onUpdateOptions(item.id, {
                              audioMono: e.target.checked,
                              activePresetId: undefined,
                            })
                          }
                          className="accent-[#FACC15]"
                        />
                        <span>{t.monoLabel}</span>
                      </label>
                    </>
                  )}

                  {/* Trim controls for Video & Audio */}
                  {(detection.category === 'video' || detection.category === 'audio') && (
                    <div className="space-y-1 sm:col-span-2 lg:col-span-1">
                      <label className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        <Scissors className="h-3 w-3 text-[#EAB308] dark:text-[#FACC15]" />
                        {t.trimLabel}
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          placeholder={t.trimStart}
                          value={options.trimStart ?? ''}
                          onChange={(e) =>
                            onUpdateOptions(item.id, {
                              trimStart: e.target.value !== '' ? Number(e.target.value) : null,
                            })
                          }
                          className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                        />
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          placeholder={
                            metadata.duration
                              ? `${t.trimEnd} (${Math.round(metadata.duration)}s)`
                              : t.trimEnd
                          }
                          value={options.trimEnd ?? ''}
                          onChange={(e) =>
                            onUpdateOptions(item.id, {
                              trimEnd: e.target.value !== '' ? Number(e.target.value) : null,
                            })
                          }
                          className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Status / Progress / Actions Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
            {/* Left status display */}
            <div className="min-w-0 flex-1">
              {status === 'converting' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#CA8A04] dark:text-[#FACC15]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {statusNote === 'loading-engine' ? t.loadingEngine : t.processingFile}
                    </span>
                    <span className="font-bold text-foreground">{progress}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-[#FACC15] transition-all duration-200"
                      style={{ width: `${Math.max(6, progress)}%` }}
                    />
                  </div>
                </div>
              )}

              {status === 'done' && result && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    {t.statusDone}
                  </span>
                  <span className="text-muted-foreground">{formatBytes(item.file.size)}</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <span className="font-bold text-foreground">{formatBytes(result.size)}</span>
                  {diffPct !== 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        diffPct > 0
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {diffPct > 0
                        ? `-${diffPct}% ${t.savedText}`
                        : `+${Math.abs(diffPct)}% ${t.largerText}`}
                    </span>
                  )}
                  <span className="text-[11px] text-muted-foreground">
                    • {(result.durationMs / 1000).toFixed(2)}s
                  </span>
                </div>
              )}

              {status === 'error' && (
                <p className="text-xs font-medium text-destructive">
                  {t.statusError}: {error || t.unsupportedFile}
                </p>
              )}

              {status === 'ready' && (
                <span className="text-xs text-muted-foreground">
                  {detection.category === 'unknown' ? t.unsupportedFile : t.statusReady}
                </span>
              )}
            </div>

            {/* Right Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              {canCompare && (
                <button
                  type="button"
                  onClick={() => onCompare(item)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary/70 px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[#FACC15]/60 hover:bg-secondary"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#CA8A04] dark:text-[#FACC15]" />
                  {t.compareBtn}
                </button>
              )}

              {status === 'done' && result && (
                <>
                  <button
                    type="button"
                    onClick={() => onConvert(item.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-[#FACC15]/60 hover:text-foreground"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {t.reconvertBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerDownload(result.url, result.filename)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-4 py-1.5 text-xs font-bold text-[#0A0A0A] shadow-sm shadow-[#FACC15]/25 transition-transform hover:scale-[1.02]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {t.downloadBtn} .{targetMeta.ext.toUpperCase()}
                  </button>
                </>
              )}

              {status !== 'done' && detection.category !== 'unknown' && (
                <button
                  type="button"
                  disabled={status === 'converting'}
                  onClick={() => onConvert(item.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-4 py-1.5 text-xs font-bold text-[#0A0A0A] shadow-sm shadow-[#FACC15]/25 transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === 'converting' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5" />
                  )}
                  {t.convertBtn} → {options.targetFormat.toUpperCase()}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
