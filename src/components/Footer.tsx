import React from 'react';
import { AudioWaveform, Compass, ExternalLink, FileText, Globe, Home, Instagram, Mic, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { Language } from '../types/media';

interface FooterProps {
  lang: Language;
  t: Translations;
  onOpenWhatsNew: () => void;
}

export const Footer: React.FC<FooterProps> = ({ lang, t, onOpenWhatsNew }) => {
  const year = new Date().getFullYear();
  const langSuffix = lang === 'en' ? '/en' : '';

  const sisterApps = [
    {
      href: `https://joapps.com.ar${langSuffix}`,
      name: t.ecosystemApps.joapps.name,
      desc: t.ecosystemApps.joapps.desc,
      Icon: Globe,
    },
    {
      href: `https://pdfnauta.joapps.com.ar${langSuffix}`,
      name: t.ecosystemApps.pdfnauta.name,
      desc: t.ecosystemApps.pdfnauta.desc,
      Icon: FileText,
    },
    {
      href: `https://stemnauta.joapps.com.ar${langSuffix}`,
      name: t.ecosystemApps.stemnauta.name,
      desc: t.ecosystemApps.stemnauta.desc,
      Icon: AudioWaveform,
    },
    {
      href: `https://voznauta.joapps.com.ar${langSuffix}`,
      name: t.ecosystemApps.voznauta.name,
      desc: t.ecosystemApps.voznauta.desc,
      Icon: Mic,
    },
    {
      href: `https://modinauta.joapps.com.ar${langSuffix}`,
      name: t.ecosystemApps.modinauta.name,
      desc: t.ecosystemApps.modinauta.desc,
      Icon: Home,
    },
    {
      href: 'https://verinauta.joapps.com.ar/',
      name: t.ecosystemApps.verinauta.name,
      desc: t.ecosystemApps.verinauta.desc,
      Icon: Instagram,
    },
  ];

  return (
    <footer className="mt-20 border-t border-border bg-card/60">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Top Row */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FACC15] text-[#0A0A0A]">
                <Compass className="h-4 w-4" strokeWidth={2.4} />
              </span>
              <span className="text-base font-extrabold tracking-tight text-foreground">
                Conver<span className="text-[#EAB308] dark:text-[#FACC15]">Nauta</span>
              </span>
              <span className="text-xs font-medium text-muted-foreground">by JoApps</span>
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
              {t.footerPrivacy}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenWhatsNew}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-4 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-400"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t.whatsNewBtn}
            </button>

            <a
              href={`https://joapps.com.ar${langSuffix}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#FACC15]/40 px-4 text-xs font-bold text-foreground transition-colors hover:border-[#FACC15] hover:bg-[#FACC15]/10"
            >
              <span>{t.visitJoAppsBtn}</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#CA8A04] dark:text-[#FACC15]" />
            </a>
          </div>
        </div>

        {/* Cross-Ecosystem Interlinking */}
        <div className="mt-8 border-t border-border/70 pt-6">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {t.ecosystemTitle}
          </p>
          <nav
            aria-label={t.ecosystemTitle}
            className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            {sisterApps.map(({ href, name, desc, Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3 rounded-xl border border-border bg-background/70 p-3.5 transition-all hover:border-[#FACC15]/60 hover:bg-card"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FACC15]/12 text-[#CA8A04] ring-1 ring-[#FACC15]/25 transition-colors group-hover:bg-[#FACC15] group-hover:text-[#0A0A0A] dark:text-[#FACC15]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2 text-xs font-bold text-foreground group-hover:text-[#CA8A04] dark:group-hover:text-[#FACC15]">
                    {name}
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                    {desc}
                  </span>
                </span>
              </a>
            ))}
          </nav>
        </div>

        {/* Middle Copyright */}
        <div className="mt-6 flex flex-col justify-between gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>
            © {year}{' '}
            <a
              href={`https://joapps.com.ar${langSuffix}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
            >
              JoApps
            </a>
            . {t.footerRights}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={lang === 'en' ? 'https://joapps.com.ar/en/privacy' : 'https://joapps.com.ar/privacidad'}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
            >
              {lang === 'en' ? 'Privacy' : 'Privacidad'}
            </a>
            <a
              href={lang === 'en' ? 'https://joapps.com.ar/en/terms' : 'https://joapps.com.ar/terminos'}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
            >
              {lang === 'en' ? 'Terms' : 'Términos'}
            </a>
            <a
              href={`https://joapps.com.ar${langSuffix}#contacto`}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
            >
              {lang === 'en' ? 'Contact' : 'Contacto'}
            </a>
            <span>•</span>
            <p>{t.footerMadeWith}</p>
          </div>
        </div>

        {/* Bottom Version Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-4 text-[11px] text-muted-foreground">
          <span>ConverNauta V1.0 • Local-First Media Engine</span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <a
              href={`https://joapps.com.ar${langSuffix}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-muted-foreground transition-colors hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
            >
              JoApps
            </a>
            <span>•</span>
            <a
              href={`https://pdfnauta.joapps.com.ar${langSuffix}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-muted-foreground transition-colors hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
            >
              PDFNauta
            </a>
            <span>•</span>
            <a
              href={`https://stemnauta.joapps.com.ar${langSuffix}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-muted-foreground transition-colors hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
            >
              StemNauta
            </a>
            <span>•</span>
            <a
              href={`https://voznauta.joapps.com.ar${langSuffix}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-muted-foreground transition-colors hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
            >
              VozNauta
            </a>
            <span>•</span>
            <a
              href={`https://modinauta.joapps.com.ar${langSuffix}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-muted-foreground transition-colors hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
            >
              ModiNauta
            </a>
            <span>•</span>
            <a
              href="https://verinauta.joapps.com.ar/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-muted-foreground transition-colors hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
            >
              VeriNauta
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

interface WhatsNewModalProps {
  open: boolean;
  onClose: () => void;
  t: Translations;
}

export const WhatsNewModal: React.FC<WhatsNewModalProps> = ({ open, onClose, t }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.whatsNewTitle}
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FACC15] text-[#0A0A0A]">
              <Sparkles className="h-4 w-4" />
            </span>
            <h3 className="text-base font-extrabold text-foreground">{t.whatsNewTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {t.whatsNewItems.map((line, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FACC15]" />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#FACC15] px-4 py-2 text-xs font-bold text-[#0A0A0A]"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
