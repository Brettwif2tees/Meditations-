import { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Home, Monitor, Moon, Sun } from 'lucide-react';
import { BeadGuideView } from './components/BeadGuideView';
import { BookletCover } from './components/BookletCover';
import { CrossAnchorIcon } from './components/CrossAnchorIcon';
import { PrayerSessionView } from './components/PrayerSessionView';
import { PRAYERS } from './data/prayers';

type ActiveRoute =
  | { view: 'cover' }
  | { view: 'guide' }
  | { view: 'prayer'; prayerId: string };

interface LastSession {
  prayerId: string;
  stageIndex: number;
}

type ThemePreference = 'light' | 'dark' | 'system';

const STORAGE_LAST_SESSION_KEY = 'meditative_prayers_last_session_v1';
const STORAGE_THEME_PREFERENCE_KEY = 'meditations_theme_preference_v1';

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>({ view: 'cover' });
  const [themePreference, setThemePreference] = useState<ThemePreference>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_PREFERENCE_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        return saved;
      }
      return 'system';
    } catch {
      return 'system';
    }
  });
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [lastSession, setLastSession] = useState<LastSession | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_LAST_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as LastSession;
      if (parsed && typeof parsed.prayerId === 'string' && typeof parsed.stageIndex === 'number') {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!lastSession) return;
    try {
      localStorage.setItem(STORAGE_LAST_SESSION_KEY, JSON.stringify(lastSession));
    } catch {
      // Ignore storage errors
    }
  }, [lastSession]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemPrefersDark(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  const isDark =
    themePreference === 'dark' ||
    (themePreference === 'system' && systemPrefersDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#141210' : '#f5ede0');
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_THEME_PREFERENCE_KEY, themePreference);
    } catch {
      // Ignore storage errors
    }
  }, [themePreference]);

  const openPrayer = useCallback(
    (prayerId: string) => {
      setLastSession((prev) => {
        // Keep saved progress if returning to the last opened prayer; reset any other prayer to start
        if (prev && prev.prayerId === prayerId) {
          return prev;
        }
        return { prayerId, stageIndex: 0 };
      });
      setRoute({ view: 'prayer', prayerId });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const resumeLastPrayer = useCallback(() => {
    if (!lastSession) return;
    setRoute({ view: 'prayer', prayerId: lastSession.prayerId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lastSession]);

  const openCover = useCallback(() => {
    setRoute({ view: 'cover' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openGuide = useCallback(() => {
    setRoute({ view: 'guide' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStageChange = useCallback((prayerId: string, nextStage: number) => {
    setLastSession({ prayerId, stageIndex: nextStage });
  }, []);

  const cycleThemePreference = useCallback(() => {
    setThemePreference((prev) => {
      if (prev === 'system') return 'light';
      if (prev === 'light') return 'dark';
      return 'system';
    });
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let removeListener: (() => void) | undefined;

    CapacitorApp.addListener('backButton', () => {
      const backEvent = new CustomEvent('meditations:back', { cancelable: true });
      const notHandled = window.dispatchEvent(backEvent);
      if (!notHandled) return;

      if (route.view !== 'cover') {
        openCover();
      } else {
        void CapacitorApp.exitApp();
      }
    }).then((handle) => {
      removeListener = () => {
        void handle.remove();
      };
    });

    return () => {
      removeListener?.();
    };
  }, [route.view, openCover]);

  const activePrayerIdx =
    route.view === 'prayer'
      ? PRAYERS.findIndex((p) => p.id === route.prayerId)
      : -1;
  const activePrayer = activePrayerIdx >= 0 ? PRAYERS[activePrayerIdx] : undefined;
  const prevPrayer = activePrayerIdx > 0 ? PRAYERS[activePrayerIdx - 1] : undefined;
  const nextPrayer =
    activePrayerIdx >= 0 && activePrayerIdx < PRAYERS.length - 1
      ? PRAYERS[activePrayerIdx + 1]
      : undefined;

  const isPrayerView = route.view === 'prayer';

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-tan-100 text-tan-900">
      {/* Lean Three-Zone Top Bar */}
      <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)] bg-tan-50/95 backdrop-blur-md border-b border-tan-300">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-11 sm:h-12 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={openCover}
            className="inline-flex items-center gap-2 font-serif text-lg sm:text-xl font-semibold text-tan-900 hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CrossAnchorIcon size={26} />
            <span>Meditations</span>
          </button>

          <nav
            aria-label="Primary booklet navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-tan-700"
          >
            <button
              type="button"
              onClick={openCover}
              className={`hover:text-tan-900 hover:underline underline-offset-4 decoration-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.view === 'cover' ? 'text-sky-700 underline' : ''
              }`}
            >
              Contents
            </button>
            <button
              type="button"
              onClick={openGuide}
              className={`hover:text-tan-900 hover:underline underline-offset-4 decoration-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.view === 'guide' ? 'text-sky-700 underline' : ''
              }`}
            >
              Bead Guide
            </button>
            <button
              type="button"
              onClick={() => openPrayer('our-father')}
              className={`hover:text-tan-900 hover:underline underline-offset-4 decoration-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.view === 'prayer' && route.prayerId === 'our-father'
                  ? 'text-sky-700 underline'
                  : ''
              }`}
            >
              Our Father
            </button>
            <button
              type="button"
              onClick={() => openPrayer('credo')}
              className={`hover:text-tan-900 hover:underline underline-offset-4 decoration-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.view === 'prayer' && route.prayerId === 'credo'
                  ? 'text-sky-700 underline'
                  : ''
              }`}
            >
              Credo
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {route.view === 'cover' && (
              <button
                type="button"
                onClick={cycleThemePreference}
                aria-label={
                  themePreference === 'light'
                    ? 'Theme: Light. Switch to dark mode'
                    : themePreference === 'dark'
                      ? 'Theme: Dark. Switch to system mode'
                      : 'Theme: System. Switch to light mode'
                }
                title={
                  themePreference === 'light'
                    ? 'Light mode (click to change)'
                    : themePreference === 'dark'
                      ? 'Dark mode (click to change)'
                      : 'System theme (click to change)'
                }
                className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg border border-tan-300 bg-tan-100 hover:bg-tan-200 text-tan-800 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                {themePreference === 'light' && (
                  <Sun className="w-4 h-4 text-sky-600 shrink-0" />
                )}
                {themePreference === 'dark' && (
                  <Moon className="w-4 h-4 text-sky-600 shrink-0" />
                )}
                {themePreference === 'system' && (
                  <Monitor className="w-4 h-4 text-sky-600 shrink-0" />
                )}
              </button>
            )}

            {route.view !== 'cover' && (
              <button
                type="button"
                onClick={openCover}
                aria-label="Home"
                className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg bg-sky-600 hover:bg-sky-700 text-white transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <Home className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Booklet Canvas */}
      <main
        className={`flex-1 w-full max-w-6xl mx-auto ${
          isPrayerView ? 'px-2 sm:px-4 py-1.5 sm:py-3' : 'px-3 sm:px-6 py-4 sm:py-6'
        }`}
      >
        {route.view === 'cover' && (
          <BookletCover
            lastSession={lastSession}
            onResumeLastPrayer={resumeLastPrayer}
            onSelectPrayer={openPrayer}
            onOpenGuide={openGuide}
            isDark={isDark}
          />
        )}

        {route.view === 'guide' && (
          <BeadGuideView
            onStartPrayer={openPrayer}
          />
        )}

        {route.view === 'prayer' && activePrayer && (
          <PrayerSessionView
            prayer={activePrayer}
            stageIndex={
              lastSession && lastSession.prayerId === activePrayer.id
                ? lastSession.stageIndex
                : 0
            }
            onChangeStage={(idx) => handleStageChange(activePrayer.id, idx)}
            onBackToBooklet={openCover}
            onSelectPrayer={openPrayer}
            prevPrayer={prevPrayer}
            nextPrayer={nextPrayer}
            isDark={isDark}
          />
        )}
      </main>

      {/* Quiet Colophon Footer on Cover & Guide */}
      {!isPrayerView && (
        <footer className="border-t border-tan-300 bg-tan-50/70 mt-auto">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-tan-600">
            <div className="inline-flex items-center gap-2">
              <CrossAnchorIcon size={20} />
              <span>Meditations</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openCover}
                className="hover:text-sky-700 transition-colors cursor-pointer"
              >
                Contents
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={openGuide}
                className="hover:text-sky-700 transition-colors cursor-pointer"
              >
                Bead Guide
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
