import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ConversionOptions,
  Language,
  MediaCategory,
  MediaQueueItem,
  OutputFormat,
  SmartPreset,
  Theme,
} from './types/media';
import { translations } from './i18n/translations';
import { detectMediaFile, extractMediaMetadata } from './lib/detector';
import {
  buildDefaultOptions,
  savePreferredFormat,
  SMART_PRESETS,
} from './lib/formats';
import { convertMediaItem, downloadAllAsZip } from './lib/converter';
import {
  applyRouteSeoToHead,
  getRoutePath,
  resolveRouteFromPath,
  SEO_ROUTES,
  SeoRouteDef,
} from './lib/seo';
import { Header } from './components/Header';
import { NoticeBanner } from './components/NoticeBanner';
import { HeroDropzone } from './components/HeroDropzone';
import { ConversionStudio } from './components/ConversionStudio';
import { PresetGrid } from './components/PresetGrid';
import { SeoFaqSection } from './components/SeoFaqSection';
import { CompareModal } from './components/CompareModal';
import { Footer, WhatsNewModal } from './components/Footer';
import { SupportToast, triggerSupportPrompt } from './components/SupportPrompt';

function presetFromRoute(route: SeoRouteDef): SmartPreset | null {
  if (route.presetId) {
    return SMART_PRESETS.find((p) => p.id === route.presetId) ?? null;
  }
  if (route.category !== 'all' && route.targetFormat) {
    return {
      id: `route-${route.id}`,
      category: route.category,
      icon: 'sparkles',
      name: { es: route.es.shortLabel, en: route.en.shortLabel },
      shortDesc: { es: route.es.description, en: route.en.description },
      chips: {
        es: [route.targetFormat.toUpperCase(), '100% Local'],
        en: [route.targetFormat.toUpperCase(), '100% Local'],
      },
      options: { targetFormat: route.targetFormat },
    };
  }
  return null;
}

