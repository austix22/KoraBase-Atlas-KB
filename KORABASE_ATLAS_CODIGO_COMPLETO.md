# KoraBase Atlas — Código Fuente Completo

Este archivo reúne el código fuente íntegro de los 21 archivos del proyecto **KoraBase Atlas**.

## Índice de archivos

1. `package.json`
2. `metadata.json`
3. `index.html`
4. `tsconfig.json`
5. `vite.config.ts`
6. `src/main.tsx`
7. `src/index.css`
8. `src/App.tsx`
9. `src/types/atlas.ts`
10. `src/lib/sound.ts`
11. `src/lib/storage.ts`
12. `src/data/atlasData.ts`
13. `src/data/module11Lessons.ts`
14. `src/data/curriculum.ts`
15. `src/components/HomeView.tsx`
16. `src/components/RouteView.tsx`
17. `src/components/PracticeView.tsx`
18. `src/components/AtlasView.tsx`
19. `src/components/LessonStudio.tsx`
20. `src/components/LocalDbModal.tsx`
21. `src/components/CommandPalette.tsx`

---

## `package.json`

````json
{
  "name": "react-example",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^2.4.0",
    "@tailwindcss/vite": "^4.3.3",
    "@vitejs/plugin-react": "^6.1.1",
    "dotenv": "^17.2.3",
    "express": "^4.21.2",
    "framer-motion": "^15.0.3",
    "lucide-react": "^0.546.0",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "vite": "^8.3.0"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.25.0",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.21.0",
    "typescript": "^7.0.2",
    "@types/express": "^4.17.21"
  }
}
````

## `metadata.json`

````json
{
  "name": "KoraBase Atlas",
  "description": "Plataforma gratuita y offline-first para aprender ingeniería de software de cero a producción con pseudocódigo, código real, laboratorios y progreso local.",
  "requestFramePermissions": [],
  "majorCapabilities": ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]
}
````

## `index.html`

````html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>KoraBase Atlas — Ingeniería de Software de Cero a Producción</title>
    <meta
      name="description"
      content="Plataforma gratuita y offline-first para aprender ingeniería de software de cero a producción con pseudocódigo, código real, laboratorios y progreso local."
    />
    <meta property="og:title" content="KoraBase Atlas — Ingeniería de Software de Cero a Producción" />
    <meta
      property="og:description"
      content="Aprende lógica, código real, bases de datos, web, infraestructura y arquitectura sin cuentas ni servidores."
    />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-[#F5F7FB] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F1F5F9] antialiased selection:bg-[#38BDF8]/25">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
````

## `tsconfig.json`

````json
{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "types": ["vite/client"],
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": [
        "./*"
      ]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  },
  "exclude": ["dist"]
}
````

## `vite.config.ts`

````ts
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
````

## `src/main.tsx`

````tsx
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
````

## `src/index.css`

````css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --font-sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  --color-canvas-light: #F5F7FB;
  --color-surface-light: #FFFFFF;
  --color-border-light: #E2E8F0;
  --color-ink-light: #0F172A;
  --color-muted-light: #475569;

  --color-canvas-dark: #0B1120;
  --color-surface-dark: #111A2E;
  --color-border-dark: #1E293B;
  --color-ink-dark: #F1F5F9;
  --color-muted-dark: #94A3B8;

  --color-brand-sky: #38BDF8;
  --color-brand-lilac: #C084FC;
  --color-semantic-green: #34D399;
  --color-semantic-amber: #FBBF24;
  --color-semantic-coral: #FB7185;
}

@layer base {
  html {
    font-family: var(--font-sans);
    scroll-behavior: smooth;
  }

  h1, h2, h3, h4 {
    letter-spacing: -0.03em;
    text-wrap: balance;
  }

  .dark body {
    letter-spacing: 0.008em;
  }

  code, pre, kbd {
    font-family: var(--font-mono);
  }
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

/* Subtle editorial scrollbars */
::-webkit-scrollbar {
  width: 7px;
  height: 7px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.35);
  border-radius: 9999px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(148, 163, 184, 0.55);
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
````

## `src/App.tsx`

````tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Database,
  Home,
  Moon,
  Search,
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
import { SoundKind, playUiSound } from './lib/sound';
import { ALL_LESSONS, ALL_MODULES, findModuleById } from './data/curriculum';
import { HomeView } from './components/HomeView';
import { RouteView } from './components/RouteView';
import { PracticeTab, PracticeView } from './components/PracticeView';
import { AtlasTab, AtlasView } from './components/AtlasView';
import { LessonStudio } from './components/LessonStudio';
import { LocalDbModal } from './components/LocalDbModal';
import { CommandPalette } from './components/CommandPalette';

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'ruta', label: 'Ruta', icon: Compass },
  { id: 'practicar', label: 'Practicar', icon: Terminal },
  { id: 'atlas', label: 'Atlas', icon: BookOpen },
];

export default function App() {
  // UI Preferences persisted strictly in localStorage
  const [prefs, setPrefs] = useState<UiPreferences>(() => loadUiPreferences());

  // Navigation & active views
  const [section, setSection] = useState<NavSection>('inicio');
  const [practiceTab, setPracticeTab] = useState<PracticeTab>('retos');
  const [atlasTab, setAtlasTab] = useState<AtlasTab>('enciclopedia');

  // Active Lesson Studio state (Module -> Lesson -> Step)
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeLessonStep, setActiveLessonStep] = useState<number>(1);

  // Local optional `.db` state (null = Modo libre by default)
  const [dbState, setDbState] = useState<KoraBaseDbState | null>(null);
  const [fileHandle, setFileHandle] = useState<LocalFileHandle | null>(null);
  const [freeCompletedIds, setFreeCompletedIds] = useState<Set<string>>(new Set());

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

  const playSound = useCallback(
    (kind: SoundKind) => {
      playUiSound(kind, prefs.sound_enabled);
    },
    [prefs.sound_enabled]
  );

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

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] flex flex-col md:flex-row">
      {/* Desktop Compact Left Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-56 md:shrink-0 md:sticky md:top-0 md:h-screen border-r border-[#E2E8F0] dark:border-[#1E293B] bg-white/80 dark:bg-[#111A2E]/75 backdrop-blur-sm">
        <div className="h-14 px-5 flex items-center border-b border-[#E2E8F0] dark:border-[#1E293B]">
          <button
            type="button"
            onClick={() => {
              playSound('click');
              handleNavigate('inicio');
            }}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <span className="w-6 h-6 rounded-lg bg-[#0F172A] dark:bg-[#38BDF8] text-white dark:text-[#0B1120] flex items-center justify-center font-mono text-xs font-bold">
              K
            </span>
            <span className="text-[15px] font-bold tracking-[-0.03em] text-[#0F172A] dark:text-[#F1F5F9]">
              KoraBase Atlas
            </span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = !activeModule && section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playSound('click');
                  handleNavigate(item.id);
                }}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#F5F7FB] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#38BDF8] font-semibold'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F5F7FB]/60 dark:hover:bg-[#0B1120]/50'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#0284C7] dark:text-[#38BDF8]' : ''
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E2E8F0] dark:border-[#1E293B]">
          <button
            type="button"
            onClick={() => {
              playSound('click');
              setIsDbModalOpen(true);
            }}
            className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#F5F7FB] dark:hover:bg-[#0B1120]/70 transition-colors"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              <Database
                className={`w-3.5 h-3.5 shrink-0 ${
                  dbState ? 'text-[#34D399]' : 'text-[#94A3B8]'
                }`}
              />
              <span className="truncate">
                {dbState ? dbState.archivo_nombre : 'Modo libre'}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-[#475569] dark:text-[#94A3B8] tabular-nums">
              {dbState
                ? `${completedLessonIds.size}/${ALL_LESSONS.length} lecciones`
                : 'Activar archivo .db'}
            </div>
          </button>
        </div>
      </aside>

      {/* Right Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Discreet Top Header */}
        <header className="sticky top-0 z-30 h-14 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/90 dark:bg-[#0B1120]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Mobile Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              playSound('click');
              handleNavigate('inicio');
            }}
            className="md:hidden flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span className="w-6 h-6 rounded-lg bg-[#0F172A] dark:bg-[#38BDF8] text-white dark:text-[#0B1120] flex items-center justify-center font-mono text-xs font-bold">
              K
            </span>
            <span className="text-sm font-bold tracking-[-0.03em]">KoraBase Atlas</span>
          </button>

          {/* Search Bar Trigger (Ctrl+K) */}
          <button
            type="button"
            onClick={() => {
              playSound('click');
              setIsSearchOpen(true);
            }}
            className="flex-1 max-w-sm h-9 px-3 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-xs text-[#475569] dark:text-[#94A3B8] hover:border-[#38BDF8] transition-colors flex items-center justify-between gap-2 min-w-0"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Buscar lecciones, comandos...</span>
            </span>
            <kbd className="hidden sm:inline-block font-mono text-[10px] text-[#64748B] dark:text-[#94A3B8] shrink-0">
              Ctrl+K
            </kbd>
          </button>

          {/* Header utility actions: .db indicator, Sound UI, Theme toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setIsDbModalOpen(true);
              }}
              className={`h-9 px-2.5 sm:px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                dbState
                  ? 'border-[#34D399]/50 bg-[#34D399]/10 text-[#065F46] dark:text-[#34D399]'
                  : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
              title="Gestionar almacenamiento local (.db)"
            >
              <Database className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline font-mono text-[11px]">
                {dbState ? '.db activo' : 'Modo libre'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={prefs.sound_enabled ? 'Silenciar sonido UI' : 'Activar sonido UI'}
              title={prefs.sound_enabled ? 'Sonido UI activo' : 'Sonido UI silenciado'}
              className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] flex items-center justify-center transition-colors"
            >
              {prefs.sound_enabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 opacity-60" />
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                prefs.theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
              }
              title={prefs.theme === 'light' ? 'Modo oscuro' : 'Modo claro'}
              className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] flex items-center justify-center transition-colors"
            >
              {prefs.theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-[#FBBF24]" />
              )}
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-20 md:pb-8">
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
              onOpenModuleChallenge={(modId) => handleOpenModule(modId, undefined, 4)}
              onRecordSrsReview={handleRecordSrsReview}
              playSound={playSound}
            />
          ) : (
            <AtlasView
              activeTab={atlasTab}
              onTabChange={setAtlasTab}
              playSound={playSound}
            />
          )}
        </main>
      </div>

      {/* Mobile Fixed 4-Icon Bottom Navigation Bar */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-white/95 dark:bg-[#111A2E]/95 backdrop-blur-md grid grid-cols-4"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = !activeModule && section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playSound('click');
                handleNavigate(item.id);
              }}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active
                  ? 'text-[#0284C7] dark:text-[#38BDF8] font-semibold'
                  : 'text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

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
        onNavigate={handleNavigate}
      />
    </div>
  );
}
````

## `src/types/atlas.ts`

````ts
export type NavSection = 'inicio' | 'ruta' | 'practicar' | 'atlas';

export type CodeLanguage = 'python' | 'javascript' | 'java' | 'csharp';

export type CurriculumArea =
  | 'Todos'
  | 'Código'
  | 'Bases de Datos'
  | 'Web'
  | 'Infraestructura'
  | 'Gestión y Calidad';

export interface UiPreferences {
  theme: 'light' | 'dark';
  sound_enabled: boolean;
  preferred_language: CodeLanguage;
  onboarding_seen: boolean;
}

export interface UsuarioConfigRow {
  clave: string;
  valor: string;
  actualizado_en: string;
}

export interface LeccionCompletadaRow {
  leccion_id: string;
  paso_actual: number;
  completada: boolean;
  ultima_visita: string;
}

export interface RetoResueltoRow {
  reto_id: string;
  nivel: 1 | 2 | 3;
  lenguaje: CodeLanguage;
  resuelto_en: string;
}

export interface RepasoSrsRow {
  tarjeta_id: string;
  facilidad: number;
  intervalo_dias: number;
  proximo_repaso: string;
  repeticiones: number;
}

export interface KoraBaseDbState {
  schema_version: string;
  archivo_nombre: string;
  creado_en: string;
  actualizado_en: string;
  usuario_config: UsuarioConfigRow[];
  lecciones_completadas: LeccionCompletadaRow[];
  retos_resueltos: RetoResueltoRow[];
  repasos_srs: RepasoSrsRow[];
}

export interface MemoryVariable {
  name: string;
  type: string;
  value: string;
  note?: string;
}

export type AnalogyDiagramType =
  | 'eps_pipeline'
  | 'typed_boxes'
  | 'logic_gates'
  | 'shipping_gate'
  | 'switch_router'
  | 'while_cycle'
  | 'for_accumulator'
  | 'desk_trace'
  | 'recipe_box'
  | 'library_index'
  | 'generic_flow';

export interface LessonAnalogyStep {
  title: string;
  everydayStory: string;
  takeaway: string;
  diagramType: AnalogyDiagramType;
  diagramCaption: string;
}

export interface LessonPseudocodeStep {
  intro: string;
  controls: Array<{
    key: string;
    label: string;
    type: 'number' | 'boolean' | 'select';
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    options?: string[];
    defaultValue: number | boolean | string;
  }>;
  evaluate: (values: Record<string, number | boolean | string>) => {
    lines: Array<{ num: number; text: string; active: boolean }>;
    memory: MemoryVariable[];
    output: string;
    branchSummary: string;
    traceTable?: Array<{ step: string; vars: Record<string, string>; note: string }>;
  };
}

export interface LessonCodeStep {
  intro: string;
  pseudocodeLines: string[];
  snippets: Record<CodeLanguage, string[]>;
  runSimulation: (
    lang: CodeLanguage,
    values: Record<string, number | boolean | string>,
    simulateError: boolean
  ) => {
    ok: boolean;
    consoleOutput: string;
    spanishErrorTitle?: string;
    spanishErrorDetail?: string;
    spanishErrorFix?: string;
  };
}

export interface LessonChallengeStep {
  level1: {
    prompt: string;
    codeBefore: string;
    blankPlaceholder: string;
    codeAfter: string;
    acceptedAnswers: string[];
    explanationSuccess: string;
    explanationHint: string;
  };
  level2: {
    prompt: string;
    lines: Array<{ num: number; text: string; isBug?: boolean }>;
    bugLine: number;
    fixOptions: Array<{ id: string; label: string; isCorrect: boolean; feedback: string }>;
  };
  level3: {
    prompt: string;
    starterByLang: Record<CodeLanguage, string>;
    hints: string[];
    validate: (
      code: string,
      lang: CodeLanguage
    ) => { passed: boolean; message: string; checks: Array<{ label: string; ok: boolean }> };
  };
  proTip: {
    title: string;
    body: string;
    example?: string;
  };
}

export interface LessonContent {
  analogy: LessonAnalogyStep;
  pseudocode: LessonPseudocodeStep;
  realCode: LessonCodeStep;
  challenge: LessonChallengeStep;
}

export interface LessonUnit {
  id: string;
  order: number;
  title: string;
  shortSummary: string;
  durationMin: number;
  content: LessonContent;
}

export interface OpenReadingReference {
  title: string;
  author: string;
  note: string;
}

export interface CurriculumModule {
  id: string;
  stageNumber: 1 | 2 | 3 | 4 | 5;
  orderInStage: number;
  title: string;
  shortDescription: string;
  area: Exclude<CurriculumArea, 'Todos'>;
  durationMin: number;
  levelLabel: 'Inicial' | 'Intermedio' | 'Avanzado';
  tags: string[];
  hasFullInteractiveLesson: boolean;
  lessons: LessonUnit[];
  openReadings?: {
    disclaimer: string;
    references: OpenReadingReference[];
  };
}

export interface CurriculumStage {
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  subtitle: string;
  modules: CurriculumModule[];
}

export interface SrsCard {
  id: string;
  area: Exclude<CurriculumArea, 'Todos'>;
  term: string;
  question: string;
  analogy: string;
  answer: string;
  codeHint?: string;
}

export interface EncyclopediaEntry {
  id: string;
  term: string;
  area: Exclude<CurriculumArea, 'Todos'>;
  stageRef: number;
  oneLiner: string;
  analogy: string;
  technical: string;
  example: string;
}

export interface CommandEntry {
  id: string;
  category: 'Git' | 'Terminal' | 'SQL' | 'Docker' | 'HTTP';
  command: string;
  description: string;
  example: string;
}

export interface LanguageProfile {
  id: string;
  name: string;
  paradigm: string;
  bestFor: string;
  curve: 'Suave' | 'Moderada' | 'Exigente';
  ecosystem: string[];
  snippet: string;
}
````

## `src/lib/sound.ts`

````ts
/**
 * Subtle tactile Web Audio synthesizer for UI micro-feedback.
 * Zero external audio assets needed — works 100% offline.
 */

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SoundKind = 'click' | 'step' | 'success' | 'error' | 'toggle';

export function playUiSound(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  try {
    if (kind === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
      return;
    }

    if (kind === 'toggle') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.06);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
      return;
    }

    if (kind === 'step') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.09); // G5
      gain.gain.setValueAtTime(0.038, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
      return;
    }

    if (kind === 'success') {
      const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const start = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.04, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.19);
      });
      return;
    }

    if (kind === 'error') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(145, now + 0.14);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    }
  } catch {
    // Ignore audio context errors silently
  }
}
````

## `src/lib/storage.ts`

````ts
import { CodeLanguage, KoraBaseDbState, UiPreferences } from '../types/atlas';

/**
 * Privacy architecture:
 * - localStorage stores ONLY UI preferences:
 *   theme, sound_enabled, preferred_language, onboarding_seen.
 * - Learning progress lives strictly inside the optional local `.db` file
 *   (managed via File System Access API or explicit export/import of korabase-progreso.db).
 */

const PREF_KEYS = {
  theme: 'theme',
  sound_enabled: 'sound_enabled',
  preferred_language: 'preferred_language',
  onboarding_seen: 'onboarding_seen',
} as const;

export const SQLITE_SCHEMA_DDL = `-- KoraBase Atlas · Esquema local SQLite (korabase-progreso.db)
CREATE TABLE IF NOT EXISTS usuario_config (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL,
  actualizado_en TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS lecciones_completadas (
  leccion_id TEXT PRIMARY KEY,
  paso_actual INTEGER NOT NULL DEFAULT 1,
  completada INTEGER NOT NULL DEFAULT 0,
  ultima_visita TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS retos_resueltos (
  reto_id TEXT NOT NULL,
  nivel INTEGER NOT NULL,
  lenguaje TEXT NOT NULL,
  resuelto_en TEXT NOT NULL,
  PRIMARY KEY (reto_id, nivel)
);

CREATE TABLE IF NOT EXISTS repasos_srs (
  tarjeta_id TEXT PRIMARY KEY,
  facilidad REAL NOT NULL DEFAULT 2.5,
  intervalo_dias INTEGER NOT NULL DEFAULT 1,
  proximo_repaso TEXT NOT NULL,
  repeticiones INTEGER NOT NULL DEFAULT 0
);`;

export function loadUiPreferences(): UiPreferences {
  if (typeof window === 'undefined') {
    return {
      theme: 'light',
      sound_enabled: true,
      preferred_language: 'python',
      onboarding_seen: false,
    };
  }

  const rawTheme = window.localStorage.getItem(PREF_KEYS.theme);
  const rawSound = window.localStorage.getItem(PREF_KEYS.sound_enabled);
  const rawLang = window.localStorage.getItem(PREF_KEYS.preferred_language);
  const rawOnboarding = window.localStorage.getItem(PREF_KEYS.onboarding_seen);

  const validLangs: CodeLanguage[] = ['python', 'javascript', 'java', 'csharp'];

  return {
    theme: rawTheme === 'dark' ? 'dark' : 'light',
    sound_enabled: rawSound === null ? true : rawSound === 'true',
    preferred_language: validLangs.includes(rawLang as CodeLanguage)
      ? (rawLang as CodeLanguage)
      : 'python',
    onboarding_seen: rawOnboarding === 'true',
  };
}

export function saveUiPreference<K extends keyof UiPreferences>(
  key: K,
  value: UiPreferences[K]
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREF_KEYS[key], String(value));
  } catch {
    // Storage unavailable in restricted browser context
  }
}

export function createInitialDbState(preferredLanguage: CodeLanguage): KoraBaseDbState {
  const now = new Date().toISOString();
  return {
    schema_version: '1.0.0-sqlite-local',
    archivo_nombre: 'korabase-progreso.db',
    creado_en: now,
    actualizado_en: now,
    usuario_config: [
      { clave: 'lenguaje_preferido', valor: preferredLanguage, actualizado_en: now },
      { clave: 'modo_privacidad', valor: 'offline_estricto', actualizado_en: now },
    ],
    lecciones_completadas: [
      {
        leccion_id: 'm11-l1-algoritmo-eps',
        paso_actual: 1,
        completada: false,
        ultima_visita: now,
      },
    ],
    retos_resueltos: [],
    repasos_srs: [],
  };
}

/**
 * Serializes the KoraBaseDbState into a portable local `.db` file payload
 * carrying both the SQLite DDL schema header and structured table snapshots.
 */
export function serializeDbFile(db: KoraBaseDbState): string {
  return [
    '-- KORABASE_ATLAS_LOCAL_DB_V1',
    SQLITE_SCHEMA_DDL,
    '-- DATA_SNAPSHOT_JSON_START',
    JSON.stringify(db, null, 2),
    '-- DATA_SNAPSHOT_JSON_END',
  ].join('\n');
}

export function parseDbFile(rawContent: string): KoraBaseDbState | null {
  try {
    const startMarker = '-- DATA_SNAPSHOT_JSON_START';
    const endMarker = '-- DATA_SNAPSHOT_JSON_END';
    let jsonSlice = rawContent.trim();

    if (rawContent.includes(startMarker)) {
      const start = rawContent.indexOf(startMarker) + startMarker.length;
      const end = rawContent.includes(endMarker)
        ? rawContent.indexOf(endMarker)
        : rawContent.length;
      jsonSlice = rawContent.slice(start, end).trim();
    }

    const parsed = JSON.parse(jsonSlice) as KoraBaseDbState;
    if (
      !parsed ||
      !Array.isArray(parsed.lecciones_completadas) ||
      !Array.isArray(parsed.retos_resueltos) ||
      !Array.isArray(parsed.repasos_srs)
    ) {
      return null;
    }

    return {
      ...parsed,
      archivo_nombre: parsed.archivo_nombre || 'korabase-progreso.db',
      usuario_config: Array.isArray(parsed.usuario_config) ? parsed.usuario_config : [],
    };
  } catch {
    return null;
  }
}

