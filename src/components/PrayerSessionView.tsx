import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Home,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  BeadSlotId,
  PrayerDefinition,
  PrayerStage,
  buildPrayerStages,
} from '../data/prayers';
import { PrayerBeadsDiagram } from './PrayerBeadsDiagram';

type ExtraTabMode = 'outline' | 'reference' | 'chart';

interface PrayerSessionViewProps {
  prayer: PrayerDefinition;
  stageIndex: number;
  onChangeStage: (nextIndex: number) => void;
  onBackToBooklet: () => void;
  onSelectPrayer: (prayerId: string) => void;
  prevPrayer?: PrayerDefinition;
  nextPrayer?: PrayerDefinition;
}

function renderFormattedText(text: string): React.ReactNode {
  const parts = text.split(/(\*[^*\n]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-sky-700 font-semibold">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const PrayerSessionView: React.FC<PrayerSessionViewProps> = ({
  prayer,
  stageIndex,
  onChangeStage,
  onBackToBooklet,
  onSelectPrayer,
  prevPrayer,
  nextPrayer,
}) => {
  const [isExtraOpen, setIsExtraOpen] = useState(false);
  const [extraTab, setExtraTab] = useState<ExtraTabMode>('outline');
  const [isDiagramFullscreen, setIsDiagramFullscreen] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const stages = useMemo<PrayerStage[]>(
    () => buildPrayerStages(prayer),
    [prayer]
  );

  useEffect(() => {
    setIsExtraOpen(false);
    setExtraTab('outline');
    setIsDiagramFullscreen(false);
    setIsCompleted(false);
  }, [prayer.id]);

  const safeStageIndex = Math.max(0, Math.min(stageIndex, stages.length - 1));
  const activeStage = stages[safeStageIndex];
  const isFirstStage = safeStageIndex === 0;
  const isLastStage = safeStageIndex === stages.length - 1;

  const completedSlots = useMemo(() => {
    const set = new Set<BeadSlotId>();
    for (let i = 0; i < safeStageIndex; i++) {
      stages[i].highlightedSlots.forEach((slot) => set.add(slot));
    }
    return set;
  }, [stages, safeStageIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (isExtraOpen) {
          e.preventDefault();
          setIsExtraOpen(false);
          return;
        }
        if (isDiagramFullscreen) {
          e.preventDefault();
          setIsDiagramFullscreen(false);
          return;
        }
      }

      if (isExtraOpen) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (!isLastStage) {
          setIsCompleted(false);
          onChangeStage(safeStageIndex + 1);
        } else {
          setIsCompleted(true);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (!isFirstStage) {
          setIsCompleted(false);
          onChangeStage(safeStageIndex - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isExtraOpen,
    isDiagramFullscreen,
    safeStageIndex,
    isFirstStage,
    isLastStage,
    onChangeStage,
  ]);

  useEffect(() => {
    const handleNativeBack = (e: Event) => {
      if (isExtraOpen) {
        e.preventDefault();
        setIsExtraOpen(false);
        return;
      }
      if (isDiagramFullscreen) {
        e.preventDefault();
        setIsDiagramFullscreen(false);
      }
    };

    window.addEventListener('meditations:back', handleNativeBack);
    return () => window.removeEventListener('meditations:back', handleNativeBack);
  }, [isExtraOpen, isDiagramFullscreen]);

  const handleNext = () => {
    if (isLastStage) {
      setIsCompleted(true);
    } else {
      setIsCompleted(false);
      onChangeStage(safeStageIndex + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirstStage) {
      setIsCompleted(false);
      onChangeStage(safeStageIndex - 1);
    }
  };

  const handleReset = () => {
    setIsCompleted(false);
    onChangeStage(0);
  };

  const handleSelectDiagramSlot = (slotId: BeadSlotId) => {
    setIsCompleted(false);
    const matches = stages.filter((st) => st.highlightedSlots.includes(slotId));
    if (matches.length === 0) return;

    const currentPos = matches.findIndex((m) => m.stageIndex === safeStageIndex);
    if (currentPos !== -1 && matches.length > 1) {
      onChangeStage(matches[(currentPos + 1) % matches.length].stageIndex);
      return;
    }

    const upcoming = matches.find((m) => m.stageIndex >= safeStageIndex);
    onChangeStage((upcoming ?? matches[0]).stageIndex);
  };

  const extraTabs: { id: ExtraTabMode; label: string }[] = [
    { id: 'outline', label: 'Outline' },
    ...(prayer.referenceReading
      ? [{ id: 'reference' as ExtraTabMode, label: 'Reading' }]
      : []),
    { id: 'chart', label: 'Chart' },
  ];

  return (
    <div className="flex flex-col h-[calc(100dvh-3.5rem)] sm:h-[calc(100dvh-4.25rem)] gap-1.5">
      {/* Lean Top Prayer Bar with Extra Button */}
      <div className="bg-tan-50 border border-tan-300 rounded-xl px-2.5 py-1.5 sm:px-4 sm:py-2 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h1
            className="font-serif text-lg sm:text-xl font-semibold leading-tight truncate"
            style={{ color: prayer.theme.primaryDarkText }}
          >
            {prayer.order}. {prayer.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setIsExtraOpen(true)}
          className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-tan-100 hover:bg-tan-200 border border-tan-300 text-tan-900 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-sky-600" />
          <span>Extra</span>
        </button>
      </div>

      {/* Main Diagram View (Supports Full Screen Mode) */}
      <div
        className={
          isDiagramFullscreen
            ? 'fixed inset-0 z-50 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] flex flex-col justify-between overflow-hidden'
            : 'relative flex-1 min-h-0 rounded-2xl border-2 overflow-hidden flex flex-col justify-between'
        }
        style={{
          backgroundColor: prayer.theme.paper,
          borderColor: prayer.theme.border,
        }}
      >
        {/* Quiet corner stage badge, Reset button & Diagram Full Screen toggle */}
        <div className="relative z-20 flex items-center justify-between gap-2 px-3 pt-2 shrink-0">
          <span
            className="text-[11px] font-semibold tracking-wide uppercase truncate"
            style={{ color: prayer.theme.primaryDarkText }}
          >
            {isDiagramFullscreen
              ? `${prayer.title} · ${activeStage.title}`
              : activeStage.title}
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[30px] px-2 py-0.5 rounded-lg hover:bg-tan-100 text-[11px] font-medium text-tan-700 inline-flex items-center gap-1 cursor-pointer"
              aria-label="Restart prayer"
            >
              <RotateCcw className="w-3 h-3 text-sky-600" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDiagramFullscreen((prev) => !prev)}
              aria-label={
                isDiagramFullscreen
                  ? 'Exit full screen'
                  : 'Full screen beads diagram'
              }
              className="min-h-[30px] px-2.5 py-0.5 rounded-lg border border-tan-300 bg-tan-100 hover:bg-tan-200 text-[11px] font-medium text-tan-900 inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              {isDiagramFullscreen ? (
                <>
                  <Minimize2 className="w-3 h-3 text-sky-600" />
                  <span>Exit</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3 h-3 text-sky-600" />
                  <span>Full Screen</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Diagram with Unboxed Text Inside the Bead Ring */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center px-1.5 sm:px-4">
          <PrayerBeadsDiagram
            prayer={prayer}
            activeStage={activeStage}
            completedSlots={completedSlots}
            onSelectSlot={handleSelectDiagramSlot}
            fullscreen={isDiagramFullscreen}
          >
            {/* Single Bead Text (Cross, Invitatory, Cruciform) */}
            {activeStage.kind === 'single' && (
              <div className="space-y-1.5">
                <p
                  className="text-center text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: prayer.theme.primaryDarkText }}
                >
                  {activeStage.title}
                </p>
                <p
                  className={`font-serif leading-snug text-tan-900 font-medium ${
                    activeStage.steps[0].alignText === 'left'
                      ? 'text-left text-[13.5px] sm:text-[17px] whitespace-pre-wrap'
                      : 'text-[15px] sm:text-xl whitespace-pre-line'
                  }`}
                >
                  {renderFormattedText(activeStage.steps[0].text)}
                </p>
                {activeStage.steps[0].instructionNote && (
                  <p
                    className={`text-[10.5px] sm:text-xs text-tan-700 italic leading-snug pt-0.5 ${
                      activeStage.steps[0].alignText === 'left' ? 'text-left' : ''
                    }`}
                  >
                    {activeStage.steps[0].instructionNote}
                  </p>
                )}
              </div>
            )}

            {/* Whole Week or Grouped Commandment Beads Text Printed Together on Diagram */}
            {activeStage.kind === 'week' && (
              <div className="text-left space-y-1">
                <p
                  className="text-center text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider pb-0.5 border-b border-black/10"
                  style={{ color: prayer.theme.primaryDarkText }}
                >
                  {activeStage.title} · {activeStage.subtitle}
                </p>
                <ol className="space-y-0.5 sm:space-y-1">
                  {activeStage.steps.map((bead) => {
                    const beadNumber = bead.beadSlotId.split('-')[1];
                    return (
                      <li key={bead.id} className="flex items-baseline gap-1.5">
                        <span
                          className="text-[10.5px] sm:text-[11px] font-bold tabular-nums shrink-0"
                          style={{ color: prayer.theme.primaryDarkText }}
                        >
                          {beadNumber}.
                        </span>
                        <div className="min-w-0">
                          {bead.referenceExcerpt ? (
                            <p className="font-serif text-[13px] sm:text-[16px] leading-tight whitespace-pre-line text-tan-900 font-medium">
                              <span
                                className="font-bold"
                                style={{ color: prayer.theme.primaryDarkText }}
                              >
                                {bead.shortLabel ?? bead.text}:
                              </span>{' '}
                              {bead.referenceExcerpt}
                            </p>
                          ) : (
                            <p className="font-serif text-[13px] sm:text-[16px] leading-tight whitespace-pre-line text-tan-900 font-medium">
                              {renderFormattedText(bead.text)}
                            </p>
                          )}
                          {bead.instructionNote && (
                            <p className="mt-0.5 text-[10.5px] sm:text-xs text-tan-700 italic leading-tight">
                              {bead.instructionNote}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            {/* Our Father Line 5 Detour */}
            {activeStage.kind === 'detour' && (
              <div className="space-y-1.5">
                <p
                  className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: prayer.theme.primaryDarkText }}
                >
                  Line 5 Detour · C4 → C2 → C3
                </p>
                <p className="font-serif text-base sm:text-xl font-semibold text-tan-900">
                  “{activeStage.steps[0]?.text}”
                </p>
                <p className="text-[11px] sm:text-xs text-sky-700 leading-snug">
                  Skip to Cruciform 4, repeat Line 5 from Cruciform 4 to 2, and return to Cruciform 3.
                </p>
              </div>
            )}

            {/* Completion Prompt */}
            {isCompleted && (
              <div className="mt-2 pt-2 border-t border-black/10 flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700">
                  <Check className="w-3.5 h-3.5" />
                  Amen
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-2.5 py-1 rounded-md border border-tan-300 bg-tan-50 text-tan-900 text-[11px] font-medium cursor-pointer"
                >
                  Pray Again
                </button>
                <button
                  type="button"
                  onClick={onBackToBooklet}
                  aria-label="Home"
                  className="min-h-[28px] min-w-[28px] px-2 py-1 rounded-md bg-sky-600 text-white inline-flex items-center justify-center cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </PrayerBeadsDiagram>
        </div>

        {/* Small Previous & Next Arrows at the Bottom of the Diagram */}
        <div className="relative z-20 flex items-center justify-between gap-2 px-3 py-1.5 sm:px-4 sm:py-2 border-t border-black/10 bg-[#FFFDF4]/95 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            disabled={isFirstStage}
            aria-label="Previous section"
            className="min-h-[40px] min-w-[44px] px-3 rounded-xl border border-tan-300 bg-tan-100 hover:bg-tan-200 disabled:opacity-35 disabled:pointer-events-none text-tan-900 inline-flex items-center justify-center gap-1 text-xs font-medium transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <div className="min-w-0 text-center">
            <p className="text-xs font-medium text-tan-900 truncate">
              {activeStage.title}
            </p>
            <p className="text-[11px] text-tan-600 tabular-nums">
              {safeStageIndex + 1} / {stages.length}
            </p>
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label={isLastStage ? 'Complete prayer' : 'Next section'}
            className="min-h-[40px] min-w-[44px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white inline-flex items-center justify-center gap-1 text-xs font-medium transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline">
              {isLastStage ? 'Finish' : 'Next'}
            </span>
            {isLastStage ? (
              <Check className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Extra Full Screen Mode: Outline, Reading, and Chart */}
      {isExtraOpen && (
        <div
          className="fixed inset-0 z-50 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] bg-tan-100 flex flex-col overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={`${prayer.title} Extra`}
        >
          {/* Full-screen Extra Header Bar */}
          <div className="bg-tan-50 border-b border-tan-300 px-3 py-2 sm:px-6 sm:py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <h2
                className="font-serif text-lg sm:text-xl font-semibold leading-tight truncate"
                style={{ color: prayer.theme.primaryDarkText }}
              >
                {prayer.order}. {prayer.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div
                className={`grid gap-0.5 p-0.5 bg-tan-100 border border-tan-300 rounded-lg shrink-0 ${
                  extraTabs.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                }`}
                role="tablist"
                aria-label="Extra prayer resources"
              >
                {extraTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={extraTab === tab.id}
                    onClick={() => setExtraTab(tab.id)}
                    className={`min-h-[32px] px-2.5 sm:px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap text-center cursor-pointer ${
                      extraTab === tab.id
                        ? 'bg-sky-600 text-white'
                        : 'text-tan-800 hover:bg-tan-200/70'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsExtraOpen(false)}
                aria-label="Close Extra view"
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-tan-100 hover:bg-tan-200 border border-tan-300 text-tan-900 inline-flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 text-sky-600" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>
          </div>

          {/* Full-screen Extra Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6">
            <div className="max-w-4xl mx-auto space-y-6">
              {/* Tab 1: Full Section Outline */}
              {extraTab === 'outline' && (
                <div
                  className="rounded-2xl border-2 p-4 sm:p-8 space-y-6"
                  style={{
                    backgroundColor: prayer.theme.paper,
                    borderColor: prayer.theme.border,
                  }}
                >
                  <div className="pb-3 border-b border-black/10">
                    <h3
                      className="font-serif text-2xl sm:text-3xl font-semibold"
                      style={{ color: prayer.theme.primaryDarkText }}
                    >
                      {prayer.title} — Section Outline
                    </h3>
                  </div>

                  <div className="space-y-6">
                    {stages.map((st) => {
                      const isCurrent = st.stageIndex === safeStageIndex;
                      return (
                        <section
                          key={st.id}
                          className={`rounded-xl border p-3.5 sm:p-4 ${
                            isCurrent
                              ? 'border-sky-400 bg-sky-50/50'
                              : 'border-tan-200 bg-transparent'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 pb-2 border-b border-tan-200">
                            <h4 className="font-serif text-lg sm:text-xl font-semibold text-tan-900">
                              {st.stageIndex + 1}. {st.title}
                            </h4>
                            <button
                              type="button"
                              onClick={() => {
                                setIsCompleted(false);
                                onChangeStage(st.stageIndex);
                                setIsExtraOpen(false);
                              }}
                              className="min-h-[32px] px-3 py-1 rounded-lg border border-tan-300 bg-tan-50 hover:bg-sky-600 hover:border-sky-600 hover:text-white text-tan-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {isCurrent ? 'Current' : 'View on Beads'}
                            </button>
                          </div>

                          <div className="mt-2.5 space-y-2">
                            {st.steps.map((bead) => {
                              const beadNumber =
                                st.kind === 'week'
                                  ? bead.beadSlotId.split('-')[1]
                                  : null;
                              return (
                                <div key={bead.id} className="flex items-start gap-2.5">
                                  <span
                                    className="mt-1 w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{
                                      backgroundColor:
                                        bead.beadKind === 'cruciform' ||
                                        bead.beadKind === 'invitatory'
                                          ? prayer.theme.cruciform
                                          : prayer.theme.primary,
                                    }}
                                    aria-hidden="true"
                                  />
                                  <div className="min-w-0">
                                    {bead.referenceExcerpt ? (
                                      <p className="font-serif text-base sm:text-lg text-tan-900 whitespace-pre-line leading-snug">
                                        {beadNumber ? `${beadNumber}. ` : ''}
                                        <span
                                          className="font-bold"
                                          style={{ color: prayer.theme.primaryDarkText }}
                                        >
                                          {bead.shortLabel ?? bead.text}:
                                        </span>{' '}
                                        {bead.referenceExcerpt}
                                      </p>
                                    ) : (
                                      <p className="font-serif text-base sm:text-lg text-tan-900 whitespace-pre-line leading-snug">
                                        {beadNumber ? `${beadNumber}. ` : ''}
                                        {renderFormattedText(bead.text)}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 2: Accompanying Scripture / Reference Reading */}
              {extraTab === 'reference' && prayer.referenceReading && (
                <article
                  className="max-w-3xl mx-auto rounded-2xl border-2 p-5 sm:p-8"
                  style={{
                    backgroundColor: prayer.theme.paper,
                    borderColor: prayer.theme.border,
                  }}
                >
                  <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-black/10">
                    <h3
                      className="font-serif text-2xl sm:text-3xl font-semibold italic"
                      style={{ color: prayer.theme.primaryDarkText }}
                    >
                      {prayer.referenceReading.title}
                    </h3>
                    {prayer.referenceReading.citation && (
                      <span className="font-serif italic text-xs sm:text-sm text-tan-600 shrink-0">
                        {prayer.referenceReading.citation}
                      </span>
                    )}
                  </div>

                  {prayer.referenceReading.intro && (
                    <p className="mt-4 font-serif text-lg sm:text-xl text-tan-900 leading-relaxed">
                      {prayer.referenceReading.intro}
                    </p>
                  )}

                  {prayer.referenceReading.paragraphs && (
                    <div className="mt-4 space-y-4 font-serif text-lg sm:text-xl text-tan-900 leading-relaxed">
                      {prayer.referenceReading.paragraphs.map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>
                  )}

                  {prayer.referenceReading.numberedLines && (
                    <dl className="mt-4 space-y-3 font-serif text-base sm:text-lg text-tan-900 leading-relaxed">
                      {prayer.referenceReading.numberedLines.map((item) => (
                        <div key={item.label} className="flex items-baseline gap-2.5 sm:gap-3">
                          <dt
                            className="font-semibold w-7 shrink-0 text-right tabular-nums"
                            style={{ color: prayer.theme.primaryDarkText }}
                          >
                            {item.label}
                          </dt>
                          <dd className="whitespace-pre-line">{item.text}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {prayer.referenceReading.footnote && (
                    <p className="mt-6 pt-3 border-t border-black/10 font-serif italic text-sm text-tan-700">
                      {prayer.referenceReading.footnote}
                    </p>
                  )}
                </article>
              )}

              {/* Tab 3: Original Prayer Diagram Image(s) */}
              {extraTab === 'chart' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {prayer.chartImages.map((img) => (
                    <figure
                      key={img.src}
                      className="rounded-2xl border-2 p-3 flex flex-col items-center"
                      style={{
                        backgroundColor: prayer.theme.paper,
                        borderColor: prayer.theme.border,
                      }}
                    >
                      <img
                        src={img.src}
                        alt={`${prayer.title} — ${img.label}`}
                        referrerPolicy="no-referrer"
                        className="w-full max-w-md h-auto rounded-xl border border-black/10 object-contain"
                      />
                      <figcaption className="mt-2 font-serif italic text-sm text-tan-700">
                        {prayer.title} · {img.label}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}

              {/* Prev/Next Prayer links at bottom of Extra full-screen view */}
              <div className="pt-3 border-t border-tan-300 flex items-center justify-between gap-2 text-xs sm:text-sm">
                {prevPrayer ? (
                  <button
                    type="button"
                    onClick={() => onSelectPrayer(prevPrayer.id)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 font-medium text-tan-800 hover:text-sky-700 truncate cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    <span className="truncate">{prevPrayer.title}</span>
                  </button>
                ) : (
                  <span />
                )}

                {nextPrayer ? (
                  <button
                    type="button"
                    onClick={() => onSelectPrayer(nextPrayer.id)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 font-medium text-tan-800 hover:text-sky-700 truncate cursor-pointer"
                  >
                    <span className="truncate">{nextPrayer.title}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onBackToBooklet}
                    className="min-h-[40px] inline-flex items-center gap-1.5 font-medium text-sky-700 hover:text-sky-600 cursor-pointer"
                  >
                    <span>Booklet Index</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
