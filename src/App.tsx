import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  ChevronRight,
  Compass,
  Database,
  Home,
  Languages,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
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
import { RouteView } from './components/RouteView';
import { PracticeTab, PracticeView } from './components/PracticeView';
import { AtlasTab, AtlasView } from './components/AtlasView';
import { LessonStudio } from './components/LessonStudio';
import { LocalDbModal } from './components/LocalDbModal';
import { CommandPalette } from './components/CommandPalette';
import { InteractiveDotGrid } from './components/InteractiveDotGrid';
import { FloatingStudyDock } from './components/FloatingStudyDock';
import { LabId } from './components/labs/labTypes';
import { AppLocale, LOCALE_OPTIONS, useI18n } from './lib/i18n';
import { StickerIcon } from './components/StickerIcon';
import type { LucideProps } from 'lucide-react';

const SIDEBAR_PREF_KEY = 'korabase_sidebar_expanded';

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
      color: '#7C6CF6',
    },
    {
      id: 'practicar',
      label: t.navPractice,
      subtitle: t.navPracticeSub,
      icon: Terminal,
      color: '#0D9488',
    },
    {
      id: 'atlas',
      label: t.navAtlas,
      subtitle: t.navAtlasSub,
      icon: BookOpen,
      color: '#EA7A2E',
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

  // Navigation & active views
  const [section, setSection] = useState<NavSection>('inicio');
  const [practiceTab, setPracticeTab] = useState<PracticeTab>('retos');
  const [atlasTab, setAtlasTab] = useState<AtlasTab>('enciclopedia');
  const [pendingTechGuideId, setPendingTechGuideId] = useState<string | null>(null);
  const [pendingLabId, setPendingLabId] = useState<LabId | null>(null);

  // Active Lesson Studio state (Module -> Lesson -> Step)
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeLessonStep, setActiveLessonStep] = useState<number>(1);

  // Local optional `.db` state (null = Modo libre by default)
  const [dbState, setDbState] = useState<KoraBaseDbState | null>(null);
  const [fileHandle, setFileHandle] = useState<LocalFileHandle | null>(null);
  const [freeCompletedIds, setFreeCompletedIds] = useState<Set<string>>(new Set());
  const [freeTriedLabs, setFreeTriedLabs] = useState<Set<LabId>>(new Set());

  // Modals
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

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
    setSection(target);
    if (target === 'practicar' && subTab) {
      setPracticeTab(subTab as PracticeTab);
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
    setFreeCompletedIds((prev) => new Set(prev).add(lessonId));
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
    if (!dbState) return;
    const now = new Date().toISOString();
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
    if (!dbState) return;
    const days = rating === 'again' ? 1 : rating === 'good' ? 4 : 9;
    const nextDate = new Date(Date.now() + days * 86400000).toISOString();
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
    setPendingLabId(labId);
    handleNavigate('practicar', 'laboratorios');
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
    <div className="relative min-h-screen atlas-canvas-bg text-[#181432] dark:text-[#F8FAFC] flex flex-col md:flex-row transition-colors duration-200">
      {/* Living Animated & Interactive Pastel Dot Grid + Drifting Ambient Orbs */}
      <InteractiveDotGrid theme={prefs.theme} />

      {/* Expandable Desktop Left Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarExpanded ? 280 : 84 }}
        transition={{ type: 'spring', stiffness: 360, damping: 34 }}
        className="relative z-20 hidden md:flex md:flex-col md:shrink-0 md:sticky md:top-0 md:h-screen border-r border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF]/90 dark:bg-[#0F172A]/90 backdrop-blur-xl shadow-[2px_0_24px_-12px_rgba(139,122,214,0.16)] overflow-x-hidden"
      >
        {/* Subtle animated pastel accent ribbon at top */}
        <div className="h-1 w-full atlas-pastel-bar shrink-0" />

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
            className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 rounded-xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA]"
          >
            <span className="atlas-pastel-cta w-9 h-9 rounded-xl flex items-center justify-center font-mono text-sm font-extrabold shrink-0">
              K
            </span>
            {sidebarExpanded && (
              <div className="leading-tight">
                <div className="text-[16px] font-extrabold tracking-[-0.03em] text-[#181432] dark:text-[#F8FAFC]">
                  KoraBase Atlas
                </div>
                <div className="text-xs font-semibold text-[#7C6CF6] dark:text-[#A78BFA]">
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
              className="w-8 h-8 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#433D66] dark:text-[#D5DDF4] hover:border-[#A78BFA] hover:bg-[#F5F0FF] dark:hover:bg-[#1E274E] flex items-center justify-center transition-colors shrink-0"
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
              className="w-11 h-10 rounded-xl border border-[#DDD2FA] dark:border-[#3E3970] bg-[#E0F2FE] dark:bg-[#0EA5E9]/16 text-[#0284C7] dark:text-[#38BDF8] hover:bg-[#EDE9FE] dark:hover:bg-[#252D58] flex items-center justify-center transition-colors"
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
                whileTap={{ scale: 0.98 }}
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
                    : 'text-[#332D57] dark:text-[#D5DDF4] hover:text-[#0C4A6E] dark:hover:text-[#F0F9FF]'
                }`}
              >
                {/* Modern Aurora Hover/Focus Left Micro-Indicator for inactive cards */}
                {!active && (
                  <span
                    aria-hidden="true"
                    className="atlas-pastel-bar absolute left-1 top-1/2 -translate-y-1/2 w-1 h-0 group-hover:h-6 group-focus-visible:h-6 rounded-full opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-all duration-200"
                  />
                )}

                {/* Elevated Glowing Aurora Active Card Surface + Animated Light Sheen */}
                {active && (
                  <motion.div
                    layoutId="activeSidebarNavBg"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="sidebar-nav-active-aura absolute inset-0 rounded-2xl overflow-hidden"
                  >
                    <span className="atlas-pastel-bar absolute left-0 inset-y-2 w-1.5 rounded-r-full shadow-[0_0_12px_rgba(14,165,233,0.72)]" />
                    <span className="sidebar-nav-sheen" />
                  </motion.div>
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

        {/* Sidebar Bottom Controls: Movable Study Dock + Local .db */}
        <div className="p-3 border-t border-[#D6E4F5] dark:border-[#233252] space-y-2">
          <button
            type="button"
            onClick={() => {
              playSound('toggle');
              setIsFloatingDockOpen((v) => !v);
            }}
            title="Abrir o cerrar panel flotante movible"
            className={`w-full rounded-xl border transition-all flex items-center ${
              sidebarExpanded
                ? 'px-3 py-2.5 gap-2.5 justify-between'
                : 'p-2.5 justify-center'
            } ${
              isFloatingDockOpen
                ? 'atlas-pastel-active font-bold'
                : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#2F2952] dark:text-[#D5DDF4] hover:border-[#A78BFA]'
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
                className={`text-xs font-mono font-extrabold ${
                  isFloatingDockOpen
                    ? 'text-[#0C4A6E] dark:text-[#F0F9FF]'
                    : 'text-[#7C6CF6] dark:text-[#38BDF8]'
                }`}
              >
                {isFloatingDockOpen ? 'ON' : 'OFF'}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('click');
              setIsDbModalOpen(true);
            }}
            title={dbState ? dbState.archivo_nombre : t.enableDb}
            className={`w-full text-left rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8F5FF] dark:bg-[#16213B] hover:border-[#A78BFA] transition-colors ${
              sidebarExpanded ? 'px-3 py-2.5' : 'p-2.5 flex justify-center'
            }`}
          >
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#181432] dark:text-[#F8FAFC]">
              <StickerIcon
                icon={Database}
                color={dbState ? '#0EA5E9' : '#7C6CF6'}
                stickerStrokeWidth={8.8}
                strokeWidth={2.2}
                sizeClass="w-5 h-5"
              />
              {sidebarExpanded && (
                <span className="truncate">
                  {dbState ? dbState.archivo_nombre : t.freeMode}
                </span>
              )}
            </div>
            {sidebarExpanded && (
              <div className="mt-0.5 text-xs font-medium text-[#4A4370] dark:text-[#C5CEEA] tabular-nums">
                {dbState
                  ? `${completedLessonIds.size}/${ALL_LESSONS.length} ${t.lessonsLabel}`
                  : t.enableDb}
              </div>
            )}
          </button>
        </div>
      </motion.aside>

      {/* Right Main Column */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Crisp Pastel-Frosted Top Header */}
        <header className="sticky top-0 z-30 h-16 border-b border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF]/88 dark:bg-[#0D1528]/88 backdrop-blur-xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Mobile Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              playSound('click');
              handleNavigate('inicio');
            }}
            className="md:hidden flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span className="atlas-pastel-cta w-8 h-8 rounded-xl flex items-center justify-center font-mono text-xs font-extrabold">
              K
            </span>
            <span className="text-[15px] font-extrabold tracking-[-0.03em] text-[#181432] dark:text-[#F8FAFC]">
              KoraBase
            </span>
          </button>

          {/* Search Bar Trigger (Ctrl+K) */}
          <button
            type="button"
            onClick={() => {
              playSound('click');
              setIsSearchOpen(true);
            }}
            className="flex-1 max-w-md h-10 px-3.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-medium text-[#332D57] dark:text-[#D5DDF4] hover:border-[#A78BFA] dark:hover:border-[#A78BFA] transition-colors flex items-center justify-between gap-2 min-w-0 shadow-xs"
          >
            <span className="flex items-center gap-2.5 truncate">
              <StickerIcon
                icon={Search}
                color="#0EA5E9"
                stickerStrokeWidth={8.5}
                strokeWidth={2.2}
                sizeClass="w-4 h-4"
              />
              <span className="truncate">{t.searchPlaceholder}</span>
            </span>
            <kbd className="hidden sm:inline-block font-mono text-xs font-bold text-[#4C3E8F] dark:text-[#A78BFA] bg-[#F4EEFF] dark:bg-[#1F274D] px-2 py-0.5 rounded-md shrink-0">
              Ctrl+K
            </kbd>
          </button>

          {/* Header utility actions: Language selector, Movable Panel, .db indicator, Sound UI, Theme toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <label
              title={t.languageLabel}
              className="h-10 px-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4] hover:border-[#A78BFA] inline-flex items-center gap-1.5 transition-colors"
            >
              <StickerIcon
                icon={Languages}
                color="#7C6CF6"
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
                className="bg-transparent text-xs font-mono font-extrabold text-[#181432] dark:text-[#F8FAFC] focus:outline-none cursor-pointer pr-1 shadow-none"
              >
                {LOCALE_OPTIONS.map((opt) => (
                  <option
                    key={opt.code}
                    value={opt.code}
                    className="bg-white dark:bg-[#111A2E] text-[#181432] dark:text-[#F8FAFC]"
                  >
                    {opt.short} · {opt.nativeLabel}
                  </option>
                ))}
              </select>
            </label>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                playSound('toggle');
                setIsFloatingDockOpen((v) => !v);
              }}
              className={`h-10 px-3.5 rounded-xl border text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap ${
                isFloatingDockOpen
                  ? 'atlas-pastel-active'
                  : 'border-[#DDD2FA] dark:border-[#3D386E] bg-[#F7F2FF] dark:bg-[#1A2144] text-[#352C66] dark:text-[#E9D5FF] hover:border-[#A78BFA] hover:bg-[#E0F2FE] dark:hover:bg-[#222B56]'
              }`}
              title={t.floatingPanel}
            >
              <StickerIcon
                icon={StickyNote}
                color="#EA7A2E"
                stickerStrokeWidth={8.5}
                strokeWidth={2.2}
                sizeClass="w-4 h-4"
              />
              <span className="hidden lg:inline">{t.floatingPanel}</span>
            </motion.button>

            <button
              type="button"
              onClick={() => {
                playSound('click');
                setIsDbModalOpen(true);
              }}
              className={`h-10 px-3 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                dbState
                  ? 'border-[#6CB59B]/50 bg-[#F1FBF6] dark:bg-[#55967F]/20 text-[#447E6A] dark:text-[#9EE6CA]'
                  : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4] hover:border-[#A78BFA]'
              }`}
              title={t.enableDb}
            >
              <StickerIcon
                icon={Database}
                color={dbState ? '#0D9488' : '#0284C7'}
                stickerStrokeWidth={8.5}
                strokeWidth={2.2}
                sizeClass="w-4 h-4"
              />
              <span className="hidden sm:inline font-mono text-xs font-bold">
                {dbState ? dbState.archivo_nombre : t.freeMode}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={prefs.sound_enabled ? 'Silenciar sonido UI' : 'Activar sonido UI'}
              title={prefs.sound_enabled ? 'Sonido UI activo' : 'Sonido UI silenciado'}
              className="w-10 h-10 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4] hover:border-[#A78BFA] hover:bg-[#F5F0FF] dark:hover:bg-[#1F2950] flex items-center justify-center transition-colors"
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

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                prefs.theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
              }
              title={prefs.theme === 'light' ? 'Modo oscuro' : 'Modo claro'}
              className="w-10 h-10 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4] hover:border-[#A78BFA] hover:bg-[#E0F2FE] dark:hover:bg-[#1F2950] flex items-center justify-center transition-colors"
            >
              {prefs.theme === 'light' ? (
                <StickerIcon
                  icon={Moon}
                  color="#7C6CF6"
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
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-24 md:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={viewKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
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
                  playSound={playSound}
                />
              ) : section === 'practicar' ? (
                <PracticeView
                  activeTab={practiceTab}
                  onTabChange={setPracticeTab}
                  dbState={dbState}
                  onOpenModule={handleOpenModule}
                  onOpenModuleChallenge={(modId) => handleOpenModule(modId, undefined, 4)}
                  onRecordSrsReview={handleRecordSrsReview}
                  triedLabIds={triedLabIds}
                  onMarkLabTried={handleMarkLabTried}
                  initialLabId={pendingLabId}
                  onClearInitialLab={() => setPendingLabId(null)}
                  playSound={playSound}
                />
              ) : (
                <AtlasView
                  activeTab={atlasTab}
                  onTabChange={setAtlasTab}
                  onOpenModule={handleOpenModule}
                  onOpenLab={handleOpenLab}
                  playSound={playSound}
                  initialTechId={pendingTechGuideId}
                  onClearInitialTech={() => setPendingTechGuideId(null)}
                  onOpenGlobalSearch={() => setIsSearchOpen(true)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Fixed 4-Icon Bottom Navigation Bar with Animated Pastel Active Highlight */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-[68px] border-t border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF]/95 dark:bg-[#0F172A]/95 backdrop-blur-xl grid grid-cols-4 px-2 py-1.5 gap-1"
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
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl text-[13px] transition-colors ${
                active
                  ? 'text-[#181432] font-extrabold'
                  : 'text-[#3E3766] dark:text-[#C5CEEA] font-semibold'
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
              <span className="relative z-10 leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Freely Draggable Floating Study Panel */}
      <FloatingStudyDock
        isOpen={isFloatingDockOpen}
        onClose={() => setIsFloatingDockOpen(false)}
        playSound={playSound}
      />

      {/* Local .db Privacy & Storage Modal */}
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

      {/* Global Ctrl+K Command Palette */}
      <CommandPalette
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onOpenModule={(modId, lessonId) => handleOpenModule(modId, lessonId, 1)}
        onOpenChallenge={(modId) => handleOpenModule(modId, undefined, 4)}
        onOpenTechGuide={(techId) => {
          setPendingTechGuideId(techId);
          handleNavigate('atlas', 'lenguajes');
        }}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
