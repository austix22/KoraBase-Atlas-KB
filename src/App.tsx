import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  Database,
  FlaskConical,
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
import { ALL_LESSONS, ALL_MODULES, findLessonLocation, findModuleById } from './data/curriculum';
import { KoraMascot } from './components/KoraMascot';
import { AnimatedFillBar, AnimatedProgressRing } from './components/MotionPrimitives';
import type { PracticeTab } from './components/PracticeView';
import type { AtlasTab } from './components/AtlasView';
import { InteractiveDotGrid } from './components/InteractiveDotGrid';
import { LabId } from './components/labs/labTypes';
import { AppLocale, LOCALE_OPTIONS, useI18n } from './lib/i18n';
import { StickerIcon } from './components/StickerIcon';
import { KoraBaseLogo } from './components/KoraBaseLogo';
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

const SIDEBAR_PREF_KEY = 'korabase_sidebar_expanded';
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
      id: 'ruta',
      label: 'Aprender',
      subtitle: t.navRouteSub,
      icon: Compass,
      color: '#7C3AED',
    },
    {
      id: 'simuladores',
      label: t.navSimulators,
      subtitle: t.navSimulatorsSub,
      icon: FlaskConical,
      color: '#EA580C',
    },
    {
      id: 'practicar',
      label: t.navPractice,
      subtitle: t.navPracticeSub,
      icon: Terminal,
      color: '#00A878',
    },
    {
      id: 'atlas',
      label: t.navAtlas,
      subtitle: t.navAtlasSub,
      icon: BookOpen,
      color: '#E11D48',
    },
  ];

  // UI Preferences persisted strictly in localStorage
  const [prefs, setPrefs] = useState<UiPreferences>(() => loadUiPreferences());

  // Expandable desktop sidebar preference
  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(SIDEBAR_PREF_KEY);
      return raw === null ? true : raw === 'true';
    } catch {
      return true;
    }
  });

  // Freely movable floating study dock
  const [isFloatingDockOpen, setIsFloatingDockOpen] = useState(false);

  // Navigation & active views (opens directly into Duolingo Path!)
  const [section, setSection] = useState<NavSection>('ruta');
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

  // Persist sidebar expanded state
  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_PREF_KEY, String(sidebarExpanded));
    } catch {
      // ignore storage quota errors
    }
  }, [sidebarExpanded]);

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

  // Smooth spring-driven linear reading progress bar at the very top of the page
  const { scrollYProgress } = useScroll();
  const smoothScrollScaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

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

  const handleToggleSidebar = () => {
    playSound('toggle');
    setSidebarExpanded((prev) => !prev);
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
    <div className="relative min-h-screen atlas-canvas-bg text-[#0F172A] dark:text-[#F8FAFC] flex flex-col md:flex-row transition-colors duration-200">
      {/* Progressive Linear Scroll Fill Bar pinned to top edge */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothScrollScaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] origin-left z-50 bg-gradient-to-r from-[#0EA5E9] via-[#6366F1] to-[#38BDF8] pointer-events-none"
      />

      {/* Living Animated & Interactive Pastel Dot Grid + Drifting Ambient Orbs */}
      <InteractiveDotGrid theme={prefs.theme} />

      {/* =====================================================================
          PURE DUOLINGO 3-ZONE APP SHELL (Zero Landing Page!)
          1. Left Compact Icon Rail (desktop, hidden inside active lesson)
          2. Center Protagonist Stage (Path / Simulators / Practice / Atlas / Lesson)
          3. Right Sticky Coach & Quick-Labs Rail (desktop, hidden inside lesson)
         ===================================================================== */}
      {!(activeModule && activeLesson) && (
        <aside
          aria-label="Navegación principal"
          className="hidden md:flex flex-col items-center justify-between w-[92px] shrink-0 sticky top-0 h-screen py-5 px-2 border-r-2 border-[#F2E2CC] dark:border-[#382B22] bg-[#FFFDF9]/85 dark:bg-[#1E1712]/90 backdrop-blur-xl z-20"
        >
          {/* Top Brand */}
          <button
            type="button"
            onClick={() => {
              playSound('click');
              handleNavigate('ruta');
            }}
            title="KoraBase Atlas · Aprender"
            className="flex flex-col items-center gap-1 rounded-2xl p-1.5 hover:scale-105 transition-transform cursor-pointer"
          >
            <KoraBaseLogo className="w-10 h-10" />
            <span className="text-[11px] font-extrabold tracking-tight text-[#9A3412] dark:text-[#FDBA74]">
              KoraBase
            </span>
          </button>

          {/* Center 4 Core Game Modes + Portfolio */}
          <nav className="flex flex-col items-center gap-2.5 w-full" aria-label="Modos">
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
                  title={item.label}
                  className={`w-full py-2.5 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#FFEDD5] dark:bg-[#F97316]/25 text-[#C2410C] dark:text-[#FED7AA] border-2 border-[#FDBA74] dark:border-[#F97316]/60 border-b-[4px]'
                      : 'text-[#5C493A] dark:text-[#D6C4B4] border-2 border-transparent hover:bg-[#FFF7ED] dark:hover:bg-[#2B2119]'
                  }`}
                >
                  <StickerIcon
                    icon={Icon}
                    color={active ? '#EA580C' : item.color}
                    strokeWidth={2.1}
                    sizeClass="w-5 h-5"
                  />
                  <span className="text-[11px] font-extrabold leading-none truncate max-w-full">
                    {item.label}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                playSound('click');
                handleNavigate('portafolio');
              }}
              aria-current={section === 'portafolio' ? 'page' : undefined}
              title={t.navPortfolio}
              className={`w-full py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                section === 'portafolio'
                  ? 'bg-[#CCFBF1] dark:bg-[#0D9488]/25 text-[#0F766E] dark:text-[#5EEAD4] border-2 border-[#5EEAD4] border-b-[4px]'
                  : 'text-[#475569] dark:text-[#CBD5E1] border-2 border-transparent hover:bg-white/80 dark:hover:bg-[#1D193C]'
              }`}
            >
              <StickerIcon icon={Briefcase} color="#0D9488" strokeWidth={2} sizeClass="w-4 h-4" />
              <span className="text-[10px] font-extrabold leading-none">.md</span>
            </button>
          </nav>

          {/* Bottom Compact Utilities */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setIsSearchOpen(true);
              }}
              title="Buscar (Ctrl+K)"
              aria-label="Buscar (Ctrl+K)"
              className="btn-tactile-soft w-10 h-10 rounded-2xl border-2 border-[#E2DCFA] dark:border-[#2B2552] bg-white dark:bg-[#191636] flex items-center justify-center cursor-pointer"
            >
              <StickerIcon icon={Search} color="#7C3AED" strokeWidth={2.2} sizeClass="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleToggleSound}
              title={prefs.sound_enabled ? 'Sonido activo' : 'Sonido silenciado'}
              aria-label="Sonido"
              className="btn-tactile-soft w-10 h-10 rounded-2xl border-2 border-[#E2DCFA] dark:border-[#2B2552] bg-white dark:bg-[#191636] flex items-center justify-center cursor-pointer"
            >
              <StickerIcon
                icon={prefs.sound_enabled ? Volume2 : VolumeX}
                color={prefs.sound_enabled ? '#00A878' : '#64748B'}
                strokeWidth={2.2}
                sizeClass="w-4 h-4"
              />
            </button>
            <button
              type="button"
              onClick={handleToggleTheme}
              title={prefs.theme === 'light' ? 'Modo oscuro' : 'Modo claro'}
              aria-label="Cambiar tema"
              className="btn-tactile-soft w-10 h-10 rounded-2xl border-2 border-[#E2DCFA] dark:border-[#2B2552] bg-white dark:bg-[#191636] flex items-center justify-center cursor-pointer"
            >
              <StickerIcon
                icon={prefs.theme === 'light' ? Moon : Sun}
                color={prefs.theme === 'light' ? '#7C3AED' : '#F59E0B'}
                strokeWidth={2.2}
                sizeClass="w-4 h-4"
              />
            </button>
          </div>
        </aside>
      )}

      {/* Center Column (Mobile Header + Main Interactive Viewport) */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Mobile-only Compact Header (desktop uses Left Icon Rail + Right Coach Rail) */}
        <header className="md:hidden sticky top-0 z-30 h-15 border-b-2 border-white/80 dark:border-[#232046] bg-white/85 dark:bg-[#121026]/90 backdrop-blur-xl px-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              playSound('click');
              handleNavigate('ruta');
            }}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl p-0.5 cursor-pointer"
          >
            <KoraBaseLogo className="w-8 h-8" />
            <span className="text-[15px] font-extrabold tracking-[-0.03em] text-[#0F172A] dark:text-[#F8FAFC]">
              KoraBase
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setIsSearchOpen(true);
              }}
              aria-label={t.searchPlaceholder}
              className="btn-tactile-soft w-9 h-9 rounded-full border-2 border-[#E2DCFA] dark:border-[#2B2552] bg-white dark:bg-[#191636] flex items-center justify-center"
            >
              <StickerIcon icon={Search} color="#7C3AED" strokeWidth={2.2} sizeClass="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label="Tema"
              className="btn-tactile-soft w-9 h-9 rounded-full border-2 border-[#E2DCFA] dark:border-[#2B2552] bg-white dark:bg-[#191636] flex items-center justify-center"
            >
              <StickerIcon
                icon={prefs.theme === 'light' ? Moon : Sun}
                color={prefs.theme === 'light' ? '#7C3AED' : '#F59E0B'}
                strokeWidth={2.2}
                sizeClass="w-4 h-4"
              />
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setIsMobileSettingsOpen((v) => !v);
                }}
                aria-expanded={isMobileSettingsOpen}
                aria-label="Ajustes y archivo .db"
                className="btn-tactile-soft w-9 h-9 rounded-full border-2 border-[#E2DCFA] dark:border-[#2B2552] bg-white dark:bg-[#191636] flex items-center justify-center"
              >
                <StickerIcon icon={SlidersHorizontal} color="#7C3AED" strokeWidth={2.2} sizeClass="w-4 h-4" />
              </button>
              {isMobileSettingsOpen && (
                <>
                  <div className="fixed inset-0 z-40" aria-hidden="true" onClick={() => setIsMobileSettingsOpen(false)} />
                  <div className="surface-tactile absolute right-0 mt-2 w-60 z-50 rounded-2xl p-2.5 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setIsMobileSettingsOpen(false);
                        setIsDbModalOpen(true);
                      }}
                      className="btn-tactile-soft w-full px-3 py-2 rounded-xl border border-[#E2DCFA] bg-white dark:bg-[#191636] text-left flex items-center gap-2 text-xs font-extrabold"
                    >
                      <Database className="w-4 h-4 text-[#00A878]" />
                      <span>{dbState ? dbState.archivo_nombre : t.freeMode}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setIsMobileSettingsOpen(false);
                        handleNavigate('portafolio');
                      }}
                      className="btn-tactile-soft w-full px-3 py-2 rounded-xl border border-[#E2DCFA] bg-white dark:bg-[#191636] text-left flex items-center gap-2 text-xs font-extrabold"
                    >
                      <Briefcase className="w-4 h-4 text-[#0D9488]" />
                      <span>{t.navPortfolio} (.md)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleSound}
                      className="btn-tactile-soft w-full px-3 py-2 rounded-xl border border-[#E2DCFA] bg-white dark:bg-[#191636] text-left flex items-center gap-2 text-xs font-extrabold"
                    >
                      {prefs.sound_enabled ? <Volume2 className="w-4 h-4 text-[#00A878]" /> : <VolumeX className="w-4 h-4 text-[#64748B]" />}
                      <span>Sonido: {prefs.sound_enabled ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 pt-6 pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={viewKey}
              initial={{ opacity: 0, y: 14, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.99 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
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
              ) : section === 'inicio' || section === 'ruta' ? (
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
        <footer className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 pt-5 pb-24 md:pb-8 border-t border-[#D6E4F5]/90 dark:border-[#233252]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8] max-w-4xl">
              KoraBase Atlas es una guía independiente y gratuita de autoaprendizaje y referencia técnica. No es una institución educativa acreditada ni otorga títulos, grados académicos o certificaciones oficiales. El contenido de comunicación y habilidades laborales es estrictamente informativo y no sustituye asesoría psicológica, médica ni legal.
            </p>
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setIsLegalModalOpen(true);
              }}
              className="self-start sm:self-center shrink-0 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] hover:text-[#0369A1] dark:hover:text-[#7DD3FC] underline underline-offset-4 decoration-[#0284C7]/40 hover:decoration-[#0284C7] transition-colors"
            >
              Acerca de y Aviso Legal
            </button>
          </div>
        </footer>
      </div>

      {/* Zone 3: Right Sticky Duolingo Coach & Labs Rail (desktop, hidden inside active lessons) */}
      {!(activeModule && activeLesson) && (() => {
        const doneCount = completedLessonIds.size;
        const totalCount = ALL_LESSONS.length;
        const pct = Math.round((doneCount / Math.max(1, totalCount)) * 100);
        const nextLoc =
          ALL_LESSONS.find((l) => !completedLessonIds.has(l.lesson.id)) ?? ALL_LESSONS[0] ?? null;

        return (
          <aside
            aria-label="Panel lateral de práctica y simuladores"
            className="hidden xl:flex flex-col gap-5 w-[330px] 2xl:w-[360px] shrink-0 sticky top-0 h-screen overflow-y-auto py-6 pr-6 z-20"
          >
            {/* Card 1: Next Lesson & Real Progress */}
            <div className="surface-tactile rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#EA580C] dark:text-[#FDBA74]">
                    Tu avance real
                  </span>
                  <h2 className="text-lg font-extrabold text-[#291D14] dark:text-white tabular-nums">
                    {doneCount}/{totalCount} lecciones
                  </h2>
                </div>
                <AnimatedProgressRing
                  percent={pct}
                  size={50}
                  strokeWidth={5}
                  strokeColor="#00C48C"
                >
                  <span className="font-mono text-[11px] font-extrabold text-[#00996D] dark:text-[#34D399]">
                    {pct}%
                  </span>
                </AnimatedProgressRing>
              </div>

              <AnimatedFillBar percent={pct} />

              {nextLoc && (
                <div className="rounded-2xl bg-[#FFF7ED] dark:bg-[#2B2017] border border-[#FED7AA] dark:border-[#4A3728] px-3.5 py-2.5">
                  <div className="text-[11px] font-extrabold text-[#C2410C] dark:text-[#FDBA74] truncate">
                    Siguiente: {nextLoc.module.title}
                  </div>
                  <div className="text-xs font-bold text-[#291D14] dark:text-white truncate mt-0.5">
                    {nextLoc.lesson.order}. {nextLoc.lesson.title}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  if (nextLoc) {
                    handleOpenModule(nextLoc.module.id, nextLoc.lesson.id, 1);
                  } else {
                    handleOpenModule('etapa-1-logica-pseudocodigo', 'm11-l1-algoritmo-eps', 1);
                  }
                }}
                className="btn-duo-green w-full py-3 px-4 rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{doneCount > 0 ? 'Continuar lección' : 'Empezar Lección 1.1'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setIsDbModalOpen(true);
                }}
                className="btn-tactile-soft w-full py-2 px-3 rounded-2xl border-2 border-[#E2DCFA] dark:border-[#2B2552] bg-white dark:bg-[#181433] text-xs font-extrabold text-[#334155] dark:text-[#E2E8F0] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Database className="w-4 h-4 text-[#00A878]" />
                <span className="truncate">
                  {dbState ? dbState.archivo_nombre : 'Activar archivo .db local'}
                </span>
              </button>
            </div>

            {/* Card 2: Kora Coach + Quick Practice */}
            <div className="surface-tactile rounded-3xl p-5 space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="shrink-0">
                  <KoraMascot mood={doneCount > 0 ? 'excited' : 'happy'} size="sm" showOrbitals={false} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#7C3AED] dark:text-[#A78BFA]">
                    Kora · Tu Coach
                  </div>
                  <p className="mt-0.5 text-xs font-bold text-[#1E1B4B] dark:text-white leading-snug">
                    Toca cualquier nodo del camino para abrir su lección interactiva o practica en los retos.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  handleNavigate('practicar');
                }}
                className="btn-tactile-soft w-full py-2.5 px-3 rounded-2xl border-2 border-[#E2DCFA] dark:border-[#2B2552] bg-[#FAF8FF] dark:bg-[#181433] text-xs font-extrabold text-[#1E1B4B] dark:text-white inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-[#00A878]" />
                <span>Abrir Retos y Repaso SRS</span>
              </button>
            </div>

            {/* Card 3: Quick Launch 15 Simulators */}
            <div className="surface-tactile rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#EA580C] dark:text-[#FDBA74]">
                  Simuladores en vivo
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    handleNavigate('simuladores');
                  }}
                  className="text-xs font-extrabold text-[#7C3AED] dark:text-[#C4B5FD] hover:underline cursor-pointer"
                >
                  Ver los 15 →
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'sql' as LabId, label: 'SQLite', bg: 'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46]' },
                    { id: 'git' as LabId, label: 'Git CLI', bg: 'bg-[#FFF7ED] border-[#FDBA74] text-[#9A3412]' },
                    { id: 'http' as LabId, label: 'HTTP API', bg: 'bg-[#EFF6FF] border-[#93C5FD] text-[#1E40AF]' },
                    { id: 'docker' as LabId, label: 'Docker', bg: 'bg-[#F5F3FF] border-[#C4B5FD] text-[#5B21B6]' },
                  ]
                ).map((lab) => (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => handleOpenLab(lab.id)}
                    className={`btn-tactile-soft px-3 py-2.5 rounded-2xl border-2 text-xs font-extrabold text-center cursor-pointer dark:bg-[#191636] dark:text-white dark:border-[#2B2552] ${lab.bg}`}
                  >
                    {lab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Card 4: Language + Floating Notes */}
            <div className="surface-tactile rounded-3xl p-4 flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#334155] dark:text-[#CBD5E1] cursor-pointer">
                <Languages className="w-4 h-4 text-[#7C3AED]" />
                <select
                  value={locale}
                  aria-label={t.languageLabel}
                  onChange={(e) => {
                    playSound('toggle');
                    setLocale(e.target.value as AppLocale);
                  }}
                  className="bg-transparent font-mono font-extrabold text-xs focus:outline-none cursor-pointer"
                >
                  {LOCALE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code} className="bg-white dark:bg-[#14122B]">
                      {opt.short} · {opt.nativeLabel}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={() => {
                  playSound('toggle');
                  setIsFloatingDockOpen((v) => !v);
                }}
                title={t.floatingPanelShort}
                className={`px-3 py-1.5 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer ${
                  isFloatingDockOpen
                    ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                    : 'bg-[#FAF8FF] dark:bg-[#191636] border-[#E2DCFA] dark:border-[#2B2552] text-[#475569] dark:text-[#CBD5E1]'
                }`}
              >
                <StickyNote className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>Notas</span>
              </button>
            </div>
          </aside>
        );
      })()}

      {/* Mobile Fixed Bottom Navigation Bar (4 Core Modes) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-[68px] border-t-2 border-white/80 dark:border-[#232046] bg-white/95 dark:bg-[#121026]/95 backdrop-blur-xl grid grid-cols-4 px-1.5 py-1.5 gap-1"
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
