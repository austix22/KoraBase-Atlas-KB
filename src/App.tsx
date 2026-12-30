import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Compass,
  Database,
  FlaskConical,
  Home,
  Languages,
  Moon,
  Search,
  SlidersHorizontal,
  StickyNote,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CodeLanguage,
  KoraBaseDbState,
  NavSection,
  RepasoSrsRow,
  RetoResueltoRow,
  UiPreferences,
} from './types/atlas';
import {
  LocalFileHandle,
  createInitialDbState,
  loadUiPreferences,
  pickSaveDbHandle,
  saveUiPreference,
  writeDbToHandle,
} from './lib/storage';
import { playUiSound, useUiSound } from './lib/sound';
import { ALL_LESSONS, ALL_MODULES, findModuleById } from './data/curriculum';
import { HomeView } from './components/HomeView';
import type { PracticeTab } from './components/PracticeView';
import type { AtlasTab } from './components/AtlasView';
import { InteractiveDotGrid } from './components/InteractiveDotGrid';
import { LabId } from './components/labs/labTypes';
import { AppLocale, LOCALE_OPTIONS, useI18n } from './lib/i18n';
import { StickerIcon } from './components/StickerIcon';
import { KoraBaseLogo } from './components/KoraBaseLogo';
import { KoraAssistant } from './components/KoraAssistant';
import {
  GamificationState,
  getLevelInfo,
  loadGamificationState,
} from './lib/gamification';
import type { LucideProps } from 'lucide-react';

// Code-split heavy views and modals so initial load stays fast on mobile
const RouteView = lazy(() =>
  import('./components/RouteView').then((m) => ({ default: m.RouteView }))
);
const SimulatorsView = lazy(() =>
  import('./components/SimulatorsView').then((m) => ({ default: m.SimulatorsView }))
);
const PracticeView = lazy(() =>
  import('./components/PracticeView').then((m) => ({ default: m.PracticeView }))
);
const AtlasView = lazy(() =>
  import('./components/AtlasView').then((m) => ({ default: m.AtlasView }))
);
const PortfolioView = lazy(() =>
  import('./components/PortfolioView').then((m) => ({ default: m.PortfolioView }))
);
const LessonStudio = lazy(() =>
  import('./components/LessonStudio').then((m) => ({ default: m.LessonStudio }))
);
const LocalDbModal = lazy(() =>
  import('./components/LocalDbModal').then((m) => ({ default: m.LocalDbModal }))
);
const CommandPalette = lazy(() =>
  import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette }))
);
const FloatingStudyDock = lazy(() =>
  import('./components/FloatingStudyDock').then((m) => ({ default: m.FloatingStudyDock }))
);
const LegalAboutModal = lazy(() =>
  import('./components/LegalAboutModal').then((m) => ({ default: m.LegalAboutModal }))
);

const LazyViewFallback = (
  <div className="surface-tactile rounded-2xl p-8 text-center text-sm font-bold text-[#475569] dark:text-[#CBD5E1] animate-pulse">
    Cargando módulo interactivo...
  </div>
);

const COMPLETED_LESSONS_STORAGE_KEY = 'korabase_completed_lessons_v1';
const TRIED_LABS_STORAGE_KEY = 'korabase_tried_labs_v1';
const SOLVED_CHALLENGES_STORAGE_KEY = 'korabase_solved_challenges_v1';
const SRS_REVIEWS_STORAGE_KEY = 'korabase_srs_reviews_v1';

function loadLocalCompletedLessons(): Set<string> {
  try {
    const raw = localStorage.getItem(COMPLETED_LESSONS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === 'string'));
    }
  } catch {
    // ignore malformed localStorage state
  }
  return new Set();
}

function loadLocalTriedLabs(): Set<LabId> {
  try {
    const raw = localStorage.getItem(TRIED_LABS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is LabId => typeof item === 'string'));
    }
  } catch {
    // ignore malformed localStorage state
  }
  return new Set();
}

