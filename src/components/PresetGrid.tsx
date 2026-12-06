import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  AudioWaveform,
  Clapperboard,
  Film,
  Gamepad2,
  Globe,
  Headphones,
  Image as ImageIcon,
  MessageCircle,
  Mic,
  Music,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sticker,
  X,
} from 'lucide-react';
import { Language, SmartPreset } from '../types/media';
import { Translations } from '../i18n/translations';
import { SMART_PRESETS } from '../lib/formats';

interface PresetGridProps {
  lang: Language;
  t: Translations;
  onSelectPreset: (preset: SmartPreset) => void;
}

type TabKey = 'all' | 'image' | 'video' | 'audio';

function renderPresetIcon(icon: string) {
  const cls = 'h-5 w-5';
  switch (icon) {
    case 'smartphone':
      return <Smartphone className={cls} />;
    case 'globe':
      return <Globe className={cls} />;
    case 'image':
      return <ImageIcon className={cls} />;
    case 'sticker':
      return <Sticker className={cls} />;
    case 'sparkles':
      return <Sparkles className={cls} />;
    case 'message-circle':
      return <MessageCircle className={cls} />;
    case 'gamepad-2':
      return <Gamepad2 className={cls} />;
    case 'music':
      return <Music className={cls} />;
    case 'film':
      return <Film className={cls} />;
    case 'headphones':
      return <Headphones className={cls} />;
    case 'audio-waveform':
      return <AudioWaveform className={cls} />;
    case 'mic':
      return <Mic className={cls} />;
    case 'clapperboard':
      return <Clapperboard className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

export const PresetGrid: React.FC<PresetGridProps> = ({ lang, t, onSelectPreset }) => {
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [query, setQuery] = useState('');

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'all', label: t.tabsAll },
    { key: 'image', label: t.tabsImage },
    { key: 'video', label: t.tabsVideo },
    { key: 'audio', label: t.tabsAudio },
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SMART_PRESETS.filter((preset) => {
      if (activeTab !== 'all' && preset.category !== activeTab) return false;
      if (!q) return true;
      const hay = [
        preset.name[lang],
        preset.shortDesc[lang],
        preset.chips[lang].join(' '),
        preset.options.targetFormat || '',
        preset.category,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [activeTab, query, lang]);

  return (
    <section id="presets" className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
      {/* Top Bar: Category Tabs + Search Input (matching PDFNauta) */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="tablist" className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                  active
                    ? 'bg-[#FACC15] text-[#0A0A0A] shadow-sm shadow-[#FACC15]/20'
                    : 'border border-border bg-card text-muted-foreground hover:border-[#FACC15]/50 hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="h-10 w-full rounded-xl border border-input bg-background pl-10 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Cards Grid (1 / 2 / 3 columns matching PDFNauta) */}
      {filtered.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-sm text-muted-foreground">
          {t.noSearchResults}
        </div>
      ) : (
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FACC15]/70 hover:shadow-xl hover:shadow-[#FACC15]/[0.07]"
            >
              <div>
                {/* Top row: Icon box + Local privacy pill */}
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FACC15]/12 text-[#CA8A04] ring-1 ring-[#FACC15]/25 transition-colors duration-200 group-hover:bg-[#FACC15] group-hover:text-[#0A0A0A] dark:text-[#FACC15]">
                    {renderPresetIcon(preset.icon)}
                  </span>

                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    <ShieldCheck className="h-3 w-3" />
                    {t.cardPrivacyPill}
                  </span>
                </div>

                {/* Title & description */}
                <h3 className="mt-4 text-lg font-bold tracking-tight text-zinc-900 transition-colors group-hover:text-[#CA8A04] dark:text-white dark:group-hover:text-[#FACC15]">
                  {preset.name[lang]}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {preset.shortDesc[lang]}
                </p>
              </div>

              {/* Card footer */}
              <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {preset.chips[lang].map((chip) => (
                    <span
                      key={chip}
                      className="rounded-md bg-secondary/80 px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#CA8A04] dark:text-[#FACC15]">
                  {t.cardOpenCta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
};
