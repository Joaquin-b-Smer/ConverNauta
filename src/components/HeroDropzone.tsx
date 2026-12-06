import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  CloudUpload,
  Lock,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { Language, SmartPreset } from '../types/media';
import { Translations } from '../i18n/translations';
import { SeoRouteDef } from '../lib/seo';

interface HeroDropzoneProps {
  lang: Language;
  t: Translations;
  activeRoute: SeoRouteDef;
  homeHref: string;
  onGoHome: () => void;
  activePreset: SmartPreset | null;
  onClearPreset: () => void;
  onFilesSelected: (files: File[]) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
}

export const HeroDropzone: React.FC<HeroDropzoneProps> = ({
  lang,
  t,
  activeRoute,
  homeHref,
  onGoHome,
  activePreset,
  onClearPreset,
  onFilesSelected,
  fileInputRef,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const dragDepth = useRef(0);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepth.current += 1;
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepth.current -= 1;
    if (dragDepth.current <= 0) {
      dragDepth.current = 0;
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepth.current = 0;
    setIsDragging(false);

    const dropped = Array.from(e.dataTransfer.files || []);
    if (dropped.length > 0) {
      onFilesSelected(dropped);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length > 0) {
      onFilesSelected(selected);
    }
    e.target.value = '';
  };

  const acceptAttr =
    activePreset?.category === 'image'
      ? 'image/*,.heic,.heif,.ico,.bmp,.avif'
      : activePreset?.category === 'video'
        ? 'video/*,.mkv,.avi,.mov,.webm,.mp4'
        : activePreset?.category === 'audio'
          ? 'audio/*,.mp3,.wav,.ogg,.flac,.m4a,.opus,.aac'
          : 'image/*,video/*,audio/*,.heic,.heif,.mkv,.avi,.flac,.opus,.ico';

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-border/70 bg-joapps-grid"
    >
      {/* Top ambient gold glow matching PDFNauta */}
      <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 max-w-3xl rounded-full bg-[#FACC15]/10 blur-3xl dark:bg-[#FACC15]/[0.08]" />

      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-14 sm:pt-14 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              {activeRoute.id !== 'home' && (
                <a
                  href={homeHref}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onGoHome();
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-[#FACC15]/60 hover:text-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {t.backToAllConversions}
                </a>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FACC15]/35 bg-[#FACC15]/10 px-3.5 py-1 text-xs font-semibold text-[#A16207] dark:text-[#FACC15]">
                <Sparkles className="h-3.5 w-3.5" />
                {activeRoute[lang].pill}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl sm:leading-[1.1]">
              {activeRoute[lang].h1Before}
              <span className="text-[#EAB308] dark:text-[#FACC15]">
                {activeRoute[lang].h1Highlight}
              </span>
              {activeRoute[lang].h1After}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {activeRoute[lang].subtitle}
            </p>

            {/* 3 Trust Badges */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card/80 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-sm">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                {t.trustLocal}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card/80 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-sm">
                <Zap className="h-4 w-4 text-[#EAB308] dark:text-[#FACC15]" />
                {t.trustNoWatermark}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card/80 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-sm">
                <Lock className="h-4 w-4 text-[#EAB308] dark:text-[#FACC15]" />
                {t.trustZeroUpload}
              </span>
            </div>
          </div>

          {/* Right Smart Dropzone */}
          <div className="lg:col-span-5">
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-7 text-center transition-all duration-200 ${
                isDragging
                  ? 'scale-[1.01] border-[#FACC15] bg-[#FACC15]/10 shadow-xl shadow-[#FACC15]/15'
                  : 'border-[#FACC15]/45 bg-card/90 hover:border-[#FACC15] hover:bg-card hover:shadow-lg hover:shadow-[#FACC15]/10'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={acceptAttr}
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FACC15] text-[#0A0A0A] shadow-md shadow-[#FACC15]/25 transition-transform duration-200 group-hover:scale-105">
                <CloudUpload className="h-7 w-7" strokeWidth={2.2} />
              </div>

              <span className="mt-3 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                {t.dropBadge}
              </span>

              <h2 className="mt-2.5 text-base font-bold text-foreground sm:text-lg">
                {isDragging ? t.dropTitleActive : t.dropTitle}
              </h2>

              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted-foreground">
                {t.dropSub}
              </p>

              {activePreset && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#FACC15]/40 bg-[#FACC15]/15 px-3 py-1 text-xs font-semibold text-[#A16207] dark:text-[#FACC15]"
                >
                  <span>
                    {t.dropPresetHint} {activePreset.name[lang]}
                  </span>
                  <button
                    type="button"
                    onClick={onClearPreset}
                    className="rounded-full p-0.5 transition-colors hover:bg-[#FACC15]/30"
                    title={t.dropClearPreset}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
