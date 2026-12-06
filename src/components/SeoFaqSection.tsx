import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Link2 } from 'lucide-react';
import { Language } from '../types/media';
import { Translations } from '../i18n/translations';
import { getRoutePath, SEO_ROUTES, SeoRouteDef } from '../lib/seo';

interface SeoFaqSectionProps {
  lang: Language;
  t: Translations;
  activeRoute: SeoRouteDef;
  onNavigateRoute: (route: SeoRouteDef) => void;
}

export const SeoFaqSection: React.FC<SeoFaqSectionProps> = ({
  lang,
  t,
  activeRoute,
  onNavigateRoute,
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const homeRoute = SEO_ROUTES[0];
  const routeFaqs = activeRoute[lang].faqs;
  const combinedFaqs =
    activeRoute.id === 'home'
      ? routeFaqs
      : [...routeFaqs, ...homeRoute[lang].faqs.slice(0, 2)];

  const conversionLinks = SEO_ROUTES.filter((r) => r.id !== 'home');

  return (
    <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
      {/* Popular Conversions Internal Link Matrix (crawlable + fast SPA jump) */}
      <div className="rounded-2xl border border-border bg-card/60 p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Link2 className="h-4 w-4 text-[#CA8A04] dark:text-[#FACC15]" />
          <h2 className="text-sm font-extrabold tracking-tight text-foreground sm:text-base">
            {t.popularConversionsTitle}
          </h2>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{t.popularConversionsSub}</p>

        <nav aria-label={t.popularConversionsTitle} className="mt-4 flex flex-wrap gap-2">
          {conversionLinks.map((route) => {
            const href = getRoutePath(route, lang);
            const isCurrent = route.id === activeRoute.id;
            return (
              <a
                key={route.id}
                href={href}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigateRoute(route);
                  }
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  isCurrent
                    ? 'bg-[#FACC15] font-bold text-[#0A0A0A] shadow-sm shadow-[#FACC15]/20'
                    : 'border border-border bg-background text-muted-foreground hover:border-[#FACC15]/60 hover:text-foreground'
                }`}
              >
                {route[lang].shortLabel}
              </a>
            );
          })}
        </nav>
      </div>

      {/* FAQ Accordion matching PDFNauta aesthetic */}
      {combinedFaqs.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FACC15]/12 text-[#CA8A04] ring-1 ring-[#FACC15]/25 dark:text-[#FACC15]">
              <HelpCircle className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
                {t.faqSectionTitle}
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {combinedFaqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={`${activeRoute.id}-${idx}`}
                  className="rounded-2xl border border-border bg-card transition-colors hover:border-[#FACC15]/45"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-bold text-foreground">{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#CA8A04] transition-transform duration-200 dark:text-[#FACC15] ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-border/60 px-5 pb-4 pt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
