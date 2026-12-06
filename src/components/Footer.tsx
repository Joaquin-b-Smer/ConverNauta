import React from 'react';
import { Compass, ExternalLink, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Translations } from '../i18n/translations';

interface FooterProps {
  t: Translations;
  onOpenWhatsNew: () => void;
}

export const Footer: React.FC<FooterProps> = ({ t, onOpenWhatsNew }) => {
  const year = new Date().getFullYear();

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
              href="https://joapps.com.ar"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#FACC15]/40 px-4 text-xs font-bold text-foreground transition-colors hover:border-[#FACC15] hover:bg-[#FACC15]/10"
            >
              <span>{t.visitJoAppsBtn}</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#CA8A04] dark:text-[#FACC15]" />
            </a>
          </div>
        </div>

        {/* Middle Copyright */}
        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>
            © {year}{' '}
            <a
              href="https://joapps.com.ar"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
            >
              JoApps
            </a>
            . {t.footerRights}
          </p>
          <p>{t.footerMadeWith}</p>
        </div>

        {/* Bottom Version Bar */}
        <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-4 text-[11px] text-muted-foreground">
          <span>ConverNauta V1.0 • Local-First Media Engine</span>
          <a
            href="https://pdfnauta.joapps.com.ar"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-muted-foreground transition-colors hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
          >
            PDFNauta →
          </a>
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