export function App() {
  const initialMatch = resolveRouteFromPath(window.location.pathname);

  const [activeRoute, setActiveRoute] = useState<SeoRouteDef>(initialMatch.route);
  const [lang, setLang] = useState<Language>(() => {
    if (initialMatch.lang) return initialMatch.lang;
    try {
      const saved = localStorage.getItem('convernauta_lang');
      if (saved === 'en' || saved === 'es') return saved;
    } catch {
      // ignore
    }
    return 'es';
  });

  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('convernauta_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  const [noticeVisible, setNoticeVisible] = useState(true);
  const [items, setItems] = useState<MediaQueueItem[]>([]);
  const [activePreset, setActivePreset] = useState<SmartPreset | null>(() =>
    presetFromRoute(initialMatch.route)
  );
  const [autoPilot, setAutoPilot] = useState(false);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [compareItemId, setCompareItemId] = useState<string | null>(null);
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const itemsRef = useRef<MediaQueueItem[]>(items);
  itemsRef.current = items;

  const t = translations[lang];

  // Keep <head> SEO tags, canonical, hreflang, OG, and JSON-LD in sync
  useEffect(() => {
    applyRouteSeoToHead(activeRoute, lang);
    try {
      localStorage.setItem('convernauta_lang', lang);
    } catch {
      // ignore
    }
  }, [activeRoute, lang]);

  // Handle browser back / forward navigation
  useEffect(() => {
    const onPopState = () => {
      const match = resolveRouteFromPath(window.location.pathname);
      setActiveRoute(match.route);
      if (match.lang) setLang(match.lang);
      setActivePreset(presetFromRoute(match.route));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
      root.style.colorScheme = 'light';
    }
    try {
      localStorage.setItem('convernauta_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const navigateToRoute = useCallback(
    (route: SeoRouteDef, nextLang: Language = lang) => {
      const targetPath = getRoutePath(route, nextLang);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      setActiveRoute(route);
      setLang(nextLang);
      const preset = presetFromRoute(route);
      setActivePreset(preset);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [lang]
  );

  const handleChangeLang = useCallback(
    (nextLang: Language) => {
      const targetPath = getRoutePath(activeRoute, nextLang);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      setLang(nextLang);
    },
    [activeRoute]
  );

  const handleGoHome = useCallback(() => {
    navigateToRoute(SEO_ROUTES[0], lang);
  }, [lang, navigateToRoute]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  const convertItemById = useCallback(async (id: string) => {
    const target = itemsRef.current.find((i) => i.id === id);
    if (!target || target.detection.category === 'unknown') return;

    if (target.result?.url) {
      URL.revokeObjectURL(target.result.url);
    }

    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? { ...it, status: 'converting', progress: 5, error: undefined, statusNote: undefined }
          : it
      )
    );

    try {
      const result = await convertMediaItem(
        target,
        (progress) => {
          setItems((prev) =>
            prev.map((it) => (it.id === id ? { ...it, progress } : it))
          );
        },
        (note) => {
          setItems((prev) =>
            prev.map((it) => (it.id === id ? { ...it, statusNote: note } : it))
          );
        }
      );

      savePreferredFormat(target.detection.category, target.options.targetFormat);

      setItems((prev) =>
        prev.map((it) =>
          it.id === id
            ? { ...it, status: 'done', progress: 100, statusNote: undefined, result }
            : it
        )
      );
      triggerSupportPrompt(1800);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Conversion failed';
      setItems((prev) =>
        prev.map((it) =>
          it.id === id
            ? { ...it, status: 'error', progress: 0, statusNote: undefined, error: message }
            : it
        )
      );
    }
  }, []);

  const handleFilesSelected = useCallback(
    async (files: File[]) => {
      const newItems: MediaQueueItem[] = [];

      for (const file of files) {
        const detection = await detectMediaFile(file);
        const metadata = await extractMediaMetadata(
          file,
          detection.category,
          detection.detectedExt
        );
        const options = buildDefaultOptions(
          detection.category,
          detection.detectedExt,
          activePreset
        );

        newItems.push({
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
          file,
          detection,
          metadata,
          options,
          status: detection.category === 'unknown' ? 'error' : 'ready',
          progress: 0,
          error: detection.category === 'unknown' ? t.unsupportedFile : undefined,
        });
      }

      if (newItems.length === 0) return;

      setItems((prev) => [...newItems, ...prev]);

      window.setTimeout(() => {
        document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 120);

      if (autoPilot) {
        window.setTimeout(async () => {
          for (const item of newItems) {
            if (item.detection.category !== 'unknown') {
              await convertItemById(item.id);
            }
          }
        }, 100);
      }
    },
    [activePreset, autoPilot, convertItemById, t.unsupportedFile]
  );

  // Global Ctrl+V clipboard paste support
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')
      ) {
        return;
      }

      const clipboardItems = Array.from(e.clipboardData?.items || []);
      const pastedFiles: File[] = [];

      for (const ci of clipboardItems) {
        if (ci.kind === 'file') {
          const f = ci.getAsFile();
          if (f) pastedFiles.push(f);
        }
      }

      if (pastedFiles.length > 0) {
        e.preventDefault();
        void handleFilesSelected(pastedFiles);
        showToast(t.pasteSuccess);
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFilesSelected, showToast, t.pasteSuccess]);

  const handleUpdateOptions = useCallback(
    (id: string, patch: Partial<ConversionOptions>) => {
      setItems((prev) =>
        prev.map((it) => {
          if (it.id !== id) return it;
          const nextOptions = { ...it.options, ...patch };
          if (patch.targetFormat) {
            savePreferredFormat(it.detection.category, patch.targetFormat);
          }
          return {
            ...it,
            options: nextOptions,
            status: it.status === 'done' ? 'ready' : it.status,
          };
        })
      );
    },
    []
  );

  const handleBulkSetFormat = useCallback(
    (category: MediaCategory, format: OutputFormat) => {
      savePreferredFormat(category, format);
      setItems((prev) =>
        prev.map((it) => {
          if (it.detection.category !== category) return it;
          return {
            ...it,
            options: {
              ...it.options,
              targetFormat: format,
              activePresetId: undefined,
            },
            status: it.status === 'done' ? 'ready' : it.status,
          };
        })
      );
    },
    []
  );

  const handleConvertAll = useCallback(async () => {
    setIsBatchRunning(true);
    try {
      const idsToRun = itemsRef.current
        .filter((i) => i.detection.category !== 'unknown' && i.status !== 'converting')
        .map((i) => i.id);

      for (const id of idsToRun) {
        await convertItemById(id);
      }
    } finally {
      setIsBatchRunning(false);
    }
  }, [convertItemById]);

  const handleRemoveOne = useCallback((id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.metadata.previewUrl) URL.revokeObjectURL(target.metadata.previewUrl);
      if (target?.result?.url) URL.revokeObjectURL(target.result.url);
      return prev.filter((i) => i.id !== id);
    });
  }, []);

  const handleClearAll = useCallback(() => {
    for (const item of itemsRef.current) {
      if (item.metadata.previewUrl) URL.revokeObjectURL(item.metadata.previewUrl);
      if (item.result?.url) URL.revokeObjectURL(item.result.url);
    }
    setItems([]);
  }, []);

  const handleSelectPresetCard = useCallback(
    (preset: SmartPreset) => {
      // If there's a dedicated SEO route for this preset, sync URL cleanly too
      const matchingRoute = SEO_ROUTES.find((r) => r.presetId === preset.id);
      if (matchingRoute) {
        const targetPath = getRoutePath(matchingRoute, lang);
        if (window.location.pathname !== targetPath) {
          window.history.pushState({}, '', targetPath);
        }
        setActiveRoute(matchingRoute);
      }

      setActivePreset(preset);
      const hasMatchingInQueue = itemsRef.current.some(
        (i) => i.detection.category === preset.category
      );
      if (hasMatchingInQueue) {
        setItems((prev) =>
          prev.map((it) =>
            it.detection.category === preset.category
              ? {
                  ...it,
                  options: { ...it.options, ...preset.options, activePresetId: preset.id },
                  status: it.status === 'done' ? 'ready' : it.status,
                }
              : it
          )
        );
        document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        window.setTimeout(() => {
          fileInputRef.current?.click();
        }, 250);
      }
    },
    [lang]
  );

  const compareItem = compareItemId
    ? items.find((i) => i.id === compareItemId) ?? null
    : null;

  const homeHref = getRoutePath(SEO_ROUTES[0], lang);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header
        lang={lang}
        onChangeLang={handleChangeLang}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onGoHome={handleGoHome}
        homeHref={homeHref}
        t={t}
      />

      <NoticeBanner
        visible={noticeVisible}
        onDismiss={() => setNoticeVisible(false)}
        t={t}
      />

      <main className="flex-1">
        <HeroDropzone
          lang={lang}
          t={t}
          activeRoute={activeRoute}
          homeHref={homeHref}
          onGoHome={handleGoHome}
          activePreset={activePreset}
          onClearPreset={() => setActivePreset(null)}
          onFilesSelected={handleFilesSelected}
          fileInputRef={fileInputRef}
        />

        <ConversionStudio
          items={items}
          lang={lang}
          t={t}
          autoPilot={autoPilot}
          onToggleAutoPilot={() => setAutoPilot((v) => !v)}
          isBatchRunning={isBatchRunning}
          onAddMore={() => fileInputRef.current?.click()}
          onConvertAll={handleConvertAll}
          onDownloadZip={() => void downloadAllAsZip(items)}
          onClearAll={handleClearAll}
          onBulkSetFormat={handleBulkSetFormat}
          onUpdateOptions={handleUpdateOptions}
          onConvertOne={convertItemById}
          onRemoveOne={handleRemoveOne}
          onCompare={(it) => setCompareItemId(it.id)}
        />

        <PresetGrid lang={lang} t={t} onSelectPreset={handleSelectPresetCard} />

        <SeoFaqSection
          lang={lang}
          t={t}
          activeRoute={activeRoute}
          onNavigateRoute={(route) => navigateToRoute(route, lang)}
        />
      </main>

      <Footer lang={lang} t={t} onOpenWhatsNew={() => setWhatsNewOpen(true)} />

      <CompareModal
        item={compareItem}
        onClose={() => setCompareItemId(null)}
        t={t}
      />

      <WhatsNewModal
        open={whatsNewOpen}
        onClose={() => setWhatsNewOpen(false)}
        t={t}
      />

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-[#FACC15]/50 bg-card px-4 py-2.5 text-xs font-bold text-foreground shadow-xl shadow-black/40">
          ✨ {toastMsg}
        </div>
      )}

      <SupportToast
        lang={lang}
        appName="ConverNauta"
        titleEs="¡Conversión lista!"
        titleEn="Conversion complete!"
        bodyEs="ConverNauta funciona 100% local, gratis y sin marcas de agua. Si te sirvió, podés apoyarnos."
        bodyEn="ConverNauta runs 100% locally, free and watermark-free. If it helped, support us."
        bottomClass={toastMsg ? 'bottom-16' : 'bottom-5'}
      />
    </div>
  );
}

export default App;
