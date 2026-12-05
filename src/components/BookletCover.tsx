import React from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import {
  PRAYERS,
  PrayerDefinition,
  buildPrayerStages,
  resolvePrayerTheme,
} from '../data/prayers';
import { PrayerBeadsVector } from './PrayerBeadsVector';

interface LastSession {
  prayerId: string;
  stageIndex: number;
}

interface BookletCoverProps {
  lastSession: LastSession | null;
  onResumeLastPrayer: () => void;
  onSelectPrayer: (prayerId: string) => void;
  onOpenGuide: () => void;
  isDark?: boolean;
}

export const BookletCover: React.FC<BookletCoverProps> = ({
  lastSession,
  onResumeLastPrayer,
  onSelectPrayer,
  onOpenGuide,
  isDark = false,
}) => {
  const resumePrayer: PrayerDefinition | undefined = lastSession
    ? PRAYERS.find((p) => p.id === lastSession.prayerId)
    : undefined;
  const resumeStageCount = resumePrayer
    ? buildPrayerStages(resumePrayer).length
    : 0;
  const resumeStage =
    resumePrayer && lastSession
      ? Math.min(lastSession.stageIndex, Math.max(0, resumeStageCount - 1))
      : 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Intro Card */}
      <section className="bg-tan-50 border border-tan-300 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
          <div className="shrink-0 w-14 h-16 sm:w-16 sm:h-[74px] rounded-xl bg-tan-100 border border-tan-300 p-1.5 flex items-center justify-center">
            <PrayerBeadsVector className="w-full h-full" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wide uppercase text-tan-600">
              Anglican Prayer Beads
            </p>
            <h1 className="mt-0.5 font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-tan-900 leading-tight">
              Meditatively Pray
            </h1>
            <p className="mt-1.5 text-sm text-tan-700 leading-relaxed max-w-2xl">
              Follow each prayer section by section directly on the bead diagram alongside your physical beads.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onOpenGuide}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-tan-100 hover:bg-tan-200 border border-tan-300 text-tan-800 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-sky-600" />
            <span>Bead Guide</span>
          </button>
        </div>
      </section>

      {/* Resume / Begin Button Between Intro Card and Prayers */}
      <div className="flex items-center justify-center sm:justify-start">
        {resumePrayer ? (
          <button
            type="button"
            onClick={onResumeLastPrayer}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>
              {resumeStage > 0
                ? `Resume ${resumePrayer.title} (${resumeStage + 1}/${resumeStageCount})`
                : `Resume ${resumePrayer.title}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSelectPrayer(PRAYERS[0].id)}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Begin with {PRAYERS[0].title}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Compact Table of Contents */}
      <section aria-label="Prayers">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {PRAYERS.map((prayer) => {
            const totalStages = buildPrayerStages(prayer).length;
            const theme = resolvePrayerTheme(prayer.theme, isDark);
            const isLastOpened = lastSession?.prayerId === prayer.id;
            const currentIdx = isLastOpened
              ? Math.min(lastSession.stageIndex, totalStages - 1)
              : 0;
            const hasSavedStage = isLastOpened && currentIdx > 0;

            return (
              <button
                key={prayer.id}
                type="button"
                onClick={() => onSelectPrayer(prayer.id)}
                className="group text-left rounded-2xl border-2 p-4 transition-all duration-150 hover:-translate-y-0.5 flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
                style={{
                  backgroundColor: theme.paper,
                  borderColor: theme.border,
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="inline-flex items-center justify-center w-9 h-9 -rotate-6 rounded-full border-[1.5px] border-dashed font-serif text-sm font-bold tracking-wider tabular-nums select-none shrink-0"
                      style={{
                        color: theme.primaryDarkText,
                        borderColor: theme.primaryDarkText,
                        backgroundColor: `${theme.primary}18`,
                        boxShadow: `inset 0 0 0 2px ${theme.paper}, inset 0 0 0 3px ${theme.primaryDarkText}66`,
                      }}
                    >
                      {prayer.order}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0"
                      style={{ color: theme.primaryDarkText }}
                    >
                      <span>{hasSavedStage ? 'Continue' : 'Open'}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>

                  <h3
                    className="mt-2.5 font-serif text-xl sm:text-2xl font-bold leading-snug group-hover:underline underline-offset-4"
                    style={{ color: theme.primaryDarkText }}
                  >
                    {prayer.title}
                  </h3>

                  <p className="mt-1 text-xs sm:text-sm text-tan-800 leading-snug">
                    {prayer.subtitle}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-xs text-tan-700 tabular-nums">
                  <span>
                    {hasSavedStage ? `Section ${currentIdx + 1} of ${totalStages}` : ''}
                  </span>
                  <span className="ml-auto font-medium">
                    {totalStages} sections
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