function loadLocalSolvedChallenges(): RetoResueltoRow[] {
  try {
    const raw = localStorage.getItem(SOLVED_CHALLENGES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as RetoResueltoRow[];
  } catch {
    // ignore malformed localStorage state
  }
  return [];
}

function loadLocalSrsReviews(): RepasoSrsRow[] {
  try {
    const raw = localStorage.getItem(SRS_REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as RepasoSrsRow[];
  } catch {
    // ignore malformed localStorage state
  }
  return [];
}

export default function App() {
  const { locale, setLocale, t } = useI18n();

  const navItems: Array<{
    id: NavSection;
    label: string;
    subtitle: string;
    icon: React.ComponentType<LucideProps>;
    color: string;
  }> = [
    {
      id: 'inicio',
      label: t.navHome,
      subtitle: t.navHomeSub,
      icon: Home,
      color: '#4F46E5',
    },
    {
      id: 'ruta',
      label: t.navRoute,
      subtitle: t.navRouteSub,
      icon: Compass,
      color: '#6366F1',
    },
    {
      id: 'simuladores',
      label: t.navSimulators,
      subtitle: t.navSimulatorsSub,
      icon: FlaskConical,
      color: '#F59E0B',
    },
    {
      id: 'practicar',
      label: t.navPractice,
      subtitle: t.navPracticeSub,
      icon: Terminal,
      color: '#8B5CF6',
    },
    {
      id: 'atlas',
      label: t.navAtlas,
      subtitle: t.navAtlasSub,
      icon: BookOpen,
      color: '#EC4899',
    },
  ];

  // UI Preferences persisted strictly in localStorage
  const [prefs, setPrefs] = useState<UiPreferences>(() => loadUiPreferences());

  // Live Duolingo-style Gamification HUD (Streak, XP, Level)
  const [gamification, setGamification] = useState<GamificationState>(() =>
    loadGamificationState(loadLocalCompletedLessons().size)
  );
  useEffect(() => {
    const sync = () => setGamification(loadGamificationState(loadLocalCompletedLessons().size));
    window.addEventListener('korabase-gamification-updated', sync);
    return () => window.removeEventListener('korabase-gamification-updated', sync);
  }, []);
  const levelInfo = useMemo(() => getLevelInfo(gamification.xp), [gamification.xp]);

  // Freely movable floating study dock
  const [isFloatingDockOpen, setIsFloatingDockOpen] = useState(false);

  // Navigation & active views
  const [section, setSection] = useState<NavSection>('inicio');
  const [practiceTab, setPracticeTab] = useState<PracticeTab>('retos');
  const [atlasTab, setAtlasTab] = useState<AtlasTab>('enciclopedia');
  const [pendingTechGuideId, setPendingTechGuideId] = useState<string | null>(null);
  const [pendingTemplateId, setPendingTemplateId] = useState<string | null>(null);
  const [pendingLabId, setPendingLabId] = useState<LabId | null>(null);
  const [simulatorsResetTick, setSimulatorsResetTick] = useState(0);

  // Active Lesson Studio state (Module -> Lesson -> Step)
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeLessonStep, setActiveLessonStep] = useState<number>(1);

  // Local optional `.db` state (null = Modo libre by default)
  const [dbState, setDbState] = useState<KoraBaseDbState | null>(null);
  const [fileHandle, setFileHandle] = useState<LocalFileHandle | null>(null);
  const [freeCompletedIds, setFreeCompletedIds] = useState<Set<string>>(() =>
    loadLocalCompletedLessons()
  );
  const [freeTriedLabs, setFreeTriedLabs] = useState<Set<LabId>>(() =>
    loadLocalTriedLabs()
  );
  const [freeSolvedChallenges, setFreeSolvedChallenges] = useState<RetoResueltoRow[]>(() =>
    loadLocalSolvedChallenges()
  );
  const [, setFreeSrsReviews] = useState<RepasoSrsRow[]>(() =>
    loadLocalSrsReviews()
  );

  // Modals & Popovers
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileSettingsOpen, setIsMobileSettingsOpen] = useState(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [prefs.theme]);

  // Mark onboarding_seen once mounted cleanly
  useEffect(() => {
    if (!prefs.onboarding_seen) {
      saveUiPreference('onboarding_seen', true);
      setPrefs((p) => ({ ...p, onboarding_seen: true }));
    }
  }, [prefs.onboarding_seen]);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const playSound = useUiSound(prefs.sound_enabled);

  // Persist to linked File System Access handle if present
  const commitDbUpdate = useCallback(
    (updater: (prev: KoraBaseDbState) => KoraBaseDbState) => {
      setDbState((prev) => {
        if (!prev) return null;
        const next: KoraBaseDbState = {
          ...updater(prev),
          actualizado_en: new Date().toISOString(),
        };
        if (fileHandle) {
          writeDbToHandle(fileHandle, next).catch(() => {});
        }
        return next;
      });
    },
    [fileHandle]
  );

  const handleToggleTheme = () => {
    const nextTheme = prefs.theme === 'light' ? 'dark' : 'light';
    saveUiPreference('theme', nextTheme);
    setPrefs((p) => ({ ...p, theme: nextTheme }));
    playUiSound('toggle', prefs.sound_enabled);
  };

  const handleToggleSound = () => {
    const nextSound = !prefs.sound_enabled;
    saveUiPreference('sound_enabled', nextSound);
    setPrefs((p) => ({ ...p, sound_enabled: nextSound }));
    if (nextSound) {
      playUiSound('toggle', true);
    }
  };

  const handleChangePreferredLanguage = (lang: CodeLanguage) => {
    saveUiPreference('preferred_language', lang);
    setPrefs((p) => ({ ...p, preferred_language: lang }));
    if (dbState) {
      const now = new Date().toISOString();
      commitDbUpdate((prev) => ({
        ...prev,
        usuario_config: [
          ...prev.usuario_config.filter((c) => c.clave !== 'lenguaje_preferido'),
          { clave: 'lenguaje_preferido', valor: lang, actualizado_en: now },
        ],
      }));
    }
  };

  const handleActivateDb = async (withFilePicker: boolean) => {
    const initial = createInitialDbState(prefs.preferred_language);
    if (withFilePicker) {
      const handle = await pickSaveDbHandle('korabase-progreso.db');
      if (handle) {
        const named = { ...initial, archivo_nombre: handle.name };
        await writeDbToHandle(handle, named);
        setFileHandle(handle);
        setDbState(named);
        return;
      }
    }
    setFileHandle(null);
    setDbState(initial);
  };

  const handleImportDb = (imported: KoraBaseDbState) => {
    setFileHandle(null);
    setDbState(imported);
  };

  const handleDisableDb = () => {
    setFileHandle(null);
    setDbState(null);
  };

  const handleNavigate = (target: NavSection, subTab?: string) => {
    setActiveModuleId(null);
    setActiveLessonId(null);
    if (target === 'practicar' && subTab === 'laboratorios') {
      setPendingLabId(null);
      setSimulatorsResetTick((n) => n + 1);
      setSection('simuladores');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (target === 'simuladores') {
      setPendingLabId(null);
      setSimulatorsResetTick((n) => n + 1);
    }
    setSection(target);
    if (target === 'practicar' && (subTab === 'retos' || subTab === 'srs')) {
      setPracticeTab(subTab);
    }
    if (target === 'atlas' && subTab) {
      setAtlasTab(subTab as AtlasTab);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenModule = (moduleId: string, lessonId?: string, step = 1) => {
    const mod = findModuleById(moduleId);
    if (!mod) return;
    const targetLesson =
      (lessonId && mod.lessons.find((l) => l.id === lessonId)) || mod.lessons[0];
    setActiveModuleId(mod.id);
    setActiveLessonId(targetLesson.id);
    setActiveLessonStep(step);
    if (dbState) {
      const now = new Date().toISOString();
      commitDbUpdate((prev) => {
        const existing = prev.lecciones_completadas.find(
          (l) => l.leccion_id === targetLesson.id
        );
        const others = prev.lecciones_completadas.filter(
          (l) => l.leccion_id !== targetLesson.id
        );
        return {
          ...prev,
          lecciones_completadas: [
            ...others,
            {
              leccion_id: targetLesson.id,
              paso_actual: step,
              completada: existing?.completada ?? false,
              ultima_visita: now,
            },
          ],
        };
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLessonInModule = (lessonId: string) => {
    if (!activeModuleId) return;
    handleOpenModule(activeModuleId, lessonId, 1);
  };

  const handleLessonStepChange = (lessonId: string, step: number) => {
    setActiveLessonStep(step);
    if (dbState) {
      const now = new Date().toISOString();
      commitDbUpdate((prev) => {
        const existing = prev.lecciones_completadas.find(
          (l) => l.leccion_id === lessonId
        );
        const others = prev.lecciones_completadas.filter(
          (l) => l.leccion_id !== lessonId
        );
        return {
          ...prev,
          lecciones_completadas: [
            ...others,
            {
              leccion_id: lessonId,
              paso_actual: step,
              completada: existing?.completada ?? false,
              ultima_visita: now,
            },
          ],
        };
      });
    }
  };

  const handleCompleteLesson = (lessonId: string) => {
    setFreeCompletedIds((prev) => {
      const next = new Set(prev);
      next.add(lessonId);
      try {
        localStorage.setItem(
          COMPLETED_LESSONS_STORAGE_KEY,
          JSON.stringify(Array.from(next))
        );
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
    if (dbState) {
      const now = new Date().toISOString();
      commitDbUpdate((prev) => {
        const others = prev.lecciones_completadas.filter(
          (l) => l.leccion_id !== lessonId
        );
        return {
          ...prev,
          lecciones_completadas: [
            ...others,
            {
              leccion_id: lessonId,
              paso_actual: 4,
              completada: true,
              ultima_visita: now,
            },
          ],
        };
      });
    }
  };

  const handleSolveChallengeLevel = (
    moduleId: string,
    level: 1 | 2 | 3,
    lang: CodeLanguage
  ) => {
    const now = new Date().toISOString();
    setFreeSolvedChallenges((prev) => {
      const others = prev.filter(
        (r) => !(r.reto_id === moduleId && r.nivel === level)
      );
      const next: RetoResueltoRow[] = [
        ...others,
        { reto_id: moduleId, nivel: level, lenguaje: lang, resuelto_en: now },
      ];
      try {
        localStorage.setItem(SOLVED_CHALLENGES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });

    if (!dbState) return;
    commitDbUpdate((prev) => {
      const others = prev.retos_resueltos.filter(
        (r) => !(r.reto_id === moduleId && r.nivel === level)
      );
      return {
        ...prev,
        retos_resueltos: [
          ...others,
          { reto_id: moduleId, nivel: level, lenguaje: lang, resuelto_en: now },
        ],
      };
    });
  };

  const handleRecordSrsReview = (
    cardId: string,
    rating: 'again' | 'good' | 'easy'
  ) => {
    const days = rating === 'again' ? 1 : rating === 'good' ? 4 : 9;
    const nextDate = new Date(Date.now() + days * 86400000).toISOString();
    setFreeSrsReviews((prev) => {
      const existing = prev.find((r) => r.tarjeta_id === cardId);
      const others = prev.filter((r) => r.tarjeta_id !== cardId);
      const next: RepasoSrsRow[] = [
        ...others,
        {
          tarjeta_id: cardId,
          facilidad: rating === 'easy' ? 2.7 : rating === 'good' ? 2.5 : 2.1,
          intervalo_dias: days,
          proximo_repaso: nextDate,
          repeticiones: (existing?.repeticiones ?? 0) + 1,
        },
      ];
      try {
        localStorage.setItem(SRS_REVIEWS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });

    if (!dbState) return;
    commitDbUpdate((prev) => {
      const existing = prev.repasos_srs.find((r) => r.tarjeta_id === cardId);
      const others = prev.repasos_srs.filter((r) => r.tarjeta_id !== cardId);
      return {
        ...prev,
        repasos_srs: [
          ...others,
          {
            tarjeta_id: cardId,
            facilidad: rating === 'easy' ? 2.7 : rating === 'good' ? 2.5 : 2.1,
            intervalo_dias: days,
            proximo_repaso: nextDate,
            repeticiones: (existing?.repeticiones ?? 0) + 1,
          },
        ],
      };
    });
  };

  const handleOpenLab = (labId: LabId) => {
    setActiveModuleId(null);
    setActiveLessonId(null);
    setPendingLabId(labId);
    setSection('simuladores');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAtlasResource = (tab: AtlasTab, techGuideId?: string) => {
    setPendingTechGuideId(techGuideId ?? null);
    handleNavigate('atlas', tab);
  };

  const handleOpenTemplate = (templateId?: string) => {
    setPendingTemplateId(templateId ?? null);
    handleNavigate('atlas', 'plantillas');
  };

  const triedLabIds = useMemo<Set<LabId>>(() => {
    if (dbState) {
      const cfg = dbState.usuario_config.find((c) => c.clave === 'laboratorios_probados');
      if (cfg) {
        try {
          const parsed = JSON.parse(cfg.valor);
          if (Array.isArray(parsed)) {
            return new Set(parsed as LabId[]);
          }
        } catch {
          // ignore malformed config value
        }
      }
      return new Set();
    }
    return freeTriedLabs;
  }, [dbState, freeTriedLabs]);

  const handleMarkLabTried = useCallback(
    (labId: LabId) => {
      setFreeTriedLabs((prev) => {
        if (prev.has(labId)) return prev;
        const next = new Set(prev);
        next.add(labId);
        try {
          localStorage.setItem(TRIED_LABS_STORAGE_KEY, JSON.stringify(Array.from(next)));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });

      if (dbState) {
        const now = new Date().toISOString();
        commitDbUpdate((prev) => {
          const existing = prev.usuario_config.find(
            (c) => c.clave === 'laboratorios_probados'
          );
          let current: LabId[] = [];
          if (existing) {
            try {
              const parsed = JSON.parse(existing.valor);
              if (Array.isArray(parsed)) current = parsed as LabId[];
            } catch {
              current = [];
            }
          }
          if (current.includes(labId)) return prev;
          const updated = [...current, labId];
          return {
            ...prev,
            usuario_config: [
              ...prev.usuario_config.filter((c) => c.clave !== 'laboratorios_probados'),
              {
                clave: 'laboratorios_probados',
                valor: JSON.stringify(updated),
                actualizado_en: now,
              },
            ],
          };
        });
      }
    },
    [dbState, commitDbUpdate]
  );

  const activeModule = useMemo(
    () => (activeModuleId ? findModuleById(activeModuleId) ?? null : null),
    [activeModuleId]
  );

  const activeLesson = useMemo(() => {
    if (!activeModule) return null;
    return (
      activeModule.lessons.find((l) => l.id === activeLessonId) ??
      activeModule.lessons[0] ??
      null
    );
  }, [activeModule, activeLessonId]);

  const nextModule = useMemo(() => {
    if (!activeModule) return null;
    const idx = ALL_MODULES.findIndex((m) => m.id === activeModule.id);
    if (idx < 0 || idx + 1 >= ALL_MODULES.length) return null;
    return ALL_MODULES[idx + 1];
  }, [activeModule]);

  const completedLessonIds = useMemo(() => {
    if (dbState) {
      return new Set(
        dbState.lecciones_completadas
          .filter((l) => l.completada)
          .map((l) => l.leccion_id)
      );
    }
    return freeCompletedIds;
  }, [dbState, freeCompletedIds]);

  const viewKey =
    activeModule && activeLesson
      ? `lesson-${activeModule.id}-${activeLesson.id}`
      : `section-${section}`;

  return (
    <div className="relative min-h-screen atlas-canvas-bg text-[#13163B] dark:text-[#F8FAFC] flex flex-col transition-colors duration-200">
      {/* Living Animated & Interactive Pastel Dot Grid + Drifting Ambient Orbs */}
      <InteractiveDotGrid theme={prefs.theme} />

      {/* Full-Width Modern Top-Navbar SaaS Shell (QuickSpace-inspired, zero bulky left sidebar) */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-[72px] border-b border-[#E5E7F5] dark:border-[#232A52] bg-white/88 dark:bg-[#0D1025]/90 backdrop-blur-xl">
          <div className="w-full max-w-[1320px] h-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            {/* Left: Brand Wordmark or Focus Mode Exit */}
            <div className="flex items-center gap-3 shrink-0">
              {activeModule && activeLesson ? (
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setActiveModuleId(null);
                    setActiveLessonId(null);
                  }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#DCE0F4] dark:border-[#2B3466] bg-white dark:bg-[#151A3B] hover:border-[#4F46E5] text-xs sm:text-sm font-extrabold text-[#13163B] dark:text-white transition-colors cursor-pointer"
                >
                  <KoraBaseLogo className="w-6 h-6" />
                  <span>← Volver a la Ruta</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    handleNavigate('inicio');
                  }}
                  className="group flex items-center gap-2.5 text-left whitespace-nowrap rounded-xl p-1 cursor-pointer"
                >
                  <KoraBaseLogo className="w-9 h-9 transition-transform group-hover:scale-105" />
                  <div className="leading-tight">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[17px] font-extrabold tracking-[-0.03em] text-[#13163B] dark:text-white">
                        KoraBase Atlas
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-0.5 ml-0.5" aria-hidden="true">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                      </span>
                    </div>
                    <div className="hidden sm:block text-[11px] font-bold text-[#4F46E5] dark:text-[#A5B4FC]">
                      {t.brandTagline}
                    </div>
                  </div>
                </button>
              )}
            </div>

            {/* Center: Sleek Horizontal SaaS Navigation Links (Desktop) */}
            {!(activeModule && activeLesson) && (
              <nav
                aria-label="Primary navigation"
                className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-[#F4F5FF]/90 dark:bg-[#151A38] border border-[#E5E7F5] dark:border-[#242C56]"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        handleNavigate(item.id);
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={`relative px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'text-[#3730A3] dark:text-white'
                          : 'text-[#47507A] dark:text-[#B8C1E0] hover:text-[#13163B] dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="activeTopNavPill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-white dark:bg-[#232B5C] border border-[#DCE0F4] dark:border-[#394485] shadow-[0_4px_14px_-6px_rgba(79,70,229,0.28)]"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-2">
                        <StickerIcon
                          icon={Icon}
                          color={active ? item.color : '#64748B'}
                          strokeWidth={2.2}
                          sizeClass="w-4 h-4"
                        />
                        <span>{item.label}</span>
                      </span>
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Right: Search + Gamification HUD + Utilities Popover + Theme + Quick CTA */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Search Button (Ctrl+K) */}
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setIsSearchOpen(true);
                }}
                aria-label={t.searchPlaceholder}
                title={t.searchPlaceholder}
                className="btn-tactile-soft h-10 px-3 rounded-full border border-[#DCE0F4] dark:border-[#2B3466] bg-[#F8F9FF] dark:bg-[#151A3B] hover:border-[#6366F1] text-xs font-bold text-[#333A5C] dark:text-[#D5DDF4] flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4 text-[#4F46E5] dark:text-[#A5B4FC]" />
                <span className="hidden xl:inline">Buscar</span>
                <kbd className="hidden sm:inline font-mono text-[11px] font-bold text-[#4338CA] dark:text-[#A5B4FC] bg-[#EEF2FF] dark:bg-[#232B5C] px-2 py-0.5 rounded-full">
                  Ctrl+K
                </kbd>
              </button>

              {/* Live Animated Gamification HUD */}
              <motion.div
                key={gamification.xp}
                initial={{ scale: 0.94 }}
                animate={{ scale: [1.08, 1] }}
                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                title={`Nivel ${levelInfo.level} (${levelInfo.title}) · Meta hoy: ${gamification.dailyXp}/${gamification.dailyGoal} XP`}
                className="hidden sm:inline-flex items-center gap-2 h-10 px-3 rounded-full border border-[#DCE0F4] dark:border-[#2B3466] bg-white dark:bg-[#151A3B] text-xs font-extrabold font-mono tabular-nums"
              >
                <motion.span
                  animate={{ scale: [1, 1.16, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="text-[#EA580C] dark:text-[#FB923C] inline-flex items-center gap-0.5"
                  title="Racha diaria"
                >
                  🔥 {gamification.streakDays}
                </motion.span>
                <span className="text-[#CBD5E1] dark:text-[#334155]">|</span>
                <span className="text-[#4F46E5] dark:text-[#A5B4FC]" title="Experiencia total">
                  ⚡ {gamification.xp} XP
                </span>
              </motion.div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label={
                  prefs.theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
                }
                title={prefs.theme === 'light' ? 'Modo oscuro' : 'Modo claro'}
                className="btn-tactile-soft w-10 h-10 rounded-full border border-[#DCE0F4] dark:border-[#2B3466] bg-white dark:bg-[#151A3B] text-[#333A5C] dark:text-[#D5DDF4] flex items-center justify-center transition-colors cursor-pointer"
              >
                {prefs.theme === 'light' ? (
                  <Moon className="w-4 h-4 text-[#4F46E5]" />
                ) : (
                  <Sun className="w-4 h-4 text-[#F59E0B]" />
                )}
              </button>

              {/* Compact Settings / Tools Popover (Desktop & Mobile: .db, Portafolio, Panel movible, Idioma, Sonido) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setIsMobileSettingsOpen((v) => !v);
                  }}
                  aria-expanded={isMobileSettingsOpen}
                  aria-label="Herramientas y ajustes"
                  title="Portafolio, .db, Idioma y Sonido"
                  className={`btn-tactile-soft w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                    isMobileSettingsOpen
                      ? 'atlas-pastel-active'
                      : 'border-[#DCE0F4] dark:border-[#2B3466] bg-white dark:bg-[#151A3B] text-[#333A5C] dark:text-[#D5DDF4]'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#4F46E5] dark:text-[#A5B4FC]" />
                </button>

                {isMobileSettingsOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      aria-hidden="true"
                      onClick={() => setIsMobileSettingsOpen(false)}
                    />
                    <div className="surface-tactile absolute right-0 mt-2.5 w-72 z-50 rounded-2xl p-3 space-y-2 shadow-xl">
                      <button
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setIsMobileSettingsOpen(false);
                          setIsDbModalOpen(true);
                        }}
                        className="btn-tactile-soft w-full px-3 py-2.5 rounded-xl border border-[#DCE0F4] dark:border-[#2B3466] bg-[#F8F9FF] dark:bg-[#191F45] text-left flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Database className={`w-4 h-4 shrink-0 ${dbState ? 'text-[#059669]' : 'text-[#4F46E5]'}`} />
                          <span className="min-w-0">
                            <span className="block text-sm font-bold text-[#13163B] dark:text-white truncate">
                              {dbState ? dbState.archivo_nombre : t.freeMode}
                            </span>
                            <span className="block text-xs text-[#47507A] dark:text-[#C5CEEA]">
                              {dbState
                                ? `${completedLessonIds.size}/${ALL_LESSONS.length} ${t.lessonsLabel}`
                                : t.enableDb}
                            </span>
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setIsMobileSettingsOpen(false);
                          handleNavigate('portafolio');
                        }}
                        className="btn-tactile-soft w-full px-3 py-2.5 rounded-xl border border-[#DCE0F4] dark:border-[#2B3466] bg-white dark:bg-[#151A3B] flex items-center justify-between gap-2 text-sm font-bold text-[#13163B] dark:text-white cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <Briefcase className="w-4 h-4 text-[#0D9488]" />
                          <span>{t.navPortfolio}</span>
                        </span>
                        <span className="font-mono text-xs text-[#0D9488] dark:text-[#2DD4BF]">.md</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          playSound('toggle');
                          setIsMobileSettingsOpen(false);
                          setIsFloatingDockOpen((v) => !v);
                        }}
                        className="btn-tactile-soft w-full px-3 py-2.5 rounded-xl border border-[#DCE0F4] dark:border-[#2B3466] bg-white dark:bg-[#151A3B] flex items-center justify-between gap-2 text-sm font-bold text-[#13163B] dark:text-white cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <StickyNote className="w-4 h-4 text-[#F59E0B]" />
                          <span>{t.floatingPanelShort}</span>
                        </span>
                        <span className="font-mono text-xs text-[#4F46E5] dark:text-[#A5B4FC]">
                          {isFloatingDockOpen ? 'ON' : 'OFF'}
                        </span>
                      </button>

                      <label className="w-full px-3 py-2.5 rounded-xl border border-[#DCE0F4] dark:border-[#2B3466] bg-white dark:bg-[#151A3B] flex items-center justify-between gap-2 text-sm font-bold text-[#13163B] dark:text-white cursor-pointer">
                        <span className="flex items-center gap-2.5">
                          <Languages className="w-4 h-4 text-[#4F46E5]" />
                          <span>Idioma</span>
                        </span>
                        <select
                          value={locale}
                          aria-label={t.languageLabel}
                          onChange={(e) => {
                            playSound('toggle');
                            setLocale(e.target.value as AppLocale);
                          }}
                          className="bg-transparent text-xs font-mono font-extrabold text-[#4F46E5] dark:text-[#A5B4FC] focus:outline-none cursor-pointer"
                        >
                          {LOCALE_OPTIONS.map((opt) => (
                            <option
                              key={opt.code}
                              value={opt.code}
                              className="bg-white dark:bg-[#111A2E] text-[#13163B] dark:text-white"
                            >
                              {opt.short} · {opt.nativeLabel}
                            </option>
                          ))}
                        </select>
                      </label>

                      <button
                        type="button"
                        onClick={handleToggleSound}
                        className="btn-tactile-soft w-full px-3 py-2.5 rounded-xl border border-[#DCE0F4] dark:border-[#2B3466] bg-white dark:bg-[#151A3B] flex items-center justify-between gap-2 text-sm font-bold text-[#13163B] dark:text-white cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          {prefs.sound_enabled ? (
                            <Volume2 className="w-4 h-4 text-[#4F46E5]" />
                          ) : (
                            <VolumeX className="w-4 h-4 text-[#64748B]" />
                          )}
                          <span>Sonido UI</span>
                        </span>
                        <span className="font-mono text-xs text-[#4F46E5] dark:text-[#A5B4FC]">
                          {prefs.sound_enabled ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Primary SaaS Top-Right CTA */}
              {!(activeModule && activeLesson) && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('step');
                    handleOpenModule('etapa-1-logica-pseudocodigo', 'm11-l1-algoritmo-eps', 1);
                  }}
                  className="btn-tactile-primary hidden md:inline-flex items-center gap-1.5 h-10 px-4 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer"
                >
                  <span>{completedLessonIds.size > 0 ? 'Continuar' : 'Empezar'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Full-Width Airy SaaS Content Viewport */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={viewKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <Suspense fallback={LazyViewFallback}>
              {activeModule && activeLesson ? (
                <LessonStudio
                  module={activeModule}
                  activeLesson={activeLesson}
                  completedLessonIds={completedLessonIds}
                  preferredLanguage={prefs.preferred_language}
                  onChangeLanguage={handleChangePreferredLanguage}
                  isDbActive={Boolean(dbState)}
                  initialStep={activeLessonStep}
                  onSelectLesson={handleSelectLessonInModule}
                  onStepChange={handleLessonStepChange}
                  onCompleteLesson={handleCompleteLesson}
                  onSolveChallengeLevel={handleSolveChallengeLevel}
                  onBack={() => {
                    setActiveModuleId(null);
                    setActiveLessonId(null);
                    setSection('ruta');
                  }}
                  onOpenLab={handleOpenLab}
                  onMarkLabTried={handleMarkLabTried}
                  onOpenSetupPc={() => handleNavigate('atlas', 'setup')}
                  onOpenNextModule={
                    nextModule
                      ? () => handleOpenModule(nextModule.id, nextModule.lessons[0]?.id, 1)
                      : undefined
                  }
                  nextModuleTitle={nextModule?.title}
                  playSound={playSound}
                />
              ) : section === 'inicio' ? (
                <HomeView
                  dbState={dbState}
                  completedLessonIds={completedLessonIds}
                  onOpenModule={handleOpenModule}
                  onOpenLab={handleOpenLab}
                  onOpenAtlasResource={handleOpenAtlasResource}
                  onNavigate={handleNavigate}
                  onOpenDbModal={() => setIsDbModalOpen(true)}
                  onOpenFloatingDock={() => setIsFloatingDockOpen(true)}
                  playSound={playSound}
                />
              ) : section === 'ruta' ? (
                <RouteView
                  dbState={dbState}
                  completedLessonIds={completedLessonIds}
                  onOpenModule={handleOpenModule}
                  onOpenLab={handleOpenLab}
                  onOpenPortfolio={() => handleNavigate('portafolio')}
                  playSound={playSound}
                />
              ) : section === 'simuladores' ? (
                <SimulatorsView
                  dbState={dbState}
                  triedLabIds={triedLabIds}
                  onMarkLabTried={handleMarkLabTried}
                  onOpenModule={handleOpenModule}
                  initialLabId={pendingLabId}
                  onClearInitialLab={() => setPendingLabId(null)}
                  galleryResetTick={simulatorsResetTick}
                  playSound={playSound}
                />
              ) : section === 'practicar' ? (
                <PracticeView
                  activeTab={practiceTab}
                  onTabChange={setPracticeTab}
                  dbState={dbState}
                  solvedChallenges={dbState ? dbState.retos_resueltos : freeSolvedChallenges}
                  onOpenModuleChallenge={(modId) => handleOpenModule(modId, undefined, 4)}
                  onRecordSrsReview={handleRecordSrsReview}
                  onOpenSimulators={() => handleNavigate('simuladores')}
                  triedLabsCount={triedLabIds.size}
                  playSound={playSound}
                />
              ) : section === 'portafolio' ? (
                <PortfolioView
                  completedLessonIds={completedLessonIds}
                  onOpenModule={handleOpenModule}
                  onOpenTemplate={handleOpenTemplate}
                  playSound={playSound}
                />
              ) : (
                <AtlasView
                  activeTab={atlasTab}
                  onTabChange={setAtlasTab}
                  onOpenModule={handleOpenModule}
                  onOpenLab={handleOpenLab}
                  onOpenPortfolio={() => handleNavigate('portafolio')}
                  playSound={playSound}
                  initialTechId={pendingTechGuideId}
                  onClearInitialTech={() => setPendingTechGuideId(null)}
                  initialTemplateId={pendingTemplateId}
                  onClearInitialTemplate={() => setPendingTemplateId(null)}
                  onOpenGlobalSearch={() => setIsSearchOpen(true)}
                />
              )}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Discreet Legal Footer — pb-24 on mobile clears the fixed bottom navigation bar */}
        <footer className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-10 border-t border-[#E5E7F5] dark:border-[#232A52]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs leading-relaxed text-[#47507A] dark:text-[#9CA8CF] max-w-4xl">
              KoraBase Atlas es una guía independiente y gratuita de autoaprendizaje y referencia técnica. No es una institución educativa acreditada ni otorga títulos, grados académicos o certificaciones oficiales. El contenido de comunicación y habilidades laborales es estrictamente informativo y no sustituye asesoría psicológica, médica ni legal.
            </p>
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setIsLegalModalOpen(true);
              }}
              className="self-start sm:self-center shrink-0 text-xs font-bold text-[#4F46E5] dark:text-[#A5B4FC] hover:text-[#3730A3] dark:hover:text-[#C7D2FE] underline underline-offset-4 decoration-[#4F46E5]/40 hover:decoration-[#4F46E5] transition-colors cursor-pointer"
            >
              Acerca de y Aviso Legal
            </button>
          </div>
        </footer>
      </div>

      {/* Interactive Floating Kora 2.0 Assistant Companion */}
      <KoraAssistant
        section={section}
        activeModuleTitle={activeModule?.title}
        activeLessonTitle={activeLesson?.title}
        completedLessonIds={completedLessonIds}
        xp={gamification.xp}
        streakDays={gamification.streakDays}
        onOpenModule={handleOpenModule}
        onOpenLab={handleOpenLab}
        onNavigate={handleNavigate}
        onOpenSearch={() => setIsSearchOpen(true)}
        playSound={playSound}
      />

      {/* Mobile & Tablet Fixed 5-Icon Bottom Navigation Bar */}
      <nav
        aria-label="Navegación móvil"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-[68px] border-t border-[#E5E7F5] dark:border-[#232A52] bg-white/95 dark:bg-[#0D1025]/95 backdrop-blur-xl grid grid-cols-5 px-1.5 py-1.5 gap-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeModule ? item.id === 'ruta' : section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playSound('click');
                handleNavigate(item.id);
              }}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl px-0.5 text-[11px] sm:text-xs transition-colors min-w-0 ${
                active
                  ? 'text-[#0C4A6E] dark:text-[#F0F9FF] font-extrabold'
                  : 'text-[#475569] dark:text-[#CBD5E1] font-semibold'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="activeMobileNavBg"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="atlas-pastel-active absolute inset-0 rounded-xl"
                />
              )}
              <StickerIcon
                icon={Icon}
                color={item.color}
                stickerStrokeWidth={8.8}
                strokeWidth={2.2}
                sizeClass="w-5 h-5"
                className="relative z-10"
              />
              <span className="relative z-10 leading-none truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Lazy-Loaded Modals & Floating Study Panel */}
      <Suspense fallback={null}>
        {isFloatingDockOpen && (
          <FloatingStudyDock
            isOpen={isFloatingDockOpen}
            onClose={() => setIsFloatingDockOpen(false)}
            playSound={playSound}
          />
        )}

        {isDbModalOpen && (
          <LocalDbModal
            isOpen={isDbModalOpen}
            onClose={() => setIsDbModalOpen(false)}
            dbState={dbState}
            linkedFileName={fileHandle?.name ?? null}
            onActivateDb={handleActivateDb}
            onImportDb={handleImportDb}
            onDisableDb={handleDisableDb}
            playSound={playSound}
          />
        )}

        {isSearchOpen && (
          <CommandPalette
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onOpenModule={(modId, lessonId) => handleOpenModule(modId, lessonId, 1)}
            onOpenChallenge={(modId) => handleOpenModule(modId, undefined, 4)}
            onOpenLab={handleOpenLab}
            onOpenTechGuide={(techId) => {
              setPendingTechGuideId(techId);
              handleNavigate('atlas', 'lenguajes');
            }}
            onOpenTemplate={handleOpenTemplate}
            onNavigate={handleNavigate}
          />
        )}

        {isLegalModalOpen && (
          <LegalAboutModal
            isOpen={isLegalModalOpen}
            onClose={() => setIsLegalModalOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
}
