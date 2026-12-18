import React, { useState } from 'react';
import { Compass, Menu, Moon, Sparkles, Sun, X } from 'lucide-react';
import { Language, Theme } from '../types/media';
import { Translations } from '../i18n/translations';
import { SupportPill } from './SupportPrompt';

interface HeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onGoHome: () => void;
  homeHref: string;
  t: Translations;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  onGoHome,
  homeHref,
  t,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderLangToggle = () => (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex items-center gap-0.5 rounded-full border border-border/70 bg-secondary/70 p-0.5 font-sans backdrop-blur-sm dark:border-white/[0.08] dark:bg-white/[0.06]"
    >
      <button
        type="button"
        aria-pressed={lang === 'es'}
        onClick={() => onChangeLang('es')}
        className={`rounded-full px-2.5 py-1 text-[13px] leading-none tracking-wide transition-all duration-200 ${
          lang === 'es'
            ? 'bg-primary font-bold text-primary-foreground shadow-sm'
            : 'bg-transparent font-medium text-muted-foreground hover:text-foreground'
        }`}
      >
        ES
      </button>
      <button
        type="button"
        aria-pressed={lang === 'en'}
        onClick={() => onChangeLang('en')}
        className={`rounded-full px-2.5 py-1 text-[13px] leading-none tracking-wide transition-all duration-200 ${
          lang === 'en'
            ? 'bg-primary font-bold text-primary-foreground shadow-sm'
            : 'bg-transparent font-medium text-muted-foreground hover:text-foreground'
        }`}
      >
        EN
      </button>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto grid min-h-16 max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-2 px-3 py-2 sm:gap-4 sm:px-6 md:grid-cols-[1fr_auto_1fr] lg:px-8">
        {/* Left: JoApps logo linking to joapps.com.ar */}
        <div className="justify-self-start">
          <a
            href="https://joapps.com.ar"
            target="_blank"
            rel="noopener noreferrer"
            title="JoApps.com.ar"
            className="inline-flex items-center rounded-lg bg-zinc-950 px-2 py-1 transition-opacity hover:opacity-90 dark:bg-transparent dark:p-0"
          >
            <img
              src="/joapps-logo.png"
              alt="JoApps"
              className="h-6 w-auto object-contain sm:h-8 md:h-9"
            />
          </a>
        </div>

        {/* Center: ConverNauta Brand Lockup */}
        <a
          href={homeHref}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onGoHome();
            }
          }}
          className="group inline-flex items-center gap-2 justify-self-center sm:gap-3"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FACC15] text-[#0A0A0A] shadow-md shadow-[#FACC15]/20 transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10">
            <Compass className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.4} />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="flex items-center gap-1.5">
              <span className="text-base font-extrabold tracking-tight text-foreground sm:text-xl">
                Conver<span className="text-[#EAB308] dark:text-[#FACC15]">Nauta</span>
              </span>
              <span className="inline-flex items-center rounded-full border border-emerald-500/35 bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-emerald-700 dark:text-emerald-400">
                V1.0
              </span>
              <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
                by JoApps
              </span>
            </span>
            <span className="text-[10px] font-medium text-muted-foreground sm:hidden">
              by JoApps
            </span>
            <span className="hidden text-[11px] text-muted-foreground sm:block">
              {t.brandSubtitle}
            </span>
          </span>
        </a>

        {/* Right: Desktop badges, ES/EN toggle, Theme button */}
        <div className="hidden items-center gap-2.5 justify-self-end md:flex lg:gap-3">
          <span className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-[#FACC15]/40 bg-[#FACC15]/12 px-2.5 py-1 text-xs font-medium text-[#B45309] dark:text-[#FACC15] 2xl:inline-flex">
            <Sparkles className="h-3.5 w-3.5" />
            {t.badgeFreeNoServer}
          </span>

          <SupportPill lang={lang} appName="ConverNauta" />

          {renderLangToggle()}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.menuSwitchLight : t.menuSwitchDark}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border/90 bg-transparent text-foreground transition-colors hover:bg-secondary/70"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#FACC15]" />
            ) : (
              <Moon className="h-4 w-4 text-foreground" />
            )}
          </button>
        </div>

        {/* Right: Mobile hamburger button */}
        <div className="justify-self-end md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border/90 bg-transparent text-foreground transition-colors hover:bg-secondary/70"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Slim mobile bar with Donate */}
      <div className="flex items-center justify-between gap-2 border-t border-border/70 px-3 py-1.5 md:hidden">
        <span className="truncate text-[11px] font-medium text-muted-foreground">
          {lang === 'en' ? '100% free · No sign-up' : '100% gratis · Sin registro'}
        </span>
        <SupportPill lang={lang} appName="ConverNauta" placement="mobile_header_pill" />
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border/80 bg-background/95 px-4 py-4 backdrop-blur-md md:hidden">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">{t.brandSubtitle}</p>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#FACC15]/40 bg-[#FACC15]/12 px-2.5 py-1 text-[11px] font-semibold text-[#B45309] dark:text-[#FACC15]">
                <Sparkles className="h-3 w-3" />
                {t.badgeLocalShort}
              </span>
            </div>

            <a
              href="#presets"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-semibold text-foreground"
            >
              <span>{t.menuAllTools}</span>
              <span className="text-[#CA8A04] dark:text-[#FACC15]">→</span>
            </a>

            <SupportPill
              lang={lang}
              appName="ConverNauta"
              variant="mobile"
              placement="mobile_menu_pill"
              onAfterClick={() => setMobileMenuOpen(false)}
            />

            <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5">
              <span className="text-sm font-semibold text-foreground">{t.menuLanguage}</span>
              {renderLangToggle()}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary/60"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-[#FACC15]" />
                  {t.menuSwitchLight}
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  {t.menuSwitchDark}
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
