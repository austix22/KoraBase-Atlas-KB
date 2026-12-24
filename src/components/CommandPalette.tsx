import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Compass,
  FileText,
  FlaskConical,
  Layers,
  Search,
  Terminal,
  X,
} from '../lib/icons';
import { ALL_LESSONS, ALL_MODULES } from '../data/curriculum';
import { COMMAND_ENTRIES, ENCYCLOPEDIA_ENTRIES } from '../data/atlasData';
import { PRODUCTION_TECH_GUIDES, TECH_CATEGORY_MAP } from '../data/techEncyclopedia';
import { WORK_TEMPLATES } from '../data/workTemplates';
import { PORTFOLIO_STAGES } from '../data/portfolioData';
import { LAB_CATALOG, LabId } from './labs/labTypes';
import { NavSection } from '../types/atlas';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenModule: (moduleId: string, lessonId?: string) => void;
  onOpenChallenge: (moduleId: string) => void;
  onOpenLab?: (labId: LabId) => void;
  onOpenTechGuide: (techId: string) => void;
  onOpenTemplate?: (templateId: string) => void;
  onNavigate: (section: NavSection, subTab?: string) => void;
}

interface SearchResult {
  id: string;
  kind:
    | 'Lección'
    | 'Módulo'
    | 'Simulador'
    | 'Plantilla'
    | 'Portafolio'
    | 'Tecnología'
    | 'Reto'
    | 'Enciclopedia'
    | 'Comando';
  title: string;
  subtitle: string;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onOpenModule,
  onOpenChallenge,
  onOpenLab,
  onOpenTechGuide,
  onOpenTemplate,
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

    // 1. All 11 offline simulators (including Rayos X, SQL Visual, Grafo Git, Inspector HTTP, Red + AppSec, Escenarios Laborales)
    const simulatorResults: SearchResult[] = LAB_CATALOG.filter((lab) => {
      if (!q) return ['rayosx', 'netsec', 'laboral'].includes(lab.id);
      return (
        lab.id.toLowerCase().includes(q) ||
        lab.title.toLowerCase().includes(q) ||
        lab.shortLabel.toLowerCase().includes(q) ||
        lab.subtitle.toLowerCase().includes(q) ||
        lab.simulatesSummary.toLowerCase().includes(q) ||
        lab.stageLabel.toLowerCase().includes(q) ||
        `etapa ${lab.stageNumber} simulador laboratorio ${lab.moduleLabel}`
          .toLowerCase()
          .includes(q)
      );
    })
      .slice(0, q ? 6 : 3)
      .map((lab) => ({
        id: `sim-${lab.id}`,
        kind: 'Simulador',
        title: lab.title,
        subtitle: `${lab.stageLabel} · ${lab.difficulty}`,
        action: () => {
          if (onOpenLab) {
            onOpenLab(lab.id);
          } else {
            onNavigate('simuladores');
          }
          onClose();
        },
      }));

