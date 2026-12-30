import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Briefcase,
  ChevronRight,
  Compass,
  Database,
  FlaskConical,
  Home,
  Languages,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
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
      id: 'inicio',
      label: t.navHome,
      subtitle: t.navHomeSub,
      icon: Home,
      color: '#0EA5E9',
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
      color: '#F43F5E',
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
      {/* Living Animated & Interactive Pastel Dot Grid + Drifting Ambient Orbs */}
      <InteractiveDotGrid theme={prefs.theme} />

      {/* Expandable Desktop Left Sidebar — automatically hidden inside active lessons for Duolingo Focus Mode */}
      {!(activeModule && activeLesson) && (
      <motion.aside
        initial={false}
        animate={{ width: sidebarExpanded ? 280 : 84 }}
        transition={{ type: 'spring', stiffness: 360, damping: 34 }}
        className="relative z-20 hidden md:flex md:flex-col md:shrink-0 md:sticky md:top-0 md:h-screen border-r border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF]/90 dark:bg-[#0F172A]/90 backdrop-blur-xl shadow-[2px_0_24px_-12px_rgba(15,23,42,0.08)] overflow-x-hidden"
      >
        {/* Brand + Expand/Collapse Control */}
        <div
          className={`h-16 border-b border-[#D6E4F5] dark:border-[#233252] flex items-center ${
            sidebarExpanded ? 'px-4 justify-between' : 'px-2 justify-center'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              playSound('click');
              handleNavigate('inicio');
            }}
            title="KoraBase Atlas · Inicio"
            className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 rounded-xl p-1"
          >
            <KoraBaseLogo className="w-9 h-9" />
            {sidebarExpanded && (
              <div className="leading-tight">
                <div className="text-[16px] font-extrabold tracking-[-0.03em] text-[#0F172A] dark:text-[#F8FAFC]">
                  KoraBase Atlas
                </div>
                <div className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                  {t.brandTagline}
                </div>
              </div>
            )}
          </button>

          {sidebarExpanded && (
            <button
              type="button"
              onClick={handleToggleSidebar}
              aria-label="Contraer barra lateral"
              title="Contraer barra lateral"
              className="btn-tactile-soft w-8 h-8 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#475569] dark:text-[#D5DDF4] hover:border-[#38BDF8] hover:bg-[#F0F9FF] dark:hover:bg-[#1B2C4E] flex items-center justify-center transition-colors shrink-0"
            >
              <StickerIcon
                icon={PanelLeftClose}
                color="#0EA5E9"
                stickerStrokeWidth={8.5}
                strokeWidth={2.2}
                sizeClass="w-4 h-4"
              />
            </button>
          )}
        </div>

        {/* Expand button prominently placed when collapsed */}
        {!sidebarExpanded && (
          <div className="px-3 pt-3 flex justify-center">
            <button
              type="button"
              onClick={handleToggleSidebar}
              aria-label="Expandir barra lateral"
              title="Expandir barra lateral"
              className="btn-tactile-soft w-10 h-10 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-[#E0F2FE] dark:bg-[#0EA5E9]/16 text-[#0284C7] dark:text-[#38BDF8] hover:bg-[#BAE6FD]/60 dark:hover:bg-[#1B2C4E] flex items-center justify-center transition-colors"
            >
              <StickerIcon
                icon={PanelLeftOpen}
                color="#0EA5E9"
                stickerStrokeWidth={8.8}
                strokeWidth={2.2}
                sizeClass="w-5 h-5"
              />
            </button>
          </div>
        )}

        {/* Primary Navigation with unmistakable animated pastel active highlight */}
        <nav
          className="flex-1 px-3 py-4 space-y-2"
          aria-label="Primary navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeModule ? item.id === 'ruta' : section === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ x: sidebarExpanded && !active ? 3 : 0 }}
                onClick={() => {
                  playSound('click');
                  handleNavigate(item.id);
                }}
                aria-current={active ? 'page' : undefined}
                title={item.label}
                className={`sidebar-nav-card group relative w-full flex items-center rounded-2xl whitespace-nowrap ${
                  sidebarExpanded
                    ? 'px-3.5 py-3 justify-between gap-3'
                    : 'px-0 py-3 justify-center'
                } ${
                  active
                    ? 'text-[#0C4A6E] dark:text-[#F0F9FF]'
                    : 'text-[#334155] dark:text-[#D5DDF4] hover:text-[#0C4A6E] dark:hover:text-[#F0F9FF]'
                }`}
              >
                {/* Clean Matte Sky-Blue Active Card Surface */}
                {active && (
                  <motion.div
                    layoutId="activeSidebarNavBg"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="sidebar-nav-active-aura absolute inset-0 rounded-2xl overflow-hidden"
                  />
                )}

                <span className="relative z-10 flex items-center gap-3.5 min-w-0">
                  <span className="w-8 h-8 flex items-center justify-center shrink-0">
                    <StickerIcon
                      icon={Icon}
                      color={item.color}
                      stickerStrokeWidth={9.2}
                      strokeWidth={2.25}
                      sizeClass="w-[23px] h-[23px]"
                    />
                  </span>

                  {sidebarExpanded && (
                    <span className="text-left min-w-0">
                      <span
                        className={`block text-[15px] leading-tight transition-colors ${
                          active
                            ? 'font-extrabold text-[#0C4A6E] dark:text-[#F0F9FF]'
                            : 'font-semibold group-hover:text-[#0C4A6E] dark:group-hover:text-[#F0F9FF]'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span
                        className={`block text-xs mt-0.5 truncate transition-colors ${
                          active
                            ? 'text-[#0284C7] dark:text-[#38BDF8] font-semibold'
                            : 'text-[#475569] dark:text-[#94A3B8] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8]'
                        }`}
                      >
                        {item.subtitle}
                      </span>
                    </span>
                  )}
                </span>

                {sidebarExpanded && (
                  <span
                    className={`relative z-10 shrink-0 transition-all duration-200 ${
                      active
                        ? 'opacity-100 translate-x-0'
                        : 'opacity-0 -translate-x-1 group-hover:opacity-85 group-hover:translate-x-0 group-focus-visible:opacity-85 group-focus-visible:translate-x-0'
                    }`}
                  >
                    <StickerIcon
                      icon={ChevronRight}
                      color={active ? '#0284C7' : '#0EA5E9'}
                      stickerStrokeWidth={8.5}
                      strokeWidth={2.25}
                      sizeClass="w-4 h-4"
                    />
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Sidebar Bottom Discreet Utilities: Mi Portafolio + Movable Study Dock */}
        <div className="p-3 border-t border-[#D6E4F5] dark:border-[#233252] space-y-2">
          <button
            type="button"
            onClick={() => {
              playSound('click');
              handleNavigate('portafolio');
            }}
            aria-current={section === 'portafolio' && !activeModule ? 'page' : undefined}
            title={t.navPortfolio}
            className={`btn-tactile-soft w-full rounded-2xl border transition-all flex items-center ${
              sidebarExpanded
                ? 'px-3.5 py-2.5 gap-2.5 justify-between'
                : 'p-2.5 justify-center'
            } ${
              section === 'portafolio' && !activeModule
                ? 'atlas-pastel-active font-bold'
                : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <StickerIcon
                icon={Briefcase}
                color="#0D9488"
                stickerStrokeWidth={8.8}
                strokeWidth={2.2}
                sizeClass="w-5 h-5"
              />
              {sidebarExpanded && (
                <span className="text-sm font-bold truncate">{t.navPortfolio}</span>
              )}
            </span>
            {sidebarExpanded && (
              <span className="text-[11px] font-mono font-extrabold text-[#0D9488] dark:text-[#2DD4BF] shrink-0">
                .md
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('toggle');
              setIsFloatingDockOpen((v) => !v);
            }}
            title="Abrir o cerrar panel flotante movible"
            className={`btn-tactile-soft w-full rounded-2xl border transition-all flex items-center ${
              sidebarExpanded
                ? 'px-3.5 py-2.5 gap-2.5 justify-between'
                : 'p-2.5 justify-center'
            } ${
              isFloatingDockOpen
                ? 'atlas-pastel-active font-bold'
                : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <StickerIcon
                icon={StickyNote}
                color="#EA7A2E"
                stickerStrokeWidth={8.8}
                strokeWidth={2.2}
                sizeClass="w-5 h-5"
              />
              {sidebarExpanded && (
                <span className="text-sm font-bold truncate">
                  {t.floatingPanelShort}
                </span>
              )}
            </span>
            {sidebarExpanded && (
              <span
                className={`text-xs font-mono font-extrabold px-2 py-0.5 rounded-full ${
                  isFloatingDockOpen
                    ? 'bg-white/70 dark:bg-[#0B1120]/40 text-[#0C4A6E] dark:text-[#F0F9FF]'
                    : 'bg-[#F0F7FF] dark:bg-[#0F172A] text-[#0284C7] dark:text-[#38BDF8]'
                }`}
              >
                {isFloatingDockOpen ? 'ON' : 'OFF'}
              </span>
            )}
          </button>
        </div>
      </motion.aside>
      )}

      {/* Right Main Column */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Crisp Responsive Top Header (Mobile: Logo + Search Icon + Compact Lang + Theme/Settings | Desktop: Wide Search + Lang + .db + Sound + Theme) */}
        <header className="sticky top-0 z-30 h-16 border-b border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF]/90 dark:bg-[#0D1528]/90 backdrop-blur-xl px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-3">
          {/* Mobile Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              playSound('click');
              handleNavigate('inicio');
            }}
            className="md:hidden flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl p-0.5"
          >
            <KoraBaseLogo className="w-8 h-8" />
            <span className="text-[15px] font-extrabold tracking-[-0.03em] text-[#0F172A] dark:text-[#F8FAFC]">
              KoraBase
            </span>
          </button>

          {/* Desktop Brand + Exit Lesson button when in Focus Mode (sidebar hidden) */}
          {activeModule && activeLesson && (
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setActiveModuleId(null);
                setActiveLessonId(null);
              }}
              className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E] hover:border-[#0EA5E9] text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC] transition-colors shrink-0 cursor-pointer"
            >
              <KoraBaseLogo className="w-6 h-6" />
              <span>← Volver a la Ruta</span>
            </button>
          )}

          {/* Desktop Wide Search Capsule Trigger (Ctrl+K) */}
          <button
            type="button"
            onClick={() => {
              playSound('click');
              setIsSearchOpen(true);
            }}
            className="btn-tactile-soft hidden md:flex flex-1 min-w-0 max-w-md h-10 px-3.5 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-medium text-[#334155] dark:text-[#D5DDF4] transition-colors items-center justify-between gap-2 overflow-hidden"
          >
            <span className="flex items-center gap-2.5 min-w-0 truncate">
              <StickerIcon
                icon={Search}
                color="#0EA5E9"
                stickerStrokeWidth={8.5}
                strokeWidth={2.2}
                sizeClass="w-4 h-4"
              />
              <span className="truncate">{t.searchPlaceholder}</span>
            </span>
            <kbd className="font-mono text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] bg-[#E0F2FE] dark:bg-[#192847] px-2.5 py-0.5 rounded-full shrink-0">
              Ctrl+K
            </kbd>
          </button>

          {/* Header Utility Status Capsules */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Mobile-only Search Icon Capsule (opens Ctrl+K palette without crushing layout) */}
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setIsSearchOpen(true);
              }}
              aria-label={t.searchPlaceholder}
              title={t.searchPlaceholder}
              className="btn-tactile-soft md:hidden w-10 h-10 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4] flex items-center justify-center transition-colors"
            >
              <StickerIcon
                icon={Search}
                color="#0EA5E9"
                stickerStrokeWidth={8.5}
                strokeWidth={2.2}
                sizeClass="w-4 h-4"
              />
            </button>

            {/* Live Animated Gamification HUD (Flickering Flame + Spring-Pop XP Counter + Level) */}
            <motion.div
              key={gamification.xp}
              initial={{ scale: 0.94 }}
              animate={{ scale: [1.08, 1] }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              title={`Nivel ${levelInfo.level} (${levelInfo.title}) · Meta hoy: ${gamification.dailyXp}/${gamification.dailyGoal} XP`}
              className="hidden sm:inline-flex items-center gap-2 h-10 px-3 rounded-full border border-[#E2EAF4] dark:border-[#243659] bg-white dark:bg-[#131F36] text-xs font-extrabold font-mono tabular-nums"
            >
              <motion.span
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="text-[#EA580C] dark:text-[#FB923C] inline-flex items-center gap-0.5"
                title="Racha diaria"
              >
                🔥 {gamification.streakDays}
              </motion.span>
              <span className="text-[#CBD5E1] dark:text-[#334155]">|</span>
              <span className="text-[#0284C7] dark:text-[#38BDF8]" title="Experiencia total">
                ⚡ {gamification.xp} XP
              </span>
              <span className="hidden 2xl:inline-flex items-center px-2 py-0.5 rounded-full bg-[#EEF2FF] dark:bg-[#6366F1]/20 text-[#4F46E5] dark:text-[#C7D2FE] text-[10px]">
                Nv.{levelInfo.level} {levelInfo.title}
              </span>
            </motion.div>

            {/* Mobile-only Compact Language Capsule (2-letter code e.g. ES) */}
            <label
              title={t.languageLabel}
              className="btn-tactile-soft md:hidden h-10 px-3 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4] inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <select
                value={locale}
                aria-label={t.languageLabel}
                onChange={(e) => {
                  playSound('toggle');
                  setLocale(e.target.value as AppLocale);
                }}
                className="bg-transparent text-xs font-mono font-extrabold text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none cursor-pointer shadow-none uppercase"
              >
                {LOCALE_OPTIONS.map((opt) => (
                  <option
                    key={opt.code}
                    value={opt.code}
                    className="bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    {opt.short}
                  </option>
                ))}
              </select>
            </label>

            {/* Desktop Full Language Capsule */}
            <label
              title={t.languageLabel}
              className="btn-tactile-soft hidden md:inline-flex h-10 px-3.5 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4] items-center gap-1.5 transition-colors cursor-pointer"
            >
              <StickerIcon
                icon={Languages}
                color="#0284C7"
                stickerStrokeWidth={8.5}
                strokeWidth={2.2}
                sizeClass="w-4 h-4"
              />
              <select
                value={locale}
                aria-label={t.languageLabel}
                onChange={(e) => {
                  playSound('toggle');
                  setLocale(e.target.value as AppLocale);
                }}
                className="bg-transparent text-xs font-mono font-extrabold text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none cursor-pointer pr-1 shadow-none"
              >
                {LOCALE_OPTIONS.map((opt) => (
                  <option
                    key={opt.code}
                    value={opt.code}
                    className="bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    {opt.short} · {opt.nativeLabel}
                  </option>
                ))}
              </select>
            </label>

            {/* Desktop-only Single Location for Modo libre / .db Status Capsule */}
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setIsDbModalOpen(true);
              }}
              className={`btn-tactile-soft hidden md:inline-flex h-10 px-3.5 rounded-full border text-sm font-semibold items-center gap-2 transition-colors whitespace-nowrap ${
                dbState
                  ? 'border-[#6CB59B]/55 bg-[#F1FBF6] dark:bg-[#55967F]/20 text-[#447E6A] dark:text-[#9EE6CA]'
                  : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4]'
              }`}
              title={
                dbState
                  ? `${dbState.archivo_nombre} · ${completedLessonIds.size}/${ALL_LESSONS.length} ${t.lessonsLabel}`
                  : t.enableDb
              }
            >
              <StickerIcon
                icon={Database}
                color={dbState ? '#0D9488' : '#0284C7'}
                stickerStrokeWidth={8.5}
                strokeWidth={2.2}
                sizeClass="w-4 h-4"
              />
              <span className="font-mono text-xs font-bold">
                {dbState ? dbState.archivo_nombre : t.freeMode}
              </span>
            </button>

            {/* Desktop Sound Toggle Capsule */}
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={prefs.sound_enabled ? 'Silenciar sonido UI' : 'Activar sonido UI'}
              title={prefs.sound_enabled ? 'Sonido UI activo' : 'Sonido UI silenciado'}
              className="btn-tactile-soft hidden md:flex w-10 h-10 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4] items-center justify-center transition-colors"
            >
              {prefs.sound_enabled ? (
                <StickerIcon
                  icon={Volume2}
                  color="#0EA5E9"
                  stickerStrokeWidth={8.5}
                  strokeWidth={2.2}
                  sizeClass="w-4 h-4"
                />
              ) : (
                <StickerIcon
                  icon={VolumeX}
                  color="#64748B"
                  stickerStrokeWidth={8.5}
                  strokeWidth={2.2}
                  sizeClass="w-4 h-4"
                />
              )}
            </button>

            {/* Theme Toggle Capsule (Desktop & Mobile) */}
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                prefs.theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
              }
              title={prefs.theme === 'light' ? 'Modo oscuro' : 'Modo claro'}
              className="btn-tactile-soft w-10 h-10 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4] flex items-center justify-center transition-colors"
            >
              {prefs.theme === 'light' ? (
                <StickerIcon
                  icon={Moon}
                  color="#2563EB"
                  stickerStrokeWidth={8.5}
                  strokeWidth={2.2}
                  sizeClass="w-4 h-4"
                />
              ) : (
                <StickerIcon
                  icon={Sun}
                  color="#F59E0B"
                  stickerStrokeWidth={8.5}
                  strokeWidth={2.2}
                  sizeClass="w-4 h-4"
                />
              )}
            </button>

            {/* Mobile-only Compact Settings/Preferences Capsule (contains .db, Floating Panel & Sound) */}
            <div className="relative md:hidden">
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setIsMobileSettingsOpen((v) => !v);
                }}
                aria-expanded={isMobileSettingsOpen}
                aria-label="Ajustes y archivo .db"
                title="Ajustes"
                className={`btn-tactile-soft w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                  isMobileSettingsOpen
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4]'
                }`}
              >
                <StickerIcon
                  icon={SlidersHorizontal}
                  color="#0EA5E9"
                  stickerStrokeWidth={8.5}
                  strokeWidth={2.2}
                  sizeClass="w-4 h-4"
                />
              </button>

              {isMobileSettingsOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    aria-hidden="true"
                    onClick={() => setIsMobileSettingsOpen(false)}
                  />
                  <div className="surface-tactile absolute right-0 mt-2 w-64 z-50 rounded-2xl p-2.5 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setIsMobileSettingsOpen(false);
                        setIsDbModalOpen(true);
                      }}
                      className="btn-tactile-soft w-full px-3 py-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#16213B] text-left flex items-center justify-between gap-2"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <StickerIcon
                          icon={Database}
                          color={dbState ? '#0D9488' : '#0284C7'}
                          stickerStrokeWidth={8.5}
                          strokeWidth={2.2}
                          sizeClass="w-4 h-4"
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                            {dbState ? dbState.archivo_nombre : t.freeMode}
                          </span>
                          <span className="block text-xs text-[#475569] dark:text-[#C5CEEA]">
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
                      className="btn-tactile-soft w-full px-3 py-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] flex items-center justify-between gap-2 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                    >
                      <span className="flex items-center gap-2.5">
                        <StickerIcon
                          icon={Briefcase}
                          color="#0D9488"
                          stickerStrokeWidth={8.5}
                          strokeWidth={2.2}
                          sizeClass="w-4 h-4"
                        />
                        <span>{t.navPortfolio}</span>
                      </span>
                      <span className="font-mono text-xs text-[#0D9488] dark:text-[#2DD4BF]">
                        .md
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playSound('toggle');
                        setIsMobileSettingsOpen(false);
                        setIsFloatingDockOpen((v) => !v);
                      }}
                      className="btn-tactile-soft w-full px-3 py-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] flex items-center justify-between gap-2 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                    >
                      <span className="flex items-center gap-2.5">
                        <StickerIcon
                          icon={StickyNote}
                          color="#EA7A2E"
                          stickerStrokeWidth={8.5}
                          strokeWidth={2.2}
                          sizeClass="w-4 h-4"
                        />
                        <span>{t.floatingPanelShort}</span>
                      </span>
                      <span className="font-mono text-xs text-[#0284C7] dark:text-[#38BDF8]">
                        {isFloatingDockOpen ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleSound}
                      className="btn-tactile-soft w-full px-3 py-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] flex items-center justify-between gap-2 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                    >
                      <span className="flex items-center gap-2.5">
                        <StickerIcon
                          icon={prefs.sound_enabled ? Volume2 : VolumeX}
                          color={prefs.sound_enabled ? '#0EA5E9' : '#64748B'}
                          stickerStrokeWidth={8.5}
                          strokeWidth={2.2}
                          sizeClass="w-4 h-4"
                        />
                        <span>Sonido UI</span>
                      </span>
                      <span className="font-mono text-xs text-[#0284C7] dark:text-[#38BDF8]">
                        {prefs.sound_enabled ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-10">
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
        <footer className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-8 border-t border-[#D6E4F5]/90 dark:border-[#233252]">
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

      {/* Mobile Fixed 5-Icon Bottom Navigation Bar with Animated Pastel Active Highlight */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-[68px] border-t border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF]/95 dark:bg-[#0F172A]/95 backdrop-blur-xl grid grid-cols-5 px-1.5 py-1.5 gap-1"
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