export function downloadDbFile(db: KoraBaseDbState): void {
  const content = serializeDbFile(db);
  const blob = new Blob([content], { type: 'application/x-sqlite3' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = db.archivo_nombre || 'korabase-progreso.db';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function supportsFileSystemAccess(): boolean {
  if (typeof window === 'undefined') return false;
  return 'showSaveFilePicker' in window && 'showOpenFilePicker' in window;
}

export interface LocalFileHandle {
  name: string;
  createWritable: () => Promise<{
    write: (data: string) => Promise<void>;
    close: () => Promise<void>;
  }>;
  getFile: () => Promise<File>;
}

export async function pickSaveDbHandle(
  suggestedName = 'korabase-progreso.db'
): Promise<LocalFileHandle | null> {
  if (!supportsFileSystemAccess()) return null;
  try {
    const picker = (
      window as unknown as {
        showSaveFilePicker: (opts: unknown) => Promise<LocalFileHandle>;
      }
    ).showSaveFilePicker;

    const handle = await picker({
      suggestedName,
      types: [
        {
          description: 'KoraBase SQLite Local Database',
          accept: { 'application/x-sqlite3': ['.db'] },
        },
      ],
    });
    return handle;
  } catch {
    return null;
  }
}

export async function writeDbToHandle(
  handle: LocalFileHandle,
  db: KoraBaseDbState
): Promise<boolean> {
  try {
    const writable = await handle.createWritable();
    await writable.write(serializeDbFile(db));
    await writable.close();
    return true;
  } catch {
    return false;
  }
}
````

## `src/data/atlasData.ts`

````ts
import {
  CommandEntry,
  EncyclopediaEntry,
  LanguageProfile,
  SrsCard,
} from '../types/atlas';

export interface HomeDemoScenario {
  id: string;
  label: string;
  description: string;
  inputLabel: string;
  inputUnit: string;
  inputMin: number;
  inputMax: number;
  inputStep: number;
  defaultInput: number;
  toggleLabel: string;
  defaultToggle: boolean;
  evaluate: (value: number, flag: boolean) => {
    pseudocode: Array<{ line: string; active: boolean }>;
    python: Array<{ line: string; active: boolean }>;
    javascript: Array<{ line: string; active: boolean }>;
    resultLabel: string;
    resultTone: 'ok' | 'info' | 'warn';
  };
}

export const HOME_DEMO_SCENARIOS: HomeDemoScenario[] = [
  {
    id: 'envio',
    label: 'Envío gratis',
    description: 'Decide si un pedido califica para entrega sin costo.',
    inputLabel: 'Compra',
    inputUnit: '$',
    inputMin: 15,
    inputMax: 90,
    inputStep: 5,
    defaultInput: 45,
    toggleLabel: 'Pase anual',
    defaultToggle: false,
    evaluate: (compra, pase) => {
      const gratis = compra >= 50 || pase;
      const total = gratis ? compra : compra + 6;
      return {
        pseudocode: [
          { line: `compra = ${compra}`, active: true },
          { line: `pase = ${pase ? 'VERDADERO' : 'FALSO'}`, active: true },
          { line: `SI compra >= 50 O pase ENTONCES`, active: true },
          { line: `    envio = 0`, active: gratis },
          { line: `SINO`, active: !gratis },
          { line: `    envio = 6`, active: !gratis },
          { line: `DEVOLVER compra + envio`, active: true },
        ],
        python: [
          { line: `compra = ${compra}`, active: true },
          { line: `pase = ${pase ? 'True' : 'False'}`, active: true },
          { line: `if compra >= 50 or pase:`, active: true },
          { line: `    envio = 0`, active: gratis },
          { line: `else:`, active: !gratis },
          { line: `    envio = 6`, active: !gratis },
          { line: `print(compra + envio)  # ${total}`, active: true },
        ],
        javascript: [
          { line: `const compra = ${compra};`, active: true },
          { line: `const pase = ${pase};`, active: true },
          { line: `const envio = (compra >= 50 || pase)`, active: true },
          { line: `  ? 0`, active: gratis },
          { line: `  : 6;`, active: !gratis },
          { line: `console.log(compra + envio); // ${total}`, active: true },
        ],
        resultLabel: gratis
          ? `Total $${total} · Envío gratis aplicado`
          : `Total $${total} · Incluye $6 de envío`,
        resultTone: gratis ? 'ok' : 'info',
      };
    },
  },
  {
    id: 'acceso',
    label: 'Control de acceso',
    description: 'Valida permisos antes de abrir un recurso privado.',
    inputLabel: 'Intentos fallidos',
    inputUnit: '',
    inputMin: 0,
    inputMax: 5,
    inputStep: 1,
    defaultInput: 1,
    toggleLabel: 'Clave válida',
    defaultToggle: true,
    evaluate: (intentos, claveOk) => {
      const bloqueado = intentos >= 3;
      const pasa = !bloqueado && claveOk;
      return {
        pseudocode: [
          { line: `intentos = ${intentos}`, active: true },
          { line: `claveValida = ${claveOk ? 'VERDADERO' : 'FALSO'}`, active: true },
          { line: `SI intentos >= 3 ENTONCES`, active: true },
          { line: `    DEVOLVER "Cuenta bloqueada"`, active: bloqueado },
          { line: `SI claveValida ENTONCES`, active: !bloqueado },
          { line: `    DEVOLVER "Acceso concedido"`, active: pasa },
          { line: `DEVOLVER "Clave incorrecta"`, active: !bloqueado && !claveOk },
        ],
        python: [
          { line: `intentos = ${intentos}`, active: true },
          { line: `clave_valida = ${claveOk ? 'True' : 'False'}`, active: true },
          { line: `if intentos >= 3:`, active: true },
          { line: `    estado = "Cuenta bloqueada"`, active: bloqueado },
          { line: `elif clave_valida:`, active: !bloqueado },
          { line: `    estado = "Acceso concedido"`, active: pasa },
          { line: `else: estado = "Clave incorrecta"`, active: !bloqueado && !claveOk },
        ],
        javascript: [
          { line: `const intentos = ${intentos};`, active: true },
          { line: `const claveValida = ${claveOk};`, active: true },
          { line: `if (intentos >= 3) return "Bloqueada";`, active: bloqueado },
          { line: `if (claveValida) return "Concedido";`, active: pasa },
          { line: `return "Clave incorrecta";`, active: !bloqueado && !claveOk },
        ],
        resultLabel: bloqueado
          ? 'Bloqueada por seguridad (3+ intentos)'
          : pasa
            ? 'Acceso concedido · Sesión lista'
            : 'Clave incorrecta · Reintentar',
        resultTone: bloqueado ? 'warn' : pasa ? 'ok' : 'info',
      };
    },
  },
  {
    id: 'descuento',
    label: 'Descuento por volumen',
    description: 'Calcula precio final según unidades en el carrito.',
    inputLabel: 'Unidades',
    inputUnit: 'u.',
    inputMin: 1,
    inputMax: 12,
    inputStep: 1,
    defaultInput: 6,
    toggleLabel: 'Cupón extra 5%',
    defaultToggle: false,
    evaluate: (unidades, cupon) => {
      const base = unidades * 10;
      const pct = (unidades >= 5 ? 15 : 0) + (cupon ? 5 : 0);
      const finalPrice = Number((base * (1 - pct / 100)).toFixed(2));
      return {
        pseudocode: [
          { line: `base = ${unidades} * 10  (${base})`, active: true },
          { line: `descuento = 0`, active: true },
          { line: `SI unidades >= 5 ENTONCES`, active: true },
          { line: `    descuento = 15%`, active: unidades >= 5 },
          { line: `SI cupon ENTONCES`, active: true },
          { line: `    descuento = descuento + 5%`, active: cupon },
          { line: `total = base * (1 - descuento)`, active: true },
        ],
        python: [
          { line: `base = ${unidades} * 10`, active: true },
          { line: `pct = 0.15 if ${unidades} >= 5 else 0.0`, active: true },
          { line: `if ${cupon ? 'True' : 'False'}:`, active: true },
          { line: `    pct += 0.05`, active: cupon },
          { line: `total = round(base * (1 - pct), 2)`, active: true },
          { line: `print(f"${finalPrice}")`, active: true },
        ],
        javascript: [
          { line: `const base = ${unidades} * 10;`, active: true },
          { line: `let pct = ${unidades} >= 5 ? 0.15 : 0;`, active: true },
          { line: `if (${cupon}) pct += 0.05;`, active: cupon },
          { line: `const total = +(base * (1 - pct)).toFixed(2);`, active: true },
          { line: `console.log(total); // ${finalPrice}`, active: true },
        ],
        resultLabel: `Total $${finalPrice} (${pct}% de ahorro aplicado)`,
        resultTone: pct > 0 ? 'ok' : 'info',
      };
    },
  },
];

export const SRS_CARDS: SrsCard[] = [
  {
    id: 'srs-variable',
    area: 'Código',
    term: 'Variable',
    question: '¿Qué es realmente una variable en la memoria del equipo?',
    analogy: 'Una caja etiquetada en una estantería: el nombre no cambia, pero el contenido sí puede reemplazarse.',
    answer: 'Un espacio reservado en memoria RAM identificado por un nombre simbólico que almacena un valor de un tipo determinado.',
    codeHint: 'precio = 45',
  },
  {
    id: 'srs-primary-key',
    area: 'Bases de Datos',
    term: 'Clave Primaria (PRIMARY KEY)',
    question: '¿Para qué sirve una clave primaria en una tabla SQL?',
    analogy: 'El número de pasaporte de cada ciudadano: no puede repetirse ni quedar en blanco.',
    answer: 'Identifica de forma única e irrepetible cada fila de una tabla y permite enlazar registros de otras tablas mediante claves foráneas.',
    codeHint: 'id INTEGER PRIMARY KEY',
  },
  {
    id: 'srs-api-rest',
    area: 'Web',
    term: 'API REST',
    question: '¿Qué papel cumple una API REST entre el cliente y el servidor?',
    analogy: 'El mesero que recibe tu orden con reglas claras y trae el plato desde la cocina sin dejarte entrar a las ollas.',
    answer: 'Una interfaz sobre HTTP que expone recursos mediante URLs y verbos estándar (GET, POST, PUT, DELETE) devolviendo datos estructurados como JSON.',
    codeHint: 'GET /api/lecciones/1 -> 200 OK',
  },
  {
    id: 'srs-git-branch',
    area: 'Infraestructura',
    term: 'Rama en Git (Branch)',
    question: '¿Por qué creamos una rama antes de desarrollar una nueva función?',
    analogy: 'Un borrador paralelo de un libro: corriges y pruebas capítulos enteros sin manchar el ejemplar publicado.',
    answer: 'Permite aislar cambios en una línea independiente de commits para revisarlos y probarlos antes de integrarlos a `main`.',
    codeHint: 'git switch -c feat/buscador',
  },
  {
    id: 'srs-index-sql',
    area: 'Bases de Datos',
    term: 'Índice B-Tree',
    question: '¿Por qué un índice acelera SELECT pero hace ligeramente más lento INSERT?',
    analogy: 'El índice alfabético de un libro te ahorra leer 500 páginas, pero debes actualizarlo cada vez que añades una página nueva.',
    answer: 'Mantiene una estructura ordenada auxiliar para localizar filas en tiempo logarítmico O(log n), pero el motor debe actualizarla en cada escritura.',
    codeHint: 'CREATE INDEX idx_email ON usuarios(email);',
  },
  {
    id: 'srs-hashmap',
    area: 'Código',
    term: 'Tabla Hash / Diccionario',
    question: '¿Qué ventaja clave ofrece un diccionario frente a buscar en una lista?',
    analogy: 'Casilleros con número de llave directa en lugar de abrir todas las puertas una por una.',
    answer: 'Acceso, inserción y búsqueda en tiempo promedio constante O(1) mediante una función hash sobre la clave.',
    codeHint: 'const mapa = new Map(); mapa.get("id_42");',
  },
  {
    id: 'srs-docker',
    area: 'Infraestructura',
    term: 'Contenedor Docker',
    question: '¿Qué diferencia práctica existe entre un contenedor y una máquina virtual?',
    analogy: 'Departamentos aislados dentro del mismo edificio compartiendo cimientos, frente a construir una casa entera aparte por cada inquilino.',
    answer: 'El contenedor comparte el kernel del sistema operativo anfitrión, arrancando en milisegundos con mucho menos consumo de RAM.',
    codeHint: 'docker run --rm -p 3000:3000 mi-app',
  },
  {
    id: 'srs-sql-injection',
    area: 'Infraestructura',
    term: 'Inyección SQL',
    question: '¿Cómo se evita de raíz una inyección SQL?',
    analogy: 'Poner los datos dentro de un sobre cerrado para que el correo nunca los confunda con instrucciones de entrega.',
    answer: 'Usando siempre consultas parametrizadas (prepared statements) en lugar de concatenar entradas de usuario dentro del texto SQL.',
    codeHint: 'db.query("SELECT * FROM users WHERE id = $1", [id])',
  },
];

export const ENCYCLOPEDIA_ENTRIES: EncyclopediaEntry[] = [
  {
    id: 'enc-variable',
    term: 'Variable y Tipo de Dato',
    area: 'Código',
    stageRef: 1,
    oneLiner: 'Espacio con nombre en memoria donde guardas un valor temporal.',
    analogy: 'Un frasco transparente con etiqueta: la etiqueta te dice qué contiene y el tamaño del frasco define qué tipo de dato cabe.',
    technical: 'En memoria RAM cada variable referencia una dirección que almacena números, texto, booleanos o referencias a estructuras.',
    example: 'let intentos = 3; // Número entero',
  },
  {
    id: 'enc-sql-join',
    term: 'JOIN Relacional',
    area: 'Bases de Datos',
    stageRef: 1,
    oneLiner: 'Combina filas de dos o más tablas usando una columna en común.',
    analogy: 'Cruzar la lista de asistencia con la libreta de contactos usando el número de matrícula para obtener el teléfono de cada presente.',
    technical: 'INNER JOIN devuelve coincidencias en ambas tablas; LEFT JOIN conserva todas las filas de la tabla izquierda aunque no haya pareja.',
    example: 'SELECT p.id, u.nombre FROM pedidos p JOIN usuarios u ON p.usuario_id = u.id;',
  },
  {
    id: 'enc-poo',
    term: 'Encapsulamiento (POO)',
    area: 'Código',
    stageRef: 2,
    oneLiner: 'Oculta los detalles internos y expone solo operaciones seguras.',
    analogy: 'El pedal del freno de un auto: no manipulas directamente el líquido hidráulico, usas una interfaz probada y segura.',
    technical: 'Protege invariantes internos de una clase mediante propiedades privadas y métodos públicos validados.',
    example: 'cuenta.retirar(50); // Valida saldo antes de descontar',
  },
  {
    id: 'enc-redis',
    term: 'Caché en Memoria (Redis)',
    area: 'Bases de Datos',
    stageRef: 2,
    oneLiner: 'Almacén clave-valor en RAM para respuestas en sub-milisegundos.',
    analogy: 'Tener los ingredientes más usados sobre la encimera en vez de ir al almacén por cada plato.',
    technical: 'Reduce carga repetitiva sobre bases de datos relacionales guardando resultados temporales con tiempo de expiración (TTL).',
    example: 'SETEX tarifa:usd 300 "17.15"',
  },
  {
    id: 'enc-big-o',
    term: 'Notación Big-O',
    area: 'Código',
    stageRef: 3,
    oneLiner: 'Mide cómo crece el tiempo o memoria de un algoritmo al crecer los datos.',
    analogy: 'Estimar si duplicar invitados duplica el tiempo de cocinar (O(n)) o si se mantiene igual porque usas una olla gigante (O(1)).',
    technical: 'Describe el comportamiento asintótico en el peor caso: O(1) constante, O(log n) logarítmico, O(n) lineal, O(n²) cuadrático.',
    example: 'Búsqueda binaria en arreglo ordenado -> O(log n)',
  },
  {
    id: 'enc-http',
    term: 'Ciclo Petición / Respuesta HTTP',
    area: 'Web',
    stageRef: 3,
    oneLiner: 'Protocolo sin estado con el que navegan clientes y APIs en la web.',
    analogy: 'Enviar una carta con verbo de intención (pedir, crear, borrar) y recibir un sobre numerado (200 bien, 404 no existe, 500 fallo interno).',
    technical: 'Cada petición lleva método, ruta, cabeceras y cuerpo opcional; el servidor devuelve código de estado, headers y payload.',
    example: 'POST /api/pedidos -> 201 Created',
  },
  {
    id: 'enc-dns',
    term: 'DNS (Sistema de Nombres de Dominio)',
    area: 'Infraestructura',
    stageRef: 4,
    oneLiner: 'Traduce nombres legibles por humanos a direcciones IP numéricas.',
    analogy: 'La libreta de contactos del teléfono: marcas "Taller Central" en vez de memorizar doce dígitos.',
    technical: 'Red jerárquica distribuida (registros A, AAAA, CNAME, MX) con caché por TTL en navegadores y proveedores.',
    example: 'korabase.dev -> 203.0.113.42',
  },
  {
    id: 'enc-docker',
    term: 'Imagen vs Contenedor Docker',
    area: 'Infraestructura',
    stageRef: 4,
    oneLiner: 'Empaqueta código y dependencias para correr igual en cualquier servidor.',
    analogy: 'La imagen es el molde de galletas guardado en el cajón; el contenedor es cada galleta horneada y en ejecución.',
    technical: 'Una imagen es una plantilla inmutable por capas definida por un Dockerfile; un contenedor es una instancia viva aislada.',
    example: 'docker build -t api:1.0 . && docker run -p 8080:8080 api:1.0',
  },
  {
    id: 'enc-ci-cd',
    term: 'CI/CD (Integración y Entrega Continua)',
    area: 'Gestión y Calidad',
    stageRef: 5,
    oneLiner: 'Automatiza pruebas, compilación y despliegue tras cada cambio en Git.',
    analogy: 'Una línea de control de calidad automática que revisa frenos y luces cada vez que alguien ajusta un tornillo.',
    technical: 'Ejecuta linters, tests y builds en entornos limpios antes de fusionar ramas o publicar a producción.',
    example: 'push -> lint -> test -> build -> deploy',
  },
];

export const COMMAND_ENTRIES: CommandEntry[] = [
  {
    id: 'cmd-git-status',
    category: 'Git',
    command: 'git status',
    description: 'Muestra qué archivos modificaste, cuáles están en staging y en qué rama trabajas.',
    example: 'git status -s',
  },
  {
    id: 'cmd-git-branch',
    category: 'Git',
    command: 'git switch -c <rama>',
    description: 'Crea una rama nueva desde tu posición actual y te cambia a ella de inmediato.',
    example: 'git switch -c feat/login-local',
  },
  {
    id: 'cmd-git-commit',
    category: 'Git',
    command: 'git commit -m "<mensaje>"',
    description: 'Guarda una fotografía permanente de los cambios preparados en staging.',
    example: 'git commit -m "agrega validación de correo"',
  },
  {
    id: 'cmd-git-log',
    category: 'Git',
    command: 'git log --oneline -n 10',
    description: 'Resume los últimos 10 commits en una línea cada uno para leer el historial rápido.',
    example: 'git log --oneline --graph -n 8',
  },
  {
    id: 'cmd-term-ls',
    category: 'Terminal',
    command: 'ls -la',
    description: 'Lista todos los archivos de la carpeta actual incluyendo ocultos (.env, .gitignore) y permisos.',
    example: 'ls -la src/',
  },
  {
    id: 'cmd-term-grep',
    category: 'Terminal',
    command: 'grep -rn "<texto>" .',
    description: 'Busca una palabra o función en todos los archivos mostrando ruta y número de línea.',
    example: 'grep -rn "calcularEnvio" src/',
  },
  {
    id: 'cmd-term-port',
    category: 'Terminal',
    command: 'lsof -i :3000',
    description: 'Descubre qué proceso está ocupando el puerto 3000 cuando tu servidor local dice que ya está en uso.',
    example: 'lsof -i :3000',
  },
  {
    id: 'cmd-sql-select',
    category: 'SQL',
    command: 'SELECT col FROM tabla WHERE condicion ORDER BY col DESC;',
    description: 'Consulta columnas puntuales filtrando y ordenando los resultados.',
    example: 'SELECT nombre, precio FROM productos WHERE stock > 0 ORDER BY precio DESC;',
  },
  {
    id: 'cmd-sql-group',
    category: 'SQL',
    command: 'SELECT categoria, COUNT(*) FROM tabla GROUP BY categoria;',
    description: 'Agrupa registros por categoría para contar o sumar totales.',
    example: 'SELECT area, COUNT(*) AS total FROM lecciones GROUP BY area;',
  },
  {
    id: 'cmd-sql-explain',
    category: 'SQL',
    command: 'EXPLAIN QUERY PLAN <consulta>;',
    description: 'Inspecciona si SQLite está aprovechando un índice o escaneando toda la tabla.',
    example: 'EXPLAIN QUERY PLAN SELECT * FROM usuarios WHERE email = "ana@ejemplo.com";',
  },
  {
    id: 'cmd-docker-ps',
    category: 'Docker',
    command: 'docker ps -a',
    description: 'Lista todos los contenedores activos y detenidos con sus puertos asignados.',
    example: 'docker ps --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"',
  },
  {
    id: 'cmd-docker-logs',
    category: 'Docker',
    command: 'docker logs -f <contenedor>',
    description: 'Sigue en tiempo real la salida de consola de un contenedor para depurar fallos.',
    example: 'docker logs -f api-local --tail 100',
  },
  {
    id: 'cmd-http-curl',
    category: 'HTTP',
    command: 'curl -i -X GET <url>',
    description: 'Envía una petición HTTP desde la terminal mostrando cabeceras y código de estado.',
    example: 'curl -i https://api.ejemplo.dev/salud',
  },
  {
    id: 'cmd-http-post',
    category: 'HTTP',
    command: 'curl -X POST -H "Content-Type: application/json" -d \'{"k":"v"}\' <url>',
    description: 'Prueba un endpoint POST enviando un cuerpo JSON sin abrir herramientas pesadas.',
    example: 'curl -X POST -H "Content-Type: application/json" -d \'{"total":55}\' http://localhost:3000/api/envio',
  },
];

export interface SetupStep {
  id: string;
  title: string;
  why: string;
  installByOs: {
    windows: string;
    macos: string;
    linux: string;
  };
  verifyCommand: string;
}

export const SETUP_STEPS: SetupStep[] = [
  {
    id: 'setup-editor',
    title: '1. Editor de código (VS Code)',
    why: 'Resaltado de sintaxis, terminal integrada y depuración paso a paso sin configuraciones complejas.',
    installByOs: {
      windows: 'winget install Microsoft.VisualStudioCode',
      macos: 'brew install --cask visual-studio-code',
      linux: 'sudo snap install code --classic',
    },
    verifyCommand: 'code --version',
  },
  {
    id: 'setup-git',
    title: '2. Control de versiones (Git)',
    why: 'Indispensable para guardar historial local, crear ramas y colaborar en cualquier equipo.',
    installByOs: {
      windows: 'winget install Git.Git',
      macos: 'xcode-select --install',
      linux: 'sudo apt update && sudo apt install -y git',
    },
    verifyCommand: 'git --version',
  },
  {
    id: 'setup-python',
    title: '3. Python 3 (Lógica, scripts y datos)',
    why: 'El lenguaje más claro para practicar fundamentos, automatización y análisis de datos.',
    installByOs: {
      windows: 'winget install Python.Python.3.12',
      macos: 'brew install python@3.12',
      linux: 'sudo apt install -y python3 python3-venv python3-pip',
    },
    verifyCommand: 'python3 --version',
  },
  {
    id: 'setup-node',
    title: '4. Node.js LTS (Web y APIs)',
    why: 'Ejecuta JavaScript y TypeScript tanto para interfaces modernas como para servidores backend.',
    installByOs: {
      windows: 'winget install OpenJS.NodeJS.LTS',
      macos: 'brew install node@22',
      linux: 'curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs',
    },
    verifyCommand: 'node -v && npm -v',
  },
  {
    id: 'setup-sqlite',
    title: '5. SQLite CLI (Bases de datos locales)',
    why: 'Te permite abrir e inspeccionar directamente tu archivo korabase-progreso.db desde la terminal.',
    installByOs: {
      windows: 'winget install SQLite.SQLite',
      macos: 'brew install sqlite',
      linux: 'sudo apt install -y sqlite3',
    },
    verifyCommand: 'sqlite3 --version',
  },
];

export const LANGUAGE_PROFILES: LanguageProfile[] = [
  {
    id: 'python',
    name: 'Python',
    paradigm: 'Multiparadigma · Dinámico',
    bestFor: 'Aprender desde cero, ciencia de datos, automatización y APIs rápidas.',
    curve: 'Suave',
    ecosystem: ['FastAPI', 'Django', 'Pandas', 'SQLite'],
    snippet: `def saludar(nombre: str) -> str:\n    return f"Hola, {nombre}"\n\nprint(saludar("KoraBase"))`,
  },
  {
    id: 'javascript',
    name: 'JavaScript / TypeScript',
    paradigm: 'Orientado a eventos · Tipado gradual (TS)',
    bestFor: 'Interfaces web interactivas, aplicaciones full-stack y herramientas de escritorio.',
    curve: 'Suave',
    ecosystem: ['React', 'Vite', 'Node.js', 'Express'],
    snippet: `function saludar(nombre: string): string {\n  return \`Hola, \${nombre}\`;\n}\nconsole.log(saludar("KoraBase"));`,
  },
  {
    id: 'java',
    name: 'Java',
    paradigm: 'Orientado a objetos · Tipado estático',
    bestFor: 'Sistemas bancarios, backends corporativos de alta concurrencia y Android.',
    curve: 'Moderada',
    ecosystem: ['Spring Boot', 'Maven', 'JUnit', 'PostgreSQL'],
    snippet: `public class Main {\n  static String saludar(String nombre) {\n    return "Hola, " + nombre;\n  }\n}`,
  },
  {
    id: 'csharp',
    name: 'C# (.NET)',
    paradigm: 'Orientado a objetos · Tipado estático',
    bestFor: 'APIs empresariales modernas, software de escritorio, videojuegos (Unity) y nube.',
    curve: 'Moderada',
    ecosystem: ['ASP.NET Core', 'Entity Framework', 'LINQ', 'xUnit'],
    snippet: `string Saludar(string nombre) => $"Hola, {nombre}";\nConsole.WriteLine(Saludar("KoraBase"));`,
  },
  {
    id: 'sql',
    name: 'SQL',
    paradigm: 'Declarativo · Relacional',
    bestFor: 'Consultar, asegurar integridad y analizar datos en SQLite, PostgreSQL o MySQL.',
    curve: 'Suave',
    ecosystem: ['SQLite', 'PostgreSQL', 'DuckDB', 'MySQL'],
    snippet: `SELECT nombre, etapa\nFROM lecciones\nWHERE completada = 1\nORDER BY etapa ASC;`,
  },
  {
    id: 'go',
    name: 'Go (Golang)',
    paradigm: 'Compilado · Concurrencia nativa',
    bestFor: 'Servicios de red, infraestructura cloud, CLIs ultrarrápidas y herramientas DevOps.',
    curve: 'Moderada',
    ecosystem: ['Docker', 'Kubernetes', 'net/http', 'PostgreSQL'],
    snippet: `package main\nimport "fmt"\nfunc main() {\n  fmt.Println("Hola, KoraBase")\n}`,
  },
];
````

## `src/data/module11Lessons.ts`

````ts
import { CodeLanguage, LessonUnit, OpenReadingReference } from '../types/atlas';

export const MODULE_1_1_OPEN_READINGS: {
  disclaimer: string;
  references: OpenReadingReference[];
} = {
  disclaimer:
    'Todo el contenido, analogías, ejercicios y ejemplos de este módulo han sido redactados de forma original a partir de principios universales de ciencias de la computación. Si deseas profundizar con libros abiertos de referencia gratuita en línea, te recomendamos:',
  references: [
    {
      title: 'Think Python: How to Think Like a Computer Scientist',
      author: 'Allen B. Downey',
      note: 'Enfoque claro sobre pensamiento algorítmico, descomposición y depuración desde cero (licencia abierta).',
    },
    {
      title: 'Automate the Boring Stuff with Python',
      author: 'Al Sweigart',
      note: 'Introducción práctica orientada a resolver tareas reales con control de flujo, listas y funciones (lectura gratuita en web).',
    },
    {
      title: 'Eloquent JavaScript',
      author: 'Marijn Haverbeke',
      note: 'Referencia abierta y profunda sobre valores, expresiones, funciones y diseño limpio de programas en JavaScript.',
    },
  ],
};

export const MODULE_1_1_LESSONS: LessonUnit[] = [
  // =========================================================================
  // LECCIÓN 1
  // =========================================================================
  {
    id: 'm11-l1-algoritmo-eps',
    order: 1,
    title: 'Qué es un algoritmo y Entrada → Proceso → Salida',
    shortSummary:
      'Convierte una tarea cotidiana (como calcular una compra o preparar café) en pasos finitos sin ambigüedad.',
    durationMin: 10,
    content: {
      analogy: {
        title: 'Preparar un café filtrado sigue el mismo patrón que cualquier programa',
        everydayStory:
          'Cuando preparas un café de filtro, tu cocina ejecuta un algoritmo real: necesitas ingredientes concretos al inicio (agua caliente y gramos de café = Entrada), realizas una secuencia ordenada de pasos con un orden que sí importa —no sirve echar agua antes de colocar el filtro— (Proceso) y obtienes una taza lista para beber (Salida). En software ocurre exactamente igual al calcular el total de una compra: recibes precio y cantidad, aplicas el cálculo y entregas el monto final.',
        takeaway:
          'Un algoritmo es una secuencia finita, ordenada y sin ambigüedad de pasos que transforma Entradas en una Salida predecible.',
        diagramType: 'eps_pipeline',
        diagramCaption:
          'Ajusta el precio unitario y la cantidad de tazas para ver cómo fluyen los datos por Entrada → Proceso → Salida.',
      },
      pseudocode: {
        intro:
          'Cambia el precio y la cantidad para observar cómo cada instrucción lee las entradas, calcula el proceso intermedio y genera la salida.',
        controls: [
          {
            key: 'precio',
            label: 'Precio por taza',
            type: 'number',
            min: 2,
            max: 15,
            step: 1,
            unit: '$',
            defaultValue: 4,
          },
          {
            key: 'cantidad',
            label: 'Cantidad de tazas',
            type: 'number',
            min: 1,
            max: 10,
            step: 1,
            unit: 'u.',
            defaultValue: 3,
          },
          {
            key: 'incluirPropina',
            label: 'Sumar 10% de propina',
            type: 'boolean',
            defaultValue: true,
          },
        ],
        evaluate: (values) => {
          const precio = Number(values.precio ?? 4);
          const cantidad = Number(values.cantidad ?? 3);
          const propinaOn = Boolean(values.incluirPropina ?? true);
          const subtotal = precio * cantidad;
          const propina = propinaOn ? Number((subtotal * 0.1).toFixed(2)) : 0;
          const total = Number((subtotal + propina).toFixed(2));

          return {
            lines: [
              { num: 1, text: `LEER precio = ${precio}   // Entrada`, active: true },
              { num: 2, text: `LEER cantidad = ${cantidad} // Entrada`, active: true },
              { num: 3, text: `subtotal = precio * cantidad`, active: true },
              { num: 4, text: `propina = ${propinaOn ? 'subtotal * 0.10' : '0'}`, active: true },
              { num: 5, text: `total = subtotal + propina // Proceso`, active: true },
              { num: 6, text: `MOSTRAR "Total a cobrar: $" + total // Salida`, active: true },
            ],
            memory: [
              { name: 'precio', type: 'Número', value: `$${precio}`, note: 'Entrada 1' },
              { name: 'cantidad', type: 'Número', value: `${cantidad}`, note: 'Entrada 2' },
              { name: 'subtotal', type: 'Número', value: `$${subtotal}`, note: 'Cálculo intermedio' },
              { name: 'propina', type: 'Número', value: `$${propina}`, note: propinaOn ? '10% aplicado' : 'Sin propina' },
              { name: 'total', type: 'Número', value: `$${total}`, note: 'Salida final' },
            ],
            output: `Total a cobrar: $${total}`,
            branchSummary: `Entradas ($${precio} × ${cantidad}) → Proceso (subtotal $${subtotal} + propina $${propina}) → Salida ($${total}).`,
          };
        },
      },
      realCode: {
        intro:
          'El orden secuencial Entrada → Proceso → Salida es idéntico en Python y JavaScript. Observa cómo cada línea se traduce casi palabra por palabra.',
        pseudocodeLines: [
          'LEER precio = 4',
          'LEER cantidad = 3',
          'subtotal = precio * cantidad',
          'propina = subtotal * 0.10',
          'total = subtotal + propina',
          'MOSTRAR total',
        ],
        snippets: {
          python: [
            'precio = 4',
            'cantidad = 3',
            'subtotal = precio * cantidad',
            'propina = subtotal * 0.10',
            'total = subtotal + propina',
            'print(f"Total a cobrar: ${total:.2f}")',
          ],
          javascript: [
            'const precio = 4;',
            'const cantidad = 3;',
            'const subtotal = precio * cantidad;',
            'const propina = subtotal * 0.10;',
            'const total = subtotal + propina;',
            'console.log(`Total a cobrar: $${total.toFixed(2)}`);',
          ],
          java: [
            'double precio = 4;',
            'int cantidad = 3;',
            'double subtotal = precio * cantidad;',
            'double propina = subtotal * 0.10;',
            'double total = subtotal + propina;',
            'System.out.println("Total a cobrar: $" + total);',
          ],
          csharp: [
            'double precio = 4;',
            'int cantidad = 3;',
            'double subtotal = precio * cantidad;',
            'double propina = subtotal * 0.10;',
            'double total = subtotal + propina;',
            'Console.WriteLine($"Total a cobrar: ${total:F2}");',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const precio = Number(values.precio ?? 4);
          const cantidad = Number(values.cantidad ?? 3);
          const propinaOn = Boolean(values.incluirPropina ?? true);
          const subtotal = precio * cantidad;
          const propina = propinaOn ? subtotal * 0.1 : 0;
          const total = (subtotal + propina).toFixed(2);

          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? "NameError: name 'subtotal' is not defined (línea 2)"
                  : 'ReferenceError: Cannot access "subtotal" before initialization (línea 2)',
              spanishErrorTitle: 'Usaste un resultado antes de calcularlo (orden invertido)',
              spanishErrorDetail:
                'La computadora ejecuta de arriba hacia abajo. Si intentas sumar `subtotal + propina` antes de definir `subtotal`, el dato todavía no existe en memoria.',
              spanishErrorFix:
                'Calcula siempre primero las entradas (`precio`, `cantidad`), luego `subtotal` y al final `total`.',
            };
          }

          return {
            ok: true,
            consoleOutput: `> Total a cobrar: $${total}\n> [Entrada: $${precio} x ${cantidad} | Proceso: subtotal=$${subtotal}, propina=$${propina.toFixed(2)}]`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Completa la operación para calcular el `subtotal` multiplicando `precio` por `cantidad`.',
          codeBefore: 'subtotal = precio ',
          blankPlaceholder: '?',
          codeAfter: ' cantidad\nprint(subtotal)',
          acceptedAnswers: ['*'],
          explanationSuccess:
            '¡Correcto! En casi todos los lenguajes de programación el asterisco `*` representa la multiplicación.',
          explanationHint:
            'En programación no usamos la letra "x" para multiplicar; usamos el símbolo del asterisco.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): El orden de los pasos está roto y el programa falla al ejecutarse. Haz clic en la línea que está fuera de lugar.',
          lines: [
            { num: 1, text: 'precio = 5' },
            { num: 2, text: 'cantidad = 2' },
            { num: 3, text: 'total = subtotal + 1', isBug: true },
            { num: 4, text: 'subtotal = precio * cantidad' },
            { num: 5, text: 'print(total)' },
          ],
          bugLine: 3,
          fixOptions: [
            {
              id: 'reorder',
              label: 'Mover `subtotal = precio * cantidad` antes de calcular `total`',
              isCorrect: true,
              feedback:
                '¡Exacto! El orden secuencial es vital: `subtotal` debe existir antes de ser leído en `total`.',
            },
            {
              id: 'zero',
              label: 'Cambiar `precio = 0` en la línea 1',
              isCorrect: false,
              feedback:
                'Cambiar el precio no resuelve que `subtotal` todavía no ha sido creado en la línea 3.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Crea un algoritmo que tome `base = 8` y `altura = 5`, calcule `area = base * altura` y muestre el resultado.',
          starterByLang: {
            python: 'base = 8\naltura = 5\n# Calcula area y muéstrala:\n',
            javascript: 'const base = 8;\nconst altura = 5;\n// Calcula area y muéstrala:\n',
            java: 'int base = 8;\nint altura = 5;\n// Calcula area y muéstrala:\n',
            csharp: 'int baseRect = 8;\nint altura = 5;\n// Calcula area y muéstrala:\n',
          },
          hints: [
            'Declara una variable llamada `area` multiplicando `base * altura`.',
            'Muestra la salida usando `print(area)` en Python o `console.log(area)` en JS.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Declara la variable `area`', ok: c.includes('area') },
              { label: 'Multiplica `base` por `altura` con `*`', ok: c.includes('*') && c.includes('altura') },
              {
                label: 'Imprime la salida (`print`, `console.log` o `println`)',
                ok: c.includes('print') || c.includes('console.log') || c.includes('writeline'),
              },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Algoritmo Entrada → Proceso → Salida completado!'
                : 'Revisa los pasos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Diseña primero el contrato Entrada → Salida',
          body: 'Antes de escribir una sola línea de código en proyectos reales, anota en dos líneas qué entra y qué debe salir. Si no puedes explicar la salida esperada con un ejemplo concreto, todavía no estás listo para programar.',
          example: '// Entrada: precio=4, cantidad=3 -> Salida esperada: 13.20',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 2
  // =========================================================================
  {
    id: 'm11-l2-variables-tipos',
    order: 2,
    title: 'Variables, constantes y tipos de datos',
    shortSummary:
      'Entiende cajas con etiqueta, constantes que no deben cambiar y por qué texto, número y booleano se comportan distinto.',
    durationMin: 12,
    content: {
      analogy: {
        title: 'Una variable es una caja etiquetada; su tipo define qué puedes hacer con ella',
        everydayStory:
          'Imagina tres recipientes en tu escritorio: una caja marcada `nombre` con una tarjeta de papel ("Ana"), un frasco marcado `edad` con 28 monedas (número) y un interruptor marcado `esEstudiante` en encendido o apagado (booleano). Si escribes `"10" + "5"` como texto, solo pegas dos etiquetas juntas y obtienes `"105"`; en cambio, como números obtienes `15`. Y si un valor nunca cambia durante el programa —como `TASA_IVA = 0.16`—, lo sellas como constante para evitar accidentes.',
        takeaway:
          'Elegir el tipo de dato correcto (texto, número o booleano) evita cálculos silenciosamente rotos; las constantes protegen reglas fijas.',
        diagramType: 'typed_boxes',
        diagramCaption:
          'Alterna entre tratar el dato como Número o como Texto para ver cómo cambia el resultado de sumar dos valores.',
      },
      pseudocode: {
        intro:
          'Experimenta cambiando los valores y activando el modo "Como texto" para ver en el Inspector de Memoria por qué el tipo de dato importa tanto.',
        controls: [
          {
            key: 'valorA',
            label: 'Primer valor (a)',
            type: 'number',
            min: 1,
            max: 50,
            step: 1,
            unit: '',
            defaultValue: 10,
          },
          {
            key: 'valorB',
            label: 'Segundo valor (b)',
            type: 'number',
            min: 1,
            max: 50,
            step: 1,
            unit: '',
            defaultValue: 5,
          },
          {
            key: 'comoTexto',
            label: 'Guardar como Texto ("...")',
            type: 'boolean',
            defaultValue: false,
          },
        ],
        evaluate: (values) => {
          const a = Number(values.valorA ?? 10);
          const b = Number(values.valorB ?? 5);
          const comoTexto = Boolean(values.comoTexto ?? false);
          const resultado = comoTexto ? `"${a}${b}"` : String(a + b);

          return {
            lines: [
              { num: 1, text: `CONSTANTE MONEDA = "USD"`, active: true },
              {
                num: 2,
                text: comoTexto ? `DEFINIR a = "${a}"   // Texto` : `DEFINIR a = ${a}     // Número`,
                active: true,
              },
              {
                num: 3,
                text: comoTexto ? `DEFINIR b = "${b}"   // Texto` : `DEFINIR b = ${b}     // Número`,
                active: true,
              },
              { num: 4, text: `DEFINIR resultado = a + b`, active: true },
              { num: 5, text: `DEFINIR esValido = VERDADERO`, active: true },
              { num: 6, text: `MOSTRAR resultado`, active: true },
            ],
            memory: [
              { name: 'MONEDA', type: 'Constante (Texto)', value: '"USD"', note: 'No reasignable' },
              { name: 'a', type: comoTexto ? 'Texto (str)' : 'Número (int)', value: comoTexto ? `"${a}"` : String(a) },
              { name: 'b', type: comoTexto ? 'Texto (str)' : 'Número (int)', value: comoTexto ? `"${b}"` : String(b) },
              {
                name: 'resultado',
                type: comoTexto ? 'Texto (concatenado)' : 'Número (sumado)',
                value: resultado,
                note: comoTexto ? 'Pegó caracteres' : 'Sumó cantidades',
              },
              { name: 'esValido', type: 'Booleano', value: 'VERDADERO' },
            ],
            output: comoTexto
              ? `${resultado} (¡Cuidado! Se concatenó texto, no se sumó)`
              : `${resultado} USD (Suma aritmética correcta)`,
            branchSummary: comoTexto
              ? `Al guardar "${a}" y "${b}" con comillas, el operador + los pegó en "${a}${b}".`
              : `Al guardar ${a} y ${b} sin comillas, el operador + sumó ambos números dando ${a + b}.`,
          };
        },
      },
      realCode: {
        intro:
          'Compara cómo Python y JavaScript declaran variables, constantes y tipos básicos.',
        pseudocodeLines: [
          'CONSTANTE MONEDA = "USD"',
          'DEFINIR precio = 10',
          'DEFINIR envio = 5',
          'DEFINIR activo = VERDADERO',
          'DEFINIR total = precio + envio',
          'MOSTRAR total + " " + MONEDA',
        ],
        snippets: {
          python: [
            'MONEDA = "USD"       # Convención de constante',
            'precio = 10          # int (número entero)',
            'envio = 5            # int',
            'activo = True        # bool (booleano)',
            'total = precio + envio',
            'print(f"{total} {MONEDA}")',
          ],
          javascript: [
            'const MONEDA = "USD"; // Constante real',
            'let precio = 10;      // number',
            'let envio = 5;        // number',
            'const activo = true;  // boolean',
            'const total = precio + envio;',
            'console.log(`${total} ${MONEDA}`);',
          ],
          java: [
            'final String MONEDA = "USD";',
            'int precio = 10;',
            'int envio = 5;',
            'boolean activo = true;',
            'int total = precio + envio;',
            'System.out.println(total + " " + MONEDA);',
          ],
          csharp: [
            'const string MONEDA = "USD";',
            'int precio = 10;',
            'int envio = 5;',
            'bool activo = true;',
            'int total = precio + envio;',
            'Console.WriteLine($"{total} {MONEDA}");',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const a = Number(values.valorA ?? 10);
          const b = Number(values.valorB ?? 5);
          const comoTexto = Boolean(values.comoTexto ?? false);

          if (simulateError) {
            if (lang === 'python') {
              return {
                ok: false,
                consoleOutput: 'TypeError: unsupported operand type(s) for +: "int" and "str"',
                spanishErrorTitle: 'Python no te deja sumar un número con un texto sin convertirlo',
                spanishErrorDetail:
                  'Si intentas hacer `10 + "5"`, Python se detiene para protegerte de un bug silencioso: no adivina si quieres `15` o `"105"`.',
                spanishErrorFix: 'Convierte el texto a entero con `int("5")` antes de sumar.',
              };
            }
            return {
              ok: false,
              consoleOutput: 'TypeError: Assignment to constant variable (MONEDA)',
              spanishErrorTitle: 'Intentaste modificar una constante `const`',
              spanishErrorDetail:
                'Declaraste `MONEDA` con `const` para garantizar que nunca cambie. Al intentar reasignarla después, JavaScript detiene la ejecución.',
              spanishErrorFix:
                'Usa `const` para valores fijos y `let` únicamente cuando la variable deba cambiar.',
            };
          }

          const out = comoTexto ? `"${a}${b}" (concatenación de texto)` : `${a + b} USD`;
          return {
            ok: true,
            consoleOutput: `> ${out}\n> Tipos activos: a=${comoTexto ? 'Texto' : 'Número'}, b=${comoTexto ? 'Texto' : 'Número'}, activo=Booleano`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Convierte el texto `"25"` a número entero en Python para poder sumarle `5`.',
          codeBefore: 'entrada = "25"\ntotal = ',
          blankPlaceholder: '???',
          codeAfter: '(entrada) + 5\nprint(total)  # 30',
          acceptedAnswers: ['int', 'float'],
          explanationSuccess:
            '¡Exacto! `int(entrada)` transforma la cadena `"25"` en el número `25`.',
          explanationHint:
            'Es una palabra de 3 letras que abrevia "integer" (entero).',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Este código intenta sumar dos precios, pero imprime `"2015"` en lugar de `35`. Haz clic en la línea responsable.',
          lines: [
            { num: 1, text: 'precio_a = "20"', isBug: true },
            { num: 2, text: 'precio_b = "15"' },
            { num: 3, text: 'total = precio_a + precio_b' },
            { num: 4, text: 'print(total)' },
          ],
          bugLine: 1,
          fixOptions: [
            {
              id: 'remove-quotes',
              label: 'Quitar las comillas en `precio_a = 20` y `precio_b = 15`',
              isCorrect: true,
              feedback:
                '¡Correcto! Sin comillas ambos son números y `+` realiza la suma aritmética `35`.',
            },
            {
              id: 'change-print',
              label: 'Cambiar `print(total)` por `print("total")`',
              isCorrect: false,
              feedback:
                'Eso imprimiría literalmente la palabra "total" en lugar del resultado.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Declara una constante o variable `TASA_IVA = 0.16`, una variable `precio = 100` y una booleana `activo = True` (o `true`).',
          starterByLang: {
            python: '# Declara TASA_IVA, precio y activo:\n',
            javascript: '// Declara const TASA_IVA, let precio y const activo:\n',
            java: '// Declara final double TASA_IVA, double precio y boolean activo:\n',
            csharp: '// Declara const double TASA_IVA, double precio y bool activo:\n',
          },
          hints: [
            'Asigna `0.16` a `TASA_IVA` sin comillas.',
            'En Python los booleanos empiezan con mayúscula (`True`), en JavaScript van en minúscula (`true`).',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Define `TASA_IVA` con `0.16`', ok: c.includes('tasa_iva') && c.includes('0.16') },
              { label: 'Define `precio` con un número', ok: c.includes('precio') && /\d+/.test(c) },
              { label: 'Define `activo` como booleano (`true` / `false`)', ok: c.includes('activo') && (c.includes('true') || c.includes('false')) },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Variables, constantes y tipos declarados con precisión!'
                : 'Completa las declaraciones faltantes abajo.',
            };
          },
        },
        proTip: {
          title: 'Por qué los nombres descriptivos valen oro',
          body: 'Una variable llamada `x` te obliga a releer diez líneas para recordar qué guarda. Nombres claros como `diasRestantes` o `precioSinImpuesto` hacen que tu propio código se lea como documentación.',
          example: 'const diasParaVencimiento = 14; // Se entiende sin comentarios',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 3
  // =========================================================================
  {
    id: 'm11-l3-operadores-logicos',
    order: 3,
    title: 'Operadores aritméticos, relacionales y lógicos (Y, O, NO)',
    shortSummary:
      'Combina comparaciones con Y, O y NO para construir reglas de negocio exactas sin ambigüedades.',
    durationMin: 12,
    content: {
      analogy: {
        title: 'Las puertas lógicas funcionan como los requisitos de acceso a un evento',
        everydayStory:
          'Piensa en el control de entrada de un taller nocturno: para entrar necesitas tener entrada (`tieneBoleto`) Y ser mayor de 18 años (`edad >= 18`), O bien ser ponente invitado (`esPonente`). Además, nadie puede pasar si NO está libre de bloqueo (`NO bloqueado`). Cada comparación produce un simple Verdadero o Falso, y los operadores `Y`, `O`, `NO` combinan esas respuestas en una decisión final.',
        takeaway:
          'Los operadores relacionales (`>=`, `==`, `!=`) comparan valores; los lógicos (`Y`, `O`, `NO`) combinan condiciones en reglas precisas.',
        diagramType: 'logic_gates',
        diagramCaption:
          'Cambia la edad, el pase o el estado de bloqueo para ver cómo se evalúan las puertas lógicas `Y`, `O` y `NO`.',
      },
      pseudocode: {
        intro:
          'Juega con la edad, el pase de invitado y el bloqueo para observar qué parte de la expresión lógica resulta verdadera o falsa.',
        controls: [
          {
            key: 'edad',
            label: 'Edad del asistente',
            type: 'number',
            min: 14,
            max: 30,
            step: 1,
            unit: 'años',
            defaultValue: 20,
          },
          {
            key: 'tieneBoleto',
            label: 'Tiene boleto válido',
            type: 'boolean',
            defaultValue: true,
          },
          {
            key: 'bloqueado',
            label: 'Cuenta bloqueada',
            type: 'boolean',
            defaultValue: false,
          },
        ],
        evaluate: (values) => {
          const edad = Number(values.edad ?? 20);
          const tieneBoleto = Boolean(values.tieneBoleto ?? true);
          const bloqueado = Boolean(values.bloqueado ?? false);
          const esMayor = edad >= 18;
          const puedeEntrar = esMayor && tieneBoleto && !bloqueado;

          return {
            lines: [
              { num: 1, text: `esMayor = edad >= 18            // ${esMayor ? 'VERDADERO' : 'FALSO'}`, active: true },
              { num: 2, text: `libreDeBloqueo = NO bloqueado   // ${!bloqueado ? 'VERDADERO' : 'FALSO'}`, active: true },
              { num: 3, text: `puedeEntrar = esMayor Y tieneBoleto Y libreDeBloqueo`, active: true },
              { num: 4, text: `SI puedeEntrar ENTONCES`, active: true },
              { num: 5, text: `    MOSTRAR "Acceso permitido"`, active: puedeEntrar },
              { num: 6, text: `SINO`, active: !puedeEntrar },
              { num: 7, text: `    MOSTRAR "Acceso denegado"`, active: !puedeEntrar },
            ],
            memory: [
              { name: 'esMayor', type: 'Booleano', value: esMayor ? 'VERDADERO' : 'FALSO', note: `${edad} >= 18` },
              { name: 'tieneBoleto', type: 'Booleano', value: tieneBoleto ? 'VERDADERO' : 'FALSO' },
              { name: 'NO bloqueado', type: 'Booleano', value: !bloqueado ? 'VERDADERO' : 'FALSO' },
              { name: 'puedeEntrar', type: 'Booleano', value: puedeEntrar ? 'VERDADERO' : 'FALSO', note: 'Resultado Y' },
            ],
            output: puedeEntrar ? 'Acceso permitido' : 'Acceso denegado',
            branchSummary: puedeEntrar
              ? 'Las tres condiciones fueron verdaderas a la vez: el operador Y devuelve VERDADERO.'
              : 'Al menos una condición falló: basta un solo FALSO para que Y devuelva FALSO.',
          };
        },
      },
      realCode: {
        intro:
          'Python escribe los operadores lógicos como palabras en inglés (`and`, `or`, `not`), mientras JavaScript, Java y C# usan símbolos (`&&`, `||`, `!`).',
        pseudocodeLines: [
          'esMayor = edad >= 18',
          'puedeEntrar = esMayor Y tieneBoleto Y (NO bloqueado)',
          'SI puedeEntrar ENTONCES',
          '    MOSTRAR "Acceso permitido"',
        ],
        snippets: {
          python: [
            'edad = 20',
            'tiene_boleto = True',
            'bloqueado = False',
            'puede_entrar = (edad >= 18) and tiene_boleto and (not bloqueado)',
            'print("Acceso permitido" if puede_entrar else "Acceso denegado")',
          ],
          javascript: [
            'const edad = 20;',
            'const tieneBoleto = true;',
            'const bloqueado = false;',
            'const puedeEntrar = edad >= 18 && tieneBoleto && !bloqueado;',
            'console.log(puedeEntrar ? "Acceso permitido" : "Acceso denegado");',
          ],
          java: [
            'int edad = 20;',
            'boolean tieneBoleto = true;',
            'boolean bloqueado = false;',
            'boolean puedeEntrar = edad >= 18 && tieneBoleto && !bloqueado;',
            'System.out.println(puedeEntrar ? "Acceso permitido" : "Acceso denegado");',
          ],
          csharp: [
            'int edad = 20;',
            'bool tieneBoleto = true;',
            'bool bloqueado = false;',
            'bool puedeEntrar = edad >= 18 && tieneBoleto && !bloqueado;',
            'Console.WriteLine(puedeEntrar ? "Acceso permitido" : "Acceso denegado");',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const edad = Number(values.edad ?? 20);
          const tieneBoleto = Boolean(values.tieneBoleto ?? true);
          const bloqueado = Boolean(values.bloqueado ?? false);
          const ok = edad >= 18 && tieneBoleto && !bloqueado;

          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? 'SyntaxError: invalid syntax near "&&" (línea 4)'
                  : 'SyntaxError: Unexpected identifier "and" (línea 4)',
              spanishErrorTitle: 'Mezclaste sintaxis de operadores entre lenguajes',
              spanishErrorDetail:
                lang === 'python'
                  ? 'Python no usa `&&`, `||` ni `!` para lógica booleana; usa `and`, `or` y `not`.'
                  : 'JavaScript, Java y C# no usan la palabra `and`; usan `&&` para Y, `||` para O y `!` para NO.',
              spanishErrorFix:
                lang === 'python'
                  ? 'Reemplaza `&&` por `and` y `!` por `not`.'
                  : 'Reemplaza `and` por `&&` y `not` por `!`.',
            };
          }
          return {
            ok: true,
            consoleOutput: `> ${ok ? 'Acceso permitido' : 'Acceso denegado'}\n> Evaluado: (${edad}>=18)=${edad >= 18}, boleto=${tieneBoleto}, !bloqueado=${!bloqueado}`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Completa el operador lógico en JavaScript para verificar que el usuario tenga boleto Y sea mayor de edad.',
          codeBefore: 'const pasa = tieneBoleto ',
          blankPlaceholder: '??',
          codeAfter: ' edad >= 18;',
          acceptedAnswers: ['&&'],
          explanationSuccess: '¡Correcto! `&&` exige que ambas expresiones sean verdaderas.',
          explanationHint: 'En JavaScript, el operador Y se escribe repitiendo dos veces el símbolo `&`.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): El sistema permite entrar a cuentas bloqueadas porque olvidaron negar `bloqueado`. Haz clic en la línea con el fallo.',
          lines: [
            { num: 1, text: 'edad = 22' },
            { num: 2, text: 'bloqueado = True' },
            { num: 3, text: 'if edad >= 18 and bloqueado:', isBug: true },
            { num: 4, text: '    print("Acceso permitido")' },
          ],
          bugLine: 3,
          fixOptions: [
            {
              id: 'not',
              label: 'Cambiar a `if edad >= 18 and not bloqueado:`',
              isCorrect: true,
              feedback:
                '¡Exacto! `not bloqueado` solo es verdadero cuando `bloqueado` es `False`.',
            },
            {
              id: 'or',
              label: 'Cambiar `and` por `or`',
              isCorrect: false,
              feedback:
                'Con `or` entraría cualquiera que tenga 18+ años incluso si está bloqueado.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Crea una variable `envio_gratis` que sea verdadera si `compra >= 50` O `es_miembro` es verdadero.',
          starterByLang: {
            python: 'compra = 40\nes_miembro = True\n# Calcula envio_gratis:\n',
            javascript: 'const compra = 40;\nconst esMiembro = true;\n// Calcula envioGratis:\n',
            java: 'int compra = 40;\nboolean esMiembro = true;\n// Calcula envioGratis:\n',
            csharp: 'int compra = 40;\nbool esMiembro = true;\n// Calcula envioGratis:\n',
          },
          hints: [
            'Compara `compra >= 50`.',
            'Combina con `or` en Python o `||` en JavaScript/Java/C#.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Declara la variable de resultado (`envio_gratis` o `envioGratis`)', ok: c.includes('envio') },
              { label: 'Compara `compra >= 50`', ok: c.includes('>=') && c.includes('50') },
              { label: 'Usa el operador lógico O (`or` o `||`)', ok: /\bor\b/.test(c) || c.includes('||') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Regla booleana expresada con total claridad!'
                : 'Revisa los puntos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Paréntesis explícitos cuando mezclas Y con O',
          body: 'Igual que la multiplicación se evalúa antes que la suma, `Y` (`and`/`&&`) tiene precedencia sobre `O` (`or`/`||`). Usa paréntesis para dejar tu intención cristalina a cualquier humano que lea tu código.',
          example: 'if (total >= 50 or es_vip) and not cuenta_suspendida:',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 4
  // =========================================================================
  {
    id: 'm11-l4-condicionales-si-sino',
    order: 4,
    title: 'Condicionales simples (Si / Sino) y anidados',
    shortSummary:
      'Toma decisiones con caminos excluyentes (Si / Sino Si / Sino) sin dejar huecos ni casos solapados.',
    durationMin: 14,
    content: {
      analogy: {
        title: 'Una caseta de tarifas clasifica cada caso en un único carril',
        everydayStory:
          'En un museo, la tarifa depende de la edad: si eres menor de 12 años entras gratis; si no, pero tienes menos de 65 años pagas entrada general ($10); en cualquier otro caso (65 o más) pagas tarifa senior ($5). Gracias al encadenamiento `Si / Sino Si / Sino`, cada visitante cae exactamente en un único carril y nunca se le cobran dos tarifas a la vez.',
        takeaway:
          'Los condicionales `Si / Sino Si / Sino` evalúan ramas en orden y ejecutan únicamente la primera condición verdadera.',
        diagramType: 'shipping_gate',
        diagramCaption:
          'Prueba distintos montos y el pase anual para observar cómo solo un carril se ilumina cada vez.',
      },
      pseudocode: {
        intro:
          'Modifica el puntaje de examen o el monto de compra para seguir el camino exacto que toma la estructura `SI / SINO SI / SINO`.',
        controls: [
          {
            key: 'totalCompra',
            label: 'Total de compra',
            type: 'number',
            min: 10,
            max: 120,
            step: 5,
            unit: '$',
            defaultValue: 45,
          },
          {
            key: 'tienePase',
            label: 'Cliente con pase anual',
            type: 'boolean',
            defaultValue: false,
          },
        ],
        evaluate: (values) => {
          const totalCompra = Number(values.totalCompra ?? 45);
          const tienePase = Boolean(values.tienePase ?? false);
          const esVip = totalCompra >= 100;
          const envioGratis = !esVip && (totalCompra >= 50 || tienePase);
          const tarifaNormal = !esVip && !envioGratis;

          const costoEnvio = esVip || envioGratis ? 0 : 6;
          const etiqueta = esVip
            ? 'Envío gratis + empaque prioritario'
            : envioGratis
              ? 'Envío gratis estándar'
              : 'Envío regular ($6)';

          return {
            lines: [
              { num: 1, text: `SI totalCompra >= 100 ENTONCES`, active: true },
              { num: 2, text: `    etiqueta = "Envío gratis + prioritario"`, active: esVip },
              { num: 3, text: `SINO SI totalCompra >= 50 O tienePase ENTONCES`, active: !esVip },
              { num: 4, text: `    etiqueta = "Envío gratis estándar"`, active: envioGratis },
              { num: 5, text: `SINO`, active: tarifaNormal },
              { num: 6, text: `    etiqueta = "Envío regular ($6)"`, active: tarifaNormal },
              { num: 7, text: `MOSTRAR etiqueta`, active: true },
            ],
            memory: [
              { name: 'totalCompra', type: 'Número', value: `$${totalCompra}` },
              { name: 'tienePase', type: 'Booleano', value: tienePase ? 'VERDADERO' : 'FALSO' },
              { name: 'costoEnvio', type: 'Número', value: `$${costoEnvio}` },
              { name: 'etiqueta', type: 'Texto', value: `"${etiqueta}"` },
            ],
            output: `${etiqueta} · Total final: $${totalCompra + costoEnvio}`,
            branchSummary: esVip
              ? 'Se cumplió la primera rama (>= $100) y las demás ni siquiera se evaluaron.'
              : envioGratis
                ? 'Falló >= $100, pero se cumplió el SINO SI (>= $50 o pase).'
                : 'Fallaron las dos primeras ramas: se ejecutó el SINO por defecto.',
          };
        },
      },
      realCode: {
        intro:
          'Observa `if / elif / else` en Python frente a `if / else if / else` en JavaScript, Java y C#.',
        pseudocodeLines: [
          'SI totalCompra >= 100 ENTONCES',
          '    etiqueta = "Prioritario"',
          'SINO SI totalCompra >= 50 O tienePase ENTONCES',
          '    etiqueta = "Envío gratis"',
          'SINO',
          '    etiqueta = "Envío $6"',
        ],
        snippets: {
          python: [
            'if total_compra >= 100:',
            '    etiqueta = "Prioritario"',
            'elif total_compra >= 50 or tiene_pase:',
            '    etiqueta = "Envío gratis"',
            'else:',
            '    etiqueta = "Envío $6"',
            'print(etiqueta)',
          ],
          javascript: [
            'let etiqueta;',
            'if (totalCompra >= 100) {',
            '  etiqueta = "Prioritario";',
            '} else if (totalCompra >= 50 || tienePase) {',
            '  etiqueta = "Envío gratis";',
            '} else {',
            '  etiqueta = "Envío $6";',
            '}',
            'console.log(etiqueta);',
          ],
          java: [
            'String etiqueta;',
            'if (totalCompra >= 100) {',
            '    etiqueta = "Prioritario";',
            '} else if (totalCompra >= 50 || tienePase) {',
            '    etiqueta = "Envío gratis";',
            '} else {',
            '    etiqueta = "Envío $6";',
            '}',
          ],
          csharp: [
            'string etiqueta;',
            'if (totalCompra >= 100)',
            '    etiqueta = "Prioritario";',
            'else if (totalCompra >= 50 || tienePase)',
            '    etiqueta = "Envío gratis";',
            'else',
            '    etiqueta = "Envío $6";',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const totalCompra = Number(values.totalCompra ?? 45);
          const tienePase = Boolean(values.tienePase ?? false);
          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? 'SyntaxError: expected ":" after elif statement (línea 3)'
                  : 'Error lógico: usar dos `if` independientes sobrescribió la etiqueta prioritaria',
              spanishErrorTitle:
                lang === 'python'
                  ? 'Olvidaste los dos puntos `:` al cerrar `elif`'
                  : 'Dos `if` seguidos NO son excluyentes',
              spanishErrorDetail:
                lang === 'python'
                  ? 'Tanto `if`, `elif` como `else` requieren `:` al final para iniciar su bloque indentado.'
                  : 'Si escribes `if (total >= 100)` seguido de otro `if (total >= 50)` sin `else`, una compra de $120 entra en ambos y el segundo pisa al primero.',
              spanishErrorFix:
                lang === 'python'
                  ? 'Agrega `:` al final de la línea `elif`.'
                  : 'Conecta las ramas excluyentes usando `else if`.',
            };
          }
          const res =
            totalCompra >= 100
              ? 'Prioritario ($0 envío)'
              : totalCompra >= 50 || tienePase
                ? 'Envío gratis ($0 envío)'
                : `Envío $6 (Total $${totalCompra + 6})`;
          return {
            ok: true,
            consoleOutput: `> ${res}`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Escribe la palabra clave de Python para "Sino Si" (rama intermedia).',
          codeBefore: 'if nota >= 90:\n    nivel = "Excelente"\n',
          blankPlaceholder: '????',
          codeAfter: ' nota >= 70:\n    nivel = "Aprobado"',
          acceptedAnswers: ['elif'],
          explanationSuccess:
            '¡Exacto! `elif` (contracción de `else if`) solo se evalúa cuando el `if` anterior fue falso.',
          explanationHint: 'Es una abreviatura de 4 letras que combina "else" + "if".',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Un pedido de $120 termina marcado como "Envío gratis" en vez de "Prioritario". Haz clic en la línea defectuosa.',
          lines: [
            { num: 1, text: 'total = 120' },
            { num: 2, text: 'if total >= 50:', isBug: true },
            { num: 3, text: '    nivel = "Envío gratis"' },
            { num: 4, text: 'elif total >= 100:' },
            { num: 5, text: '    nivel = "Prioritario"' },
          ],
          bugLine: 2,
          fixOptions: [
            {
              id: 'order',
              label: 'Evaluar primero la condición más específica (`if total >= 100:`)',
              isCorrect: true,
              feedback:
                '¡Correcto! Como 120 también cumple `>= 50`, si pones la condición más amplia primero, el caso `>= 100` jamás se alcanza.',
            },
            {
              id: 'else',
              label: 'Quitar el `elif` y dejar solo `else`',
              isCorrect: false,
              feedback:
                'Eso impediría distinguir pedidos mayores a $100.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Clasifica `temperatura`: si es `>= 30` asigna `"Calor"`, si es `>= 18` asigna `"Templado"`, y en otro caso `"Frío"`.',
          starterByLang: {
            python: 'temperatura = 22\n# Clasifica en clima:\n',
            javascript: 'const temperatura = 22;\n// Clasifica en clima:\n',
            java: 'int temperatura = 22;\n// Clasifica en clima:\n',
            csharp: 'int temperatura = 22;\n// Clasifica en clima:\n',
          },
          hints: [
            'Empieza por el umbral más alto (`temperatura >= 30`).',
            'Usa `elif` / `else if` para `temperatura >= 18` y `else` para `"Frío"`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Evalúa `>= 30` primero', ok: c.includes('30') && /\bif\b/.test(c) },
              { label: 'Incluye rama intermedia (`elif` o `else if`) para `18`', ok: (c.includes('elif') || c.includes('else if')) && c.includes('18') },
              { label: 'Incluye rama `else` por defecto', ok: /\belse\b/.test(c) },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Árbol de decisiones limpio y bien ordenado!'
                : 'Revisa los puntos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Evita la pirámide de la muerte con retornos tempranos',
          body: 'En lugar de anidar cuatro `if` uno dentro de otro, valida primero los casos de salida temprana y sal de la función. El código plano es mucho más fácil de mantener.',
          example: 'if not usuario: return "Invitado"\nif usuario.bloqueado: return "Bloqueado"\nreturn "Activo"',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 5
  // =========================================================================
  {
    id: 'm11-l5-condicionales-multiples',
    order: 5,
    title: 'Condicionales múltiples (Según / Switch)',
    shortSummary:
      'Despacha menús y opciones fijas de forma limpia sin encadenar una torre infinita de `Si / Sino Si`.',
    durationMin: 11,
    content: {
      analogy: {
        title: 'Un conmutador telefónico te lleva directo a la extensión elegida',
        everydayStory:
          'Cuando llamas a soporte y escuchas "Marca 1 para Facturación, 2 para Soporte Técnico, 3 para Pedidos", la central no revisa veinte preguntas distintas: toma el número exacto que marcaste y salta directamente al caso correspondiente. Si marcas una tecla inválida como 9, cae en la opción por defecto ("Opción no reconocida").',
        takeaway:
          'Usa `Según / switch / match` cuando comparas una misma variable contra varios valores concretos y conocidos.',
        diagramType: 'switch_router',
        diagramCaption:
          'Pulsa cada opción del menú para ver cómo el selector salta directo a su caso sin evaluar el resto.',
      },
      pseudocode: {
        intro:
          'Selecciona una opción del menú (1 a 4, o 9 para probar el caso por defecto) y observa cómo salta directamente al bloque correcto.',
        controls: [
          {
            key: 'opcion',
            label: 'Opción marcada (1–4, 9=otra)',
            type: 'number',
            min: 1,
            max: 5,
            step: 1,
            unit: '',
            defaultValue: 2,
          },
        ],
        evaluate: (values) => {
          const opcion = Number(values.opcion ?? 2);
          const destino =
            opcion === 1
              ? 'Consultar saldo'
              : opcion === 2
                ? 'Transferir dinero'
                : opcion === 3
                  ? 'Bloquear tarjeta'
                  : 'Opción no válida';

          return {
            lines: [
              { num: 1, text: `SEGUN opcion (${opcion}) HACER`, active: true },
              { num: 2, text: `    CASO 1: accion = "Consultar saldo"`, active: opcion === 1 },
              { num: 3, text: `    CASO 2: accion = "Transferir dinero"`, active: opcion === 2 },
              { num: 4, text: `    CASO 3: accion = "Bloquear tarjeta"`, active: opcion === 3 },
              { num: 5, text: `    DE OTRO MODO: accion = "Opción no válida"`, active: opcion > 3 },
              { num: 6, text: `FIN SEGUN`, active: true },
              { num: 7, text: `MOSTRAR accion`, active: true },
            ],
            memory: [
              { name: 'opcion', type: 'Entero', value: String(opcion), note: 'Selector evaluado' },
              { name: 'accion', type: 'Texto', value: `"${destino}"`, note: opcion <= 3 ? `Caso ${opcion}` : 'Rama default' },
            ],
            output: `Acción ejecutada: ${destino}`,
            branchSummary:
              opcion <= 3
                ? `El selector saltó directamente al CASO ${opcion} (${destino}).`
                : `Ningún caso coincidió con ${opcion}: se ejecutó DE OTRO MODO (default).`,
          };
        },
      },
      realCode: {
        intro:
          'Python 3.10+ ofrece `match / case` y JavaScript/Java/C# usan `switch / case` (con `break` para evitar continuar al siguiente caso).',
        pseudocodeLines: [
          'SEGUN opcion HACER',
          '    CASO 1: accion = "Consultar saldo"',
          '    CASO 2: accion = "Transferir dinero"',
          '    CASO 3: accion = "Bloquear tarjeta"',
          '    DE OTRO MODO: accion = "Opción no válida"',
        ],
        snippets: {
          python: [
            'match opcion:',
            '    case 1:',
            '        accion = "Consultar saldo"',
            '    case 2:',
            '        accion = "Transferir dinero"',
            '    case 3:',
            '        accion = "Bloquear tarjeta"',
            '    case _:',
            '        accion = "Opción no válida"',
            'print(accion)',
          ],
          javascript: [
            'let accion;',
            'switch (opcion) {',
            '  case 1: accion = "Consultar saldo"; break;',
            '  case 2: accion = "Transferir dinero"; break;',
            '  case 3: accion = "Bloquear tarjeta"; break;',
            '  default: accion = "Opción no válida";',
            '}',
            'console.log(accion);',
          ],
          java: [
            'String accion = switch (opcion) {',
            '    case 1 -> "Consultar saldo";',
            '    case 2 -> "Transferir dinero";',
            '    case 3 -> "Bloquear tarjeta";',
            '    default -> "Opción no válida";',
            '};',
          ],
          csharp: [
            'string accion = opcion switch {',
            '    1 => "Consultar saldo",',
            '    2 => "Transferir dinero",',
            '    3 => "Bloquear tarjeta",',
            '    _ => "Opción no válida"',
            '};',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const opcion = Number(values.opcion ?? 2);
          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? 'Aviso: Sin `case _:` la variable `accion` queda sin definir para opción 4'
                  : 'Bug fall-through: faltó `break;` en case 1 y terminó ejecutando case 2 también',
              spanishErrorTitle:
                lang === 'python'
                  ? 'Faltó contemplar el caso por defecto (`case _:`)'
                  : 'Efecto cascada (fall-through) por olvidar `break`',
              spanishErrorDetail:
                lang === 'python'
                  ? 'Si llega un número distinto de 1, 2 o 3 sin `case _:`, `accion` nunca recibe valor y provoca `NameError` al imprimirse.'
                  : 'En un `switch` clásico de JavaScript, si omites `break;` al final de un `case`, la ejecución se desliza hacia el siguiente caso.',
              spanishErrorFix:
                lang === 'python'
                  ? 'Agrega siempre `case _:` al final de `match`.'
                  : 'Coloca `break;` al cerrar cada `case` (o usa `return` dentro de una función).',
            };
          }
          const labels: Record<number, string> = {
            1: 'Consultar saldo',
            2: 'Transferir dinero',
            3: 'Bloquear tarjeta',
          };
          return {
            ok: true,
            consoleOutput: `> ${labels[opcion] || 'Opción no válida'} (opcion=${opcion})`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Escribe la palabra clave que detiene un `case` en JavaScript para evitar que siga al siguiente.',
          codeBefore: 'switch (codigo) {\n  case "ES":\n    idioma = "Español";\n    ',
          blankPlaceholder: '?????',
          codeAfter: ';\n  default:\n    idioma = "Otro";\n}',
          acceptedAnswers: ['break'],
          explanationSuccess: '¡Correcto! `break` sale inmediatamente del bloque `switch`.',
          explanationHint: 'Palabra en inglés para "romper" o "detener".',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Aunque `opcion` vale `1`, al final `mensaje` siempre termina valiendo `"B"`. Haz clic en la línea donde falta detener el flujo.',
          lines: [
            { num: 1, text: 'switch (opcion) {' },
            { num: 2, text: '  case 1: mensaje = "A";', isBug: true },
            { num: 3, text: '  case 2: mensaje = "B"; break;' },
            { num: 4, text: '}' },
          ],
          bugLine: 2,
          fixOptions: [
            {
              id: 'add-break',
              label: 'Agregar `break;` al final de la línea 2',
              isCorrect: true,
              feedback:
                '¡Exacto! Sin `break;`, después de ejecutar el caso 1 continuó hacia el caso 2 y sobrescribió `mensaje`.',
            },
            {
              id: 'remove-case2',
              label: 'Borrar el caso 2 por completo',
              isCorrect: false,
              feedback: 'Eso rompe la funcionalidad del caso 2 en lugar de arreglar el caso 1.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Crea un `match` (Python) o `switch` (JS) sobre `dia` que devuelva `"Inicio"` para `"lunes"`, `"Cierre"` para `"viernes"` y `"Normal"` para cualquier otro día.',
          starterByLang: {
            python: 'dia = "lunes"\n# Usa match dia:\n',
            javascript: 'const dia = "lunes";\n// Usa switch (dia):\n',
            java: 'String dia = "lunes";\n// Usa switch (dia):\n',
            csharp: 'string dia = "lunes";\n// Usa switch:\n',
          },
          hints: [
            'Declara casos para `"lunes"` y `"viernes"`.',
            'Agrega un caso por defecto (`case _:` en Python o `default:` en JS).',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Usa `match` o `switch`', ok: c.includes('match') || c.includes('switch') },
              { label: 'Contempla `"lunes"` y `"viernes"`', ok: c.includes('lunes') && c.includes('viernes') },
              { label: 'Incluye caso por defecto (`default` o `case _`)', ok: c.includes('default') || c.includes('case _') || c.includes('_ =>') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Despacho múltiple impecable!'
                : 'Revisa las comprobaciones pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Diccionarios como alternativa ultracompacta a switch',
          body: 'Cuando cada caso solo devuelve un texto o número fijo, un mapa/diccionario suele ser todavía más legible y extensible que un bloque `switch` de 30 líneas.',
          example: 'const acciones = { 1: "Saldo", 2: "Transferir", 3: "Bloquear" };\nconst accion = acciones[opcion] ?? "Opción no válida";',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 6
  // =========================================================================
  {
    id: 'm11-l6-ciclos-mientras',
    order: 6,
    title: 'Ciclos por condición (Mientras / Repetir)',
    shortSummary:
      'Repite una acción mientras una condición siga siendo verdadera y aprende la regla de oro contra ciclos infinitos.',
    durationMin: 13,
    content: {
      analogy: {
        title: 'Cargar una batería es un ciclo Mientras con condición de parada',
        everydayStory:
          'Cuando enchufas tu teléfono, el cargador repite una regla muy simple: "MIENTRAS la batería sea menor a 100%, agrega carga". No sabe de antemano cuántos minutos exactos tardará porque depende de con cuánta carga empezaste. Pero tiene algo obligatorio: en cada vuelta el porcentaje SÍ sube; si no cambiara nunca, el ciclo se quedaría atrapado para siempre (ciclo infinito).',
        takeaway:
          'Un ciclo `Mientras` (`while`) se usa cuando no conoces cuántas vueltas darás, y SIEMPRE debe modificar dentro del bloque la variable que decide cuándo parar.',
        diagramType: 'while_cycle',
        diagramCaption:
          'Ajusta la carga inicial y el incremento por minuto para ver cuántas vueltas da el ciclo hasta alcanzar 100%.',
      },
      pseudocode: {
        intro:
          'Cambia la batería inicial o la velocidad de carga para ver cuántas iteraciones necesita el ciclo `MIENTRAS` para terminar.',
        controls: [
          {
            key: 'bateriaInicial',
            label: 'Batería inicial',
            type: 'number',
            min: 20,
            max: 90,
            step: 10,
            unit: '%',
            defaultValue: 60,
          },
          {
            key: 'pasoCarga',
            label: 'Carga por ciclo',
            type: 'number',
            min: 10,
            max: 30,
            step: 5,
            unit: '%',
            defaultValue: 20,
          },
        ],
        evaluate: (values) => {
          const inicial = Number(values.bateriaInicial ?? 60);
          const paso = Math.max(5, Number(values.pasoCarga ?? 20));
          let bateria = inicial;
          let ciclos = 0;
          const pasosTxt: string[] = [];
          while (bateria < 100 && ciclos < 20) {
            bateria = Math.min(100, bateria + paso);
            ciclos += 1;
            pasosTxt.push(`Vuelta ${ciclos}: ${bateria}%`);
          }

          return {
            lines: [
              { num: 1, text: `bateria = ${inicial}`, active: true },
              { num: 2, text: `ciclos = 0`, active: true },
              { num: 3, text: `MIENTRAS bateria < 100 HACER`, active: true },
              { num: 4, text: `    bateria = bateria + ${paso}  // Avanza hacia la salida`, active: ciclos > 0 },
              { num: 5, text: `    ciclos = ciclos + 1`, active: ciclos > 0 },
              { num: 6, text: `FIN MIENTRAS`, active: true },
              { num: 7, text: `MOSTRAR "Lista en " + ciclos + " ciclos"`, active: true },
            ],
            memory: [
              { name: 'bateria (inicio)', type: 'Número', value: `${inicial}%` },
              { name: 'bateria (final)', type: 'Número', value: `${bateria}%`, note: 'Condición < 100 ya es falsa' },
              { name: 'ciclos', type: 'Entero', value: String(ciclos), note: 'Vueltas ejecutadas' },
              { name: 'traza', type: 'Secuencia', value: pasosTxt.slice(0, 3).join(' → ') },
            ],
            output: `Batería al ${bateria}% tras ${ciclos} ciclo(s)`,
            branchSummary: `El ciclo verificó bateria < 100, dio ${ciclos} vuelta(s) sumando +${paso}% y se detuvo limpiamente al alcanzar ${bateria}%.`,
          };
        },
      },
      realCode: {
        intro:
          'Tanto Python como JavaScript comparten la misma palabra `while`. Fíjate en la línea que actualiza `bateria`: sin ella el programa se congela.',
        pseudocodeLines: [
          'bateria = 60',
          'ciclos = 0',
          'MIENTRAS bateria < 100 HACER',
          '    bateria = bateria + 20',
          '    ciclos = ciclos + 1',
          'MOSTRAR ciclos',
        ],
        snippets: {
          python: [
            'bateria = 60',
            'ciclos = 0',
            'while bateria < 100:',
            '    bateria += 20',
            '    ciclos += 1',
            'print(f"Lista en {ciclos} ciclos")',
          ],
          javascript: [
            'let bateria = 60;',
            'let ciclos = 0;',
            'while (bateria < 100) {',
            '  bateria += 20;',
            '  ciclos += 1;',
            '}',
            'console.log(`Lista en ${ciclos} ciclos`);',
          ],
          java: [
            'int bateria = 60;',
            'int ciclos = 0;',
            'while (bateria < 100) {',
            '    bateria += 20;',
            '    ciclos++;',
            '}',
          ],
          csharp: [
            'int bateria = 60;',
            'int ciclos = 0;',
            'while (bateria < 100) {',
            '    bateria += 20;',
            '    ciclos++;',
            '}',
          ],
        },
        runSimulation: (_lang, values, simulateError) => {
          const inicial = Number(values.bateriaInicial ?? 60);
          const paso = Math.max(5, Number(values.pasoCarga ?? 20));
          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                'TimeoutError: Ciclo infinito detectado (> 10,000 iteraciones sin cambiar `bateria`)',
              spanishErrorTitle: 'Ciclo infinito: la condición nunca se vuelve falsa',
              spanishErrorDetail:
                'Si olvidas incrementar `bateria += 20` dentro del `while`, `bateria` vale 60 eternamente y `60 < 100` nunca deja de ser verdadero.',
              spanishErrorFix:
                'Verifica siempre las 3 piezas de un `while`: estado inicial, condición de salida y paso de actualización dentro del bloque.',
            };
          }
          const ciclos = Math.ceil((100 - inicial) / paso);
          return {
            ok: true,
            consoleOutput: `> Lista en ${ciclos} ciclos (inicio=${inicial}%, paso=+${paso}%)`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Completa la palabra clave del ciclo por condición.',
          codeBefore: 'intentos = 3\n',
          blankPlaceholder: '?????',
          codeAfter: ' intentos > 0:\n    intentos -= 1',
          acceptedAnswers: ['while'],
          explanationSuccess: '¡Exacto! `while` repite el bloque mientras `intentos > 0`.',
          explanationHint: 'Palabra en inglés para "mientras".',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Este ciclo de cuenta regresiva nunca termina porque va en la dirección contraria. Haz clic en la línea errónea.',
          lines: [
            { num: 1, text: 'cuenta = 5' },
            { num: 2, text: 'while cuenta > 0:' },
            { num: 3, text: '    print(cuenta)' },
            { num: 4, text: '    cuenta = cuenta + 1', isBug: true },
          ],
          bugLine: 4,
          fixOptions: [
            {
              id: 'dec',
              label: 'Cambiar a `cuenta = cuenta - 1` para acercarse a 0',
              isCorrect: true,
              feedback:
                '¡Salvaste el programa del ciclo infinito! Restando 1 en cada vuelta, `cuenta` llega a 0 y termina.',
            },
            {
              id: 'cond',
              label: 'Cambiar `while cuenta > 0:` a `while cuenta > 100:`',
              isCorrect: false,
              feedback:
                'Eso haría que el ciclo ni siquiera se ejecute una sola vez porque 5 no es mayor que 100.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Escribe un ciclo `while` que reduzca `saldo = 100` de `25` en `25` mientras `saldo > 0`.',
          starterByLang: {
            python: 'saldo = 100\n# Escribe tu ciclo while:\n',
            javascript: 'let saldo = 100;\n// Escribe tu ciclo while:\n',
            java: 'int saldo = 100;\n// Escribe tu ciclo while:\n',
            csharp: 'int saldo = 100;\n// Escribe tu ciclo while:\n',
          },
          hints: [
            'Usa `while saldo > 0:` (Python) o `while (saldo > 0) {` (JS).',
            'Dentro del ciclo resta 25: `saldo -= 25` o `saldo = saldo - 25`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Usa un ciclo `while`', ok: /\bwhile\b/.test(c) },
              { label: 'Verifica condición `saldo > 0`', ok: c.includes('saldo') && c.includes('>') && c.includes('0') },
              { label: 'Reduce `saldo` dentro del ciclo (`-=` o `- 25`)', ok: c.includes('-=') || c.includes('- 25') || c.includes('-25') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Ciclo seguro y con condición de parada verificada!'
                : 'Completa las verificaciones pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Ciclo `do...while` (Repetir...Hasta) cuando siempre necesitas 1 intento',
          body: 'En menús o peticiones de contraseña, primero muestras el aviso al menos una vez y después verificas si debes repetir. En JavaScript se escribe `do { ... } while (condicion);`.',
          example: 'do {\n  clave = pedirClave();\n} while (clave !== "secreto");',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 7
  // =========================================================================
  {
    id: 'm11-l7-ciclos-para-acumuladores',
    order: 7,
    title: 'Ciclos con contador (Para) y acumuladores',
    shortSummary:
      'Recorre colecciones de datos elemento por elemento para sumar totales y contar coincidencias.',
    durationMin: 14,
    content: {
      analogy: {
        title: 'Una caja registradora usa un acumulador y un contador en cada producto',
        everydayStory:
          'Cuando pasas una canasta de 5 productos por el escáner del supermercado, la pantalla empieza en `$0` (el acumulador `total = 0`). Cada producto que pasa suma su precio al total (`total = total + precio`). Y si además quieres saber cuántos productos costaron más de $20, llevas una libreta aparte que suma `+1` cada vez que uno supera ese precio (el contador).',
        takeaway:
          'Un acumulador suma valores variables (`total += precio`); un contador suma de uno en uno (`cantidad += 1`). Ambos deben inicializarse en `0` antes del ciclo `Para`.',
        diagramType: 'for_accumulator',
        diagramCaption:
          'Ajusta el umbral para ver cómo el ciclo `Para` recorre cada artículo, acumula el total y cuenta cuántos superan tu filtro.',
      },
      pseudocode: {
        intro:
          'Cambia el precio umbral o aplica un recargo por artículo para ver cómo evolucionan el acumulador `total` y el contador `caros` al recorrer la lista `[12, 28, 15, 35]`.',
        controls: [
          {
            key: 'umbral',
            label: 'Umbral "artículo caro"',
            type: 'number',
            min: 10,
            max: 40,
            step: 5,
            unit: '$',
            defaultValue: 20,
          },
          {
            key: 'extra',
            label: 'Recargo por artículo',
            type: 'number',
            min: 0,
            max: 10,
            step: 2,
            unit: '$',
            defaultValue: 0,
          },
        ],
        evaluate: (values) => {
          const umbral = Number(values.umbral ?? 20);
          const extra = Number(values.extra ?? 0);
          const precios = [12, 28, 15, 35].map((p) => p + extra);
          const total = precios.reduce((acc, p) => acc + p, 0);
          const caros = precios.filter((p) => p >= umbral).length;

          return {
            lines: [
              { num: 1, text: `precios = [${precios.join(', ')}]`, active: true },
              { num: 2, text: `total = 0   // Acumulador`, active: true },
              { num: 3, text: `caros = 0   // Contador`, active: true },
              { num: 4, text: `PARA CADA precio EN precios HACER`, active: true },
              { num: 5, text: `    total = total + precio`, active: true },
              { num: 6, text: `    SI precio >= ${umbral} ENTONCES`, active: true },
              { num: 7, text: `        caros = caros + 1`, active: caros > 0 },
              { num: 8, text: `MOSTRAR total, caros`, active: true },
            ],
            memory: [
              { name: 'precios', type: 'Lista (4 ítems)', value: `[${precios.join(', ')}]` },
              { name: 'total', type: 'Acumulador', value: `$${total}`, note: 'Suma de todos los ítems' },
              { name: 'caros', type: 'Contador', value: `${caros} ítem(s)`, note: `Con precio >= $${umbral}` },
              { name: 'promedio', type: 'Número', value: `$${(total / precios.length).toFixed(2)}` },
            ],
            output: `Total acumulado: $${total} · Artículos >= $${umbral}: ${caros}`,
            branchSummary: `El ciclo recorrió los 4 precios, acumuló $${total} y contó ${caros} artículo(s) que alcanzaron $${umbral}.`,
          };
        },
      },
      realCode: {
        intro:
          'Compara el bucle `for ... in` de Python y `for ... of` de JavaScript: ambos recorren directamente cada elemento sin complicarte con índices manuales.',
        pseudocodeLines: [
          'precios = [12, 28, 15, 35]',
          'total = 0',
          'caros = 0',
          'PARA CADA precio EN precios HACER',
          '    total = total + precio',
          '    SI precio >= 20 ENTONCES caros = caros + 1',
        ],
        snippets: {
          python: [
            'precios = [12, 28, 15, 35]',
            'total = 0',
            'caros = 0',
            'for precio in precios:',
            '    total += precio',
            '    if precio >= 20:',
            '        caros += 1',
            'print(f"Total: ${total} · Caros: {caros}")',
          ],
          javascript: [
            'const precios = [12, 28, 15, 35];',
            'let total = 0;',
            'let caros = 0;',
            'for (const precio of precios) {',
            '  total += precio;',
            '  if (precio >= 20) caros += 1;',
            '}',
            'console.log(`Total: $${total} · Caros: ${caros}`);',
          ],
          java: [
            'int[] precios = {12, 28, 15, 35};',
            'int total = 0, caros = 0;',
            'for (int precio : precios) {',
            '    total += precio;',
            '    if (precio >= 20) caros++;',
            '}',
          ],
          csharp: [
            'int[] precios = { 12, 28, 15, 35 };',
            'int total = 0, caros = 0;',
            'foreach (int precio in precios) {',
            '    total += precio;',
            '    if (precio >= 20) caros++;',
            '}',
          ],
        },
        runSimulation: (_lang, values, simulateError) => {
          const umbral = Number(values.umbral ?? 20);
          const extra = Number(values.extra ?? 0);
          const precios = [12, 28, 15, 35].map((p) => p + extra);
          const total = precios.reduce((a, b) => a + b, 0);
          const caros = precios.filter((p) => p >= umbral).length;

          if (simulateError) {
            return {
              ok: false,
              consoleOutput: 'Error lógico: `total` devolvió 35 en lugar de 90',
              spanishErrorTitle: 'Reiniciaste el acumulador `total = 0` dentro del ciclo',
              spanishErrorDetail:
                'Si colocas `total = 0` dentro del bucle `for`, borras la suma en cada vuelta y al final solo conservas el último elemento de la lista.',
              spanishErrorFix:
                'Declara siempre `total = 0` y `caros = 0` ANTES de empezar el `for`.',
            };
          }
          return {
            ok: true,
            consoleOutput: `> Total: $${total} · Caros (>= $${umbral}): ${caros}`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Completa el operador de acumulación para sumar `precio` al `total` actual.',
          codeBefore: 'total = 0\nfor precio in [10, 20, 30]:\n    total ',
          blankPlaceholder: '??',
          codeAfter: ' precio',
          acceptedAnswers: ['+='],
          explanationSuccess:
            '¡Perfecto! `total += precio` es la forma concisa de escribir `total = total + precio`.',
          explanationHint: 'Combina el signo de suma `+` con el signo igual `=`.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Esta función siempre devuelve únicamente el último precio en vez de la suma total. Haz clic en la línea mal ubicada.',
          lines: [
            { num: 1, text: 'precios = [10, 20, 30]' },
            { num: 2, text: 'for p in precios:' },
            { num: 3, text: '    total = 0', isBug: true },
            { num: 4, text: '    total += p' },
            { num: 5, text: 'print(total)' },
          ],
          bugLine: 3,
          fixOptions: [
            {
              id: 'move-out',
              label: 'Mover `total = 0` antes de la línea `for`',
              isCorrect: true,
              feedback:
                '¡Exacto! Inicializar el acumulador fuera del ciclo permite conservar la suma entre vueltas.',
            },
            {
              id: 'one',
              label: 'Cambiar `total = 0` por `total = 1`',
              isCorrect: false,
              feedback:
                'Seguiría reiniciándose en cada vuelta y además añadiría 1 de más.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Recorre `numeros = [4, 7, 10, 3]` con un `for` y acumula la suma en `suma`.',
          starterByLang: {
            python: 'numeros = [4, 7, 10, 3]\nsuma = 0\n# Escribe tu ciclo for:\n',
            javascript: 'const numeros = [4, 7, 10, 3];\nlet suma = 0;\n// Escribe tu ciclo for:\n',
            java: 'int[] numeros = {4, 7, 10, 3};\nint suma = 0;\n// Escribe tu ciclo for:\n',
            csharp: 'int[] numeros = {4, 7, 10, 3};\nint suma = 0;\n// Escribe tu ciclo foreach:\n',
          },
          hints: [
            'Usa `for n in numeros:` (Python) o `for (const n of numeros)` (JS).',
            'Dentro del ciclo escribe `suma += n` o `suma = suma + n`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Usa un ciclo `for` / `foreach`', ok: /\bfor(each)?\b/.test(c) },
              { label: 'Recorre la colección `numeros`', ok: c.includes('numeros') },
              { label: 'Acumula en `suma` (`+=` o `suma +`)', ok: c.includes('suma +=') || c.includes('suma+=') || c.includes('suma +') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Bucle con acumulador resuelto correctamente!'
                : 'Revisa los puntos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Cuando entiendes el `for`, entiendes `sum()` y `reduce()`',
          body: 'En producción verás utilidades como `sum(precios)` en Python o `precios.reduce(...)` en JavaScript. Por debajo hacen exactamente el mismo patrón de acumulador que acabas de dominar.',
          example: 'const total = precios.reduce((acc, p) => acc + p, 0);',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 8
  // =========================================================================
  {
    id: 'm11-l8-funciones-prueba-escritorio',
    order: 8,
    title: 'Subprocesos (funciones) y depuración paso a paso',
    shortSummary:
      'Divide un problema grande en piezas con nombre claro y rastrea cada variable usando una prueba de escritorio.',
    durationMin: 15,
    content: {
      analogy: {
        title: 'Dividir en funciones es como tener estaciones en una cocina; la prueba de escritorio es tu lupa',
        everydayStory:
          'Si un restaurante hace todo en una sola mesa gigante, cualquier fallo arruina la noche. Por eso divide el trabajo en estaciones independientes: una calcula el subtotal, otra aplica el descuento y otra arma la factura (funciones). Y cuando una cuenta sale mal, tomas papel y lápiz y anotas fila por fila cuánto valía cada variable en cada paso: eso es una **prueba de escritorio** (*trace table*), la técnica más poderosa para depurar sin adivinar.',
        takeaway:
          'Una función resuelve una tarea puntual con entradas y salida claras; la prueba de escritorio te deja ver el estado exacto de cada variable paso a paso.',
        diagramType: 'desk_trace',
        diagramCaption:
          'Modifica el precio base y el descuento para recorrer la prueba de escritorio fila por fila.',
      },
      pseudocode: {
        intro:
          'Cambia el precio base y el cupón de descuento para ver cómo el programa delega el cálculo al subproceso `aplicarDescuento` y actualiza la tabla de prueba paso a paso.',
        controls: [
          {
            key: 'precioBase',
            label: 'Precio base',
            type: 'number',
            min: 40,
            max: 200,
            step: 20,
            unit: '$',
            defaultValue: 100,
          },
          {
            key: 'porcentaje',
            label: 'Descuento',
            type: 'number',
            min: 0,
            max: 40,
            step: 5,
            unit: '%',
            defaultValue: 15,
          },
        ],
        evaluate: (values) => {
          const base = Number(values.precioBase ?? 100);
          const pct = Number(values.porcentaje ?? 15);
          const rebaja = Number(((base * pct) / 100).toFixed(2));
          const neto = Number((base - rebaja).toFixed(2));
          const finalConIva = Number((neto * 1.1).toFixed(2));

          return {
            lines: [
              { num: 1, text: `FUNCION aplicarDescuento(monto, pct)`, active: true },
              { num: 2, text: `    rebaja = monto * (pct / 100)`, active: true },
              { num: 3, text: `    DEVOLVER monto - rebaja`, active: true },
              { num: 4, text: `// Programa principal:`, active: true },
              { num: 5, text: `neto = aplicarDescuento(${base}, ${pct})`, active: true },
              { num: 6, text: `final = neto * 1.10`, active: true },
              { num: 7, text: `MOSTRAR final`, active: true },
            ],
            memory: [
              { name: 'monto (parámetro)', type: 'Número', value: `$${base}`, note: 'Local a la función' },
              { name: 'rebaja', type: 'Número', value: `$${rebaja}`, note: `${pct}% de $${base}` },
              { name: 'neto', type: 'Número', value: `$${neto}`, note: 'Valor devuelto' },
              { name: 'final', type: 'Número', value: `$${finalConIva}`, note: 'Con 10% impuesto' },
            ],
            output: `Precio final tras subproceso: $${finalConIva}`,
            branchSummary: `Prueba de escritorio: entra $${base} → rebaja $${rebaja} → devuelve neto $${neto} → final con impuesto $${finalConIva}.`,
            traceTable: [
              { step: 'Paso 1 · Llamada', vars: { monto: `$${base}`, pct: `${pct}%`, neto: '—', final: '—' }, note: 'Entra a aplicarDescuento()' },
              { step: 'Paso 2 · Cálculo', vars: { monto: `$${base}`, pct: `${pct}%`, neto: `$${neto}`, final: '—' }, note: `Resta rebaja ($${rebaja}) y devuelve` },
              { step: 'Paso 3 · Impuesto', vars: { monto: `$${base}`, pct: `${pct}%`, neto: `$${neto}`, final: `$${finalConIva}` }, note: 'Multiplica neto × 1.10' },
            ],
          };
        },
      },
      realCode: {
        intro:
          'Compara cómo se define y llama una función que devuelve un valor en Python, JavaScript, Java y C#.',
        pseudocodeLines: [
          'FUNCION aplicarDescuento(monto, pct)',
          '    rebaja = monto * (pct / 100)',
          '    DEVOLVER monto - rebaja',
          'neto = aplicarDescuento(100, 15)',
          'final = neto * 1.10',
          'MOSTRAR final',
        ],
        snippets: {
          python: [
            'def aplicar_descuento(monto, pct):',
            '    rebaja = monto * (pct / 100)',
            '    return monto - rebaja',
            '',
            'neto = aplicar_descuento(100, 15)',
            'final = round(neto * 1.10, 2)',
            'print(f"Total final: ${final}")',
          ],
          javascript: [
            'function aplicarDescuento(monto, pct) {',
            '  const rebaja = monto * (pct / 100);',
            '  return monto - rebaja;',
            '}',
            'const neto = aplicarDescuento(100, 15);',
            'const final = +(neto * 1.10).toFixed(2);',
            'console.log(`Total final: $${final}`);',
          ],
          java: [
            'static double aplicarDescuento(double monto, double pct) {',
            '    double rebaja = monto * (pct / 100.0);',
            '    return monto - rebaja;',
            '}',
            '// Uso: double neto = aplicarDescuento(100, 15);',
          ],
          csharp: [
            'double AplicarDescuento(double monto, double pct) {',
            '    double rebaja = monto * (pct / 100.0);',
            '    return monto - rebaja;',
            '}',
            '// Uso: var neto = AplicarDescuento(100, 15);',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const base = Number(values.precioBase ?? 100);
          const pct = Number(values.porcentaje ?? 15);
          const neto = base - (base * pct) / 100;
          const finalVal = (neto * 1.1).toFixed(2);

          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? 'TypeError: unsupported operand type(s) for *: "NoneType" and "float"'
                  : 'NaN (neto resultó `undefined` porque la función no tuvo `return`)',
              spanishErrorTitle: 'Olvidaste `return` dentro de la función',
              spanishErrorDetail:
                'Si una función calcula `monto - rebaja` pero solo lo guarda o lo imprime sin escribir `return`, al programa principal le llega vacío (`None` / `undefined`) y falla la operación siguiente.',
              spanishErrorFix:
                'Agrega `return monto - rebaja` al final de la función.',
            };
          }
          return {
            ok: true,
            consoleOutput: `> Total final: $${finalVal}\n> Prueba de escritorio: monto=$${base} -> neto=$${neto.toFixed(2)} -> final=$${finalVal}`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Completa la palabra clave que devuelve el precio con descuento desde la función.',
          codeBefore: 'def aplicar_descuento(monto, pct):\n    rebaja = monto * (pct / 100)\n    ',
          blankPlaceholder: '??????',
          codeAfter: ' monto - rebaja',
          acceptedAnswers: ['return'],
          explanationSuccess:
            '¡Correcto! `return` entrega el resultado calculado a quien invocó la función.',
          explanationHint: 'Palabra en inglés para "devolver".',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Al hacer la prueba de escritorio con `monto = 100` y `pct = 20`, el resultado sale `-1900` en vez de `80`. Haz clic en la línea con el error de fórmula.',
          lines: [
            { num: 1, text: 'def aplicar_descuento(monto, pct):' },
            { num: 2, text: '    rebaja = monto * pct', isBug: true },
            { num: 3, text: '    return monto - rebaja' },
            { num: 4, text: 'print(aplicar_descuento(100, 20))' },
          ],
          bugLine: 2,
          fixOptions: [
            {
              id: 'div100',
              label: 'Dividir `pct` entre 100: `rebaja = monto * (pct / 100)`',
              isCorrect: true,
              feedback:
                '¡Prueba de escritorio exitosa! Multiplicar por `20` en lugar de `20 / 100` calculaba un 2000% de descuento.',
            },
            {
              id: 'plus',
              label: 'Cambiar `monto - rebaja` por `monto + rebaja`',
              isCorrect: false,
              feedback:
                'Eso sumaría el descuento al precio en lugar de restarlo.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Crea una función `calcular_iva(monto)` (o `calcularIva`) que devuelva `monto * 0.16`.',
          starterByLang: {
            python: '# Define calcular_iva(monto):\n',
            javascript: '// Define calcularIva(monto):\n',
            java: '// Define static double calcularIva(double monto):\n',
            csharp: '// Define double CalcularIva(double monto):\n',
          },
          hints: [
            'Usa `def calcular_iva(monto):` en Python o `function calcularIva(monto) {` en JS.',
            'Devuelve el cálculo con `return monto * 0.16`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Declara la función (`calcular_iva` o `calculariva`)', ok: c.includes('calcular_iva') || c.includes('calculariva') },
              { label: 'Usa `return`', ok: c.includes('return') },
              { label: 'Multiplica por `0.16` (o `16 / 100`)', ok: c.includes('0.16') || c.includes('16 / 100') || c.includes('16/100') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Felicidades! Completaste las 8 lecciones de 1.1 Lógica y Pseudocódigo.'
                : 'Revisa los puntos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Depurar como un ingeniero: reproduce, aísla, inspecciona',
          body: 'Cuando algo falla, evita cambiar código al azar. Primero reproduce el error con datos fijos pequeños, luego haz una prueba de escritorio (o usa el depurador / breakpoints) para descubrir en qué línea exacta una variable dejó de tener el valor que esperabas.',
          example: '// Prueba mínima con caso conocido:\nconsole.assert(aplicarDescuento(100, 20) === 80, "Debe devolver 80");',
        },
      },
    },
  },
];
````

## `src/data/curriculum.ts`

````ts
import {
  CurriculumArea,
  CurriculumModule,
  CurriculumStage,
  LessonContent,
  LessonUnit,
  OpenReadingReference,
} from '../types/atlas';
import {
  MODULE_1_1_LESSONS,
  MODULE_1_1_OPEN_READINGS,
} from './module11Lessons';

interface RawModule extends Omit<CurriculumModule, 'lessons'> {
  lesson?: LessonContent;
  lessons?: LessonUnit[];
  openReadings?: {
    disclaimer: string;
    references: OpenReadingReference[];
  };
}

interface RawStage {
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  subtitle: string;
  modules: RawModule[];
}

function createTailoredLesson(spec: {
  analogyTitle: string;
  everydayStory: string;
  takeaway: string;
  diagramCaption: string;
  controlLabel: string;
  controlMin: number;
  controlMax: number;
  controlDefault: number;
  controlUnit: string;
  threshold: number;
  varName: string;
  passLabel: string;
  failLabel: string;
  proTitle: string;
  proBody: string;
  example: string;
}): LessonContent {
  const {
    analogyTitle,
    everydayStory,
    takeaway,
    diagramCaption,
    controlLabel,
    controlMin,
    controlMax,
    controlDefault,
    controlUnit,
    threshold,
    varName,
    passLabel,
    failLabel,
    proTitle,
    proBody,
    example,
  } = spec;

  return {
    analogy: {
      title: analogyTitle,
      everydayStory,
      takeaway,
      diagramType: 'generic_flow',
      diagramCaption,
    },
    pseudocode: {
      intro:
        'Modifica el valor de entrada para observar cómo el flujo decide el camino y actualiza las variables en memoria.',
      controls: [
        {
          key: 'valor',
          label: controlLabel,
          type: 'number',
          min: controlMin,
          max: controlMax,
          step: 1,
          unit: controlUnit,
          defaultValue: controlDefault,
        },
        {
          key: 'modoEstricto',
          label: 'Validación estricta activa',
          type: 'boolean',
          defaultValue: true,
        },
      ],
      evaluate: (values) => {
        const valor = Number(values.valor ?? controlDefault);
        const estricto = Boolean(values.modoEstricto ?? true);
        const limite = estricto ? threshold : Math.max(1, Math.round(threshold * 0.8));
        const cumple = valor >= limite;
        const estado = cumple ? passLabel : failLabel;

        return {
          lines: [
            { num: 1, text: `DEFINIR ${varName} = ${valor}`, active: true },
            { num: 2, text: `DEFINIR limite = ${limite}`, active: true },
            { num: 3, text: `SI ${varName} >= limite ENTONCES`, active: true },
            { num: 4, text: `    estado = "${passLabel}"`, active: cumple },
            { num: 5, text: `SINO`, active: !cumple },
            { num: 6, text: `    estado = "${failLabel}"`, active: !cumple },
            { num: 7, text: `MOSTRAR estado`, active: true },
          ],
          memory: [
            { name: varName, type: 'Número', value: `${valor} ${controlUnit}`.trim() },
            { name: 'limite', type: 'Número', value: `${limite} ${controlUnit}`.trim() },
            { name: 'modoEstricto', type: 'Booleano', value: estricto ? 'verdadero' : 'falso' },
            { name: 'estado', type: 'Texto', value: `"${estado}"` },
          ],
          output: estado,
          branchSummary: cumple
            ? `Se cumplió ${varName} (${valor}) >= limite (${limite}): se ejecutó la rama principal.`
            : `No alcanzó el límite (${valor} < ${limite}): el flujo tomó la rama alternativa.`,
        };
      },
    },
    realCode: {
      intro:
        'Compara cómo se escribe exactamente esta regla de negocio en cuatro lenguajes de producción.',
      pseudocodeLines: [
        `DEFINIR ${varName} = ${controlDefault}`,
        `DEFINIR limite = ${threshold}`,
        `SI ${varName} >= limite ENTONCES`,
        `    estado = "${passLabel}"`,
        `SINO`,
        `    estado = "${failLabel}"`,
        `MOSTRAR estado`,
      ],
      snippets: {
        python: [
          `${varName} = ${controlDefault}`,
          `limite = ${threshold}`,
          `if ${varName} >= limite:`,
          `    estado = "${passLabel}"`,
          `else:`,
          `    estado = "${failLabel}"`,
          `print(estado)`,
        ],
        javascript: [
          `const ${varName} = ${controlDefault};`,
          `const limite = ${threshold};`,
          `let estado;`,
          `if (${varName} >= limite) {`,
          `  estado = "${passLabel}";`,
          `} else {`,
          `  estado = "${failLabel}";`,
          `}`,
          `console.log(estado);`,
        ],
        java: [
          `int ${varName} = ${controlDefault};`,
          `int limite = ${threshold};`,
          `String estado;`,
          `if (${varName} >= limite) {`,
          `    estado = "${passLabel}";`,
          `} else {`,
          `    estado = "${failLabel}";`,
          `}`,
          `System.out.println(estado);`,
        ],
        csharp: [
          `int ${varName} = ${controlDefault};`,
          `int limite = ${threshold};`,
          `string estado = ${varName} >= limite`,
          `    ? "${passLabel}"`,
          `    : "${failLabel}";`,
          `Console.WriteLine(estado);`,
        ],
      },
      runSimulation: (lang, values, simulateError) => {
        const valor = Number(values.valor ?? controlDefault);
        const estricto = Boolean(values.modoEstricto ?? true);
        const limite = estricto ? threshold : Math.max(1, Math.round(threshold * 0.8));
        const cumple = valor >= limite;
        const estado = cumple ? passLabel : failLabel;

        if (simulateError) {
          if (lang === 'python') {
            return {
              ok: false,
              consoleOutput: `SyntaxError: expected ':' (línea 3)`,
              spanishErrorTitle: 'Falta los dos puntos (:) al final del if',
              spanishErrorDetail:
                'En Python, cada instrucción que abre un bloque (if, else, def, for) debe terminar con dos puntos para avisar que las líneas siguientes van indentadas.',
              spanishErrorFix: `Escribe: if ${varName} >= limite:`,
            };
          }
          if (lang === 'javascript') {
            return {
              ok: false,
              consoleOutput: `TypeError: Assignment to constant variable (línea 5)`,
              spanishErrorTitle: 'Intentaste reasignar una variable const',
              spanishErrorDetail:
                'Cuando declaras una variable con const su referencia no puede cambiar después. Para valores que dependen de una condición usa let.',
              spanishErrorFix: 'Declara `let estado;` en lugar de `const estado;`.',
            };
          }
          return {
            ok: false,
            consoleOutput: `CompilationError: ';' expected (línea 4)`,
            spanishErrorTitle: 'Falta un punto y coma (;) al final de la sentencia',
            spanishErrorDetail:
              'Java y C# requieren cerrar cada instrucción simple con punto y coma para que el compilador separe claramente dónde termina una orden.',
            spanishErrorFix: `Asegúrate de cerrar con ; al final de estado = "${passLabel}";`,
          };
        }

        return {
          ok: true,
          consoleOutput: `> ${estado}\n[Ejecución finalizada · ${varName}=${valor}, limite=${limite}]`,
        };
      },
    },
    challenge: {
      level1: {
        prompt: `Completa el operador de comparación para comprobar si "${varName}" es mayor o igual que "limite".`,
        codeBefore: `if ${varName} `,
        blankPlaceholder: '??',
        codeAfter: ` limite:\n    print("${passLabel}")`,
        acceptedAnswers: ['>=', '>= '],
        explanationSuccess:
          'Exacto. El operador `>=` evalúa tanto valores superiores como el límite exacto.',
        explanationHint:
          'Necesitas el operador que significa "mayor o igual que" (dos caracteres: > y =).',
      },
      level2: {
        prompt:
          'Encuentra la línea con el error lógico: la condición está invertida y rechaza casos válidos.',
        lines: [
          { num: 1, text: `${varName} = ${threshold + 10}` },
          { num: 2, text: `limite = ${threshold}` },
          { num: 3, text: `if ${varName} < limite:`, isBug: true },
          { num: 4, text: `    estado = "${passLabel}"` },
          { num: 5, text: `else:` },
          { num: 6, text: `    estado = "${failLabel}"` },
        ],
        bugLine: 3,
        fixOptions: [
          {
            id: 'fix-gte',
            label: `Cambiar a: if ${varName} >= limite:`,
            isCorrect: true,
            feedback:
              '¡Correcto! Al usar `>=`, cualquier valor que alcance o supere el umbral activa el estado esperado.',
          },
          {
            id: 'fix-eq',
            label: `Cambiar a: if ${varName} == limite:`,
            isCorrect: false,
            feedback:
              'Casi, pero `==` solo funcionaría cuando sean idénticos y fallaría para valores superiores.',
          },
          {
            id: 'fix-zero',
            label: `Cambiar limite = 0`,
            isCorrect: false,
            feedback:
              'Cambiar el dato oculta el defecto en la condición en vez de corregir la lógica.',
          },
        ],
      },
      level3: {
        prompt: `Escribe desde cero la condición que imprima "${passLabel}" cuando ${varName} sea mayor o igual a ${threshold}.`,
        starterByLang: {
          python: `${varName} = ${threshold + 5}\n# Escribe tu condición debajo:\n`,
          javascript: `const ${varName} = ${threshold + 5};\n// Escribe tu condición debajo:\n`,
          java: `int ${varName} = ${threshold + 5};\n// Escribe tu condición debajo:\n`,
          csharp: `int ${varName} = ${threshold + 5};\n// Escribe tu condición debajo:\n`,
        },
        hints: [
          `Empieza con \`if\` y compara \`${varName} >= ${threshold}\`.`,
          `Dentro del bloque imprime o asigna "${passLabel}".`,
        ],
        validate: (code) => {
          const normalized = code.toLowerCase();
          const hasIf = /\bif\b/.test(normalized);
          const hasCompare = normalized.includes('>=') || normalized.includes('>');
          const hasResult =
            normalized.includes(passLabel.toLowerCase()) ||
            normalized.includes('print') ||
            normalized.includes('console') ||
            normalized.includes('estado');
          const checks = [
            { label: 'Usa una estructura condicional (if)', ok: hasIf },
            { label: 'Compara contra el umbral (>= o >)', ok: hasCompare },
            { label: 'Produce la salida o estado esperado', ok: hasResult },
          ];
          const passed = checks.every((c) => c.ok);
          return {
            passed,
            checks,
            message: passed
              ? '¡Reto superado! Tu lógica pasa las verificaciones clave.'
              : 'Revisa las comprobaciones pendientes para completar el reto.',
          };
        },
      },
      proTip: {
        title: proTitle,
        body: proBody,
        example,
      },
    },
  };
}

const RAW_CURRICULUM_STAGES: RawStage[] = [
  {
    number: 1,
    title: 'Fundamentos (Empezar desde cero)',
    subtitle: 'Piensa como ingeniero antes de memorizar sintaxis: lógica, variables y tus primeras consultas SQL.',
    modules: [
      {
        id: 'etapa-1-logica-pseudocodigo',
        stageNumber: 1,
        orderInStage: 1,
        title: 'Lógica y Pseudocódigo',
        shortDescription:
          'Curso completo de 8 lecciones: desde Entrada → Proceso → Salida y variables hasta ciclos, funciones y prueba de escritorio.',
        area: 'Código',
        durationMin: 101,
        levelLabel: 'Inicial',
        tags: ['Pseudocódigo', 'Lógica', '8 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_1_1_LESSONS,
        openReadings: MODULE_1_1_OPEN_READINGS,
      },
      {
        id: 'etapa-1-fundamentos-programacion',
        stageNumber: 1,
        orderInStage: 2,
        title: 'Fundamentos de Programación',
        shortDescription:
          'Domina variables, tipos de datos, bucles y funciones reutilizables para dejar de repetir código.',
        area: 'Código',
        durationMin: 22,
        levelLabel: 'Inicial',
        tags: ['Variables', 'Bucles', 'Funciones'],
        hasFullInteractiveLesson: true,
        lesson: {
          analogy: {
            title: 'Una función es una licuadora con receta fija',
            everydayStory:
              'Si preparas 30 batidos al día, no reconstruyes el motor cada mañana. Metes ingredientes distintos por la boca de entrada (parámetros), presionas un botón (llamar la función) y obtienes el resultado listo (valor de retorno). Además, cuando repites una acción sobre una bandeja entera de frutas, usas un bucle en vez de escribir 30 veces la misma orden.',
            takeaway:
              'Las funciones empaquetan una responsabilidad con nombre claro; los bucles automatizan la repetición sobre colecciones de datos.',
            diagramType: 'recipe_box',
            diagramCaption:
              'Ajusta el precio unitario y la cantidad de artículos para observar cómo una función encapsula el cálculo.',
          },
          pseudocode: {
            intro:
              'Observa cómo un bucle acumula el subtotal de varios productos sin escribir una suma manual por cada ítem.',
            controls: [
              {
                key: 'cantidad',
                label: 'Cantidad de artículos',
                type: 'number',
                min: 1,
                max: 8,
                step: 1,
                unit: 'u.',
                defaultValue: 3,
              },
              {
                key: 'precioUnitario',
                label: 'Precio unitario',
                type: 'number',
                min: 5,
                max: 40,
                step: 5,
                unit: '$',
                defaultValue: 15,
              },
            ],
            evaluate: (values) => {
              const cantidad = Number(values.cantidad ?? 3);
              const precioUnitario = Number(values.precioUnitario ?? 15);
              const acumulado = cantidad * precioUnitario;

              return {
                lines: [
                  { num: 1, text: `FUNCION calcularSubtotal(cantidad, precio)`, active: true },
                  { num: 2, text: `    acumulado = 0`, active: true },
                  { num: 3, text: `    REPETIR ${cantidad} VECES`, active: true },
                  { num: 4, text: `        acumulado = acumulado + ${precioUnitario}`, active: true },
                  { num: 5, text: `    DEVOLVER acumulado`, active: true },
                  { num: 6, text: `resultado = calcularSubtotal(${cantidad}, ${precioUnitario})`, active: true },
                ],
                memory: [
                  { name: 'cantidad', type: 'Entero', value: String(cantidad), note: 'Vueltas del bucle' },
                  { name: 'precioUnitario', type: 'Entero', value: `$${precioUnitario}`, note: 'Incremento por vuelta' },
                  { name: 'acumulado', type: 'Entero', value: `$${acumulado}`, note: `Tras ${cantidad} iteraciones` },
                  { name: 'resultado', type: 'Entero', value: `$${acumulado}`, note: 'Valor devuelto' },
                ],
                output: `Subtotal devuelto: $${acumulado} (${cantidad} iteraciones ejecutadas)`,
                branchSummary: `El bucle recorrió ${cantidad} pasos sumando $${precioUnitario} cada vez hasta llegar a $${acumulado}.`,
              };
            },
          },
          realCode: {
            intro:
              'Mira cómo una misma función con bucle `for` se expresa en Python, JavaScript, Java y C#.',
            pseudocodeLines: [
              'FUNCION calcularSubtotal(cantidad, precio)',
              '    acumulado = 0',
              '    REPETIR cantidad VECES',
              '        acumulado = acumulado + precio',
              '    DEVOLVER acumulado',
            ],
            snippets: {
              python: [
                'def calcular_subtotal(cantidad, precio):',
                '    acumulado = 0',
                '    for _ in range(cantidad):',
                '        acumulado += precio',
                '    return acumulado',
                '',
                'print(calcular_subtotal(3, 15))',
              ],
              javascript: [
                'function calcularSubtotal(cantidad, precio) {',
                '  let acumulado = 0;',
                '  for (let i = 0; i < cantidad; i++) {',
                '    acumulado += precio;',
                '  }',
                '  return acumulado;',
                '}',
                'console.log(calcularSubtotal(3, 15));',
              ],
              java: [
                'static int calcularSubtotal(int cantidad, int precio) {',
                '    int acumulado = 0;',
                '    for (int i = 0; i < cantidad; i++) {',
                '        acumulado += precio;',
                '    }',
                '    return acumulado;',
                '}',
              ],
              csharp: [
                'int CalcularSubtotal(int cantidad, int precio) {',
                '    int acumulado = 0;',
                '    for (int i = 0; i < cantidad; i++) {',
                '        acumulado += precio;',
                '    }',
                '    return acumulado;',
                '}',
              ],
            },
            runSimulation: (lang, values, simulateError) => {
              const cantidad = Number(values.cantidad ?? 3);
              const precioUnitario = Number(values.precioUnitario ?? 15);
              const total = cantidad * precioUnitario;
              if (simulateError) {
                return {
                  ok: false,
                  consoleOutput:
                    lang === 'python'
                      ? 'TypeError: can only concatenate str (not "int") to str'
                      : 'NaN (Not a Number) — suma entre texto y número',
                  spanishErrorTitle: 'Mezclaste tipos incompatibles (texto con número)',
                  spanishErrorDetail:
                    'Si el precio llega como texto `"15"` desde un formulario y lo sumas sin convertirlo a número, el programa falla o concatena `"01515"` en lugar de sumar 45.',
                  spanishErrorFix:
                    lang === 'python'
                      ? 'Convierte con `int(precio)` antes de operar.'
                      : 'Convierte con `Number(precio)` antes de sumar.',
                };
              }
              return {
                ok: true,
                consoleOutput: `> ${total}\n> calcularSubtotal(${cantidad}, ${precioUnitario}) => $${total}`,
              };
            },
          },
          challenge: {
            level1: {
              prompt: 'Nivel 1 (Completar): Escribe la palabra clave que devuelve el resultado de una función.',
              codeBefore: 'def duplicar(n):\n    ',
              blankPlaceholder: '??????',
              codeAfter: ' n * 2',
              acceptedAnswers: ['return'],
              explanationSuccess: 'Correcto. `return` entrega el resultado al lugar desde donde llamaste la función.',
              explanationHint: 'Palabra en inglés para "devolver" o "retornar".',
            },
            level2: {
              prompt: 'Nivel 2 (Encontrar el bug): Esta función imprime el total pero devuelve `None` cuando intentas guardarlo.',
              lines: [
                { num: 1, text: 'def sumar(a, b):' },
                { num: 2, text: '    total = a + b' },
                { num: 3, text: '    print(total)', isBug: true },
                { num: 4, text: '' },
                { num: 5, text: 'resultado = sumar(4, 6)' },
              ],
              bugLine: 3,
              fixOptions: [
                {
                  id: 'return',
                  label: 'Reemplazar `print(total)` por `return total`',
                  isCorrect: true,
                  feedback: '¡Exacto! `print` solo muestra texto en pantalla; `return` entrega el valor para reutilizarlo.',
                },
                {
                  id: 'rename',
                  label: 'Cambiar `total` por `suma`',
                  isCorrect: false,
                  feedback: 'El nombre de la variable no cambia lo que devuelve la función.',
                },
              ],
            },
            level3: {
              prompt: 'Nivel 3 (Desde cero): Crea una función `doble(x)` que reciba un número y devuelva `x * 2`.',
              starterByLang: {
                python: '# Define la función doble(x)\n',
                javascript: '// Define la función doble(x)\n',
                java: '// Define static int doble(int x)\n',
                csharp: '// Define int Doble(int x)\n',
              },
              hints: [
                'Usa `def doble(x):` en Python o `function doble(x) {` en JavaScript.',
                'Devuelve el cálculo con `return x * 2`.',
              ],
              validate: (code) => {
                const c = code.toLowerCase();
                const hasName = c.includes('doble');
                const hasReturn = c.includes('return');
                const hasMult = c.includes('* 2') || c.includes('*2') || c.includes('x + x');
                const checks = [
                  { label: 'Declara la función `doble`', ok: hasName },
                  { label: 'Usa `return` para entregar el resultado', ok: hasReturn },
                  { label: 'Multiplica la entrada por 2', ok: hasMult },
                ];
                return {
                  passed: checks.every((k) => k.ok),
                  checks,
                  message: checks.every((k) => k.ok)
                    ? '¡Función validada! Limpia, pura y reutilizable.'
                    : 'Revisa los puntos pendientes antes de volver a probar.',
                };
              },
            },
            proTip: {
              title: 'Funciones puras: más fáciles de probar',
              body: 'Una función pura siempre devuelve el mismo resultado ante las mismas entradas y no modifica variables globales ocultas. Mantener tus cálculos puros reduce drásticamente los bugs en producción.',
              example: 'const calcularIVA = (monto, tasa = 0.16) => monto * tasa;',
            },
          },
        },
      },
      {
        id: 'etapa-1-bases-datos-sql',
        stageNumber: 1,
        orderInStage: 3,
        title: 'Fundamentos de Bases de Datos (SQL básico)',
        shortDescription:
          'Guarda, filtra y relaciona información en tablas reales con SELECT, WHERE, ORDER BY y JOIN.',
        area: 'Bases de Datos',
        durationMin: 24,
        levelLabel: 'Inicial',
        tags: ['SQL', 'Tablas', 'Consultas'],
        hasFullInteractiveLesson: true,
        lesson: {
          analogy: {
            title: 'Una base de datos relacional es un archivero con fichas conectadas',
            everydayStory:
              'Imagina una biblioteca bien organizada: en un cajón están las fichas de los libros (tabla `libros`) y en otro las de los lectores (tabla `usuarios`). En vez de escribir el teléfono del lector en cada libro que pide prestado, simplemente anotas su número de credencial (`usuario_id`). Si cambia de teléfono, solo lo actualizas en un único lugar.',
            takeaway:
              'SQL te permite pedir exactamente las columnas y filas que necesitas sin duplicar datos ni romper consistencia.',
            diagramType: 'library_index',
            diagramCaption:
              'Filtra el precio mínimo para ver qué filas sobreviven a la cláusula WHERE.',
          },
          pseudocode: {
            intro:
              'SQL se lee casi como una frase en español. Cambia el precio mínimo y el orden para ver cómo responde el motor de consulta.',
            controls: [
              {
                key: 'precioMin',
                label: 'Precio mínimo (WHERE)',
                type: 'number',
                min: 0,
                max: 60,
                step: 10,
                unit: '$',
                defaultValue: 20,
              },
              {
                key: 'soloStock',
                label: 'Solo productos con stock',
                type: 'boolean',
                defaultValue: true,
              },
            ],
            evaluate: (values) => {
              const precioMin = Number(values.precioMin ?? 20);
              const soloStock = Boolean(values.soloStock ?? true);
              const rows = [
                { nombre: 'Teclado Mecánico', precio: 55, stock: 12 },
                { nombre: 'Mouse Ergonómico', precio: 25, stock: 4 },
                { nombre: 'Cable USB-C', precio: 12, stock: 30 },
                { nombre: 'Hub HDMI', precio: 35, stock: 0 },
              ];
              const filtered = rows.filter(
                (r) => r.precio >= precioMin && (!soloStock || r.stock > 0)
              );

              return {
                lines: [
                  { num: 1, text: 'SELECCIONAR nombre, precio', active: true },
                  { num: 2, text: 'DESDE productos', active: true },
                  {
                    num: 3,
                    text: `DONDE precio >= ${precioMin}${soloStock ? ' Y stock > 0' : ''}`,
                    active: true,
                  },
                  { num: 4, text: 'ORDENAR POR precio DESCENDENTE', active: true },
                ],
                memory: [
                  { name: 'tabla_origen', type: 'Tabla', value: 'productos (4 filas)' },
                  { name: 'filtro_precio', type: 'Condición', value: `>= $${precioMin}` },
                  { name: 'filtro_stock', type: 'Booleano', value: soloStock ? 'stock > 0' : 'Ignorado' },
                  { name: 'filas_devueltas', type: 'Resultado', value: `${filtered.length} fila(s)` },
                ],
                output:
                  filtered.length > 0
                    ? filtered.map((r) => `${r.nombre} ($${r.precio})`).join(' · ')
                    : '0 filas coinciden con el filtro actual.',
                branchSummary: `El motor escaneó 4 filas y devolvió ${filtered.length} registro(s) que cumplen WHERE.`,
              };
            },
          },
          realCode: {
            intro:
              'Aunque el lenguaje de consulta es SQL, en producción lo ejecutas de forma segura con parámetros desde Python, JS, Java o C#.',
            pseudocodeLines: [
              'SELECCIONAR nombre, precio',
              'DESDE productos',
              'DONDE precio >= 20 Y stock > 0',
              'ORDENAR POR precio DESCENDENTE;',
            ],
            snippets: {
              python: [
                'sql = """',
                '  SELECT nombre, precio FROM productos',
                '  WHERE precio >= ? AND stock > 0',
                '  ORDER BY precio DESC',
                '"""',
                'filas = cursor.execute(sql, (20,)).fetchall()',
              ],
              javascript: [
                'const sql = `',
                '  SELECT nombre, precio FROM productos',
                '  WHERE precio >= $1 AND stock > 0',
                '  ORDER BY precio DESC`;',
                'const { rows } = await db.query(sql, [20]);',
              ],
              java: [
                'String sql = "SELECT nombre, precio FROM productos " +',
                '             "WHERE precio >= ? AND stock > 0 ORDER BY precio DESC";',
                'PreparedStatement stmt = conn.prepareStatement(sql);',
                'stmt.setInt(1, 20);',
                'ResultSet rs = stmt.executeQuery();',
              ],
              csharp: [
                'var sql = @"SELECT nombre, precio FROM productos',
                '            WHERE precio >= @min AND stock > 0',
                '            ORDER BY precio DESC";',
                'var filas = conn.Query(sql, new { min = 20 });',
              ],
            },
            runSimulation: (_lang, values, simulateError) => {
              const precioMin = Number(values.precioMin ?? 20);
              if (simulateError) {
                return {
                  ok: false,
                  consoleOutput: 'SQLiteError: no such column: precion (cerca de WHERE)',
                  spanishErrorTitle: 'Columna inexistente en la tabla `productos`',
                  spanishErrorDetail:
                    'El motor SQL buscó la columna `precion`, pero en el esquema real se llama `precio`. Un solo carácter distinto detiene la consulta antes de leer el disco.',
                  spanishErrorFix: 'Corrige el nombre de la columna a `WHERE precio >= ?`.',
                };
              }
              return {
                ok: true,
                consoleOutput: `> Consulta parametrizada ejecutada (min=${precioMin})\n> Teclado Mecánico | $55\n> Mouse Ergonómico | $25`,
              };
            },
          },
          challenge: {
            level1: {
              prompt: 'Nivel 1 (Completar): Completa la cláusula SQL que filtra las filas según una condición.',
              codeBefore: 'SELECT nombre, precio FROM productos\n',
              blankPlaceholder: '?????',
              codeAfter: ' precio >= 20;',
              acceptedAnswers: ['WHERE', 'where'],
              explanationSuccess: '¡Exacto! `WHERE` filtra las filas antes de devolverlas u ordenarlas.',
              explanationHint: 'Palabra en inglés para "donde".',
            },
            level2: {
              prompt: 'Nivel 2 (Encontrar el bug): Esta consulta intenta borrar un solo usuario, pero es peligrosísima en producción.',
              lines: [
                { num: 1, text: 'DELETE FROM usuarios', isBug: true },
                { num: 2, text: '-- Falta indicar qué fila borrar' },
              ],
              bugLine: 1,
              fixOptions: [
                {
                  id: 'where',
                  label: 'Agregar `WHERE id = 42;` para limitar el borrado',
                  isCorrect: true,
                  feedback: '¡Salvaste la base de datos! Un `DELETE` sin `WHERE` elimina absolutamente todas las filas de la tabla.',
                },
                {
                  id: 'star',
                  label: 'Escribir `DELETE * FROM usuarios`',
                  isCorrect: false,
                  feedback: 'Eso sigue sin filtrar qué registro quieres borrar y además es sintaxis inválida en SQL estándar.',
                },
              ],
            },
            level3: {
              prompt: 'Nivel 3 (Desde cero): Escribe una consulta SQL que seleccione `nombre` de la tabla `clientes` donde `activo = 1`.',
              starterByLang: {
                python: 'SELECT ',
                javascript: 'SELECT ',
                java: 'SELECT ',
                csharp: 'SELECT ',
              },
              hints: [
                'Usa `SELECT nombre FROM clientes`.',
                'Añade `WHERE activo = 1` al final.',
              ],
              validate: (code) => {
                const c = code.toLowerCase();
                const checks = [
                  { label: 'Selecciona la columna `nombre`', ok: c.includes('select') && c.includes('nombre') },
                  { label: 'Consulta la tabla `clientes`', ok: c.includes('from') && c.includes('clientes') },
                  { label: 'Filtra con `WHERE activo = 1`', ok: c.includes('where') && c.includes('activo') && c.includes('1') },
                ];
                return {
                  passed: checks.every((x) => x.ok),
                  checks,
                  message: checks.every((x) => x.ok)
                    ? '¡Consulta SQL limpia y precisa!'
                    : 'Completa las cláusulas que faltan abajo.',
                };
              },
            },
            proTip: {
              title: 'Siempre usa consultas parametrizadas contra SQL Injection',
              body: 'Nunca concatenes texto escrito por un usuario directamente dentro de un string SQL. Los parámetros (`?`, `$1`, `@min`) separan el código SQL de los datos y cierran de raíz la vulnerabilidad más clásica de la web.',
              example: 'cursor.execute("SELECT * FROM usuarios WHERE email = ?", (email,))',
            },
          },
        },
      },
    ],
  },
  {
    number: 2,
    title: 'Profundización en Código y Datos',
    subtitle: 'Organiza sistemas más grandes con objetos, bases NoSQL, administración práctica y control de versiones.',
    modules: [
      {
        id: 'etapa-2-lenguajes-poo',
        stageNumber: 2,
        orderInStage: 1,
        title: 'Lenguajes y POO',
        shortDescription:
          'Modela entidades reales con clases, encapsulamiento, composición e interfaces limpias.',
        area: 'Código',
        durationMin: 28,
        levelLabel: 'Intermedio',
        tags: ['Clases', 'Encapsulamiento', 'Composición'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'Una clase es el plano; cada objeto es la casa construida',
          everydayStory:
            'Un arquitecto dibuja un solo plano de casa (la clase), pero con ese plano puede construir diez viviendas distintas con colores y direcciones propias (los objetos). Además, oculta el cableado interno dentro de las paredes para que solo toques el interruptor (encapsulamiento).',
          takeaway:
            'La Programación Orientada a Objetos agrupa datos y reglas en un mismo lugar para evitar que el resto del sistema deje un objeto en estado inválido.',
          diagramCaption: 'Ajusta el saldo disponible para verificar si el objeto Cuenta permite un retiro seguro.',
          controlLabel: 'Saldo en cuenta',
          controlMin: 0,
          controlMax: 500,
          controlDefault: 200,
          controlUnit: '$',
          threshold: 100,
          varName: 'saldo',
          passLabel: 'Retiro autorizado',
          failLabel: 'Fondos insuficientes',
          proTitle: 'Prefiere composición sobre herencia profunda',
          proBody:
            'Las jerarquías de 5 niveles de herencia se vuelven frágiles rápido. Combina objetos pequeños con responsabilidades claras en lugar de crear súper-clases gigantes.',
          example: 'class Pedido { constructor(private pagador: PasarelaPago) {} }',
        }),
      },
      {
        id: 'etapa-2-bases-datos-nosql',
        stageNumber: 2,
        orderInStage: 2,
        title: 'Bases de Datos NoSQL (MongoDB, Redis)',
        shortDescription:
          'Aprende cuándo usar documentos flexibles, cachés clave-valor en milisegundos y cuándo volver a SQL.',
        area: 'Bases de Datos',
        durationMin: 24,
        levelLabel: 'Intermedio',
        tags: ['MongoDB', 'Redis', 'Caché'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'Redis es la nota adhesiva en tu monitor; SQL es el archivo central',
          everydayStory:
            'Si veinte personas te preguntan el mismo código Wi-Fi cada minuto, no bajas al sótano a abrir el archivero cada vez: lo pegas en una nota visible (caché Redis) con fecha de caducidad (TTL). Y si guardas catálogos con atributos muy distintos entre sí, una carpeta por producto (documento MongoDB) encaja mejor que columnas vacías.',
          takeaway:
            'NoSQL no reemplaza a SQL: lo complementa para lecturas ultrarrápidas, sesiones y documentos semiestructurados.',
          diagramCaption: 'Ajusta el TTL restante en segundos para observar si la lectura se atiende desde caché o vuelve a disco.',
          controlLabel: 'TTL restante en caché',
          controlMin: 0,
          controlMax: 60,
          controlDefault: 25,
          controlUnit: 's',
          threshold: 1,
          varName: 'ttlRestante',
          passLabel: 'Cache HIT (1 ms)',
          failLabel: 'Cache MISS (consultar DB)',
          proTitle: 'El problema más difícil en caché es invalidarla',
          proBody:
            'Define siempre un TTL explícito en Redis y evita guardar objetos sin caducidad para que la memoria RAM no se agote en producción.',
          example: 'SET perfil:42 "{...}" EX 300',
        }),
      },
      {
        id: 'etapa-2-dba-basico',
        stageNumber: 2,
        orderInStage: 3,
        title: 'Administración de Bases de Datos (DBA básico)',
        shortDescription:
          'Índices que aceleran consultas 100x, copias de seguridad verificadas y planes de ejecución EXPLAIN.',
        area: 'Bases de Datos',
        durationMin: 26,
        levelLabel: 'Intermedio',
        tags: ['Índices', 'Backups', 'EXPLAIN'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'Un índice SQL es el índice alfabético al final de un libro',
          everydayStory:
            'Buscar un tema leyendo un libro de 900 páginas hoja por hoja tarda horas (Full Table Scan). Consultar el índice alfabético al final te lleva directo a la página exacta en dos segundos. El único precio es que ocupa unas páginas extra y hay que actualizarlo cuando agregas capítulos.',
          takeaway:
            'Crear índices en las columnas usadas en WHERE y JOIN transforma consultas lentas en respuestas instantáneas.',
          diagramCaption: 'Simula el tamaño de la tabla para ver cuándo un índice B-Tree se vuelve indispensable.',
          controlLabel: 'Filas en la tabla',
          controlMin: 100,
          controlMax: 10000,
          controlDefault: 2500,
          controlUnit: 'filas',
          threshold: 1000,
          varName: 'totalFilas',
          passLabel: 'Usar índice B-Tree',
          failLabel: 'Escaneo directo suficiente',
          proTitle: 'Un backup que nunca restauraste no es un backup',
          proBody:
            'Automatiza respaldos diarios y prueba restaurarlos en un entorno aislado al menos una vez al mes.',
          example: 'CREATE INDEX idx_pedidos_usuario ON pedidos(usuario_id);',
        }),
      },
      {
        id: 'etapa-2-git-terminal',
        stageNumber: 2,
        orderInStage: 4,
        title: 'Git y Terminal básica',
        shortDescription:
          'Viaja en el historial de tu código con ramas, commits limpios, merges sin pánico y comandos esenciales.',
        area: 'Infraestructura',
        durationMin: 20,
        levelLabel: 'Inicial',
        tags: ['Git', 'Ramas', 'CLI'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'Git es un sistema de partidas guardadas con universos paralelos',
          everydayStory:
            'Antes de probar un cambio arriesgado en tu proyecto, creas una rama nueva: una línea temporal paralela donde puedes experimentar sin romper la versión estable. Si funciona bien, la fusionas (merge) con la rama principal; si falla, la descartas sin dejar rastro.',
          takeaway:
            'Dominar `status`, `add`, `commit`, `branch` y `merge` te da libertad total para experimentar sin miedo a perder tu trabajo.',
          diagramCaption: 'Ajusta el número de archivos en staging para decidir si el commit está listo.',
          controlLabel: 'Archivos en staging',
          controlMin: 0,
          controlMax: 10,
          controlDefault: 2,
          controlUnit: 'arch.',
          threshold: 1,
          varName: 'archivosListos',
          passLabel: 'Listo para git commit',
          failLabel: 'Ejecuta git add primero',
          proTitle: 'Commits atómicos y mensajes que explican el porqué',
          proBody:
            'Cada commit debería resolver una sola cosa. En vez de "arreglos varios", escribe "corrige cálculo de envío gratis cuando total es 50".',
          example: 'git switch -c feat/filtro-sql && git commit -m "agrega filtro por área"',
        }),
      },
    ],
  },
  {
    number: 3,
    title: 'Estructuras, Análisis y Construcción Web',
    subtitle: 'Elige las estructuras adecuadas, diseña sistemas sólidos y construye interfaces + APIs completas.',
    modules: [
      {
        id: 'etapa-3-estructuras-datos',
        stageNumber: 3,
        orderInStage: 1,
        title: 'Estructuras de Datos (en cristiano)',
        shortDescription:
          'Listas, diccionarios (hash maps), pilas, colas y árboles explicados con problemas cotidianos.',
        area: 'Código',
        durationMin: 30,
        levelLabel: 'Intermedio',
        tags: ['HashMap', 'Colas', 'Big-O'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'Elegir estructura de datos es como ordenar una cocina',
          everydayStory:
            'Los platos limpios se apilan (Pila LIFO: el último que pones es el primero que sacas), los clientes esperan turno en orden (Cola FIFO) y las especias con etiqueta en estante numerado se encuentran al instante sin revisar todos los frascos (Diccionario / Hash Map O(1)).',
          takeaway:
            'Cambiar una lista por un mapa hash puede reducir una búsqueda de 10 segundos a menos de 1 milisegundo.',
          diagramCaption: 'Modifica el número de elementos para evaluar si conviene búsqueda directa con HashMap.',
          controlLabel: 'Elementos a consultar',
          controlMin: 10,
          controlMax: 5000,
          controlDefault: 800,
          controlUnit: 'ítems',
          threshold: 200,
          varName: 'elementos',
          passLabel: 'Usar HashMap O(1)',
          failLabel: 'Lista simple suficiente',
          proTitle: 'Mide antes de optimizar estructuras complejas',
          proBody:
            'Para 20 elementos una lista simple es rápida y legible. Usa árboles o grafos cuando la naturaleza del problema (rutas, jerarquías) realmente lo pida.',
          example: 'const usuariosPorId = new Map(lista.map(u => [u.id, u]));',
        }),
      },
      {
        id: 'etapa-3-analisis-diseno-sistemas',
        stageNumber: 3,
        orderInStage: 2,
        title: 'Análisis, Diseño e Implementación de Sistemas',
        shortDescription:
          'Traduce requisitos ambiguos en diagramas claros, contratos de datos y arquitectura mantenible.',
        area: 'Gestión y Calidad',
        durationMin: 26,
        levelLabel: 'Intermedio',
        tags: ['Requisitos', 'Arquitectura', 'Contratos'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'No levantas paredes sin definir primero dónde van el agua y la luz',
          everydayStory:
            'Escribir código sin analizar requisitos es como construir una casa habitación por habitación improvisando. Un buen diseño define primero quién usa el sistema, qué casos límite existen y qué componentes conversan entre sí.',
          takeaway:
            'Una hora de diseño claro en papel ahorra semanas de retrabajo en código.',
          diagramCaption: 'Evalúa la cobertura de criterios de aceptación antes de iniciar el sprint.',
          controlLabel: 'Criterios definidos',
          controlMin: 0,
          controlMax: 100,
          controlDefault: 85,
          controlUnit: '%',
          threshold: 80,
          varName: 'coberturaRequisitos',
          passLabel: 'Diseño listo para implementar',
          failLabel: 'Aclarar casos límite primero',
          proTitle: 'Empieza por un monolito modular bien separado',
          proBody:
            'No saltes a microservicios el día uno. Separa responsabilidades por dominio dentro de un solo repositorio desplegable.',
          example: 'Dominios: catalogo/ · pedidos/ · pagos/ (comunicados por interfaces)',
        }),
      },
      {
        id: 'etapa-3-desarrollo-frontend',
        stageNumber: 3,
        orderInStage: 3,
        title: 'Desarrollo Frontend (Interfaces)',
        shortDescription:
          'HTML semántico, CSS moderno, estado reactivo, accesibilidad y rendimiento real en el navegador.',
        area: 'Web',
        durationMin: 32,
        levelLabel: 'Intermedio',
        tags: ['HTML/CSS', 'React', 'Accesibilidad'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'El frontend es el tablero de un avión: claridad antes que adorno',
          everydayStory:
            'Un buen tablero muestra los datos clave al instante, responde en menos de 100 milisegundos al toque y avisa errores sin confundir al piloto. En la web, tus componentes son funciones puras que transforman estado en interfaz.',
          takeaway:
            'UI = f(estado). Cuando el estado es limpio y predecible, la interfaz nunca se desincroniza.',
          diagramCaption: 'Ajusta el contraste entre texto y fondo para comprobar accesibilidad WCAG AA.',
          controlLabel: 'Ratio de contraste (×10)',
          controlMin: 20,
          controlMax: 120,
          controlDefault: 70,
          controlUnit: '',
          threshold: 45,
          varName: 'contrasteX10',
          passLabel: 'Cumple WCAG AA (>= 4.5:1)',
          failLabel: 'Contraste insuficiente',
          proTitle: 'Semántica HTML gratis = accesibilidad y teclado resueltos',
          proBody:
            'Usa `<button>` para acciones y `<a href>` para navegación en lugar de `<div>` con `onClick`. Ganas foco por teclado y lectores de pantalla sin código extra.',
          example: '<button type="button" aria-pressed={activo}>Guardar</button>',
        }),
      },
      {
        id: 'etapa-3-desarrollo-backend-apis',
        stageNumber: 3,
        orderInStage: 4,
        title: 'Desarrollo Backend y APIs',
        shortDescription:
          'Diseña endpoints REST claros, códigos HTTP semánticos, validación de entrada y manejo de errores.',
        area: 'Web',
        durationMin: 30,
        levelLabel: 'Intermedio',
        tags: ['REST', 'HTTP', 'Validación'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'Una API es el mesero entre el comedor y la cocina',
          everydayStory:
            'El cliente (frontend) nunca entra a la cocina (base de datos) a abrir el refrigerador. Entrega un pedido estructurado al mesero (API), quien valida si existe en el menú, aplica reglas de seguridad y regresa con el plato o con una explicación clara (`404 No encontrado`).',
          takeaway:
            'Un buen backend valida toda entrada, protege las reglas de negocio y devuelve códigos HTTP honestos.',
          diagramCaption: 'Ajusta el código HTTP para ver cómo clasifica el cliente la respuesta del servidor.',
          controlLabel: 'Código de estado HTTP',
          controlMin: 200,
          controlMax: 503,
          controlDefault: 200,
          controlUnit: '',
          threshold: 400,
          varName: 'statusCode',
          passLabel: 'Error (4xx cliente / 5xx servidor)',
          failLabel: 'Respuesta exitosa (2xx / 3xx)',
          proTitle: 'Idempotencia en operaciones de pago y creación',
          proBody:
            'Si un usuario toca "Pagar" dos veces por mala señal, una clave de idempotencia garantiza que el servidor no cobre el pedido por duplicado.',
          example: 'POST /api/pagos  Header: Idempotency-Key: ord_98412',
        }),
      },
    ],
  },
  {
    number: 4,
    title: 'Datos Avanzados, Redes e Infraestructura',
    subtitle: 'Comprende qué ocurre desde que sale un paquete de red hasta los contenedores en la nube.',
    modules: [
      {
        id: 'etapa-4-ciencia-datos-sql-analitico',
        stageNumber: 4,
        orderInStage: 1,
        title: 'Ciencia de Datos y SQL Analítico',
        shortDescription:
          'Agrupaciones, funciones de ventana (OVER / PARTITION BY), limpieza de datos y métricas confiables.',
        area: 'Bases de Datos',
        durationMin: 28,
        levelLabel: 'Avanzado',
        tags: ['Window Functions', 'Agregaciones', 'Datos'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'SQL analítico mira la película completa sin perder el detalle de cada escena',
          everydayStory:
            'Un `GROUP BY` resume toda una temporada en un solo número; una función de ventana te deja ver cada venta individual junto al acumulado del mes y al promedio de su categoría en la misma fila.',
          takeaway:
            'Limpiar nulos y entender el denominador correcto importa más que cualquier gráfico llamativo.',
          diagramCaption: 'Modifica el tamaño de muestra para decidir si una métrica tiene soporte suficiente.',
          controlLabel: 'Registros analizados',
          controlMin: 5,
          controlMax: 500,
          controlDefault: 120,
          controlUnit: 'reg.',
          threshold: 30,
          varName: 'muestra',
          passLabel: 'Muestra estadísticamente útil',
          failLabel: 'Muestra demasiado pequeña',
          proTitle: 'Cuidado con la paradoja de los promedios',
          proBody:
            'Un solo valor extremo dispara el promedio. En tiempos de respuesta o ingresos reporta siempre la mediana (p50) y el percentil 95 (p95).',
          example: 'SELECT mes, total, SUM(total) OVER (ORDER BY mes) AS acumulado FROM ventas;',
        }),
      },
      {
        id: 'etapa-4-redes-telecomunicaciones',
        stageNumber: 4,
        orderInStage: 2,
        title: 'Redes y Telecomunicaciones',
        shortDescription:
          'DNS, TCP/IP, HTTPS/TLS, puertos y latencia explicados sin humo para depurar fallos reales.',
        area: 'Infraestructura',
        durationMin: 26,
        levelLabel: 'Intermedio',
        tags: ['DNS', 'TCP/IP', 'HTTPS'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'DNS es la agenda telefónica; TCP es correo certificado con acuse',
          everydayStory:
            'Cuando escribes `korabase.dev`, tu equipo consulta la agenda global (DNS) para obtener la dirección IP numérica. Luego TCP divide los datos en sobres numerados y pide reenvío si alguno se pierde en el camino, todo sellado dentro de un sobre cifrado (TLS/HTTPS).',
          takeaway:
            'Entender DNS, puertos y certificados te permite diagnosticar en minutos por qué un servicio "no responde".',
          diagramCaption: 'Ajusta la latencia de red en milisegundos para clasificar la salud de la conexión.',
          controlLabel: 'Latencia RTT',
          controlMin: 5,
          controlMax: 600,
          controlDefault: 45,
          controlUnit: 'ms',
          threshold: 200,
          varName: 'latenciaMs',
          passLabel: 'Latencia elevada (revisar ruta)',
          failLabel: 'Conexión ágil',
          proTitle: 'Nunca desactives la verificación TLS en producción',
          proBody:
            'Saltarse errores de certificado abre la puerta a ataques de intermediario (MITM). Renueva certificados de forma automática con ACME.',
          example: 'dig +short korabase.dev && curl -I https://korabase.dev',
        }),
      },
      {
        id: 'etapa-4-so-servidores-docker',
        stageNumber: 4,
        orderInStage: 3,
        title: 'Sistemas Operativos, Servidores y Docker',
        shortDescription:
          'Procesos, variables de entorno, Linux práctico y contenedores reproducibles que corren igual en cualquier PC.',
        area: 'Infraestructura',
        durationMin: 30,
        levelLabel: 'Avanzado',
        tags: ['Linux', 'Docker', 'Procesos'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'Docker es un contenedor marítimo estandarizado para tu software',
          everydayStory:
            'Antes de los contenedores marítimos, cada puerto descargaba cajas distintas con grúas diferentes. Docker empaqueta tu app junto a su versión exacta de runtime y librerías para eliminar para siempre el clásico "en mi máquina sí funciona".',
          takeaway:
            'Un `Dockerfile` pequeño y reproducible convierte el despliegue en un paso predecible y auditable.',
          diagramCaption: 'Simula el uso de memoria del contenedor frente a su límite configurado.',
          controlLabel: 'RAM usada por contenedor',
          controlMin: 64,
          controlMax: 1024,
          controlDefault: 256,
          controlUnit: 'MB',
          threshold: 512,
          varName: 'ramMb',
          passLabel: 'Riesgo de OOMKill (ajustar límite)',
          failLabel: 'Consumo saludable',
          proTitle: 'Usa multi-stage builds y usuario no-root en Docker',
          proBody:
            'Compila en una imagen y copia solo el artefacto final a una imagen mínima sin privilegios de root para reducir tamaño y superficie de ataque.',
          example: 'FROM node:22-alpine AS runner\nUSER node\nCMD ["node", "dist/server.js"]',
        }),
      },
      {
        id: 'etapa-4-cloud-seguridad-appsec',
        stageNumber: 4,
        orderInStage: 4,
        title: 'Cloud Computing y Seguridad (AppSec)',
        shortDescription:
          'Despliegues resilientes, secretos fuera del repositorio, autenticación sólida y defensa OWASP Top 10.',
        area: 'Infraestructura',
        durationMin: 32,
        levelLabel: 'Avanzado',
        tags: ['Cloud', 'AppSec', 'OWASP'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'La seguridad en capas es como una bóveda con varias cerraduras independientes',
          everydayStory:
            'Un banco no confía únicamente en la puerta principal: combina permisos mínimos, registros de acceso y cerraduras independientes. En software, aplicas principio de menor privilegio, validación en servidor y gestión segura de secretos.',
          takeaway:
            'La seguridad no se pega al final antes de lanzar: se diseña desde la primera ruta y la primera tabla.',
          diagramCaption: 'Ajusta el puntaje de controles activos para evaluar la postura de despliegue.',
          controlLabel: 'Controles AppSec verificados',
          controlMin: 0,
          controlMax: 10,
          controlDefault: 8,
          controlUnit: '/10',
          threshold: 8,
          varName: 'controlesActivos',
          passLabel: 'Apto para producción',
          failLabel: 'Bloquear despliegue y corregir',
          proTitle: 'Jamás subas llaves ni `.env` al historial de Git',
          proBody:
            'Si una clave llega a un repositorio público, asúmela comprometida en segundos: rótala de inmediato en lugar de solo borrar el archivo.',
          example: 'echo ".env" >> .gitignore',
        }),
      },
    ],
  },
  {
    number: 5,
    title: 'Gestión, Negocio, Calidad e Innovación',
    subtitle: 'Convierte código técnico en productos confiables, medibles y listos para usuarios reales.',
    modules: [
      {
        id: 'etapa-5-qa-testing',
        stageNumber: 5,
        orderInStage: 1,
        title: 'Aseguramiento de la Calidad (QA) y Testing',
        shortDescription:
          'Pruebas unitarias, de integración y extremo a extremo para desplegar los viernes sin sudar.',
        area: 'Gestión y Calidad',
        durationMin: 24,
        levelLabel: 'Intermedio',
        tags: ['Testing', 'QA', 'CI'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'Los tests automatizados son el cinturón de seguridad del refactor',
          everydayStory:
            'Probar manualmente 40 pantallas cada vez que cambias una fórmula es lento y propenso a olvidos. Una batería de pruebas automatizadas verifica las reglas críticas en dos segundos y te avisa si rompiste algo sin darte cuenta.',
          takeaway:
            'No busques 100% de cobertura cosmética: prueba primero los flujos donde un error cuesta dinero o datos.',
          diagramCaption: 'Ajusta el porcentaje de pruebas críticas aprobadas en el pipeline CI.',
          controlLabel: 'Pruebas críticas en verde',
          controlMin: 0,
          controlMax: 100,
          controlDefault: 100,
          controlUnit: '%',
          threshold: 100,
          varName: 'testsOk',
          passLabel: 'Pipeline aprobado para merge',
          failLabel: 'Corregir pruebas fallidas',
          proTitle: 'Prueba comportamiento, no detalles internos',
          proBody:
            'Si tus tests rompen cada vez que renombras una variable privada, están mal enfocados. Verifica entradas y salidas visibles.',
          example: 'expect(calcularEnvio(50, false)).toBe(0);',
        }),
      },
      {
        id: 'etapa-5-gestion-proyectos',
        stageNumber: 5,
        orderInStage: 2,
        title: 'Gestión de Proyectos Informáticos',
        shortDescription:
          'Alcance realista, estimación sin mentiras, entregas iterativas y gestión honesta de riesgos.',
        area: 'Gestión y Calidad',
        durationMin: 22,
        levelLabel: 'Intermedio',
        tags: ['Iteraciones', 'Alcance', 'Riesgos'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'Dividir un proyecto en entregas pequeñas evita descubrir errores al final',
          everydayStory:
            'Si construyes un puente y esperas dos años para probar si aguanta peso, el riesgo es enorme. Entregar incrementos verificables cada semana permite corregir rumbo cuando todavía cuesta poco.',
          takeaway:
            'Reducir el alcance innecesario suele dar mejores resultados que añadir más horas de código.',
          diagramCaption: 'Ajusta el avance de hitos verificados del ciclo actual.',
          controlLabel: 'Hitos completados',
          controlMin: 0,
          controlMax: 10,
          controlDefault: 7,
          controlUnit: '/10',
          threshold: 7,
          varName: 'hitosListos',
          passLabel: 'Iteración en ritmo saludable',
          failLabel: 'Recortar alcance o desbloquear',
          proTitle: 'Haz visibles los bloqueos el día que aparecen',
          proBody:
            'Comunicar un desvío a tiempo es una habilidad senior; ocultarlo hasta el día de la entrega destruye la confianza del equipo.',
          example: 'Objetivo de semana: 1 flujo completo de extremo a extremo en producción.',
        }),
      },
      {
        id: 'etapa-5-inteligencia-negocios',
        stageNumber: 5,
        orderInStage: 3,
        title: 'Inteligencia de Negocios (BI)',
        shortDescription:
          'Define KPIs accionables, conecta fuentes de datos limpias y evita métricas de vanidad.',
        area: 'Bases de Datos',
        durationMin: 24,
        levelLabel: 'Intermedio',
        tags: ['KPIs', 'BI', 'Decisiones'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'Un buen tablero responde una decisión, no exhibe 40 gráficas',
          everydayStory:
            'Contar "visitas totales acumuladas desde 2021" siempre sube y no te dice qué cambiar mañana. Medir cuántos usuarios completan su primera lección en la primera semana sí te dice si el producto funciona.',
          takeaway:
            'Cada indicador debe tener dueño, fórmula explícita y una acción clara cuando baja.',
          diagramCaption: 'Evalúa la tasa de retención semanal frente a la meta definida.',
          controlLabel: 'Retención semanal',
          controlMin: 0,
          controlMax: 100,
          controlDefault: 42,
          controlUnit: '%',
          threshold: 35,
          varName: 'retencionPct',
          passLabel: 'Por encima de la meta',
          failLabel: 'Investigar fricción en onboarding',
          proTitle: 'Documenta la definición única de cada métrica',
          proBody:
            'Si Finanzas y Producto calculan "usuario activo" con reglas distintas, cada reunión terminará discutiendo los números en lugar del negocio.',
          example: 'Usuario activo = completó >= 1 lección o reto en los últimos 7 días.',
        }),
      },
      {
        id: 'etapa-5-comunicacion-investigacion',
        stageNumber: 5,
        orderInStage: 4,
        title: 'Herramientas de Comunicación e Investigación',
        shortDescription:
          'Redacta RFCs, ADRs, reportes de bugs reproducibles y aprende a investigar documentación oficial.',
        area: 'Gestión y Calidad',
        durationMin: 18,
        levelLabel: 'Inicial',
        tags: ['ADRs', 'Documentación', 'Debugging'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'Un ADR es la bitácora que explica a tu yo del futuro por qué elegiste ese camino',
          everydayStory:
            'Seis meses después nadie recuerda por qué se eligió SQLite local en lugar de un servidor remoto. Un documento de una página (ADR) registra el contexto, las alternativas evaluadas y las consecuencias.',
          takeaway:
            'Escribir con claridad técnica multiplica el impacto de todo el equipo mucho más que picar código en silencio.',
          diagramCaption: 'Verifica cuántos elementos clave contiene un reporte de bug reproducible.',
          controlLabel: 'Elementos del reporte',
          controlMin: 1,
          controlMax: 4,
          controlDefault: 4,
          controlUnit: '/4',
          threshold: 3,
          varName: 'elementosReporte',
          passLabel: 'Bug reproducible al primer intento',
          failLabel: 'Faltan pasos o resultado esperado',
          proTitle: 'La estructura de 4 líneas para reportar cualquier fallo',
          proBody:
            'Incluye siempre: 1) Entorno, 2) Pasos exactos, 3) Qué esperabas que pasara, 4) Qué pasó realmente (con mensaje de error literal).',
          example: 'ADR-001: Almacenamiento local opcional (.db) para privacidad total.',
        }),
      },
      {
        id: 'etapa-5-gestion-innovacion',
        stageNumber: 5,
        orderInStage: 5,
        title: 'Gestión de la Innovación',
        shortDescription:
          'Valida hipótesis con prototipos baratos, aprende de usuarios reales y evita enamorarte de la solución.',
        area: 'Gestión y Calidad',
        durationMin: 20,
        levelLabel: 'Intermedio',
        tags: ['Prototipos', 'Hipótesis', 'Producto'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'Innovar es reducir incertidumbre antes de invertir meses',
          everydayStory:
            'Antes de construir una fábrica entera, preparas diez muestras y observas si la gente las usa de verdad. En software, un prototipo interactivo en dos días te enseña más que cincuenta páginas de diapositivas.',
          takeaway:
            'Enamórate del problema del usuario, no de tu primera idea técnica.',
          diagramCaption: 'Evalúa cuántas entrevistas reales respaldan la hipótesis actual.',
          controlLabel: 'Pruebas con usuarios reales',
          controlMin: 0,
          controlMax: 15,
          controlDefault: 6,
          controlUnit: 'ses.',
          threshold: 5,
          varName: 'pruebasUsuario',
          passLabel: 'Evidencia sólida para iterar',
          failLabel: 'Validar con más usuarios antes de construir',
          proTitle: 'Observa qué hace el usuario, no solo qué dice',
          proBody:
            'La gente suele ser amable en encuestas. Pídele completar una tarea real frente a la pantalla y anota exactamente dónde duda.',
          example: 'Hipótesis -> Prototipo en 48h -> 5 pruebas -> Decisión.',
        }),
      },
      {
        id: 'etapa-5-proyecto-integrador',
        stageNumber: 5,
        orderInStage: 6,
        title: 'Proyecto Final Integrador (De 0 a Producción)',
        shortDescription:
          'Integra diseño, base de datos, API, interfaz, pruebas, Docker y despliegue documentado en un proyecto real.',
        area: 'Web',
        durationMin: 45,
        levelLabel: 'Avanzado',
        tags: ['Full-Stack', 'Docker', 'Producción'],
        hasFullInteractiveLesson: false,
        lesson: createTailoredLesson({
          analogyTitle: 'De piezas sueltas a un sistema vivo listo para usuarios reales',
          everydayStory:
            'Igual que un taller reúne chasis, motor, frenos y pruebas en pista antes de entregar un vehículo, el proyecto integrador conecta tus 5 etapas: modelo de datos, lógica limpia, API segura, frontend claro, tests y despliegue reproducible.',
          takeaway:
            'Un proyecto pequeño, terminado, probado y bien documentado vale diez veces más que una app gigante a medio hacer.',
          diagramCaption: 'Comprueba cuántas puertas de lanzamiento de tu proyecto final están completadas.',
          controlLabel: 'Puertas de producción listas',
          controlMin: 0,
          controlMax: 6,
          controlDefault: 6,
          controlUnit: '/6',
          threshold: 6,
          varName: 'puertasListas',
          passLabel: 'Listo para publicar en producción',
          failLabel: 'Completa pruebas, backup o docs',
          proTitle: 'Checklist mínimo antes de tu primer despliegue real',
          proBody:
            '1) Variables sensibles fuera de Git, 2) Migraciones y backups probados, 3) Logs legibles sin datos privados, 4) README con pasos exactos para levantar el proyecto en 2 minutos.',
          example: 'docker compose up --build && npm test',
        }),
      },
    ],
  },
];

export const CURRICULUM_STAGES: CurriculumStage[] = RAW_CURRICULUM_STAGES.map(
  (stage) => ({
    number: stage.number,
    title: stage.title,
    subtitle: stage.subtitle,
    modules: stage.modules.map((raw): CurriculumModule => {
      const { lesson, lessons, ...rest } = raw;
      const normalizedLessons: LessonUnit[] =
        lessons && lessons.length > 0
          ? lessons
          : [
              {
                id: `${raw.id}-l1`,
                order: 1,
                title: raw.title,
                shortSummary: raw.shortDescription,
                durationMin: raw.durationMin,
                content: lesson!,
              },
            ];
      return {
        ...rest,
        lessons: normalizedLessons,
      };
    }),
  })
);

export const ALL_MODULES: CurriculumModule[] = CURRICULUM_STAGES.flatMap(
  (stage) => stage.modules
);

export const ALL_LESSONS: Array<{
  module: CurriculumModule;
  lesson: LessonUnit;
}> = ALL_MODULES.flatMap((module) =>
  module.lessons.map((lesson) => ({ module, lesson }))
);

export const CURRICULUM_AREAS: CurriculumArea[] = [
  'Todos',
  'Código',
  'Bases de Datos',
  'Web',
  'Infraestructura',
  'Gestión y Calidad',
];

export function findModuleById(id: string): CurriculumModule | undefined {
  return ALL_MODULES.find((m) => m.id === id);
}

export function findLessonLocation(lessonOrModuleId: string): {
  module: CurriculumModule;
  lesson: LessonUnit;
} | null {
  for (const mod of ALL_MODULES) {
    const found = mod.lessons.find((l) => l.id === lessonOrModuleId);
    if (found) {
      return { module: mod, lesson: found };
    }
    if (mod.id === lessonOrModuleId && mod.lessons[0]) {
      return { module: mod, lesson: mod.lessons[0] };
    }
  }
  return null;
}

export function getModuleCompletion(
  mod: CurriculumModule,
  completedIds: Set<string>
): { completed: number; total: number } {
  const total = mod.lessons.length;
  const completed = mod.lessons.filter(
    (l) => completedIds.has(l.id) || (total === 1 && completedIds.has(mod.id))
  ).length;
  return { completed, total };
}
````

## `src/components/HomeView.tsx`

````tsx
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Database,
  FlaskConical,
  Play,
} from 'lucide-react';
import { HOME_DEMO_SCENARIOS } from '../data/atlasData';
import {
  ALL_LESSONS,
  ALL_MODULES,
  CURRICULUM_STAGES,
  findLessonLocation,
  getModuleCompletion,
} from '../data/curriculum';
import { KoraBaseDbState, NavSection } from '../types/atlas';
import { SoundKind } from '../lib/sound';

interface HomeViewProps {
  dbState: KoraBaseDbState | null;
  completedLessonIds: Set<string>;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  onNavigate: (section: NavSection, subTab?: string) => void;
  onOpenDbModal: () => void;
  playSound: (kind: SoundKind) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  dbState,
  completedLessonIds,
  onOpenModule,
  onNavigate,
  onOpenDbModal,
  playSound,
}) => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = HOME_DEMO_SCENARIOS[scenarioIdx];

  const [demoInput, setDemoInput] = useState<number>(scenario.defaultInput);
  const [demoToggle, setDemoToggle] = useState<boolean>(scenario.defaultToggle);
  const [demoLang, setDemoLang] = useState<'python' | 'javascript'>('python');

  const handleSelectScenario = (idx: number) => {
    playSound('click');
    const next = HOME_DEMO_SCENARIOS[idx];
    setScenarioIdx(idx);
    setDemoInput(next.defaultInput);
    setDemoToggle(next.defaultToggle);
  };

  const evaluated = useMemo(
    () => scenario.evaluate(demoInput, demoToggle),
    [scenario, demoInput, demoToggle]
  );

  // Determine resume target ONLY when .db is active
  const resumeInfo = useMemo(() => {
    if (!dbState) return null;
    const sorted = [...dbState.lecciones_completadas].sort(
      (a, b) => new Date(b.ultima_visita).getTime() - new Date(a.ultima_visita).getTime()
    );
    const latest = sorted[0];
    const loc = latest ? findLessonLocation(latest.leccion_id) : null;
    const targetModule = loc?.module || ALL_MODULES[0];
    const targetLesson = loc?.lesson || targetModule.lessons[0];
    const completedCount = dbState.lecciones_completadas.filter((l) => l.completada).length;
    return {
      module: targetModule,
      lesson: targetLesson,
      step: latest?.paso_actual || 1,
      completedCount,
      totalCount: ALL_LESSONS.length,
      challengesCount: dbState.retos_resueltos.length,
    };
  }, [dbState]);

  const stage1 = CURRICULUM_STAGES[0];

  return (
    <div className="space-y-8 pb-16">
      {/* Asymmetric Editorial Bento Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Hero editorial block (5 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-7 sm:p-8 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between"
        >
          <div>
            <div className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8]">
              Gratuita · Offline-first · 5 etapas de 0 a producción
            </div>

            <h1 className="mt-3 text-3xl sm:text-[34px] leading-[1.12] font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              Aprende ingeniería de software pensando primero en la lógica
            </h1>

            <p className="mt-4 text-[15px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
              De pseudocódigo en español a Python, JavaScript, SQL, infraestructura y producto real. Sin cuentas, sin nube obligatoria y a tu ritmo.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            {/* Single Primary CTA */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  onOpenModule('etapa-1-logica-pseudocodigo', 'm11-l1-algoritmo-eps', 1);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                Empezar Etapa 1
                <ArrowRight className="w-4 h-4" />
              </button>

              {!dbState && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    onOpenDbModal();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors whitespace-nowrap"
                >
                  <Database className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
                  Activar progreso local (.db)
                </button>
              )}
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#475569] dark:text-[#94A3B8]">
              <span>21 módulos troncales</span>
              <span aria-hidden="true">·</span>
              <span>4 pasos por lección</span>
              <span aria-hidden="true">·</span>
              <span>Cero servidores</span>
            </div>
          </div>
        </motion.div>

        {/* Live Interactive Demo Focal Anchor (7 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.04 }}
          className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  Demo en vivo: de tu lógica a código real
                </h2>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
                  Cambia los datos y observa cómo la misma regla se traduce sin fricción.
                </p>
              </div>

              {/* Scenario switcher */}
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F5F7FB] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                {HOME_DEMO_SCENARIOS.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectScenario(idx)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      scenarioIdx === idx
                        ? 'bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-[#F1F5F9] shadow-xs font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F5F7FB] dark:bg-[#0B1120]/70 border border-[#E2E8F0] dark:border-[#1E293B] px-4 py-2.5 mb-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                  {scenario.inputLabel}:
                </span>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setDemoInput((v) => Math.max(scenario.inputMin, v - scenario.inputStep));
                    }}
                    aria-label="Disminuir valor"
                    className="w-7 h-7 rounded-md border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] font-mono text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    −
                  </button>
                  <span className="min-w-[44px] text-center font-mono text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                    {scenario.inputUnit === '$'
                      ? `$${demoInput}`
                      : `${demoInput}${scenario.inputUnit ? ` ${scenario.inputUnit}` : ''}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setDemoInput((v) => Math.min(scenario.inputMax, v + scenario.inputStep));
                    }}
                    aria-label="Aumentar valor"
                    className="w-7 h-7 rounded-md border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] font-mono text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={demoToggle}
                onClick={() => {
                  playSound('toggle');
                  setDemoToggle((v) => !v);
                }}
                className={`px-3 py-1 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                  demoToggle
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#0284C7] dark:text-[#38BDF8]'
                    : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                {scenario.toggleLabel}: {demoToggle ? 'Sí' : 'No'}
              </button>
            </div>

            {/* 1. Pseudocode -> 2. Real Code */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Left: Pseudocode */}
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/80 dark:bg-[#0B1120] p-3.5">
                <div className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8] mb-2">
                  1. Tu lógica en pseudocódigo
                </div>
                <div className="font-mono text-[12px] leading-5 space-y-0.5 overflow-x-auto">
                  {evaluated.pseudocode.map((row, i) => (
                    <div
                      key={i}
                      className={`px-2 py-0.5 rounded whitespace-pre transition-colors ${
                        row.active
                          ? 'bg-[#38BDF8]/15 text-[#0F172A] dark:text-[#F1F5F9]'
                          : 'text-[#94A3B8] dark:text-[#475569]'
                      }`}
                    >
                      {row.line}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Python / JS */}
              <div className="rounded-xl border border-[#1E293B] bg-[#0B1120] p-3.5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-semibold text-[#38BDF8]">
                    2. Código real
                  </span>
                  <div className="inline-flex items-center gap-1">
                    {(['python', 'javascript'] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => {
                          playSound('toggle');
                          setDemoLang(lang);
                        }}
                        className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors ${
                          demoLang === lang
                            ? 'bg-[#38BDF8] text-[#0B1120] font-semibold'
                            : 'text-[#94A3B8] hover:text-white'
                        }`}
                      >
                        {lang === 'python' ? 'Python' : 'JS'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="font-mono text-[12px] leading-5 space-y-0.5 overflow-x-auto">
                  {(demoLang === 'python' ? evaluated.python : evaluated.javascript).map(
                    (row, i) => (
                      <div
                        key={i}
                        className={`px-2 py-0.5 rounded whitespace-pre transition-colors ${
                          row.active
                            ? 'bg-[#38BDF8]/18 text-[#F1F5F9]'
                            : 'text-[#64748B]'
                        }`}
                      >
                        {row.line}
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Instant evaluated result bar */}
          <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono">
              <Play className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399]" />
              <span
                className={
                  evaluated.resultTone === 'ok'
                    ? 'text-[#059669] dark:text-[#34D399] font-semibold'
                    : evaluated.resultTone === 'warn'
                      ? 'text-[#BE123C] dark:text-[#FB7185] font-semibold'
                      : 'text-[#0F172A] dark:text-[#F1F5F9] font-medium'
                }
              >
                {evaluated.resultLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound('step');
                onOpenModule('etapa-1-logica-pseudocodigo', 'm11-l4-condicionales-si-sino', 2);
              }}
              className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
            >
              Abrir lección completa →
            </button>
          </div>
        </motion.div>
      </section>

      {/* Block "Continuar donde lo dejaste" — STRICTLY visible ONLY when .db is active */}
      {resumeInfo && (
        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-[#38BDF8]/40 bg-white dark:bg-[#111A2E] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#0284C7] dark:text-[#38BDF8]">
                <Database className="w-3.5 h-3.5" />
                <span>Continuar donde lo dejaste · {dbState?.archivo_nombre}</span>
              </div>
              <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {resumeInfo.module.stageNumber}.{resumeInfo.module.orderInStage}{' '}
                {resumeInfo.module.lessons.length > 1
                  ? `${resumeInfo.lesson.order}. ${resumeInfo.lesson.title}`
                  : resumeInfo.module.title}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#475569] dark:text-[#94A3B8] tabular-nums">
                <span>Paso {resumeInfo.step} de 4</span>
                <span aria-hidden="true">·</span>
                <span>
                  {resumeInfo.completedCount}/{resumeInfo.totalCount} lecciones completadas
                </span>
                <span aria-hidden="true">·</span>
                <span>{resumeInfo.challengesCount} micro-retos resueltos</span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  onOpenModule(resumeInfo.module.id, resumeInfo.lesson.id, resumeInfo.step);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#38BDF8] text-[#0B1120] text-xs font-semibold hover:bg-[#38BDF8]/90 transition-colors whitespace-nowrap"
              >
                Reanudar Paso {resumeInfo.step}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.section>
      )}

      {/* Asymmetric Lower Bento: Stage 1 Curriculum + Practice & Atlas spotlights */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Stage 1 direct entry (8 cols) */}
        <div className="lg:col-span-8 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
            <div>
              <div className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                Etapa 1 · Punto de partida
              </div>
              <h2 className="mt-1 text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {stage1.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onNavigate('ruta');
              }}
              className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
            >
              Ver las 5 etapas →
            </button>
          </div>

          <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
            {stage1.modules.map((mod) => {
              const { completed, total } = getModuleCompletion(mod, completedLessonIds);
              const done = completed >= total && total > 0;
              const lessonLabel =
                total === 1 ? `${completed}/1 lección` : `${completed}/${total} lecciones`;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    playSound('step');
                    onOpenModule(mod.id, mod.lessons[0]?.id, 1);
                  }}
                  className="w-full text-left py-4 first:pt-1 last:pb-1 flex items-start justify-between gap-4 group"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#475569] dark:text-[#94A3B8] tabular-nums">
                        1.{mod.orderInStage}
                      </span>
                      <span className="text-[15px] font-semibold text-[#0F172A] dark:text-[#F1F5F9] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors">
                        {mod.title}
                      </span>
                      {done && (
                        <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0" />
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8] line-clamp-2">
                      {mod.shortDescription}
                    </p>
                    <div className="mt-1.5 text-[11px] text-[#475569] dark:text-[#94A3B8] tabular-nums">
                      {mod.tags.slice(0, 2).join(' · ')} · {lessonLabel} · {mod.durationMin} min
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#475569] dark:text-[#94A3B8] group-hover:text-[#38BDF8] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Side asymmetric column (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onNavigate('practicar', 'laboratorios');
            }}
            className="flex-1 text-left rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 hover:border-[#C084FC] transition-colors flex flex-col justify-between group"
          >
            <div>
              <FlaskConical className="w-5 h-5 text-[#9333EA] dark:text-[#C084FC] mb-3" />
              <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Laboratorios interactivos
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                Experimenta en vivo con Memoria RAM, consultas SQL filtrables y peticiones HTTP REST.
              </p>
            </div>
            <div className="mt-4 text-xs font-medium text-[#9333EA] dark:text-[#C084FC] flex items-center gap-1">
              Abrir laboratorios <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('click');
              onNavigate('atlas', 'enciclopedia');
            }}
            className="flex-1 text-left rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 hover:border-[#38BDF8] transition-colors flex flex-col justify-between group"
          >
            <div>
              <BookOpen className="w-5 h-5 text-[#0284C7] dark:text-[#38BDF8] mb-3" />
              <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Atlas con analogías
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                Enciclopedia sin jerga, guía rápida de comandos, setup de PC paso a paso y lenguajes.
              </p>
            </div>
            <div className="mt-4 text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] flex items-center gap-1">
              Consultar el Atlas <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
````

## `src/components/RouteView.tsx`

````tsx
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  ALL_MODULES,
  CURRICULUM_AREAS,
  CURRICULUM_STAGES,
  getModuleCompletion,
} from '../data/curriculum';
import { CurriculumArea, KoraBaseDbState } from '../types/atlas';
import { SoundKind } from '../lib/sound';

interface RouteViewProps {
  dbState: KoraBaseDbState | null;
  completedLessonIds: Set<string>;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  playSound: (kind: SoundKind) => void;
}

export const RouteView: React.FC<RouteViewProps> = ({
  dbState,
  completedLessonIds,
  onOpenModule,
  playSound,
}) => {
  const [viewMode, setViewMode] = useState<'guiado' | 'explorar'>('guiado');
  const [selectedArea, setSelectedArea] = useState<CurriculumArea>('Todos');

  const filteredModules = useMemo(() => {
    if (selectedArea === 'Todos') return ALL_MODULES;
    return ALL_MODULES.filter((m) => m.area === selectedArea);
  }, [selectedArea]);

  return (
    <div className="space-y-7 pb-16">
      {/* Header + Double View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-[560px]">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            Ruta de aprendizaje
          </h1>
          <p className="mt-1.5 text-sm text-[#475569] dark:text-[#94A3B8]">
            Cinco etapas progresivas desde tu primera condición en español hasta desplegar un sistema completo en producción.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Modo de vista de la ruta"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#1E293B] self-start sm:self-auto"
        >
          <button
            role="tab"
            aria-selected={viewMode === 'guiado'}
            type="button"
            onClick={() => {
              playSound('toggle');
              setViewMode('guiado');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              viewMode === 'guiado'
                ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            Camino guiado
          </button>
          <button
            role="tab"
            aria-selected={viewMode === 'explorar'}
            type="button"
            onClick={() => {
              playSound('toggle');
              setViewMode('explorar');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              viewMode === 'explorar'
                ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            Explorar todo
          </button>
        </div>
      </div>

      {/* View 1: Camino Guiado (5-stage vertical progression) */}
      {viewMode === 'guiado' && (
        <div className="space-y-8">
          {CURRICULUM_STAGES.map((stage) => {
            const stageLessonsTotal = stage.modules.reduce(
              (acc, m) => acc + m.lessons.length,
              0
            );
            const stageLessonsDone = stage.modules.reduce(
              (acc, m) => acc + getModuleCompletion(m, completedLessonIds).completed,
              0
            );
            const progressPct = Math.round(
              (stageLessonsDone / Math.max(1, stageLessonsTotal)) * 100
            );

            // Stage 1 uses 3 balanced columns on large screens so 1.3 never leaves an empty slot
            const gridColsClass =
              stage.number === 1
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-1 md:grid-cols-2';

            return (
              <motion.section
                key={stage.number}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16 }}
                className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 border-b border-[#E2E8F0] dark:border-[#1E293B]">
                  <div>
                    <div className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8]">
                      Etapa {stage.number} de 5
                    </div>
                    <h2 className="mt-1 text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      {stage.title}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
                      {stage.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono text-[#475569] dark:text-[#94A3B8] tabular-nums">
                      {stageLessonsDone}/{stageLessonsTotal} lecciones
                    </span>
                    <div className="w-20 h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
                      <div
                        className="h-full bg-[#38BDF8] transition-all"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Module grid */}
                <div className={`mt-4 grid ${gridColsClass} gap-3.5`}>
                  {stage.modules.map((mod) => {
                    const { completed, total } = getModuleCompletion(
                      mod,
                      completedLessonIds
                    );
                    const isDone = completed >= total && total > 0;
                    const modPct = Math.round((completed / Math.max(1, total)) * 100);
                    const lessonLabel =
                      total === 1
                        ? `${completed}/1 lección`
                        : `${completed}/${total} lecciones`;

                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => {
                          playSound('step');
                          onOpenModule(mod.id, mod.lessons[0]?.id, 1);
                        }}
                        className="text-left rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/55 dark:bg-[#0B1120]/50 p-4 hover:border-[#38BDF8] hover:bg-white dark:hover:bg-[#111A2E] transition-all flex flex-col justify-between gap-3.5 group"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-baseline gap-2">
                              <span className="font-mono text-xs font-medium text-[#475569] dark:text-[#94A3B8] tabular-nums">
                                {stage.number}.{mod.orderInStage}
                              </span>
                              <h3 className="text-[15px] font-semibold text-[#0F172A] dark:text-[#F1F5F9] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors">
                                {mod.title}
                              </h3>
                            </div>
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" />
                            ) : (
                              <ArrowRight className="w-4 h-4 text-[#475569] dark:text-[#94A3B8] opacity-70 group-hover:opacity-100 group-hover:text-[#38BDF8] group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
                            )}
                          </div>

                          <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8] line-clamp-2">
                            {mod.shortDescription}
                          </p>
                        </div>

                        <div className="space-y-2">
                          {/* Subtle module progress bar when multi-lesson or started */}
                          {(total > 1 || completed > 0) && (
                            <div className="h-1 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
                              <div
                                className={`h-full transition-all ${
                                  isDone ? 'bg-[#34D399]' : 'bg-[#38BDF8]'
                                }`}
                                style={{ width: `${modPct}%` }}
                              />
                            </div>
                          )}

                          {/* Crisp #475569 unboxed metadata */}
                          <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] flex items-center justify-between gap-2">
                            <span className="truncate">
                              {mod.area} · {mod.tags.slice(0, 2).join(' · ')}
                            </span>
                            <span
                              className={`font-mono tabular-nums shrink-0 ${
                                isDone
                                  ? 'text-[#059669] dark:text-[#34D399] font-medium'
                                  : 'text-[#475569] dark:text-[#94A3B8]'
                              }`}
                            >
                              {lessonLabel}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.section>
            );
          })}
        </div>
      )}

      {/* View 2: Explorar todo (filterable by area) */}
      {viewMode === 'explorar' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {CURRICULUM_AREAS.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setSelectedArea(area);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    selectedArea === area
                      ? 'border-[#0F172A] bg-[#0F172A] text-white dark:border-[#38BDF8] dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                      : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8] hover:border-[#38BDF8]'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
            <span className="text-xs text-[#475569] dark:text-[#94A3B8] tabular-nums">
              {filteredModules.length} módulos disponibles
              {dbState ? ' · progreso .db activo' : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredModules.map((mod) => {
              const { completed, total } = getModuleCompletion(
                mod,
                completedLessonIds
              );
              const isDone = completed >= total && total > 0;
              const lessonLabel =
                total === 1
                  ? `${completed}/1 lección`
                  : `${completed}/${total} lecciones`;

              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    playSound('step');
                    onOpenModule(mod.id, mod.lessons[0]?.id, 1);
                  }}
                  className="text-left rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5 hover:border-[#38BDF8] transition-all flex flex-col justify-between gap-4 group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#475569] dark:text-[#94A3B8]">
                      <span>
                        Etapa {mod.stageNumber} · {mod.area}
                      </span>
                      <span
                        className={`font-mono tabular-nums ${
                          isDone
                            ? 'text-[#059669] dark:text-[#34D399] font-medium'
                            : 'text-[#475569] dark:text-[#94A3B8]'
                        }`}
                      >
                        {lessonLabel}
                      </span>
                    </div>

                    <h3 className="mt-2 text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors">
                      {mod.stageNumber}.{mod.orderInStage} {mod.title}
                    </h3>

                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8] line-clamp-2">
                      {mod.shortDescription}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-[11px] text-[#475569] dark:text-[#94A3B8]">
                    <span className="truncate">{mod.tags.slice(0, 3).join(' · ')}</span>
                    <span className="font-mono tabular-nums shrink-0">
                      {mod.durationMin} min
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
````

## `src/components/PracticeView.tsx`

````tsx
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Globe,
  RotateCcw,
  Send,
} from 'lucide-react';
import { ALL_MODULES } from '../data/curriculum';
import { SRS_CARDS } from '../data/atlasData';
import { KoraBaseDbState } from '../types/atlas';
import { SoundKind } from '../lib/sound';

export type PracticeTab = 'retos' | 'laboratorios' | 'srs';

interface PracticeViewProps {
  activeTab: PracticeTab;
  onTabChange: (tab: PracticeTab) => void;
  dbState: KoraBaseDbState | null;
  onOpenModuleChallenge: (moduleId: string) => void;
  onRecordSrsReview: (cardId: string, rating: 'again' | 'good' | 'easy') => void;
  playSound: (kind: SoundKind) => void;
}

const SAMPLE_ORDERS = [
  { id: 101, cliente: 'Sofía M.', ciudad: 'Madrid', total: 84, pagado: true },
  { id: 102, cliente: 'Diego R.', ciudad: 'Bogotá', total: 32, pagado: true },
  { id: 103, cliente: 'Lucía V.', ciudad: 'CDMX', total: 145, pagado: false },
  { id: 104, cliente: 'Mateo P.', ciudad: 'Lima', total: 64, pagado: true },
  { id: 105, cliente: 'Valeria T.', ciudad: 'Madrid', total: 19, pagado: false },
];

export const PracticeView: React.FC<PracticeViewProps> = ({
  activeTab,
  onTabChange,
  dbState,
  onOpenModuleChallenge,
  onRecordSrsReview,
  playSound,
}) => {
  // Interactive Lab Selector
  const [activeLab, setActiveLab] = useState<'memoria' | 'sql' | 'http'>('memoria');

  // Lab 1: Memory Visualizer state
  const [ramSlots, setRamSlots] = useState<
    Array<{ addr: string; name: string; type: string; value: string }>
  >([
    { addr: '0x1A0', name: 'usuario', type: 'Texto', value: '"Elena"' },
    { addr: '0x1A4', name: 'puntos', type: 'Entero', value: '120' },
    { addr: '0x1A8', name: 'activo', type: 'Booleano', value: 'VERDADERO' },
  ]);
  const [newVarName, setNewVarName] = useState('descuento');
  const [newVarValue, setNewVarValue] = useState('15');
  const [ramLog, setRamLog] = useState<string[]>([
    'Memoria inicializada con 3 variables.',
  ]);

  const handleAssignRam = () => {
    const cleanName = newVarName.trim().replace(/\s+/g, '_');
    if (!cleanName) return;
    const raw = newVarValue.trim();
    const detectedType =
      raw === 'true' || raw === 'false' || raw === 'VERDADERO' || raw === 'FALSO'
        ? 'Booleano'
        : raw !== '' && !Number.isNaN(Number(raw))
          ? 'Número'
          : 'Texto';
    const displayVal = detectedType === 'Texto' ? `"${raw.replace(/^"|"$/g, '')}"` : raw;

    setRamSlots((prev) => {
      const exists = prev.findIndex((s) => s.name === cleanName);
      if (exists >= 0) {
        const copy = [...prev];
        copy[exists] = { ...copy[exists], type: detectedType, value: displayVal };
        return copy;
      }
      const nextAddr = `0x${(0x1a0 + prev.length * 4).toString(16).toUpperCase()}`;
      return [...prev, { addr: nextAddr, name: cleanName, type: detectedType, value: displayVal }];
    });
    setRamLog((prev) => [
      `${cleanName} = ${displayVal} (${detectedType})`,
      ...prev.slice(0, 4),
    ]);
    playSound('step');
  };

  // Lab 2: Live SQL Builder state
  const [sqlMinTotal, setSqlMinTotal] = useState<number>(30);
  const [sqlOnlyPaid, setSqlOnlyPaid] = useState<boolean>(true);
  const [sqlOrder, setSqlOrder] = useState<'DESC' | 'ASC'>('DESC');

  const sqlRows = useMemo(() => {
    return SAMPLE_ORDERS.filter(
      (o) => o.total >= sqlMinTotal && (!sqlOnlyPaid || o.pagado)
    ).sort((a, b) => (sqlOrder === 'DESC' ? b.total - a.total : a.total - b.total));
  }, [sqlMinTotal, sqlOnlyPaid, sqlOrder]);

  const generatedSql = `SELECT id, cliente, ciudad, total\nFROM pedidos\nWHERE total >= ${sqlMinTotal}${
    sqlOnlyPaid ? ' AND pagado = 1' : ''
  }\nORDER BY total ${sqlOrder};`;

  // Lab 3: HTTP REST Simulator state
  const [httpMethod, setHttpMethod] = useState<'GET' | 'POST' | 'DELETE'>('GET');
  const [httpEndpoint, setHttpEndpoint] = useState('/api/lecciones');
  const [httpResponse, setHttpResponse] = useState<{
    status: number;
    statusText: string;
    latencyMs: number;
    body: string;
  } | null>(null);

  const handleSendHttp = () => {
    playSound('step');
    if (httpEndpoint === '/api/inexistente') {
      setHttpResponse({
        status: 404,
        statusText: 'Not Found',
        latencyMs: 14,
        body: JSON.stringify(
          { error: 'Recurso no encontrado', ruta: httpEndpoint },
          null,
          2
        ),
      });
      return;
    }
    if (httpMethod === 'POST') {
      setHttpResponse({
        status: 201,
        statusText: 'Created',
        latencyMs: 28,
        body: JSON.stringify(
          {
            mensaje: 'Registro creado localmente',
            recurso: httpEndpoint,
            id: 22,
          },
          null,
          2
        ),
      });
      return;
    }
    if (httpMethod === 'DELETE') {
      setHttpResponse({
        status: 200,
        statusText: 'OK',
        latencyMs: 19,
        body: JSON.stringify(
          { eliminado: true, recurso: httpEndpoint },
          null,
          2
        ),
      });
      return;
    }
    setHttpResponse({
      status: 200,
      statusText: 'OK',
      latencyMs: 11,
      body: JSON.stringify(
        {
          total: 3,
          etapa: 1,
          datos: [
            { id: '1.1', titulo: 'Lógica y Pseudocódigo' },
            { id: '1.2', titulo: 'Fundamentos de Programación' },
            { id: '1.3', titulo: 'SQL básico' },
          ],
        },
        null,
        2
      ),
    });
  };

  // Tab 3: SRS State
  const [srsIdx, setSrsIdx] = useState(0);
  const [srsFlipped, setSrsFlipped] = useState(false);
  const [srsSessionCount, setSrsSessionCount] = useState(0);

  const currentSrsCard = SRS_CARDS[srsIdx % SRS_CARDS.length];

  const handleRateSrs = (rating: 'again' | 'good' | 'easy') => {
    onRecordSrsReview(currentSrsCard.id, rating);
    playSound(rating === 'again' ? 'click' : 'success');
    setSrsSessionCount((c) => c + 1);
    setSrsFlipped(false);
    setSrsIdx((i) => (i + 1) % SRS_CARDS.length);
  };

  const solvedByModule = useMemo(() => {
    const counts = new Map<string, number>();
    if (!dbState) return counts;
    for (const mod of ALL_MODULES) {
      const lessonIds = new Set(mod.lessons.map((l) => l.id));
      const matched = dbState.retos_resueltos.filter(
        (r) => r.reto_id === mod.id || lessonIds.has(r.reto_id)
      ).length;
      if (matched > 0) {
        counts.set(mod.id, matched);
      }
    }
    return counts;
  }, [dbState]);

  return (
    <div className="space-y-7 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-[540px]">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            Practicar
          </h1>
          <p className="mt-1.5 text-sm text-[#475569] dark:text-[#94A3B8]">
            Afianza conceptos resolviendo retos por niveles, probando laboratorios sin riesgo y repasando tarjetas espaciadas.
          </p>
        </div>

        {/* 3 Tabs */}
        <div
          role="tablist"
          aria-label="Secciones de práctica"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#1E293B] self-start sm:self-auto overflow-x-auto max-w-full"
        >
          {[
            { id: 'retos' as const, label: 'Retos graduales' },
            { id: 'laboratorios' as const, label: 'Laboratorios interactivos' },
            { id: 'srs' as const, label: 'Repaso rápido (SRS)' },
          ].map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={activeTab === t.id}
              type="button"
              onClick={() => {
                playSound('toggle');
                onTabChange(t.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === t.id
                  ? 'bg-[#0F172A] text-white dark:bg-[#C084FC] dark:text-[#0B1120] font-semibold'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Retos graduales */}
      {activeTab === 'retos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_MODULES.slice(0, 9).map((mod) => {
            const solvedCount = solvedByModule.get(mod.id) || 0;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  playSound('step');
                  onOpenModuleChallenge(mod.id);
                }}
                className="text-left rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5 hover:border-[#C084FC] transition-all flex flex-col justify-between gap-4 group"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#475569] dark:text-[#94A3B8]">
                    <span>
                      Etapa {mod.stageNumber} · {mod.area}
                    </span>
                    <span className="font-mono text-[#9333EA] dark:text-[#C084FC] tabular-nums">
                      3 micro-niveles
                    </span>
                  </div>
                  <h2 className="mt-2 text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] group-hover:text-[#9333EA] dark:group-hover:text-[#C084FC] transition-colors">
                    Reto: {mod.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8] line-clamp-2">
                    1. Completar sintaxis · 2. Detectar bug lógico · 3. Resolver desde cero con pistas.
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs">
                  <span className="text-[#475569] dark:text-[#94A3B8] tabular-nums">
                    {solvedCount > 0 ? (
                      <span className="inline-flex items-center gap-1 text-[#059669] dark:text-[#34D399] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {solvedCount}/3 niveles
                      </span>
                    ) : (
                      `Nivel ${mod.levelLabel}`
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#9333EA] dark:text-[#C084FC]">
                    Abrir reto <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Tab 2: Laboratorios interactivos */}
      {activeTab === 'laboratorios' && (
        <div className="space-y-5">
          {/* Lab picker */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'memoria' as const, label: 'Inspector de Memoria RAM', icon: Cpu },
              { id: 'sql' as const, label: 'Laboratorio SQL en vivo', icon: Database },
              { id: 'http' as const, label: 'Simulador HTTP & API', icon: Globe },
            ].map((lab) => {
              const Icon = lab.icon;
              return (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setActiveLab(lab.id);
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                    activeLab === lab.id
                      ? 'border-[#C084FC] bg-[#C084FC]/15 text-[#7E22CE] dark:text-[#C084FC] font-semibold'
                      : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {lab.label}
                </button>
              );
            })}
          </div>

          {/* Lab 1: Memory RAM */}
          {activeLab === 'memoria' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 space-y-4">
                <div>
                  <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    Asignar o reasignar variable
                  </h2>
                  <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                    Si usas un nombre existente, sobrescribes la misma dirección de memoria; si es nuevo, se reserva una nueva celda.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#475569] dark:text-[#94A3B8] mb-1">
                      Nombre de la variable
                    </label>
                    <input
                      type="text"
                      value={newVarName}
                      onChange={(e) => setNewVarName(e.target.value)}
                      className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB] dark:bg-[#0B1120] px-3 py-2 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#475569] dark:text-[#94A3B8] mb-1">
                      Valor (número, texto o true/false)
                    </label>
                    <input
                      type="text"
                      value={newVarValue}
                      onChange={(e) => setNewVarValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAssignRam();
                      }}
                      className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB] dark:bg-[#0B1120] px-3 py-2 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAssignRam}
                    className="w-full py-2.5 rounded-xl bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    Guardar en memoria
                  </button>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B]">
                  <div className="text-[11px] font-medium text-[#475569] dark:text-[#94A3B8] mb-1.5">
                    Historial de escritura
                  </div>
                  <ul className="space-y-1 font-mono text-[11px] text-[#475569] dark:text-[#94A3B8]">
                    {ramLog.map((entry, idx) => (
                      <li key={idx}>{entry}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    Mapa de celdas en RAM
                  </h2>
                  <span className="font-mono text-xs text-[#475569] dark:text-[#94A3B8] tabular-nums">
                    {ramSlots.length} direcciones ocupadas
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ramSlots.map((slot) => (
                    <motion.div
                      key={slot.addr}
                      layout
                      className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/80 dark:bg-[#0B1120]/70 p-4"
                    >
                      <div className="flex items-center justify-between font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                        <span>{slot.addr}</span>
                        <span>{slot.type}</span>
                      </div>
                      <div className="mt-2 font-mono text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        {slot.name}
                      </div>
                      <div className="mt-1 font-mono text-base font-bold text-[#0284C7] dark:text-[#38BDF8]">
                        {slot.value}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Lab 2: Live SQL */}
          {activeLab === 'sql' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 space-y-5">
                <div>
                  <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    Cláusulas SQL interactivas
                  </h2>
                  <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                    Ajusta filtros y orden para ver la consulta generada y el resultado inmediato.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[#475569] dark:text-[#94A3B8]">
                        Total mínimo (WHERE)
                      </span>
                      <span className="font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                        ${sqlMinTotal}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={150}
                      step={10}
                      value={sqlMinTotal}
                      onChange={(e) => setSqlMinTotal(Number(e.target.value))}
                      className="w-full accent-[#38BDF8]"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
                      Solo pedidos pagados
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('toggle');
                        setSqlOnlyPaid((v) => !v);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-mono border ${
                        sqlOnlyPaid
                          ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#0284C7] dark:text-[#38BDF8]'
                          : 'border-[#E2E8F0] dark:border-[#1E293B] text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      {sqlOnlyPaid ? 'pagado = 1' : 'Todos'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
                      Ordenar por total
                    </span>
                    <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] p-0.5">
                      {(['DESC', 'ASC'] as const).map((ord) => (
                        <button
                          key={ord}
                          type="button"
                          onClick={() => {
                            playSound('click');
                            setSqlOrder(ord);
                          }}
                          className={`px-2.5 py-1 rounded-md text-xs font-mono ${
                            sqlOrder === ord
                              ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120]'
                              : 'text-[#475569] dark:text-[#94A3B8]'
                          }`}
                        >
                          {ord}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <pre className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-xs leading-6 text-[#38BDF8] overflow-x-auto">
                  {generatedSql}
                </pre>
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    Resultado: tabla pedidos
                  </h2>
                  <span className="font-mono text-xs text-[#059669] dark:text-[#34D399] tabular-nums">
                    {sqlRows.length} fila(s)
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] dark:border-[#1E293B] text-[#475569] dark:text-[#94A3B8]">
                        <th className="py-2.5 pr-4 font-mono font-medium">id</th>
                        <th className="py-2.5 pr-4 font-medium">cliente</th>
                        <th className="py-2.5 pr-4 font-medium">ciudad</th>
                        <th className="py-2.5 pr-4 font-mono font-medium">total</th>
                        <th className="py-2.5 font-medium">estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                      {sqlRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-8 text-center text-[#475569] dark:text-[#94A3B8]"
                          >
                            Ningún pedido cumple esa condición WHERE.
                          </td>
                        </tr>
                      ) : (
                        sqlRows.map((row) => (
                          <tr key={row.id}>
                            <td className="py-3 pr-4 font-mono tabular-nums text-[#475569] dark:text-[#94A3B8]">
                              {row.id}
                            </td>
                            <td className="py-3 pr-4 font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                              {row.cliente}
                            </td>
                            <td className="py-3 pr-4 text-[#475569] dark:text-[#94A3B8]">
                              {row.ciudad}
                            </td>
                            <td className="py-3 pr-4 font-mono font-semibold tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
                              ${row.total}
                            </td>
                            <td className="py-3 text-[#475569] dark:text-[#94A3B8]">
                              {row.pagado ? 'Pagado' : 'Pendiente'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Lab 3: HTTP Simulator */}
          {activeLab === 'http' && (
            <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 space-y-5">
              <div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  Simulador de peticiones HTTP REST
                </h2>
                <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                  Combina un verbo HTTP con un endpoint y observa el código de estado y la respuesta JSON.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="inline-flex rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] p-1 bg-[#F5F7FB] dark:bg-[#0B1120]">
                  {(['GET', 'POST', 'DELETE'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setHttpMethod(m);
                      }}
                      className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold ${
                        httpMethod === m
                          ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120]'
                          : 'text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <select
                  value={httpEndpoint}
                  onChange={(e) => setHttpEndpoint(e.target.value)}
                  aria-label="Seleccionar endpoint"
                  className="flex-1 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB] dark:bg-[#0B1120] px-3.5 py-2 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  <option value="/api/lecciones">/api/lecciones</option>
                  <option value="/api/lecciones/1">/api/lecciones/1</option>
                  <option value="/api/inexistente">/api/inexistente (prueba 404)</option>
                </select>

                <button
                  type="button"
                  onClick={handleSendHttp}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  Enviar petición
                </button>
              </div>

              {httpResponse && (
                <div className="space-y-3">
                  <div className="flex items-center gap-4 text-xs font-mono">
                    <span
                      className={`font-semibold ${
                        httpResponse.status >= 400
                          ? 'text-[#BE123C] dark:text-[#FB7185]'
                          : 'text-[#059669] dark:text-[#34D399]'
                      }`}
                    >
                      HTTP {httpResponse.status} {httpResponse.statusText}
                    </span>
                    <span className="text-[#475569] dark:text-[#94A3B8] tabular-nums">
                      {httpResponse.latencyMs} ms · application/json
                    </span>
                  </div>
                  <pre className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-xs leading-6 text-[#F1F5F9] overflow-x-auto">
                    {httpResponse.body}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Repaso rápido (SRS) */}
      {activeTab === 'srs' && (
        <div className="max-w-[680px] space-y-5">
          <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#94A3B8]">
            <span>
              Tarjeta {(srsIdx % SRS_CARDS.length) + 1} de {SRS_CARDS.length} ·{' '}
              {currentSrsCard.area}
            </span>
            <span className="font-mono tabular-nums">
              Repasadas hoy: {srsSessionCount}
            </span>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-7 sm:p-8 min-h-[280px] flex flex-col justify-between shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div>
              <div className="text-xs font-medium text-[#9333EA] dark:text-[#C084FC]">
                {currentSrsCard.term}
              </div>
              <h2 className="mt-2 text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {currentSrsCard.question}
              </h2>

              {srsFlipped && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 pt-5 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-4"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                      Analogía rápida
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                      {currentSrsCard.analogy}
                    </p>
                  </div>

                  <div>
                    <div className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                      Definición técnica
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]">
                      {currentSrsCard.answer}
                    </p>
                  </div>

                  {currentSrsCard.codeHint && (
                    <pre className="rounded-xl bg-[#0B1120] border border-[#1E293B] px-3.5 py-2.5 font-mono text-xs text-[#38BDF8] overflow-x-auto">
                      {currentSrsCard.codeHint}
                    </pre>
                  )}
                </motion.div>
              )}
            </div>

            <div className="mt-8">
              {!srsFlipped ? (
                <button
                  type="button"
                  onClick={() => {
                    playSound('step');
                    setSrsFlipped(true);
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  Mostrar respuesta y analogía
                </button>
              ) : (
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleRateSrs('again')}
                    className="py-2.5 rounded-xl border border-[#FB7185]/50 bg-[#FB7185]/10 text-xs font-semibold text-[#BE123C] dark:text-[#FB7185] hover:bg-[#FB7185]/20 transition-colors"
                  >
                    Otra vez · 1d
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRateSrs('good')}
                    className="py-2.5 rounded-xl border border-[#38BDF8]/50 bg-[#38BDF8]/10 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:bg-[#38BDF8]/20 transition-colors"
                  >
                    Bien · 4d
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRateSrs('easy')}
                    className="py-2.5 rounded-xl border border-[#34D399]/50 bg-[#34D399]/10 text-xs font-semibold text-[#059669] dark:text-[#34D399] hover:bg-[#34D399]/20 transition-colors"
                  >
                    Fácil · 9d
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#94A3B8]">
            <span>
              {dbState
                ? 'Cada calificación se registra en la tabla repasos_srs de tu archivo .db.'
                : 'En Modo libre el repaso es temporal. Activa .db para conservar intervalos.'}
            </span>
            <button
              type="button"
              onClick={() => {
                setSrsIdx(0);
                setSrsFlipped(false);
              }}
              className="inline-flex items-center gap-1 hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar mazo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
````

## `src/components/AtlasView.tsx`

````tsx
import React, { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import {
  COMMAND_ENTRIES,
  ENCYCLOPEDIA_ENTRIES,
  LANGUAGE_PROFILES,
  SETUP_STEPS,
} from '../data/atlasData';
import { CommandEntry } from '../types/atlas';
import { SoundKind } from '../lib/sound';

export type AtlasTab = 'enciclopedia' | 'comandos' | 'setup' | 'lenguajes';

interface AtlasViewProps {
  activeTab: AtlasTab;
  onTabChange: (tab: AtlasTab) => void;
  playSound: (kind: SoundKind) => void;
}

export const AtlasView: React.FC<AtlasViewProps> = ({
  activeTab,
  onTabChange,
  playSound,
}) => {
  const [encSearch, setEncSearch] = useState('');
  const [cmdCategory, setCmdCategory] = useState<'Todos' | CommandEntry['category']>('Todos');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [osTab, setOsTab] = useState<'windows' | 'macos' | 'linux'>('windows');
  const [checkedSetup, setCheckedSetup] = useState<Record<string, boolean>>({});

  const filteredEnc = useMemo(() => {
    const q = encSearch.trim().toLowerCase();
    if (!q) return ENCYCLOPEDIA_ENTRIES;
    return ENCYCLOPEDIA_ENTRIES.filter(
      (e) =>
        e.term.toLowerCase().includes(q) ||
        e.analogy.toLowerCase().includes(q) ||
        e.oneLiner.toLowerCase().includes(q) ||
        e.area.toLowerCase().includes(q)
    );
  }, [encSearch]);

  const filteredCommands = useMemo(() => {
    if (cmdCategory === 'Todos') return COMMAND_ENTRIES;
    return COMMAND_ENTRIES.filter((c) => c.category === cmdCategory);
  }, [cmdCategory]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    playSound('click');
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
  };

  return (
    <div className="space-y-7 pb-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-[540px]">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            Atlas de referencia
          </h1>
          <p className="mt-1.5 text-sm text-[#475569] dark:text-[#94A3B8]">
            Consulta conceptos con analogías claras, comandos diarios, guía de instalación local y comparativa de lenguajes.
          </p>
        </div>

        {/* 4 Tabs */}
        <div
          role="tablist"
          aria-label="Secciones del Atlas"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#1E293B] self-start lg:self-auto overflow-x-auto max-w-full"
        >
          {[
            { id: 'enciclopedia' as const, label: 'Enciclopedia con analogías' },
            { id: 'comandos' as const, label: 'Guía rápida de comandos' },
            { id: 'setup' as const, label: 'Setup PC' },
            { id: 'lenguajes' as const, label: 'Lenguajes y Tecnologías' },
          ].map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              type="button"
              onClick={() => {
                playSound('toggle');
                onTabChange(tab.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Enciclopedia con analogías */}
      {activeTab === 'enciclopedia' && (
        <div className="space-y-5">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={encSearch}
              onChange={(e) => setEncSearch(e.target.value)}
              placeholder="Filtrar concepto o analogía (ej. Redis, DNS, JOIN)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEnc.map((entry) => (
              <article
                key={entry.id}
                className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 space-y-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                  {entry.area} · Etapa {entry.stageRef}
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    {entry.term}
                  </h2>
                  <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                    {entry.oneLiner}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F5F7FB] dark:bg-[#0B1120]/70 border border-[#E2E8F0] dark:border-[#1E293B] p-3.5">
                  <div className="text-[11px] font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                    Analogía cotidiana
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                    {entry.analogy}
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                  <strong className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    En ingeniería:{' '}
                  </strong>
                  {entry.technical}
                </p>

                <pre className="rounded-xl bg-[#0B1120] border border-[#1E293B] px-3.5 py-2.5 font-mono text-[11px] text-[#38BDF8] overflow-x-auto">
                  {entry.example}
                </pre>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Guía rápida de comandos */}
      {activeTab === 'comandos' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['Todos', 'Git', 'Terminal', 'SQL', 'Docker', 'HTTP'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  playSound('click');
                  setCmdCategory(cat);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                  cmdCategory === cat
                    ? 'border-[#0F172A] bg-[#0F172A] text-white dark:border-[#38BDF8] dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                    : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
            {filteredCommands.map((item) => (
              <div
                key={item.id}
                className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="text-[11px] font-medium text-[#0284C7] dark:text-[#38BDF8]">
                    {item.category}
                  </div>
                  <div className="font-mono text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] break-all">
                    {item.command}
                  </div>
                  <p className="text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                    {item.description}
                  </p>
                  <div className="font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8] pt-1 break-all">
                    Ejemplo: {item.example}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.example)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:border-[#38BDF8] transition-colors shrink-0 self-start"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#34D399]" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copiar
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Setup PC */}
      {activeTab === 'setup' && (
        <div className="max-w-[760px] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#1E293B]">
              {[
                { id: 'windows' as const, label: 'Windows' },
                { id: 'macos' as const, label: 'macOS' },
                { id: 'linux' as const, label: 'Linux (Ubuntu/Debian)' },
              ].map((os) => (
                <button
                  key={os.id}
                  type="button"
                  onClick={() => {
                    playSound('toggle');
                    setOsTab(os.id);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    osTab === os.id
                      ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {os.label}
                </button>
              ))}
            </div>

            <span className="text-xs font-mono text-[#475569] dark:text-[#94A3B8] tabular-nums">
              {Object.values(checkedSetup).filter(Boolean).length}/{SETUP_STEPS.length} listos
            </span>
          </div>

          <div className="space-y-3.5">
            {SETUP_STEPS.map((step) => {
              const checked = Boolean(checkedSetup[step.id]);
              const installCmd = step.installByOs[osTab];
              return (
                <div
                  key={step.id}
                  className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          playSound('click');
                          setCheckedSetup((prev) => ({
                            ...prev,
                            [step.id]: e.target.checked,
                          }));
                        }}
                        className="mt-1 rounded accent-[#38BDF8]"
                      />
                      <div>
                        <div
                          className={`text-sm font-bold ${
                            checked
                              ? 'line-through text-[#94A3B8]'
                              : 'text-[#0F172A] dark:text-[#F1F5F9]'
                          }`}
                        >
                          {step.title}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                          {step.why}
                        </p>
                      </div>
                    </label>
                  </div>

                  <div className="pl-7 space-y-2">
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-[#0B1120] border border-[#1E293B] px-3.5 py-2.5">
                      <code className="font-mono text-xs text-[#F1F5F9] overflow-x-auto">
                        {installCmd}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(step.id, installCmd)}
                        className="text-xs font-mono text-[#38BDF8] hover:underline shrink-0"
                      >
                        {copiedId === step.id ? 'Copiado' : 'Copiar'}
                      </button>
                    </div>
                    <div className="text-[11px] font-mono text-[#475569] dark:text-[#94A3B8]">
                      Verificar instalación: <span className="text-[#059669] dark:text-[#34D399]">{step.verifyCommand}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Lenguajes y Tecnologías */}
      {activeTab === 'lenguajes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LANGUAGE_PROFILES.map((lang) => (
            <article
              key={lang.id}
              className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  {lang.name}
                </h2>
                <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
                  Curva {lang.curve}
                </span>
              </div>

              <div className="text-xs text-[#0284C7] dark:text-[#38BDF8]">
                {lang.paradigm}
              </div>

              <p className="text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                {lang.bestFor}
              </p>

              <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                Ecosistema: {lang.ecosystem.join(' · ')}
              </div>

              <pre className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-3.5 font-mono text-xs leading-5 text-[#F1F5F9] overflow-x-auto">
                {lang.snippet}
              </pre>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
````

## `src/components/LessonStudio.tsx`

````tsx
import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bug,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Cpu,
  Lightbulb,
  ListTree,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { CodeLanguage, CurriculumModule, LessonUnit } from '../types/atlas';
import { SoundKind } from '../lib/sound';

interface LessonStudioProps {
  module: CurriculumModule;
  activeLesson: LessonUnit;
  completedLessonIds: Set<string>;
  preferredLanguage: CodeLanguage;
  onChangeLanguage: (lang: CodeLanguage) => void;
  isDbActive: boolean;
  initialStep?: number;
  onSelectLesson: (lessonId: string) => void;
  onStepChange: (lessonId: string, step: number) => void;
  onCompleteLesson: (lessonId: string) => void;
  onSolveChallengeLevel: (lessonId: string, level: 1 | 2 | 3, lang: CodeLanguage) => void;
  onBack: () => void;
  onOpenNextModule?: () => void;
  nextModuleTitle?: string;
  playSound: (kind: SoundKind) => void;
}

const LANG_OPTIONS: Array<{ id: CodeLanguage; label: string }> = [
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'java', label: 'Java' },
  { id: 'csharp', label: 'C#' },
];

const STEP_LABELS = [
  { num: 1, short: '1. Analogía', full: 'Idea en 1 minuto' },
  { num: 2, short: '2. Pseudocódigo', full: 'Pseudocódigo en español' },
  { num: 3, short: '3. Código real', full: 'Salto a código real' },
  { num: 4, short: '4. Reto gradual', full: 'Reto en 3 micro-niveles' },
];

export const LessonStudio: React.FC<LessonStudioProps> = ({
  module,
  activeLesson,
  completedLessonIds,
  preferredLanguage,
  onChangeLanguage,
  isDbActive,
  initialStep = 1,
  onSelectLesson,
  onStepChange,
  onCompleteLesson,
  onSolveChallengeLevel,
  onBack,
  onOpenNextModule,
  nextModuleTitle,
  playSound,
}) => {
  const lessonContent = activeLesson.content;
  const hasMultipleLessons = module.lessons.length > 1;
  const isCompleted = completedLessonIds.has(activeLesson.id);

  const currentLessonIdx = module.lessons.findIndex((l) => l.id === activeLesson.id);
  const nextLessonInModule =
    currentLessonIdx >= 0 && currentLessonIdx + 1 < module.lessons.length
      ? module.lessons[currentLessonIdx + 1]
      : null;

  const moduleDoneCount = module.lessons.filter((l) =>
    completedLessonIds.has(l.id)
  ).length;
  const modulePct = Math.round(
    (moduleDoneCount / Math.max(1, module.lessons.length)) * 100
  );

  const [step, setStep] = useState<number>(Math.min(4, Math.max(1, initialStep)));
  const [mobileIndexOpen, setMobileIndexOpen] = useState(false);

  // Interactive values shared across steps 1–3
  const defaultValues = useMemo(() => {
    const map: Record<string, number | boolean | string> = {};
    lessonContent.pseudocode.controls.forEach((ctrl) => {
      map[ctrl.key] = ctrl.defaultValue;
    });
    return map;
  }, [lessonContent]);

  const [simValues, setSimValues] =
    useState<Record<string, number | boolean | string>>(defaultValues);

  // Step 3 state
  const [mobileCompareTab, setMobileCompareTab] = useState<'pseudo' | 'real'>('real');
  const [simulateError, setSimulateError] = useState(false);
  const [runResult, setRunResult] = useState<ReturnType<
    LessonUnit['content']['realCode']['runSimulation']
  > | null>(null);

  // Step 4 challenge state
  const [challengeLevel, setChallengeLevel] = useState<1 | 2 | 3>(1);
  const [level1Input, setLevel1Input] = useState('');
  const [level1Status, setLevel1Status] = useState<'idle' | 'ok' | 'fail'>('idle');

  const [selectedBugLine, setSelectedBugLine] = useState<number | null>(null);
  const [selectedFixId, setSelectedFixId] = useState<string | null>(null);
  const [level2Status, setLevel2Status] = useState<'idle' | 'ok' | 'fail'>('idle');

  const [level3Code, setLevel3Code] = useState(
    lessonContent.challenge.level3.starterByLang[preferredLanguage]
  );
  const [visibleHints, setVisibleHints] = useState(0);
  const [level3Validation, setLevel3Validation] = useState<ReturnType<
    LessonUnit['content']['challenge']['level3']['validate']
  > | null>(null);

  const [solvedLevels, setSolvedLevels] = useState<Record<1 | 2 | 3, boolean>>({
    1: false,
    2: false,
    3: false,
  });
  const [showProTip, setShowProTip] = useState(false);

  // Reset local interactive state when switching to a different lesson
  useEffect(() => {
    setStep(Math.min(4, Math.max(1, initialStep)));
    setSimValues(defaultValues);
    setRunResult(null);
    setSimulateError(false);
    setChallengeLevel(1);
    setLevel1Input('');
    setLevel1Status('idle');
    setSelectedBugLine(null);
    setSelectedFixId(null);
    setLevel2Status('idle');
    setLevel3Code(lessonContent.challenge.level3.starterByLang[preferredLanguage]);
    setVisibleHints(0);
    setLevel3Validation(null);
    setSolvedLevels({ 1: false, 2: false, 3: false });
    setShowProTip(false);
  }, [activeLesson.id]);

  // Sync starter code when user switches preferred language
  useEffect(() => {
    setLevel3Code(lessonContent.challenge.level3.starterByLang[preferredLanguage]);
    setLevel3Validation(null);
    setRunResult(null);
  }, [preferredLanguage, activeLesson.id]);

  const goToStep = (next: number) => {
    const bounded = Math.min(4, Math.max(1, next));
    setStep(bounded);
    onStepChange(activeLesson.id, bounded);
    playSound('step');
  };

  const pseudoEval = useMemo(
    () => lessonContent.pseudocode.evaluate(simValues),
    [lessonContent, simValues]
  );

  const updateControl = (key: string, value: number | boolean | string) => {
    playSound('click');
    setSimValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleRunRealCode = () => {
    const res = lessonContent.realCode.runSimulation(
      preferredLanguage,
      simValues,
      simulateError
    );
    setRunResult(res);
    playSound(res.ok ? 'success' : 'error');
  };

  const handleVerifyLevel1 = () => {
    const trimmed = level1Input.trim().toLowerCase();
    const ok = lessonContent.challenge.level1.acceptedAnswers
      .map((a) => a.trim().toLowerCase())
      .includes(trimmed);
    setLevel1Status(ok ? 'ok' : 'fail');
    if (ok) {
      setSolvedLevels((prev) => ({ ...prev, 1: true }));
      onSolveChallengeLevel(activeLesson.id, 1, preferredLanguage);
      playSound('success');
    } else {
      playSound('error');
    }
  };

  const handlePickFix = (fixId: string, isCorrect: boolean) => {
    setSelectedFixId(fixId);
    setLevel2Status(isCorrect ? 'ok' : 'fail');
    if (isCorrect) {
      setSolvedLevels((prev) => ({ ...prev, 2: true }));
      onSolveChallengeLevel(activeLesson.id, 2, preferredLanguage);
      playSound('success');
    } else {
      playSound('error');
    }
  };

  const handleVerifyLevel3 = () => {
    const res = lessonContent.challenge.level3.validate(level3Code, preferredLanguage);
    setLevel3Validation(res);
    if (res.passed) {
      setSolvedLevels((prev) => ({ ...prev, 3: true }));
      onSolveChallengeLevel(activeLesson.id, 3, preferredLanguage);
      playSound('success');
    } else {
      playSound('error');
    }
  };

  // Interactive Mini-Diagrams for Step 1 (specialized across all 8 lessons of 1.1 + fallback)
  const renderAnalogyDiagram = () => {
    const type = lessonContent.analogy.diagramType;

    // 1.1.1 Entrada -> Proceso -> Salida
    if (type === 'eps_pipeline') {
      const precio = Number(simValues.precio ?? 4);
      const cantidad = Number(simValues.cantidad ?? 3);
      const subtotal = precio * cantidad;
      const total = (subtotal * 1.1).toFixed(2);

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
              <span>Tazas:</span>
              <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
                {[1, 2, 3, 5].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => updateControl('cantidad', q)}
                    className={`px-2.5 py-1 rounded-md font-mono text-xs ${
                      cantidad === q
                        ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
              <span>Precio:</span>
              <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
                {[3, 4, 6].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateControl('precio', p)}
                    className={`px-2.5 py-1 rounded-md font-mono text-xs ${
                      precio === p
                        ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    ${p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5">
              <div className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                1. Entrada
              </div>
              <div className="mt-1.5 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9] space-y-0.5">
                <div>precio = ${precio}</div>
                <div>cantidad = {cantidad}</div>
              </div>
            </div>

            <div className="rounded-xl border border-[#38BDF8]/60 bg-[#38BDF8]/10 p-3.5">
              <div className="text-[11px] font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                2. Proceso
              </div>
              <div className="mt-1.5 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9] space-y-0.5">
                <div>subtotal = ${subtotal}</div>
                <div>+ 10% propina</div>
              </div>
            </div>

            <div className="rounded-xl border border-[#34D399]/60 bg-[#34D399]/10 p-3.5">
              <div className="text-[11px] font-semibold text-[#059669] dark:text-[#34D399]">
                3. Salida
              </div>
              <div className="mt-1.5 font-mono text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                ${total}
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.2 Variables & Types Boxes
    if (type === 'typed_boxes') {
      const a = Number(simValues.valorA ?? 10);
      const b = Number(simValues.valorB ?? 5);
      const comoTexto = Boolean(simValues.comoTexto ?? false);

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
              ¿Cómo guardamos las cajas?
            </span>
            <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
              <button
                type="button"
                onClick={() => updateControl('comoTexto', false)}
                className={`px-3 py-1 rounded-md text-xs font-medium ${
                  !comoTexto
                    ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                    : 'text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                Como Número
              </button>
              <button
                type="button"
                onClick={() => updateControl('comoTexto', true)}
                className={`px-3 py-1 rounded-md text-xs font-medium ${
                  comoTexto
                    ? 'bg-[#0F172A] text-white dark:bg-[#C084FC] dark:text-[#0B1120] font-semibold'
                    : 'text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                Como Texto ("...")
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5">
              <div className="text-[11px] font-mono text-[#475569] dark:text-[#94A3B8]">
                caja a · {comoTexto ? 'Texto' : 'Número'}
              </div>
              <div className="mt-1 font-mono text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {comoTexto ? `"${a}"` : a}
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5">
              <div className="text-[11px] font-mono text-[#475569] dark:text-[#94A3B8]">
                caja b · {comoTexto ? 'Texto' : 'Número'}
              </div>
              <div className="mt-1 font-mono text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {comoTexto ? `"${b}"` : b}
              </div>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                comoTexto
                  ? 'border-[#C084FC]/60 bg-[#C084FC]/10'
                  : 'border-[#34D399]/60 bg-[#34D399]/10'
              }`}
            >
              <div
                className={`text-[11px] font-mono font-semibold ${
                  comoTexto
                    ? 'text-[#7E22CE] dark:text-[#C084FC]'
                    : 'text-[#059669] dark:text-[#34D399]'
                }`}
              >
                a + b ({comoTexto ? 'Concatena' : 'Suma'})
              </div>
              <div className="mt-1 font-mono text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {comoTexto ? `"${a}${b}"` : a + b}
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.3 Logic Gates
    if (type === 'logic_gates') {
      const edad = Number(simValues.edad ?? 20);
      const boleto = Boolean(simValues.tieneBoleto ?? true);
      const bloqueado = Boolean(simValues.bloqueado ?? false);
      const ok = edad >= 18 && boleto && !bloqueado;

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => updateControl('edad', edad >= 18 ? 16 : 20)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${
                edad >= 18
                  ? 'border-[#34D399] bg-[#34D399]/15 text-[#065F46] dark:text-[#34D399]'
                  : 'border-[#FB7185] bg-[#FB7185]/10 text-[#BE123C] dark:text-[#FB7185]'
              }`}
            >
              edad ({edad}) &gt;= 18: {edad >= 18 ? 'V' : 'F'}
            </button>
            <button
              type="button"
              onClick={() => updateControl('tieneBoleto', !boleto)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${
                boleto
                  ? 'border-[#34D399] bg-[#34D399]/15 text-[#065F46] dark:text-[#34D399]'
                  : 'border-[#FB7185] bg-[#FB7185]/10 text-[#BE123C] dark:text-[#FB7185]'
              }`}
            >
              boleto: {boleto ? 'V' : 'F'}
            </button>
            <button
              type="button"
              onClick={() => updateControl('bloqueado', !bloqueado)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${
                !bloqueado
                  ? 'border-[#34D399] bg-[#34D399]/15 text-[#065F46] dark:text-[#34D399]'
                  : 'border-[#FB7185] bg-[#FB7185]/10 text-[#BE123C] dark:text-[#FB7185]'
              }`}
            >
              NO bloqueado: {!bloqueado ? 'V' : 'F'}
            </button>
          </div>

          <div
            className={`rounded-xl border p-4 flex items-center justify-between ${
              ok
                ? 'border-[#34D399]/60 bg-[#34D399]/10'
                : 'border-[#FB7185]/60 bg-[#FB7185]/10'
            }`}
          >
            <div className="text-xs font-mono text-[#0F172A] dark:text-[#F1F5F9]">
              (edad &gt;= 18) <strong>Y</strong> boleto <strong>Y</strong> (<strong>NO</strong> bloqueado)
            </div>
            <div
              className={`text-xs font-semibold ${
                ok
                  ? 'text-[#059669] dark:text-[#34D399]'
                  : 'text-[#BE123C] dark:text-[#FB7185]'
              }`}
            >
              {ok ? 'VERDADERO · Entra' : 'FALSO · Detenido'}
            </div>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.4 Shipping Gate / Conditional SVG
    if (type === 'shipping_gate') {
      const total = Number(simValues.totalCompra ?? 45);
      const pase = Boolean(simValues.tienePase ?? false);
      const free = total >= 50 || pase;

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                Compra:
              </span>
              <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
                {[30, 45, 50, 110].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => updateControl('totalCompra', amount)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors whitespace-nowrap ${
                      total === amount
                        ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    ${amount}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => updateControl('tienePase', !pase)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                pase
                  ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#0284C7] dark:text-[#38BDF8]'
                  : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              Pase anual: {pase ? 'Activo' : 'Sin pase'}
            </button>
          </div>

          <svg
            viewBox="0 0 620 190"
            className="w-full h-auto"
            role="img"
            aria-label="Diagrama de flujo condicional de envío"
          >
            <rect
              x="12"
              y="62"
              width="148"
              height="66"
              rx="10"
              className="fill-white dark:fill-[#111A2E] stroke-[#CBD5E1] dark:stroke-[#334155]"
              strokeWidth="1.5"
            />
            <text x="86" y="88" textAnchor="middle" className="fill-[#475569] dark:fill-[#94A3B8] text-[11px] font-medium">
              Pedido entrante
            </text>
            <text x="86" y="110" textAnchor="middle" className="fill-[#0F172A] dark:fill-[#F1F5F9] text-[13px] font-mono font-semibold">
              ${total} · {pase ? 'Pase Sí' : 'Sin pase'}
            </text>

            <line x1="160" y1="95" x2="218" y2="95" className="stroke-[#38BDF8]" strokeWidth="2" />
            <polygon points="218,90 228,95 218,100" className="fill-[#38BDF8]" />

            <rect
              x="228"
              y="55"
              width="164"
              height="80"
              rx="12"
              className="fill-[#38BDF8]/10 stroke-[#38BDF8]"
              strokeWidth="1.75"
            />
            <text x="310" y="86" textAnchor="middle" className="fill-[#0284C7] dark:fill-[#38BDF8] text-[11px] font-semibold">
              ¿Regla Si / Sino?
            </text>
            <text x="310" y="109" textAnchor="middle" className="fill-[#0F172A] dark:fill-[#F1F5F9] text-[12px] font-mono">
              compra &gt;= 50 O pase
            </text>

            <path
              d="M 392 78 C 425 78, 425 42, 456 42"
              fill="none"
              className={free ? 'stroke-[#34D399]' : 'stroke-[#CBD5E1] dark:stroke-[#334155]'}
              strokeWidth={free ? 2.5 : 1.5}
              strokeDasharray={free ? undefined : '4 4'}
            />
            <rect
              x="456"
              y="14"
              width="152"
              height="56"
              rx="10"
              className={
                free
                  ? 'fill-[#34D399]/15 stroke-[#34D399]'
                  : 'fill-white dark:fill-[#111A2E] stroke-[#E2E8F0] dark:stroke-[#1E293B]'
              }
              strokeWidth={free ? 2 : 1.25}
            />
            <text x="532" y="38" textAnchor="middle" className={free ? 'fill-[#059669] dark:fill-[#34D399] text-[11px] font-semibold' : 'fill-[#94A3B8] text-[11px]'}>
              {total >= 100 ? 'Prioritario · $0' : 'SÍ · Envío $0'}
            </text>
            <text x="532" y="56" textAnchor="middle" className={free ? 'fill-[#0F172A] dark:fill-[#F1F5F9] text-[12px] font-mono font-semibold' : 'fill-[#94A3B8] text-[12px] font-mono'}>
              Total: ${total}
            </text>

            <path
              d="M 392 112 C 425 112, 425 148, 456 148"
              fill="none"
              className={!free ? 'stroke-[#FBBF24]' : 'stroke-[#CBD5E1] dark:stroke-[#334155]'}
              strokeWidth={!free ? 2.5 : 1.5}
              strokeDasharray={!free ? undefined : '4 4'}
            />
            <rect
              x="456"
              y="120"
              width="152"
              height="56"
              rx="10"
              className={
                !free
                  ? 'fill-[#FBBF24]/15 stroke-[#FBBF24]'
                  : 'fill-white dark:fill-[#111A2E] stroke-[#E2E8F0] dark:stroke-[#1E293B]'
              }
              strokeWidth={!free ? 2 : 1.25}
            />
            <text x="532" y="144" textAnchor="middle" className={!free ? 'fill-[#B45309] dark:fill-[#FBBF24] text-[11px] font-semibold' : 'fill-[#94A3B8] text-[11px]'}>
              SINO · Sumar $6
            </text>
            <text x="532" y="162" textAnchor="middle" className={!free ? 'fill-[#0F172A] dark:fill-[#F1F5F9] text-[12px] font-mono font-semibold' : 'fill-[#94A3B8] text-[12px] font-mono'}>
              Total: ${total + 6}
            </text>
          </svg>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.5 Switch Router
    if (type === 'switch_router') {
      const opcion = Number(simValues.opcion ?? 2);
      const cases = [
        { val: 1, label: 'Caso 1 · Saldo' },
        { val: 2, label: 'Caso 2 · Transferir' },
        { val: 3, label: 'Caso 3 · Bloquear' },
        { val: 4, label: 'Otro · Default' },
      ];
      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {cases.map((c) => {
              const active = c.val === 4 ? opcion >= 4 : opcion === c.val;
              return (
                <button
                  key={c.val}
                  type="button"
                  onClick={() => updateControl('opcion', c.val)}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#0F172A] dark:text-[#F1F5F9]'
                      : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  <div className="font-mono text-[11px] font-semibold">
                    {c.val <= 3 ? `Tecla ${c.val}` : 'Otra tecla'}
                  </div>
                  <div className="mt-1 text-xs font-medium">{c.label}</div>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.6 While Cycle Battery
    if (type === 'while_cycle') {
      const init = Number(simValues.bateriaInicial ?? 60);
      const stepVal = Number(simValues.pasoCarga ?? 20);
      const stops: number[] = [init];
      let curr = init;
      while (curr < 100 && stops.length < 10) {
        curr = Math.min(100, curr + stepVal);
        stops.push(curr);
      }

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs text-[#475569] dark:text-[#94A3B8]">
            <span>
              Inicio: <strong className="font-mono text-[#0F172A] dark:text-[#F1F5F9]">{init}%</strong>
            </span>
            <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
              {[20, 40, 60, 80].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => updateControl('bateriaInicial', v)}
                  className={`px-2 py-1 rounded-md font-mono text-xs ${
                    init === v
                      ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {v}%
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {stops.map((pct, i) => (
              <React.Fragment key={i}>
                <div
                  className={`px-3 py-2 rounded-lg border font-mono text-xs tabular-nums ${
                    pct >= 100
                      ? 'border-[#34D399] bg-[#34D399]/15 text-[#065F46] dark:text-[#34D399] font-semibold'
                      : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-[#F1F5F9]'
                  }`}
                >
                  {i === 0 ? `Inicio ${pct}%` : `Vuelta ${i}: ${pct}%`}
                </div>
                {i < stops.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.7 For Loop Accumulator Tape
    if (type === 'for_accumulator') {
      const umbral = Number(simValues.umbral ?? 20);
      const extra = Number(simValues.extra ?? 0);
      const precios = [12, 28, 15, 35].map((p) => p + extra);
      let running = 0;

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex items-center justify-between gap-3 mb-4 text-xs text-[#475569] dark:text-[#94A3B8]">
            <span>Umbral contador: &gt;= ${umbral}</span>
            <input
              type="range"
              min={10}
              max={40}
              step={5}
              value={umbral}
              onChange={(e) => updateControl('umbral', Number(e.target.value))}
              className="w-36 accent-[#38BDF8]"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {precios.map((p, idx) => {
              running += p;
              const counts = p >= umbral;
              return (
                <div
                  key={idx}
                  className={`rounded-xl border p-3 ${
                    counts
                      ? 'border-[#38BDF8] bg-[#38BDF8]/10'
                      : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E]'
                  }`}
                >
                  <div className="font-mono text-[11px] text-[#475569] dark:text-[#94A3B8]">
                    Ítem #{idx + 1}: ${p}
                  </div>
                  <div className="mt-1 font-mono text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    total = ${running}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#0284C7] dark:text-[#38BDF8]">
                    {counts ? '+1 al contador' : 'No suma contador'}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.8 Desk Trace Table
    if (type === 'desk_trace' && pseudoEval.traceTable) {
      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Prueba de escritorio en vivo
            </span>
            <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
              {[0, 15, 25].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => updateControl('porcentaje', pct)}
                  className={`px-2.5 py-1 rounded-md font-mono text-xs ${
                    Number(simValues.porcentaje ?? 15) === pct
                      ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {pct}% desc.
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#1E293B] text-[#475569] dark:text-[#94A3B8]">
                  <th className="py-2 pr-3 font-medium">Paso</th>
                  <th className="py-2 pr-3 font-mono">monto</th>
                  <th className="py-2 pr-3 font-mono">neto</th>
                  <th className="py-2 pr-3 font-mono">final</th>
                  <th className="py-2 font-medium">Qué ocurre</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                {pseudoEval.traceTable.map((row, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 pr-3 font-medium text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap">
                      {row.step}
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums text-[#475569] dark:text-[#94A3B8]">
                      {row.vars.monto}
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums text-[#0284C7] dark:text-[#38BDF8]">
                      {row.vars.neto}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-semibold tabular-nums text-[#059669] dark:text-[#34D399]">
                      {row.vars.final}
                    </td>
                    <td className="py-2.5 text-[#475569] dark:text-[#94A3B8]">
                      {row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // Generic interactive schematic for single-lesson modules
    const firstCtrl = lessonContent.pseudocode.controls[0];
    const currentNum = Number(simValues[firstCtrl.key] ?? firstCtrl.defaultValue);

    return (
      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
            {firstCtrl.label}:{' '}
            <strong className="font-mono text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
              {currentNum} {firstCtrl.unit || ''}
            </strong>
          </span>
          {firstCtrl.type === 'number' && (
            <input
              type="range"
              min={firstCtrl.min ?? 0}
              max={firstCtrl.max ?? 100}
              step={firstCtrl.step ?? 1}
              value={currentNum}
              onChange={(e) => updateControl(firstCtrl.key, Number(e.target.value))}
              aria-label={firstCtrl.label}
              className="w-44 accent-[#38BDF8] cursor-pointer"
            />
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5">
            <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">Entrada</div>
            <div className="mt-1 font-mono text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
              {currentNum} {firstCtrl.unit || ''}
            </div>
          </div>

          <div className="rounded-lg border border-[#38BDF8]/50 bg-[#38BDF8]/10 p-3.5 text-center">
            <div className="text-[11px] font-medium text-[#0284C7] dark:text-[#38BDF8]">
              Regla aplicada
            </div>
            <div className="mt-1 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              {activeLesson.title}
            </div>
          </div>

          <div className="rounded-lg border border-[#34D399]/50 bg-[#34D399]/10 p-3.5">
            <div className="text-[11px] font-medium text-[#059669] dark:text-[#34D399]">
              Resultado en vivo
            </div>
            <div className="mt-1 text-xs font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              {pseudoEval.output}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
          {lessonContent.analogy.diagramCaption}
        </p>
      </div>
    );
  };

  const allChallengesSolved = solvedLevels[1] && solvedLevels[2] && solvedLevels[3];

  const renderOpenReadings = () => {
    if (!module.openReadings) return null;
    return (
      <section className="mt-10 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
          <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
          <span>Lecturas abiertas recomendadas</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
          {module.openReadings.disclaimer}
        </p>
        <ul className="mt-3.5 divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
          {module.openReadings.references.map((ref) => (
            <li key={ref.title} className="py-2.5 first:pt-0 last:pb-0">
              <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {ref.title}{' '}
                <span className="font-normal text-[#475569] dark:text-[#94A3B8]">
                  — {ref.author}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#475569] dark:text-[#94A3B8]">
                {ref.note}
              </p>
            </li>
          ))}
        </ul>
      </section>
    );
  };

  return (
    <div className="pb-16">
      {/* Top breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={() => {
            playSound('click');
            onBack();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a Ruta
        </button>

        <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
          <span>
            Etapa {module.stageNumber} · Módulo {module.stageNumber}.{module.orderInStage}
          </span>
          <span aria-hidden="true">·</span>
          <span>{module.area}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{activeLesson.durationMin} min</span>
          {isCompleted && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#059669] dark:text-[#34D399] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Completada
              </span>
            </>
          )}
        </div>
      </div>

      {/* Mobile collapsible course index when module has multiple lessons */}
      {hasMultipleLessons && (
        <div className="lg:hidden mb-6 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileIndexOpen((v) => !v)}
            aria-expanded={mobileIndexOpen}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ListTree className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                  {module.stageNumber}.{module.orderInStage} {module.title}
                </div>
                <div className="text-[11px] font-mono text-[#475569] dark:text-[#94A3B8] tabular-nums">
                  Lección {activeLesson.order} de {module.lessons.length} · {moduleDoneCount}/
                  {module.lessons.length} completadas
                </div>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#475569] transition-transform shrink-0 ${
                mobileIndexOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {mobileIndexOpen && (
            <nav className="border-t border-[#E2E8F0] dark:border-[#1E293B] p-2 space-y-1">
              {module.lessons.map((unit) => {
                const active = unit.id === activeLesson.id;
                const done = completedLessonIds.has(unit.id);
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => {
                      playSound('click');
                      onSelectLesson(unit.id);
                      setMobileIndexOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-start gap-2.5 transition-colors ${
                      active
                        ? 'bg-[#38BDF8]/15 text-[#0F172A] dark:text-[#F1F5F9] font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#F5F7FB] dark:hover:bg-[#0B1120]/60'
                    }`}
                  >
                    <span className="font-mono text-[11px] tabular-nums shrink-0 mt-0.5">
                      {unit.order}.
                    </span>
                    <span className="flex-1 leading-snug">{unit.title}</span>
                    {done && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      )}

      {/* Main layout: Optional Course Sidebar + Focused Lesson Workspace */}
      <div
        className={
          hasMultipleLessons
            ? 'flex flex-col lg:flex-row items-start gap-7'
            : 'max-w-[920px] mx-auto'
        }
      >
        {/* Clean navigable course sidebar on desktop for multi-lesson modules (1.1) */}
        {hasMultipleLessons && (
          <aside
            aria-label={`Índice de lecciones de ${module.title}`}
            className="hidden lg:block lg:w-72 shrink-0 sticky top-20 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
          >
            <div className="px-2 pb-3 border-b border-[#E2E8F0] dark:border-[#1E293B]">
              <div className="text-[11px] font-medium text-[#0284C7] dark:text-[#38BDF8]">
                Módulo {module.stageNumber}.{module.orderInStage}
              </div>
              <h2 className="mt-0.5 text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {module.title}
              </h2>
              <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono text-[#475569] dark:text-[#94A3B8] tabular-nums">
                <span>
                  {moduleDoneCount}/{module.lessons.length} lecciones
                </span>
                <span>{modulePct}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
                <div
                  className="h-full bg-[#38BDF8] transition-all"
                  style={{ width: `${modulePct}%` }}
                />
              </div>
            </div>

            <nav className="mt-3 space-y-1">
              {module.lessons.map((unit) => {
                const active = unit.id === activeLesson.id;
                const done = completedLessonIds.has(unit.id);
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => {
                      playSound('click');
                      onSelectLesson(unit.id);
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full text-left px-2.5 py-2 rounded-xl text-xs transition-colors flex items-start gap-2.5 ${
                      active
                        ? 'bg-[#F5F7FB] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#38BDF8] font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F5F7FB]/60 dark:hover:bg-[#0B1120]/40'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] tabular-nums shrink-0 mt-0.5 ${
                        active
                          ? 'text-[#0284C7] dark:text-[#38BDF8]'
                          : 'text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      {unit.order}.
                    </span>
                    <span className="flex-1 leading-snug">{unit.title}</span>
                    {done && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>
        )}

        {/* Active Lesson Content Column */}
        <div className="flex-1 min-w-0 w-full">
          <div className="max-w-[700px] mb-6">
            {hasMultipleLessons && (
              <div className="text-xs font-mono font-medium text-[#0284C7] dark:text-[#38BDF8] mb-1 tabular-nums">
                Lección {activeLesson.order} de {module.lessons.length} · {module.title}
              </div>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              {hasMultipleLessons
                ? `${activeLesson.order}. ${activeLesson.title}`
                : `${module.stageNumber}.${module.orderInStage} ${module.title}`}
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
              {activeLesson.shortSummary}
            </p>
          </div>

          {/* 4-step segmented stepper */}
          <div
            role="tablist"
            aria-label="Pasos pedagógicos de la lección"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-xl bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#1E293B] mb-8"
          >
            {STEP_LABELS.map((item) => {
              const active = step === item.num;
              const visited = step > item.num;
              return (
                <button
                  key={item.num}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => goToStep(item.num)}
                  className={`px-3 py-2 rounded-lg text-left transition-all flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#F5F7FB] dark:hover:bg-[#0B1120]/60'
                  }`}
                >
                  <span className="text-xs sm:text-[13px] whitespace-nowrap truncate">
                    {item.short}
                  </span>
                  {visited && !active && (
                    <Check className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Step Content */}
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.section
                key={`${activeLesson.id}-step-1`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="max-w-[700px] space-y-6"
              >
                <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 sm:p-8 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                  <div className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] mb-2">
                    Paso 1 de 4 · Idea en 1 minuto (Analogía)
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    {lessonContent.analogy.title}
                  </h2>
                  <p className="mt-4 text-[15px] leading-[1.7] text-[#334155] dark:text-[#CBD5E1]">
                    {lessonContent.analogy.everydayStory}
                  </p>

                  <div className="mt-6">{renderAnalogyDiagram()}</div>

                  <div className="mt-6 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB] dark:bg-[#0B1120]/60 p-4 flex items-start gap-3">
                    <Lightbulb className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                    <p className="text-sm leading-relaxed text-[#0F172A] dark:text-[#E2E8F0]">
                      <strong className="font-semibold">Idea clave: </strong>
                      {lessonContent.analogy.takeaway}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    Pasar a Pseudocódigo en español
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.section>
            )}

            {step === 2 && (
              <motion.section
                key={`${activeLesson.id}-step-2`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-6"
              >
                <div className="max-w-[700px]">
                  <div className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] mb-1">
                    Paso 2 de 4 · Pseudocódigo en español
                  </div>
                  <p className="text-[15px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                    {lessonContent.pseudocode.intro}
                  </p>
                </div>

                {/* Interactive controls bar */}
                <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5 flex flex-wrap items-center gap-6">
                  {lessonContent.pseudocode.controls.map((ctrl) => {
                    const val = simValues[ctrl.key] ?? ctrl.defaultValue;
                    if (ctrl.type === 'number') {
                      const num = Number(val);
                      const stepVal = ctrl.step ?? 1;
                      return (
                        <div key={ctrl.key} className="flex items-center gap-3">
                          <div>
                            <div className="text-xs text-[#475569] dark:text-[#94A3B8]">
                              {ctrl.label}
                            </div>
                            <div className="font-mono text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                              {ctrl.unit === '$'
                                ? `$${num}`
                                : `${num}${ctrl.unit ? ` ${ctrl.unit}` : ''}`}
                            </div>
                          </div>
                          <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB] dark:bg-[#0B1120] p-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateControl(
                                  ctrl.key,
                                  Math.max(ctrl.min ?? 0, num - stepVal)
                                )
                              }
                              aria-label={`Disminuir ${ctrl.label}`}
                              className="w-8 h-8 rounded-md text-sm font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#111A2E] transition-colors"
                            >
                              −
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateControl(
                                  ctrl.key,
                                  Math.min(ctrl.max ?? 999, num + stepVal)
                                )
                              }
                              aria-label={`Aumentar ${ctrl.label}`}
                              className="w-8 h-8 rounded-md text-sm font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#111A2E] transition-colors"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    }

                    if (ctrl.type === 'boolean') {
                      const checked = Boolean(val);
                      return (
                        <div key={ctrl.key} className="flex items-center gap-3">
                          <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
                            {ctrl.label}
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={checked}
                            onClick={() => updateControl(ctrl.key, !checked)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors whitespace-nowrap ${
                              checked
                                ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#0284C7] dark:text-[#38BDF8]'
                                : 'border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB] dark:bg-[#0B1120] text-[#475569] dark:text-[#94A3B8]'
                            }`}
                          >
                            {checked ? 'VERDADERO' : 'FALSO'}
                          </button>
                        </div>
                      );
                    }
                    return null;
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setSimValues(defaultValues);
                    }}
                    className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restablecer
                  </button>
                </div>

                {/* Split Stage: Pseudocode + Memory Inspector */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                  <div className="xl:col-span-7 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5 flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        Pseudocódigo paso a paso
                      </span>
                      <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
                        Líneas resaltadas = ejecutadas
                      </span>
                    </div>

                    <div className="rounded-xl bg-[#F5F7FB] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] p-3 font-mono text-[13px] leading-6 overflow-x-auto flex-1">
                      {pseudoEval.lines.map((line) => (
                        <div
                          key={line.num}
                          className={`flex items-baseline gap-3 px-2.5 py-0.5 rounded-md transition-colors ${
                            line.active
                              ? 'bg-[#38BDF8]/15 text-[#0F172A] dark:text-[#F1F5F9]'
                              : 'text-[#94A3B8] dark:text-[#475569] opacity-65'
                          }`}
                        >
                          <span className="w-4 text-right text-[11px] select-none tabular-nums opacity-70">
                            {line.num}
                          </span>
                          <span className="whitespace-pre">{line.text}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/60 dark:bg-[#0B1120]/60 px-4 py-3 text-xs text-[#334155] dark:text-[#CBD5E1]">
                      <span className="font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                        Traza:{' '}
                      </span>
                      {pseudoEval.branchSummary}
                    </div>
                  </div>

                  {/* Memory Inspector */}
                  <div className="xl:col-span-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5 flex flex-col">
                    <div className="flex items-center gap-2 mb-3">
                      <Cpu className="w-4 h-4 text-[#9333EA] dark:text-[#C084FC]" />
                      <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        Inspector de Memoria
                      </span>
                    </div>

                    <div className="space-y-2.5 flex-1">
                      {pseudoEval.memory.map((item) => (
                        <motion.div
                          key={item.name}
                          layout
                          className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/80 dark:bg-[#0B1120]/70 px-3.5 py-2.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="font-mono text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                              {item.type}
                              {item.note ? ` · ${item.note}` : ''}
                            </div>
                          </div>
                          <div className="font-mono text-sm font-semibold text-[#0284C7] dark:text-[#38BDF8] tabular-nums shrink-0">
                            {item.value}
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B]">
                      <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] mb-1">
                        Salida visible
                      </div>
                      <div className="font-mono text-xs font-medium text-[#059669] dark:text-[#34D399]">
                        {pseudoEval.output}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Optional interactive Trace Table (Prueba de escritorio) */}
                {pseudoEval.traceTable && (
                  <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5">
                    <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-3">
                      Tabla de prueba (Prueba de escritorio paso a paso)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-[#E2E8F0] dark:border-[#1E293B] text-[#475569] dark:text-[#94A3B8]">
                            <th className="py-2 pr-3 font-medium">Momento</th>
                            {Object.keys(pseudoEval.traceTable[0].vars).map((col) => (
                              <th key={col} className="py-2 pr-3 font-mono font-medium">
                                {col}
                              </th>
                            ))}
                            <th className="py-2 font-medium">Observación</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                          {pseudoEval.traceTable.map((row, idx) => (
                            <tr key={idx}>
                              <td className="py-2.5 pr-3 font-medium text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap">
                                {row.step}
                              </td>
                              {Object.values(row.vars).map((val, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="py-2.5 pr-3 font-mono tabular-nums text-[#0284C7] dark:text-[#38BDF8]"
                                >
                                  {val}
                                </td>
                              ))}
                              <td className="py-2.5 text-[#475569] dark:text-[#94A3B8]">
                                {row.note}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    Saltar a código real
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.section>
            )}

            {step === 3 && (
              <motion.section
                key={`${activeLesson.id}-step-3`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="max-w-[540px]">
                    <div className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] mb-1">
                      Paso 3 de 4 · Salto a código real
                    </div>
                    <p className="text-[15px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                      {lessonContent.realCode.intro}
                    </p>
                  </div>

                  {/* Language selector */}
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#1E293B]">
                    {LANG_OPTIONS.map((lang) => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => {
                          playSound('toggle');
                          onChangeLanguage(lang.id);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                          preferredLanguage === lang.id
                            ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                            : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile tabs */}
                <div className="flex xl:hidden items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#1E293B]">
                  <button
                    type="button"
                    onClick={() => setMobileCompareTab('pseudo')}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium ${
                      mobileCompareTab === 'pseudo'
                        ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120]'
                        : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    Pseudocódigo
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileCompareTab('real')}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium ${
                      mobileCompareTab === 'real'
                        ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120]'
                        : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    Código en {LANG_OPTIONS.find((l) => l.id === preferredLanguage)?.label}
                  </button>
                </div>

                {/* Side-by-side comparator */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
                  <div
                    className={`${
                      mobileCompareTab === 'pseudo' ? 'block' : 'hidden'
                    } xl:block rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5`}
                  >
                    <div className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-3">
                      1. Tu lógica (Pseudocódigo)
                    </div>
                    <pre className="rounded-xl bg-[#F5F7FB] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] p-4 font-mono text-[13px] leading-6 text-[#0F172A] dark:text-[#E2E8F0] overflow-x-auto">
                      {lessonContent.realCode.pseudocodeLines.map((line, i) => (
                        <div key={i} className="flex gap-3">
                          <span className="w-4 text-right text-[11px] text-[#94A3B8] select-none tabular-nums">
                            {i + 1}
                          </span>
                          <span>{line}</span>
                        </div>
                      ))}
                    </pre>
                  </div>

                  <div
                    className={`${
                      mobileCompareTab === 'real' ? 'block' : 'hidden'
                    } xl:block rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                        2. Código real (
                        {LANG_OPTIONS.find((l) => l.id === preferredLanguage)?.label})
                      </span>
                      <label className="inline-flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={simulateError}
                          onChange={(e) => {
                            setSimulateError(e.target.checked);
                            setRunResult(null);
                          }}
                          className="rounded accent-[#FB7185]"
                        />
                        Probar error común
                      </label>
                    </div>
                    <pre className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-[13px] leading-6 text-[#F1F5F9] overflow-x-auto">
                      {lessonContent.realCode.snippets[preferredLanguage].map((line, i) => (
                        <div key={i} className="flex gap-3">
                          <span className="w-4 text-right text-[11px] text-[#64748B] select-none tabular-nums">
                            {i + 1}
                          </span>
                          <span>{line}</span>
                        </div>
                      ))}
                    </pre>
                  </div>
                </div>

                {/* Execution toolbar */}
                <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
                      <Terminal className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                      <span>
                        Consola interactiva local · Usa los valores configurados en el Paso 2
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRunRealCode}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#38BDF8] text-[#0B1120] text-xs font-semibold hover:bg-[#38BDF8]/90 transition-colors whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {simulateError ? 'Ejecutar con error' : 'Ejecutar código'}
                    </button>
                  </div>

                  {runResult && (
                    <div className="mt-4 space-y-3">
                      <pre
                        className={`rounded-xl p-4 font-mono text-xs leading-6 overflow-x-auto border ${
                          runResult.ok
                            ? 'bg-[#0B1120] text-[#34D399] border-[#1E293B]'
                            : 'bg-[#FB7185]/10 text-[#BE123C] dark:text-[#FB7185] border-[#FB7185]/40'
                        }`}
                      >
                        {runResult.consoleOutput}
                      </pre>

                      {!runResult.ok && runResult.spanishErrorTitle && (
                        <div className="rounded-xl border border-[#FB7185]/40 bg-white dark:bg-[#0B1120]/70 p-4 space-y-2">
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#BE123C] dark:text-[#FB7185]">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            Error explicado en español: {runResult.spanishErrorTitle}
                          </div>
                          <p className="text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                            {runResult.spanishErrorDetail}
                          </p>
                          {runResult.spanishErrorFix && (
                            <p className="text-xs font-mono text-[#059669] dark:text-[#34D399]">
                              Cómo corregirlo: {runResult.spanishErrorFix}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(4)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    Ir al reto gradual
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.section>
            )}

            {step === 4 && (
              <motion.section
                key={`${activeLesson.id}-step-4`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="max-w-[700px] space-y-6"
              >
                <div>
                  <div className="text-xs font-medium text-[#9333EA] dark:text-[#C084FC] mb-1">
                    Paso 4 de 4 · Reto gradual (3 micro-niveles)
                  </div>
                  <p className="text-[15px] text-[#475569] dark:text-[#94A3B8]">
                    Avanza sin saltos bruscos: primero completas, luego depuras un bug real y al final escribes desde cero con pistas opcionales.
                  </p>
                </div>

                {/* Micro-level switcher */}
                <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#1E293B]">
                  {[
                    { id: 1 as const, label: 'Nivel 1 · Completar' },
                    { id: 2 as const, label: 'Nivel 2 · Bug' },
                    { id: 3 as const, label: 'Nivel 3 · Desde cero' },
                  ].map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setChallengeLevel(lvl.id);
                      }}
                      className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                        challengeLevel === lvl.id
                          ? 'bg-[#C084FC]/20 text-[#7E22CE] dark:text-[#C084FC] font-semibold'
                          : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                      }`}
                    >
                      {solvedLevels[lvl.id] && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
                      )}
                      <span className="truncate">{lvl.label}</span>
                    </button>
                  ))}
                </div>

                {/* Level 1 */}
                {challengeLevel === 1 && (
                  <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 space-y-4">
                    <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                      {lessonContent.challenge.level1.prompt}
                    </p>
                    <div className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-sm text-[#F1F5F9] leading-7 overflow-x-auto">
                      <span className="whitespace-pre-wrap">
                        {lessonContent.challenge.level1.codeBefore}
                      </span>
                      <input
                        type="text"
                        value={level1Input}
                        onChange={(e) => {
                          setLevel1Input(e.target.value);
                          setLevel1Status('idle');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleVerifyLevel1();
                        }}
                        placeholder={lessonContent.challenge.level1.blankPlaceholder}
                        aria-label="Espacio por completar en el código"
                        className="inline-block w-24 mx-1 px-2 py-0.5 rounded bg-[#1E293B] border border-[#C084FC] text-[#38BDF8] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
                      />
                      <span className="whitespace-pre-wrap">
                        {lessonContent.challenge.level1.codeAfter}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleVerifyLevel1}
                        className="px-4 py-2 rounded-xl bg-[#0F172A] text-white dark:bg-[#C084FC] dark:text-[#0B1120] text-xs font-semibold hover:opacity-90 transition-opacity"
                      >
                        Comprobar Nivel 1
                      </button>
                      {level1Status === 'ok' && (
                        <button
                          type="button"
                          onClick={() => setChallengeLevel(2)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]"
                        >
                          Seguir al Nivel 2 <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {level1Status === 'ok' && (
                      <div className="rounded-xl border border-[#34D399]/40 bg-[#34D399]/10 p-3.5 text-xs text-[#065F46] dark:text-[#34D399]">
                        {lessonContent.challenge.level1.explanationSuccess}
                      </div>
                    )}
                    {level1Status === 'fail' && (
                      <div className="rounded-xl border border-[#FBBF24]/50 bg-[#FBBF24]/10 p-3.5 text-xs text-[#92400E] dark:text-[#FBBF24]">
                        Pista: {lessonContent.challenge.level1.explanationHint}
                      </div>
                    )}
                  </div>
                )}

                {/* Level 2 */}
                {challengeLevel === 2 && (
                  <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 space-y-4">
                    <div className="flex items-start gap-2.5">
                      <Bug className="w-4 h-4 text-[#FB7185] shrink-0 mt-0.5" />
                      <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                        {lessonContent.challenge.level2.prompt}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-3 font-mono text-[13px] space-y-1">
                      {lessonContent.challenge.level2.lines.map((line) => {
                        const picked = selectedBugLine === line.num;
                        const isCorrectBug =
                          picked && line.num === lessonContent.challenge.level2.bugLine;
                        return (
                          <button
                            key={line.num}
                            type="button"
                            onClick={() => {
                              setSelectedBugLine(line.num);
                              playSound(
                                line.num === lessonContent.challenge.level2.bugLine
                                  ? 'step'
                                  : 'error'
                              );
                            }}
                            className={`w-full text-left flex items-center gap-3 px-2.5 py-1.5 rounded-lg transition-colors ${
                              isCorrectBug
                                ? 'bg-[#FB7185]/20 text-[#FDA4AF]'
                                : picked
                                  ? 'bg-[#1E293B] text-[#F1F5F9]'
                                  : 'text-[#CBD5E1] hover:bg-[#1E293B]/60'
                            }`}
                          >
                            <span className="w-4 text-right text-[11px] text-[#64748B] tabular-nums">
                              {line.num}
                            </span>
                            <span className="whitespace-pre">{line.text || ' '}</span>
                          </button>
                        );
                      })}
                    </div>

                    {selectedBugLine !== null &&
                      selectedBugLine !== lessonContent.challenge.level2.bugLine && (
                        <div className="rounded-xl border border-[#FBBF24]/40 bg-[#FBBF24]/10 p-3 text-xs text-[#92400E] dark:text-[#FBBF24]">
                          La línea {selectedBugLine} funciona bien. Observa con atención dónde ocurre el error principal.
                        </div>
                      )}

                    {selectedBugLine === lessonContent.challenge.level2.bugLine && (
                      <div className="space-y-2.5 pt-2">
                        <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                          ¡Detectaste la línea {selectedBugLine}! Elige cómo corregir el bug:
                        </div>
                        {lessonContent.challenge.level2.fixOptions.map((opt) => {
                          const chosen = selectedFixId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handlePickFix(opt.id, opt.isCorrect)}
                              className={`w-full text-left rounded-xl border p-3.5 text-xs transition-colors ${
                                chosen && opt.isCorrect
                                  ? 'border-[#34D399] bg-[#34D399]/10 text-[#065F46] dark:text-[#34D399]'
                                  : chosen && !opt.isCorrect
                                    ? 'border-[#FB7185] bg-[#FB7185]/10 text-[#BE123C] dark:text-[#FB7185]'
                                    : 'border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#C084FC] text-[#0F172A] dark:text-[#F1F5F9]'
                              }`}
                            >
                              <div className="font-mono font-medium">{opt.label}</div>
                              {chosen && <div className="mt-1.5 font-sans">{opt.feedback}</div>}
                            </button>
                          );
                        })}
                        {level2Status === 'ok' && (
                          <div className="flex justify-end pt-1">
                            <button
                              type="button"
                              onClick={() => setChallengeLevel(3)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]"
                            >
                              Seguir al Nivel 3 <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Level 3 */}
                {challengeLevel === 3 && (
                  <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                        {lessonContent.challenge.level3.prompt}
                      </p>
                      <span className="font-mono text-xs text-[#475569] dark:text-[#94A3B8] shrink-0">
                        {LANG_OPTIONS.find((l) => l.id === preferredLanguage)?.label}
                      </span>
                    </div>

                    <textarea
                      value={level3Code}
                      onChange={(e) => setLevel3Code(e.target.value)}
                      rows={6}
                      spellCheck={false}
                      aria-label="Editor de código del Nivel 3"
                      className="w-full rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-[13px] leading-6 text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleVerifyLevel3}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] text-white dark:bg-[#C084FC] dark:text-[#0B1120] text-xs font-semibold hover:opacity-90 transition-opacity"
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          Validar solución
                        </button>

                        {visibleHints < lessonContent.challenge.level3.hints.length && (
                          <button
                            type="button"
                            onClick={() => {
                              playSound('click');
                              setVisibleHints((h) => h + 1);
                            }}
                            className="px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                          >
                            Ver pista ({visibleHints}/
                            {lessonContent.challenge.level3.hints.length})
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setLevel3Code(
                            lessonContent.challenge.level3.starterByLang[preferredLanguage]
                          );
                          setLevel3Validation(null);
                        }}
                        className="text-xs text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                      >
                        Reiniciar plantilla
                      </button>
                    </div>

                    {visibleHints > 0 && (
                      <div className="space-y-2">
                        {lessonContent.challenge.level3.hints
                          .slice(0, visibleHints)
                          .map((hint, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB] dark:bg-[#0B1120]/60 px-3.5 py-2.5 text-xs text-[#334155] dark:text-[#CBD5E1]"
                            >
                              <strong className="font-semibold text-[#9333EA] dark:text-[#C084FC]">
                                Pista {idx + 1}:{' '}
                              </strong>
                              {hint}
                            </div>
                          ))}
                      </div>
                    )}

                    {level3Validation && (
                      <div
                        className={`rounded-xl border p-4 space-y-2.5 ${
                          level3Validation.passed
                            ? 'border-[#34D399]/50 bg-[#34D399]/10'
                            : 'border-[#FBBF24]/50 bg-[#FBBF24]/10'
                        }`}
                      >
                        <div
                          className={`text-xs font-semibold ${
                            level3Validation.passed
                              ? 'text-[#065F46] dark:text-[#34D399]'
                              : 'text-[#92400E] dark:text-[#FBBF24]'
                          }`}
                        >
                          {level3Validation.message}
                        </div>
                        <ul className="space-y-1">
                          {level3Validation.checks.map((chk, idx) => (
                            <li
                              key={idx}
                              className="flex items-center gap-2 text-xs text-[#0F172A] dark:text-[#E2E8F0]"
                            >
                              <CheckCircle2
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  chk.ok ? 'text-[#34D399]' : 'text-[#94A3B8]'
                                }`}
                              />
                              <span>{chk.label}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Optional "Dato pro" expandable block */}
                <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setShowProTip((v) => !v);
                    }}
                    aria-expanded={showProTip}
                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7FB]/60 dark:hover:bg-[#0B1120]/40 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                      <span className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        Dato pro (opcional): {lessonContent.challenge.proTip.title}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#475569] dark:text-[#94A3B8] transition-transform ${
                        showProTip ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {showProTip && (
                    <div className="px-5 pb-5 pt-1 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
                      <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                        {lessonContent.challenge.proTip.body}
                      </p>
                      {lessonContent.challenge.proTip.example && (
                        <pre className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-3.5 font-mono text-xs text-[#38BDF8] overflow-x-auto">
                          {lessonContent.challenge.proTip.example}
                        </pre>
                      )}
                    </div>
                  )}
                </div>

                {/* Complete lesson & continue footer */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Anterior
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onCompleteLesson(activeLesson.id);
                        playSound('success');
                      }}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                        isCompleted
                          ? 'border border-[#34D399] bg-[#34D399]/15 text-[#059669] dark:text-[#34D399]'
                          : 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] hover:opacity-90'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isCompleted
                        ? isDbActive
                          ? 'Guardada en korabase-progreso.db'
                          : 'Lección completada (Modo libre)'
                        : allChallengesSolved
                          ? 'Completar lección'
                          : 'Marcar lección como completada'}
                    </button>

                    {nextLessonInModule ? (
                      <button
                        type="button"
                        onClick={() => {
                          playSound('step');
                          onSelectLesson(nextLessonInModule.id);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#38BDF8] transition-colors whitespace-nowrap"
                      >
                        Lección {nextLessonInModule.order}: {nextLessonInModule.title}
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    ) : (
                      onOpenNextModule &&
                      nextModuleTitle && (
                        <button
                          type="button"
                          onClick={() => {
                            playSound('step');
                            onOpenNextModule();
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#38BDF8] transition-colors whitespace-nowrap"
                        >
                          Siguiente módulo: {nextModuleTitle}
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      )
                    )}
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* Discreet "Lecturas abiertas recomendadas" at the bottom of module 1.1 */}
          {module.openReadings && (
            <div className="max-w-[700px]">{renderOpenReadings()}</div>
          )}
        </div>
      </div>
    </div>
  );
};
````

## `src/components/LocalDbModal.tsx`

````tsx
import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Database,
  Download,
  FolderOpen,
  HardDrive,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { KoraBaseDbState } from '../types/atlas';
import {
  SQLITE_SCHEMA_DDL,
  downloadDbFile,
  parseDbFile,
  supportsFileSystemAccess,
} from '../lib/storage';
import { SoundKind } from '../lib/sound';

interface LocalDbModalProps {
  isOpen: boolean;
  onClose: () => void;
  dbState: KoraBaseDbState | null;
  linkedFileName: string | null;
  onActivateDb: (withFilePicker: boolean) => Promise<void>;
  onImportDb: (imported: KoraBaseDbState) => void;
  onDisableDb: () => void;
  playSound: (kind: SoundKind) => void;
}

export const LocalDbModal: React.FC<LocalDbModalProps> = ({
  isOpen,
  onClose,
  dbState,
  linkedFileName,
  onActivateDb,
  onImportDb,
  onDisableDb,
  playSound,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showSchema, setShowSchema] = useState(false);

  const hasFsApi = supportsFileSystemAccess();

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseDbFile(text);
    if (!parsed) {
      playSound('error');
      setStatusMessage(
        'El archivo no tiene el formato de korabase-progreso.db. Selecciona un archivo exportado por KoraBase Atlas.'
      );
      return;
    }
    onImportDb({ ...parsed, archivo_nombre: file.name });
    playSound('success');
    setStatusMessage(`Archivo "${file.name}" cargado correctamente en memoria local.`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="db-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B1120]/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-[560px] max-h-[88vh] overflow-y-auto rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#38BDF8]/15 text-[#0284C7] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="db-modal-title"
                    className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    {dbState
                      ? 'Progreso local activo (.db)'
                      : 'Activar progreso local (.db)'}
                  </h2>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                    Sin cuentas, sin nube y sin rastreo. Tu avance vive solo en tu equipo.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana"
                className="p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-[#F5F7FB] dark:hover:bg-[#0B1120]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Privacy explanation */}
            <div className="mt-5 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB] dark:bg-[#0B1120]/70 p-4 space-y-2.5 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
              <div className="flex items-center gap-2 font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                <ShieldCheck className="w-4 h-4 text-[#059669] dark:text-[#34D399]" />
                Arquitectura 100% offline-first
              </div>
              <p>
                Por defecto KoraBase Atlas funciona en <strong>Modo libre</strong> y solo guarda
                en <code className="font-mono">localStorage</code> tus preferencias visuales (tema,
                sonido, lenguaje preferido y bienvenida).
              </p>
              <p>
                Al activar el archivo local{' '}
                <code className="font-mono text-[#0284C7] dark:text-[#38BDF8]">
                  korabase-progreso.db
                </code>
                , se habilitan el bloque <strong>Continuar donde lo dejaste</strong> y las cuatro
                tablas SQLite:{' '}
                <code className="font-mono">usuario_config</code>,{' '}
                <code className="font-mono">lecciones_completadas</code>,{' '}
                <code className="font-mono">retos_resueltos</code> y{' '}
                <code className="font-mono">repasos_srs</code>.
              </p>
            </div>

            {/* Current state summary if active */}
            {dbState && (
              <div className="mt-4 rounded-xl border border-[#34D399]/40 bg-[#34D399]/10 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#065F46] dark:text-[#34D399]">
                    <CheckCircle2 className="w-4 h-4" />
                    {linkedFileName
                      ? `Sincronizado con disco: ${linkedFileName}`
                      : `Activo: ${dbState.archivo_nombre}`}
                  </div>
                  <span className="font-mono text-[11px] text-[#475569] dark:text-[#94A3B8]">
                    SQLite local
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-white/80 dark:bg-[#111A2E] p-2.5 border border-[#E2E8F0] dark:border-[#1E293B]">
                    <div className="font-mono text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                      {dbState.lecciones_completadas.filter((l) => l.completada).length}
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                      Lecciones
                    </div>
                  </div>
                  <div className="rounded-lg bg-white/80 dark:bg-[#111A2E] p-2.5 border border-[#E2E8F0] dark:border-[#1E293B]">
                    <div className="font-mono text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                      {dbState.retos_resueltos.length}
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                      Retos
                    </div>
                  </div>
                  <div className="rounded-lg bg-white/80 dark:bg-[#111A2E] p-2.5 border border-[#E2E8F0] dark:border-[#1E293B]">
                    <div className="font-mono text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                      {dbState.repasos_srs.length}
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                      Repasos SRS
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Toggleable SQLite DDL schema preview */}
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowSchema((s) => !s)}
                className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] hover:underline"
              >
                {showSchema
                  ? 'Ocultar esquema SQLite'
                  : 'Ver esquema SQLite (4 tablas locales)'}
              </button>
              {showSchema && (
                <pre className="mt-2 rounded-xl bg-[#0B1120] border border-[#1E293B] p-3.5 font-mono text-[11px] leading-5 text-[#CBD5E1] overflow-x-auto max-h-52">
                  {SQLITE_SCHEMA_DDL}
                </pre>
              )}
            </div>

            {statusMessage && (
              <div className="mt-4 rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-3.5 py-2.5 text-xs text-[#0F172A] dark:text-[#E2E8F0]">
                {statusMessage}
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 flex flex-col gap-2.5">
              {!dbState ? (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      await onActivateDb(false);
                      playSound('success');
                      setStatusMessage(
                        'Progreso local activado. Puedes exportar korabase-progreso.db en cualquier momento.'
                      );
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] text-sm font-semibold hover:opacity-90 transition-opacity"
                  >
                    <HardDrive className="w-4 h-4" />
                    Activar korabase-progreso.db ahora
                  </button>

                  {hasFsApi && (
                    <button
                      type="button"
                      onClick={async () => {
                        await onActivateDb(true);
                        playSound('success');
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0B1120] text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#38BDF8] transition-colors"
                    >
                      <FolderOpen className="w-4 h-4 text-[#38BDF8]" />
                      Vincular archivo real con File System Access API
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    Importar un korabase-progreso.db existente
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      downloadDbFile(dbState);
                      playSound('success');
                      setStatusMessage('Archivo korabase-progreso.db descargado.');
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    <Download className="w-4 h-4" />
                    Exportar .db
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#38BDF8] transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    Importar .db
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onDisableDb();
                      playSound('click');
                      setStatusMessage('Regresaste a Modo libre. No se guarda progreso.');
                    }}
                    className="sm:col-span-2 px-4 py-2 rounded-xl text-xs font-medium text-[#BE123C] dark:text-[#FB7185] hover:bg-[#FB7185]/10 transition-colors"
                  >
                    Desconectar y volver a Modo libre
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept=".db,.sqlite,.json,.sql"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
````

## `src/components/CommandPalette.tsx`

````tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, BookOpen, Compass, Search, Terminal, X } from 'lucide-react';
import { ALL_LESSONS } from '../data/curriculum';
import { COMMAND_ENTRIES, ENCYCLOPEDIA_ENTRIES } from '../data/atlasData';
import { NavSection } from '../types/atlas';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenModule: (moduleId: string, lessonId?: string) => void;
  onNavigate: (section: NavSection, subTab?: string) => void;
}

interface SearchResult {
  id: string;
  kind: 'Lección' | 'Enciclopedia' | 'Comando';
  title: string;
  subtitle: string;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onOpenModule,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isOpen]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();

    const moduleResults: SearchResult[] = ALL_LESSONS.filter(
      ({ module: m, lesson: l }) =>
        !q ||
        l.title.toLowerCase().includes(q) ||
        l.shortSummary.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.area.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
    )
      .slice(0, q ? 8 : 6)
      .map(({ module: m, lesson: l }) => ({
        id: l.id,
        kind: 'Lección',
        title:
          m.lessons.length > 1
            ? `${m.stageNumber}.${m.orderInStage}.${l.order} ${l.title}`
            : `${m.stageNumber}.${m.orderInStage} ${m.title}`,
        subtitle: `${m.title} · ${m.area} · ${l.durationMin} min`,
        action: () => {
          onOpenModule(m.id, l.id);
          onClose();
        },
      }));

    const encResults: SearchResult[] = ENCYCLOPEDIA_ENTRIES.filter(
      (e) =>
        !q ||
        e.term.toLowerCase().includes(q) ||
        e.oneLiner.toLowerCase().includes(q) ||
        e.analogy.toLowerCase().includes(q)
    )
      .slice(0, q ? 5 : 3)
      .map((e) => ({
        id: e.id,
        kind: 'Enciclopedia',
        title: e.term,
        subtitle: e.oneLiner,
        action: () => {
          onNavigate('atlas', 'enciclopedia');
          onClose();
        },
      }));

    const cmdResults: SearchResult[] = COMMAND_ENTRIES.filter(
      (c) =>
        !q ||
        c.command.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    )
      .slice(0, q ? 5 : 2)
      .map((c) => ({
        id: c.id,
        kind: 'Comando',
        title: c.command,
        subtitle: `${c.category} · ${c.description}`,
        action: () => {
          onNavigate('atlas', 'comandos');
          onClose();
        },
      }));

    return [...moduleResults, ...encResults, ...cmdResults];
  }, [query, onOpenModule, onNavigate, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Buscador global del atlas"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B1120]/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="relative z-10 w-full max-w-[580px] rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] shadow-xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E2E8F0] dark:border-[#1E293B]">
              <Search className="w-4 h-4 text-[#475569] dark:text-[#94A3B8] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') onClose();
                  if (e.key === 'Enter' && results[0]) results[0].action();
                }}
                placeholder="Buscar lecciones, conceptos, SQL, Git, Docker..."
                className="w-full bg-transparent text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#94A3B8] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar buscador"
                className="p-1 rounded-md text-[#475569] dark:text-[#94A3B8] hover:bg-[#F5F7FB] dark:hover:bg-[#0B1120]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#475569] dark:text-[#94A3B8]">
                  Sin resultados para “{query}”. Prueba con “SQL”, “Docker” o “Lógica”.
                </div>
              ) : (
                <ul className="space-y-0.5">
                  {results.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={item.action}
                        className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#F5F7FB] dark:hover:bg-[#0B1120]/80 flex items-center justify-between gap-3 transition-colors group"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="mt-0.5 text-[#475569] dark:text-[#94A3B8] shrink-0">
                            {item.kind === 'Lección' ? (
                              <Compass className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                            ) : item.kind === 'Enciclopedia' ? (
                              <BookOpen className="w-4 h-4 text-[#9333EA] dark:text-[#C084FC]" />
                            ) : (
                              <Terminal className="w-4 h-4 text-[#059669] dark:text-[#34D399]" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div
                              className={`text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] truncate ${
                                item.kind === 'Comando' ? 'font-mono text-xs' : ''
                              }`}
                            >
                              {item.title}
                            </div>
                            <div className="text-xs text-[#475569] dark:text-[#94A3B8] truncate">
                              {item.kind} · {item.subtitle}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/50 flex items-center justify-between text-[11px] text-[#475569] dark:text-[#94A3B8]">
              <span>Navega todo el atlas sin conexión</span>
              <span className="font-mono">Enter abrir · Esc cerrar</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
````

