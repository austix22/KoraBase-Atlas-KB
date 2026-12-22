import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FlaskConical,
  Layers,
  Search,
  Terminal,
  X,
} from '../lib/icons';
import { ALL_LESSONS, ALL_MODULES } from '../data/curriculum';
import { COMMAND_ENTRIES, ENCYCLOPEDIA_ENTRIES } from '../data/atlasData';
import { PRODUCTION_TECH_GUIDES, TECH_CATEGORY_MAP } from '../data/techEncyclopedia';
import { NavSection } from '../types/atlas';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenModule: (moduleId: string, lessonId?: string) => void;
  onOpenChallenge: (moduleId: string) => void;
  onOpenTechGuide: (techId: string) => void;
  onNavigate: (section: NavSection, subTab?: string) => void;
}

interface SearchResult {
  id: string;
  kind: 'Lección' | 'Tecnología' | 'Reto' | 'Enciclopedia' | 'Comando';
  title: string;
  subtitle: string;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onOpenModule,
  onOpenChallenge,
  onOpenTechGuide,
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

    const techResults: SearchResult[] = PRODUCTION_TECH_GUIDES.filter((t) => {
      if (!q) return false;
      const cat = TECH_CATEGORY_MAP[t.categoryId];
      return (
        t.name.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.productionPurpose.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q)) ||
        cat.label.toLowerCase().includes(q)
      );
    })
      .slice(0, 6)
      .map((t) => ({
        id: `tech-${t.id}`,
        kind: 'Tecnología',
        title: t.name,
        subtitle: `${TECH_CATEGORY_MAP[t.categoryId].shortLabel} · ${t.subtitle}`,
        action: () => {
          onOpenTechGuide(t.id);
          onClose();
        },
      }));

    const featuredTechWhenEmpty: SearchResult[] = !q
      ? PRODUCTION_TECH_GUIDES.filter((t) =>
          ['react-vite-ts', 'postgresql', 'docker', 'owasp-top-10'].includes(t.id)
        ).map((t) => ({
          id: `tech-${t.id}`,
          kind: 'Tecnología',
          title: t.name,
          subtitle: `${TECH_CATEGORY_MAP[t.categoryId].shortLabel} · Guía práctica de producción`,
          action: () => {
            onOpenTechGuide(t.id);
            onClose();
          },
        }))
      : [];

    const moduleResults: SearchResult[] = ALL_LESSONS.filter(
      ({ module: m, lesson: l }) =>
        !q ||
        l.title.toLowerCase().includes(q) ||
        l.shortSummary.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.area.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
    )
      .slice(0, q ? 5 : 4)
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

    const challengeResults: SearchResult[] = ALL_MODULES.filter(
      (m) =>
        !q ||
        `reto ${m.title}`.toLowerCase().includes(q) ||
        m.area.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
    )
      .slice(0, q ? 3 : 2)
      .map((m) => ({
        id: `reto-${m.id}`,
        kind: 'Reto',
        title: `Reto: ${m.title}`,
        subtitle: `Etapa ${m.stageNumber} · 3 micro-niveles (completar, bug, desde cero)`,
        action: () => {
          onOpenChallenge(m.id);
          onClose();
        },
      }));

    const encResults: SearchResult[] = ENCYCLOPEDIA_ENTRIES.filter(
      (e) =>
        !q ||
        e.term.toLowerCase().includes(q) ||
        e.oneLiner.toLowerCase().includes(q) ||
        e.analogy.toLowerCase().includes(q) ||
        e.analogyTitle.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
    )
      .slice(0, q ? 3 : 2)
      .map((e) => ({
        id: e.id,
        kind: 'Enciclopedia',
        title: e.term,
        subtitle: `${e.category} · ${e.analogyTitle}`,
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
      .slice(0, q ? 3 : 2)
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

    return [
      ...techResults,
      ...moduleResults,
      ...featuredTechWhenEmpty,
      ...challengeResults,
      ...encResults,
      ...cmdResults,
    ];
  }, [query, onOpenModule, onOpenChallenge, onOpenTechGuide, onNavigate, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Buscador global del atlas"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#110D26]/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-[640px] rounded-3xl border border-[#DDD2FA] dark:border-[#494178] bg-[#FFFFFF] dark:bg-[#141C35] shadow-2xl overflow-hidden"
          >
            <div className="h-1 w-full atlas-pastel-bar" />
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#D6E4F5] dark:border-[#233252]">
              <Search className="w-5 h-5 text-[#7C6CF6] dark:text-[#A78BFA] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') onClose();
                  if (e.key === 'Enter' && results[0]) results[0].action();
                }}
                placeholder="Buscar lecciones, tecnologías (React, Kafka, Docker, OWASP), retos..."
                className="w-full bg-transparent text-base font-medium text-[#181432] dark:text-[#F8FAFC] placeholder:text-[#6B628F] dark:placeholder:text-[#98A4C7] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar buscador"
                className="p-1.5 rounded-xl text-[#4A4370] dark:text-[#C5CEEA] hover:bg-[#F5F1FF] dark:hover:bg-[#1E274E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-2.5">
              {results.length === 0 ? (
                <div className="py-10 text-center text-base font-medium text-[#4A4370] dark:text-[#C5CEEA]">
                  Sin resultados para “{query}”. Prueba con “SQL”, “Kafka”, “Docker”, “OWASP” o “RAG”.
                </div>
              ) : (
                <ul className="space-y-1">
                  {results.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={item.action}
                        className="w-full text-left px-3.5 py-3 rounded-2xl hover:bg-gradient-to-r hover:from-[#F6F1FF] hover:to-[#E0F2FE] dark:hover:from-[#1D244A] dark:hover:to-[#172B4A] flex items-center justify-between gap-3 transition-colors group"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="mt-0.5 shrink-0">
                            {item.kind === 'Lección' ? (
                              <Compass className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                            ) : item.kind === 'Tecnología' ? (
                              <Layers className="w-4 h-4 text-[#7C6CF6] dark:text-[#38BDF8]" />
                            ) : item.kind === 'Reto' ? (
                              <FlaskConical className="w-4 h-4 text-[#7C6CF6] dark:text-[#A78BFA]" />
                            ) : item.kind === 'Enciclopedia' ? (
                              <BookOpen className="w-4 h-4 text-[#7C6CF6] dark:text-[#A78BFA]" />
                            ) : (
                              <Terminal className="w-4 h-4 text-[#55967F] dark:text-[#9EE6CA]" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div
                              className={`text-[15px] font-bold text-[#181432] dark:text-[#F8FAFC] leading-snug ${
                                item.kind === 'Comando' ? 'font-mono text-sm' : ''
                              }`}
                            >
                              {item.title}
                            </div>
                            <div className="text-sm font-medium text-[#4A4370] dark:text-[#C5CEEA] truncate">
                              {item.kind} · {item.subtitle}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#7C6CF6] dark:text-[#38BDF8] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[#D6E4F5] dark:border-[#233252] bg-gradient-to-r from-[#F7F2FF] to-[#E0F2FE] dark:from-[#101730] dark:to-[#10203A] flex items-center justify-between text-xs font-semibold text-[#4A4370] dark:text-[#C5CEEA]">
              <span>Navega lecciones, retos y atlas sin conexión</span>
              <span className="font-mono">Enter abrir · Esc cerrar</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
