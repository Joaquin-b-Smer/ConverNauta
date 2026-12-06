import React from 'react';
import { Info, X } from 'lucide-react';
import { Translations } from '../i18n/translations';

interface NoticeBannerProps {
  visible: boolean;
  onDismiss: () => void;
  t: Translations;
}

export const NoticeBanner: React.FC<NoticeBannerProps> = ({ visible, onDismiss, t }) => {
  if (!visible) return null;

  return (
    <div className="border-b border-[#FACC15]/20 bg-[#FACC15]/[0.07] dark:bg-[#FACC15]/[0.05]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
        <div className="flex items-start gap-2.5 sm:items-center">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#CA8A04] dark:text-[#FACC15] sm:mt-0" />
          <p className="leading-relaxed text-muted-foreground">
            <strong className="font-semibold text-foreground">{t.noticePrefix}</strong>{' '}
            {t.noticeBody1}
            <span className="font-medium text-emerald-700 dark:text-emerald-400">
              {t.noticeHighlight}
            </span>
            {t.noticeBody2}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.close}
          className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