    // 2. Plantillas de Trabajo (Atlas)
    const templateResults: SearchResult[] = WORK_TEMPLATES.filter((tpl) => {
      if (!q) return ['tpl-readme', 'tpl-star'].includes(tpl.id);
      return (
        tpl.title.toLowerCase().includes(q) ||
        tpl.shortTitle.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q) ||
        tpl.whenToUse.toLowerCase().includes(q) ||
        tpl.formatLabel.toLowerCase().includes(q) ||
        `plantilla plantillas trabajo etapa ${tpl.relatedStage}`.includes(q) ||
        tpl.keywords.some((k) => k.toLowerCase().includes(q))
      );
    })
      .slice(0, q ? 6 : 2)
      .map((tpl) => ({
        id: `tpl-${tpl.id}`,
        kind: 'Plantilla',
        title: tpl.title,
        subtitle: `${tpl.category} · ${tpl.formatLabel} · Copiable 1 clic`,
        action: () => {
          if (onOpenTemplate) {
            onOpenTemplate(tpl.id);
          } else {
            onNavigate('atlas', 'plantillas');
          }
          onClose();
        },
      }));

    // 3. Mi Portafolio + 6-stage deliverables
    const portfolioMatchesMain =
      !q ||
      'mi portafolio checklist github exportar markdown md resumen proyectos etapas'.includes(q) ||
      PORTFOLIO_STAGES.some(
        (stage) =>
          stage.deliverableTitle.toLowerCase().includes(q) ||
          stage.stageTitle.toLowerCase().includes(q) ||
          stage.checks.some((c) => c.label.toLowerCase().includes(q))
      );

    const portfolioResults: SearchResult[] = portfolioMatchesMain
      ? [
          {
            id: 'portfolio-main',
            kind: 'Portafolio',
            title: 'Mi Portafolio (Checklist de 6 etapas y exportar .md)',
            subtitle:
              'Guarda enlaces de GitHub/demo en localStorage y descarga PORTAFOLIO_KORABASE.md',
            action: () => {
              onNavigate('portafolio');
              onClose();
            },
          },
        ]
      : [];

    // 4. Modules across Stages 1 to 6 (ensures Stage 6 modules appear immediately when searching "etapa 6", "feedback", "star", etc.)
    const moduleMatchResults: SearchResult[] = q
      ? ALL_MODULES.filter(
          (m) =>
            m.title.toLowerCase().includes(q) ||
            m.shortDescription.toLowerCase().includes(q) ||
            m.area.toLowerCase().includes(q) ||
            `etapa ${m.stageNumber} ${m.stageNumber}.${m.orderInStage}`.includes(q) ||
            m.tags.some((t) => t.toLowerCase().includes(q))
        )
          .slice(0, 5)
          .map((m) => ({
            id: `mod-${m.id}`,
            kind: 'Módulo',
            title: `${m.stageNumber}.${m.orderInStage} ${m.title}`,
            subtitle: `Etapa ${m.stageNumber} · ${m.lessons.length} lecciones · ${m.area}`,
            action: () => {
              onOpenModule(m.id, m.lessons[0]?.id);
              onClose();
            },
          }))
      : [];

    // 5. Individual lessons across Stages 1 to 6 (includes Stage 6 lessons 6.1–6.4)
    const lessonResults: SearchResult[] = ALL_LESSONS.filter(({ module: m, lesson: l }) => {
      if (!q) {
        return (
          l.id === 'm11-l1-algoritmo-eps' ||
          m.stageNumber === 6 && l.order === 1 && m.orderInStage === 1
        );
      }
      return (
        l.title.toLowerCase().includes(q) ||
        l.shortSummary.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.area.toLowerCase().includes(q) ||
        `etapa ${m.stageNumber} ${m.stageNumber}.${m.orderInStage} ${m.stageNumber}.${m.orderInStage}.${l.order}`.includes(
          q
        ) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
      .slice(0, q ? 8 : 2)
      .map(({ module: m, lesson: l }) => ({
        id: l.id,
        kind: 'Lección',
        title:
          m.lessons.length > 1
            ? `${m.stageNumber}.${m.orderInStage}.${l.order} ${l.title}`
            : `${m.stageNumber}.${m.orderInStage} ${m.title}`,
        subtitle: `Etapa ${m.stageNumber} · ${m.title} · ${l.durationMin} min`,
        action: () => {
          onOpenModule(m.id, l.id);
          onClose();
        },
      }));

    // 6. Production Tech Guides (103 guides)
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
      .slice(0, 5)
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
          ['react-vite-ts', 'docker', 'owasp-top-10'].includes(t.id)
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

    // 7. Challenges
    const challengeResults: SearchResult[] = ALL_MODULES.filter(
      (m) =>
        !q ||
        `reto ${m.title}`.toLowerCase().includes(q) ||
        `etapa ${m.stageNumber} ${m.stageNumber}.${m.orderInStage}`.includes(q) ||
        m.area.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
    )
      .slice(0, q ? 3 : 1)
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

    // 8. Encyclopedia
    const encResults: SearchResult[] = ENCYCLOPEDIA_ENTRIES.filter(
      (e) =>
        !q ||
        e.term.toLowerCase().includes(q) ||
        e.oneLiner.toLowerCase().includes(q) ||
        e.analogy.toLowerCase().includes(q) ||
        e.analogyTitle.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
    )
      .slice(0, q ? 3 : 1)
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

    // 9. Commands
    const cmdResults: SearchResult[] = COMMAND_ENTRIES.filter(
      (c) =>
        !q ||
        c.command.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    )
      .slice(0, q ? 3 : 1)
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
      ...simulatorResults,
      ...templateResults,
      ...portfolioResults,
      ...moduleMatchResults,
      ...lessonResults,
      ...techResults,
      ...featuredTechWhenEmpty,
      ...challengeResults,
      ...encResults,
      ...cmdResults,
    ];
  }, [
    query,
    onOpenModule,
    onOpenChallenge,
    onOpenLab,
    onOpenTechGuide,
    onOpenTemplate,
    onNavigate,
    onClose,
  ]);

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
            className="fixed inset-0 bg-[#0F172A]/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-[660px] rounded-2xl border border-[#CBD5E1] dark:border-[#2A3B5E] bg-[#FFFFFF] dark:bg-[#111A2E] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#D6E4F5] dark:border-[#233252]">
              <Search className="w-5 h-5 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') onClose();
                  if (e.key === 'Enter' && results[0]) results[0].action();
                }}
                placeholder="Buscar Etapa 6, simuladores, plantillas (PR, ADR, STAR), portafolio, SQL..."
                className="w-full bg-transparent text-base font-medium text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#98A4C7] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar buscador"
                className="p-1.5 rounded-xl text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F0F9FF] dark:hover:bg-[#1B2C4E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-2.5">
              {results.length === 0 ? (
                <div className="py-10 text-center text-base font-medium text-[#475569] dark:text-[#C5CEEA]">
                  Sin resultados para “{query}”. Prueba con “Etapa 6”, “AppSec”, “STAR”, “ADR”, “Portafolio” o “SQL”.
                </div>
              ) : (
                <ul className="space-y-1">
                  {results.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={item.action}
                        className="w-full text-left px-3.5 py-3 rounded-xl hover:bg-[#F0F9FF] dark:hover:bg-[#162744] flex items-center justify-between gap-3 transition-colors group"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="mt-0.5 shrink-0">
                            {item.kind === 'Lección' || item.kind === 'Módulo' ? (
                              <Compass className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                            ) : item.kind === 'Simulador' ? (
                              <FlaskConical className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                            ) : item.kind === 'Plantilla' ? (
                              <FileText className="w-4 h-4 text-[#EA7A2E] dark:text-[#FDBA74]" />
                            ) : item.kind === 'Portafolio' ? (
                              <Briefcase className="w-4 h-4 text-[#0D9488] dark:text-[#2DD4BF]" />
                            ) : item.kind === 'Tecnología' ? (
                              <Layers className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                            ) : item.kind === 'Reto' ? (
                              <FlaskConical className="w-4 h-4 text-[#0D9488] dark:text-[#2DD4BF]" />
                            ) : item.kind === 'Enciclopedia' ? (
                              <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                            ) : (
                              <Terminal className="w-4 h-4 text-[#55967F] dark:text-[#9EE6CA]" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div
                              className={`text-[15px] font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-snug ${
                                item.kind === 'Comando' ? 'font-mono text-sm' : ''
                              }`}
                            >
                              {item.title}
                            </div>
                            <div className="text-sm font-medium text-[#475569] dark:text-[#C5CEEA] truncate">
                              {item.kind} · {item.subtitle}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[#D6E4F5] dark:border-[#233252] bg-gradient-to-r from-[#F0F9FF] to-[#E0F2FE] dark:from-[#101730] dark:to-[#10203A] flex items-center justify-between text-xs font-semibold text-[#475569] dark:text-[#C5CEEA]">
              <span>Indexa 6 etapas, 11 simuladores, plantillas, portafolio y atlas sin conexión</span>
              <span className="font-mono">Enter abrir · Esc cerrar</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
