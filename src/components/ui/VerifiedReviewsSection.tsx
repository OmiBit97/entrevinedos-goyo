import React from 'react';
import { Quote, Star } from 'lucide-react';
import { GUEST_REVIEWS_SUMMARY, VERIFIED_GUEST_REVIEWS } from '../../data/reviews';

interface VerifiedReviewsSectionProps {
  compact?: boolean;
}

export const VerifiedReviewsSection: React.FC<VerifiedReviewsSectionProps> = ({
  compact = false,
}) => {
  return (
    <section className="cv-auto border-t border-[#D8CFC2] bg-[#F6F3EE] py-14 sm:py-20 text-[#1A1615]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
        <div className="mb-8 sm:mb-10 flex flex-col gap-4 border-b border-[#D8CFC2] pb-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="font-technical text-[11px] uppercase tracking-[0.22em] text-[#9A7B56]">
              Opiniones Reales de Huéspedes
            </span>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl md:text-5xl font-medium text-[#1A1615]">
              Lo que cuentan quienes nos visitan
            </h2>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[#D8CFC2] bg-white px-4 py-3 shadow-sm self-start md:self-auto">
            <div className="flex flex-col">
              <div className="flex items-center gap-1 text-[#C5A572]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-[#C5A572] text-[#C5A572]" />
                ))}
              </div>
              <span className="mt-1 font-technical text-[10px] uppercase tracking-[0.16em] text-[#5C5349]">
                {GUEST_REVIEWS_SUMMARY.totalCountLabel}
              </span>
            </div>
            <div className="h-8 w-px bg-[#D8CFC2]" />
            <div className="text-right">
              <p className="font-editorial text-2xl font-semibold leading-none text-[#4A1521]">
                {GUEST_REVIEWS_SUMMARY.score}
                <span className="text-sm font-normal text-[#9A7B56]">
                  /{GUEST_REVIEWS_SUMMARY.maxScore}
                </span>
              </p>
              <p className="mt-0.5 font-technical text-[9px] uppercase tracking-wider text-[#9A7B56]">
                {GUEST_REVIEWS_SUMMARY.sourcesLabel}
              </p>
            </div>
          </div>
        </div>

        <p className="mb-3 flex items-center justify-between font-technical text-[10px] uppercase tracking-[0.18em] text-[#9A7B56] md:hidden">
          <span>Reseñas verificadas</span>
          <span>Desliza →</span>
        </p>

        <div
          className={`flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-2 no-scrollbar md:grid md:overflow-visible md:pb-0 md:gap-5 ${
            compact ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {VERIFIED_GUEST_REVIEWS.map((rev) => (
            <article
              key={rev.id}
              className="flex w-[82vw] max-w-[305px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink flex-col justify-between rounded-2xl border border-[#D8CFC2] bg-white p-5 sm:p-6 shadow-sm transition hover:border-[#9A7B56]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Quote className="h-5 w-5 text-[#C5A572]/80" />
                  <span className="rounded-full bg-[#F6F3EE] px-2.5 py-0.5 font-technical text-[10px] font-medium text-[#4A1521]">
                    {rev.rating}
                  </span>
                </div>
                <p className="mt-3.5 text-sm leading-relaxed text-[#1A1615]/90">
                  “{rev.quote}”
                </p>
              </div>

              <div className="mt-5 border-t border-[#D8CFC2]/60 pt-3.5">
                <p className="font-editorial text-lg font-semibold text-[#1A1615]">
                  {rev.author}{' '}
                  <span className="font-sans text-xs font-normal text-[#9A7B56]">
                    · {rev.origin}
                  </span>
                </p>
                <p className="font-technical text-[10px] uppercase tracking-[0.14em] text-[#5C5349]">
                  {rev.context}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
