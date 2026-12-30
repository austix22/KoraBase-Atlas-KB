import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  FlaskConical,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from '../lib/icons';
import {
  COMMAND_ENTRIES,
  ENCYCLOPEDIA_ENTRIES,
  SETUP_STEPS,
} from '../data/atlasData';
import {
  PRODUCTION_TECH_GUIDES,
  TECH_CATEGORIES,
  TECH_CATEGORY_MAP,
  findTechGuideById,
} from '../data/techEncyclopedia';
import {
  CommandCategory,
  EncyclopediaCategory,
  ProductionTechGuide,
  TechCategoryId,
} from '../types/atlas';
import { SoundKind } from '../lib/sound';
import { LAB_BY_ID, LAB_CATALOG, LabId } from './labs/labTypes';
import { useI18n } from '../lib/i18n';
import { VideoResourcesLibrary } from './VideoResourcesPanel';
import { WorkTemplatesPanel } from './WorkTemplatesPanel';

export type AtlasTab =
  | 'enciclopedia'
  | 'comandos'
  | 'setup'
  | 'lenguajes'
  | 'plantillas'
  | 'videos';

interface AtlasViewProps {
  activeTab: AtlasTab;
  onTabChange: (tab: AtlasTab) => void;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  onOpenLab?: (labId: LabId) => void;
  onOpenPortfolio?: () => void;
  playSound: (kind: SoundKind) => void;
  initialTechId?: string | null;
  onClearInitialTech?: () => void;
  initialTemplateId?: string | null;
  onClearInitialTemplate?: () => void;
  onOpenGlobalSearch?: () => void;
}

function getLabForCommandCategory(cat: CommandCategory): LabId {
  switch (cat) {
    case 'SQL':
      return 'sql';
    case 'Docker':
      return 'docker';
    case 'HTTP':
      return 'http';
    default:
      return 'terminal';
  }
}

function getLabForEncyclopedia(category: EncyclopediaCategory, term: string): LabId {
  const t = term.toLowerCase();
  if (t.includes('docker') || t.includes('contenedor')) return 'docker';
  if (t.includes('git') || t.includes('rama') || t.includes('terminal')) return 'terminal';
  if (t.includes('sql') || t.includes('join') || t.includes('acid') || category === 'Bases de Datos') {
    return 'sql';
  }
  if (t.includes('http') || t.includes('api') || t.includes('rest') || category === 'Redes') {
    return 'http';
  }
  if (t.includes('algoritmo') || t.includes('flujo') || t.includes('arquitectura')) return 'flujo';
  if (category === 'Infraestructura') return 'docker';
  return 'memoria';
}

function getLabForTechGuide(guide: ProductionTechGuide): LabId | null {
  const id = guide.id.toLowerCase();
  if (
    id.includes('docker') ||
    id.includes('compose') ||
    id.includes('kubernetes') ||
    id.includes('caddy') ||
    id.includes('nginx')
  ) {
    return 'docker';
  }
  if (id.includes('git') || id.includes('bash') || id.includes('powershell') || id.includes('linux')) {
    return 'terminal';
  }
  switch (guide.categoryId) {
    case 'databases-orms':
      return 'sql';
    case 'frontend-ui':
    case 'mobile-desktop':
      return 'web';
    case 'backend-apis':
    case 'security-appsec':
    case 'testing-qa':
      return 'http';
    case 'containers-devops':
    case 'networking-deploy':
    case 'observability':
      return 'docker';
    case 'vcs-workflow-docs':
      return 'terminal';
    case 'messaging-queues':
      return 'flujo';
    case 'data-automation-ai':
      return 'memoria';
    default:
      return null;
  }
}

const ENC_CATEGORIES: Array<'Todos' | EncyclopediaCategory> = [
  'Todos',
  'Arquitectura',
  'Redes',
  'Bases de Datos',
  'Código',
  'Seguridad',
  'Infraestructura',
];

const CMD_CATEGORIES: Array<'Todos' | CommandCategory> = [
  'Todos',
  'Git',
  'SQL',
  'Docker',
  'Linux/Bash',
  'PowerShell/CMD',
  'HTTP',
];

export const AtlasView: React.FC<AtlasViewProps> = ({
  activeTab,
  onTabChange,
  onOpenModule,
  onOpenLab,
  onOpenPortfolio,
  playSound,
  initialTechId,
  onClearInitialTech,
  initialTemplateId,
  onClearInitialTemplate,
  onOpenGlobalSearch,
}) => {
  const { t } = useI18n();
  const [encSearch, setEncSearch] = useState('');
  const [encCategory, setEncCategory] = useState<'Todos' | EncyclopediaCategory>('Todos');
  const [cmdCategory, setCmdCategory] = useState<'Todos' | CommandCategory>('Todos');
  const [techCategory, setTechCategory] = useState<'all' | TechCategoryId>('all');
  const [techSearch, setTechSearch] = useState('');
  const [activeTechGuide, setActiveTechGuide] = useState<ProductionTechGuide | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [osTab, setOsTab] = useState<'windows' | 'macos' | 'linux'>('windows');
  const [checkedSetup, setCheckedSetup] = useState<Record<string, boolean>>({});

  // Open a specific production tech guide when jumped to from Ctrl+K
  useEffect(() => {
    if (initialTechId && activeTab === 'lenguajes') {
      const found = findTechGuideById(initialTechId);
      if (found) {
        setActiveTechGuide(found);
      }
      onClearInitialTech?.();
    }
  }, [initialTechId, activeTab, onClearInitialTech]);

  // Close open tech guide modal on Escape key
  useEffect(() => {
    if (!activeTechGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTechGuide(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTechGuide]);

  const filteredEnc = useMemo(() => {
    const q = encSearch.trim().toLowerCase();
    return ENCYCLOPEDIA_ENTRIES.filter((e) => {
      const catMatch = encCategory === 'Todos' || e.category === encCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        e.term.toLowerCase().includes(q) ||
        e.analogy.toLowerCase().includes(q) ||
        e.analogyTitle.toLowerCase().includes(q) ||
        e.oneLiner.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      );
    });
  }, [encSearch, encCategory]);

  const filteredCommands = useMemo(() => {
    if (cmdCategory === 'Todos') return COMMAND_ENTRIES;
    return COMMAND_ENTRIES.filter((c) => c.category === cmdCategory);
  }, [cmdCategory]);

  const techCountsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of PRODUCTION_TECH_GUIDES) {
      counts[item.categoryId] = (counts[item.categoryId] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredTechGuides = useMemo(() => {
    const q = techSearch.trim().toLowerCase();
    return PRODUCTION_TECH_GUIDES.filter((item) => {
      if (techCategory !== 'all' && item.categoryId !== techCategory) return false;
      if (!q) return true;
      const cat = TECH_CATEGORY_MAP[item.categoryId];
      return (
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.productionPurpose.toLowerCase().includes(q) ||
        item.whenToUse.toLowerCase().includes(q) ||
        item.typicalPitfall.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q)) ||
        cat.label.toLowerCase().includes(q)
      );
    });
  }, [techCategory, techSearch]);

  const groupedTechByCategory = useMemo(() => {
    return TECH_CATEGORIES.map((cat) => ({
      category: cat,
      items: filteredTechGuides.filter((item) => item.categoryId === cat.id),
    })).filter((group) => group.items.length > 0);
  }, [filteredTechGuides]);

  const activeGuideIndex = useMemo(() => {
    if (!activeTechGuide) return -1;
    return filteredTechGuides.findIndex((g) => g.id === activeTechGuide.id);
  }, [activeTechGuide, filteredTechGuides]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    playSound('copy');
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
  };

  const completedSetupCount = Object.values(checkedSetup).filter(Boolean).length;

  const renderTechCard = (guide: ProductionTechGuide, showCategoryLabel: boolean) => {
    const cat = TECH_CATEGORY_MAP[guide.categoryId];
    return (
      <motion.article
        key={guide.id}
        layout="position"
        whileHover={{ y: -3 }}
        className="atlas-card rounded-3xl p-6 flex flex-col justify-between gap-4 hover:border-[#0284C7] dark:hover:border-[#38BDF8] transition-colors group"
      >
        <button
          type="button"
          onClick={() => {
            playSound('step');
            setActiveTechGuide(guide);
          }}
          className="text-left space-y-2.5 rounded-xl"
        >
          <div className="text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] truncate">
            {showCategoryLabel
              ? `${String(cat.order).padStart(2, '0')}. ${cat.shortLabel} · ${guide.subtitle}`
              : guide.subtitle}
          </div>

          <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors leading-snug">
            {guide.name}
          </h3>

          <p className="text-sm leading-relaxed text-[#334155] dark:text-[#D5DDF4] line-clamp-2">
            {guide.productionPurpose}
          </p>

          <p className="text-xs leading-relaxed text-[#475569] dark:text-[#A9B6DB] line-clamp-2 pt-0.5">
            <span className="font-bold text-[#498A73] dark:text-[#9EE6CA]">Usar en: </span>
            {guide.whenToUse}
          </p>
        </button>

        <div className="pt-3.5 border-t border-[#D6E4F5] dark:border-[#233252] flex items-center justify-between gap-3">
          {guide.relatedModules[0] ? (
            <button
              type="button"
              onClick={() => {
                playSound('step');
                onOpenModule(guide.relatedModules[0].id);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#475569] dark:text-[#C5CEEA] hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors truncate"
              title={`Ir a ${guide.relatedModules[0].label} en la Ruta`}
            >
              <span className="truncate">{guide.relatedModules[0].label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => {
              playSound('step');
              setActiveTechGuide(guide);
            }}
            className="inline-flex items-center gap-1 text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
          >
            Abrir guía
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </motion.article>
    );
  };

  return (
    <div className="space-y-8 pb-16">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="relative overflow-hidden rounded-[26px] border border-[#E5E7F5] dark:border-[#242B52] bg-gradient-to-br from-white via-[#F9FAFF] to-[#EEF0FF] dark:from-[#10132A] dark:via-[#121633] dark:to-[#171C40] p-6 sm:p-8 shadow-[0_12px_34px_-16px_rgba(30,27,75,0.1)] flex flex-col gap-4"
      >
        <div className="max-w-[740px]">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF1F2] dark:bg-[#EC4899]/15 border border-[#FECDD3] dark:border-[#EC4899]/35 text-xs font-extrabold uppercase tracking-wider text-[#BE123C] dark:text-[#FDA4AF]">
            Biblioteca técnica · 117 mini-cursos y plantillas
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#13163B] dark:text-white">
            {t.atlasTitle}
          </h1>
          <p className="mt-2 text-base leading-relaxed text-[#47507A] dark:text-[#D5DDF4]">
            {t.atlasDesc}
          </p>
        </div>

        {/* 6 Clean Responsive Tabs — wraps cleanly without clipping on any viewport */}
        <div
          role="tablist"
          aria-label={t.atlasTitle}
          className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-white/95 dark:bg-[#151A3B] border border-[#DCE0F4] dark:border-[#2B3466] self-start max-w-full shadow-2xs"
        >
          {[
            { id: 'enciclopedia' as const, label: t.atlasTabEncyclopedia },
            { id: 'comandos' as const, label: t.atlasTabCommands },
            { id: 'setup' as const, label: t.atlasTabSetup },
            { id: 'lenguajes' as const, label: t.atlasTabTech },
            { id: 'plantillas' as const, label: t.atlasTabTemplates },
            { id: 'videos' as const, label: t.atlasTabVideos },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  playSound('toggle');
                  onTabChange(tab.id);
                }}
                className={`relative px-3.5 sm:px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[#3730A3] dark:text-white'
                    : 'text-[#47507A] dark:text-[#C5CEEA] hover:text-[#13163B] dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="atlasMainTabBg"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="atlas-pastel-active absolute inset-0 rounded-xl"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Tab 1: Enciclopedia con analogías */}
      {activeTab === 'enciclopedia' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative max-w-md w-full">
              <Search className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={encSearch}
                onChange={(e) => setEncSearch(e.target.value)}
                placeholder="Buscar concepto o analogía (ej. lunchera, ACID, DNS)..."
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[15px] text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#98A4C7] focus:outline-none focus:border-[#38BDF8]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ENC_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setEncCategory(cat);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-sm font-bold border transition-all whitespace-nowrap ${
                    encCategory === cat
                      ? 'atlas-pastel-active'
                      : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4] hover:border-[#38BDF8]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredEnc.map((entry) => (
              <motion.article
                key={entry.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                className="atlas-card rounded-3xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between text-sm font-bold">
                  <span className="text-[#0284C7] dark:text-[#38BDF8]">
                    {entry.category}
                  </span>
                  <span className="font-mono text-[#475569] dark:text-[#C5CEEA]">
                    Etapa {entry.stageRef}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {entry.term}
                  </h2>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                    {entry.oneLiner}
                  </p>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-[#F0F9FF] to-[#E0F2FE] dark:from-[#1D1D42] dark:to-[#281D3D] border border-[#CBD5E1] dark:border-[#3A3B6E] p-4">
                  <div className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8]">
                    Analogía: {entry.analogyTitle}
                  </div>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#241E45] dark:text-[#E2E8F0]">
                    {entry.analogy}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                  <strong className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    En ingeniería:{' '}
                  </strong>
                  {entry.technical}
                </p>

                <pre className="rounded-2xl bg-[#0F172A] border border-[#233252] px-4 py-3 font-mono text-[13px] text-[#38BDF8] overflow-x-auto">
                  {entry.example}
                </pre>

                {onOpenLab && (
                  <div className="pt-2 border-t border-[#D6E4F5] dark:border-[#233252] flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('step');
                        onOpenLab(getLabForEncyclopedia(entry.category, entry.term));
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      Probar en laboratorio ({LAB_BY_ID[getLabForEncyclopedia(entry.category, entry.term)].shortLabel})
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </motion.article>
            ))}
          </div>

          {filteredEnc.length === 0 && (
            <div className="atlas-card rounded-3xl p-10 text-center text-base font-medium text-[#475569] dark:text-[#C5CEEA]">
              No hay conceptos que coincidan con ese filtro. Prueba otra palabra o vuelve a «Todos».
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Guía rápida de comandos */}
      {activeTab === 'comandos' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {CMD_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setCmdCategory(cat);
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all whitespace-nowrap ${
                    cmdCategory === cat
                      ? 'atlas-pastel-active'
                      : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4] hover:border-[#38BDF8]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {onOpenLab && (
              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  onOpenLab(
                    cmdCategory === 'Todos'
                      ? 'terminal'
                      : getLabForCommandCategory(cmdCategory)
                  );
                }}
                className="atlas-pastel-cta inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap"
              >
                <FlaskConical className="w-4 h-4" />
                Probar en{' '}
                {
                  LAB_BY_ID[
                    cmdCategory === 'Todos'
                      ? 'terminal'
                      : getLabForCommandCategory(cmdCategory)
                  ].shortLabel
                }
                <ArrowUpRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="atlas-card rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0F192E] text-sm text-[#334155] dark:text-[#D5DDF4]">
                    <th className="py-3.5 px-5 font-bold">Área</th>
                    <th className="py-3.5 px-5 font-bold">Comando y ejemplo</th>
                    <th className="py-3.5 px-5 font-bold">Para qué sirve</th>
                    <th className="py-3.5 px-5 font-bold text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#242F56]">
                  {filteredCommands.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F3F6FB] dark:hover:bg-[#162044] transition-colors"
                    >
                      <td className="py-4 px-5 align-top whitespace-nowrap">
                        <span className="font-mono text-sm font-bold text-[#0284C7] dark:text-[#38BDF8]">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-4 px-5 align-top min-w-[260px]">
                        <div className="font-mono text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] break-all">
                          {item.command}
                        </div>
                        <div className="mt-1 font-mono text-[13px] font-medium text-[#475569] dark:text-[#C5CEEA] break-all">
                          Ej: {item.example}
                        </div>
                      </td>
                      <td className="py-4 px-5 align-top text-[15px] leading-relaxed text-[#334155] dark:text-[#D5DDF4] min-w-[240px]">
                        {item.description}
                      </td>
                      <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.example)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#3A3B6E] bg-[#F5F9FF] dark:bg-[#16213B] text-sm font-bold text-[#1E293B] dark:text-[#BAE6FD] hover:border-[#38BDF8] hover:bg-[#E0F2FE] dark:hover:bg-[#1F2950] transition-colors"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="w-4 h-4 text-[#55967F] dark:text-[#9EE6CA]" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              Copiar
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Setup PC */}
      {activeTab === 'setup' && (
        <div className="max-w-[800px] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#F5F9FF] dark:bg-[#121936] border border-[#D6E4F5] dark:border-[#233252]">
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
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                    osTab === os.id
                      ? 'atlas-pastel-active'
                      : 'text-[#334155] dark:text-[#C5CEEA]'
                  }`}
                >
                  {os.label}
                </button>
              ))}
            </div>

            <span className="text-sm font-mono font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
              {completedSetupCount}/{SETUP_STEPS.length} listos
            </span>
          </div>

          <div className="space-y-4">
            {SETUP_STEPS.map((step) => {
              const checked = Boolean(checkedSetup[step.id]);
              const installCmd = step.installByOs[osTab];
              return (
                <div
                  key={step.id}
                  className="atlas-card rounded-3xl p-6 space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex items-start gap-3.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          playSound(e.target.checked ? 'pop' : 'click');
                          setCheckedSetup((prev) => ({
                            ...prev,
                            [step.id]: e.target.checked,
                          }));
                        }}
                        className="mt-1 h-5 w-5 rounded accent-[#38BDF8]"
                      />
                      <div>
                        <div
                          className={`text-base font-extrabold ${
                            checked
                              ? 'line-through text-[#64748B] dark:text-[#98A4C7]'
                              : 'text-[#0F172A] dark:text-[#F8FAFC]'
                          }`}
                        >
                          {step.title}
                        </div>
                        <p className="mt-1 text-[15px] leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                          {step.why}
                        </p>
                      </div>
                    </label>
                  </div>

                  <div className="pl-8 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#0F172A] border border-[#233252] px-4 py-3">
                      <code className="font-mono text-[13px] text-[#F8FAFC] overflow-x-auto">
                        {installCmd}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(step.id, installCmd)}
                        className="text-sm font-mono font-bold text-[#38BDF8] hover:underline shrink-0"
                      >
                        {copiedId === step.id ? 'Copiado' : 'Copiar'}
                      </button>
                    </div>
                    <div className="text-sm font-mono font-medium text-[#475569] dark:text-[#C5CEEA]">
                      Verificar:{' '}
                      <span className="font-bold text-[#498A73] dark:text-[#9EE6CA]">
                        {step.verifyCommand}
                      </span>
                    </div>
                    {step.notes && step.notes.length > 0 && (
                      <ul className="space-y-1 text-sm leading-relaxed text-[#475569] dark:text-[#C5CEEA] pt-1">
                        {step.notes.map((n, i) => (
                          <li key={i}>• {n}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Enciclopedia Práctica de Producción (12 categorías · 103 guías) */}
      {activeTab === 'lenguajes' && (
        <div className="space-y-7">
          {/* Header summary + Integrated search bar */}
          <div className="atlas-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                  Enciclopedia Práctica de Producción · {PRODUCTION_TECH_GUIDES.length} herramientas · {TECH_CATEGORIES.length} categorías · {LAB_CATALOG.length} laboratorios conectados
                </div>
                <h2 className="mt-1 text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  Guías directas para decidir, configurar y evitar errores reales
                </h2>
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto md:min-w-[360px]">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={techSearch}
                    onChange={(e) => setTechSearch(e.target.value)}
                    placeholder="Filtrar herramienta (ej. Kafka, Zod, Caddy, OWASP, RAG)..."
                    className="w-full pl-10 pr-9 py-2.5 rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#98A4C7] focus:outline-none focus:border-[#38BDF8]"
                  />
                  {techSearch && (
                    <button
                      type="button"
                      onClick={() => setTechSearch('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F0F9FF] dark:hover:bg-[#1B2C4E]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {onOpenGlobalSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      onOpenGlobalSearch();
                    }}
                    title="Abrir buscador global Ctrl+K"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2.5 rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#121936] font-mono text-xs font-bold text-[#4C3E8F] dark:text-[#38BDF8] hover:border-[#38BDF8] transition-colors whitespace-nowrap shrink-0"
                  >
                    Ctrl+K
                  </button>
                )}
              </div>
            </div>

            {/* 12 Quick Category Filters */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setTechCategory('all');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all whitespace-nowrap tabular-nums ${
                  techCategory === 'all'
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4] hover:border-[#38BDF8]'
                }`}
              >
                Todas ({PRODUCTION_TECH_GUIDES.length})
              </button>

              {TECH_CATEGORIES.map((cat) => {
                const active = techCategory === cat.id;
                const count = techCountsByCategory[cat.id] ?? 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setTechCategory(cat.id);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all whitespace-nowrap tabular-nums ${
                      active
                        ? 'atlas-pastel-active'
                        : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4] hover:border-[#38BDF8]'
                    }`}
                  >
                    {cat.order}. {cat.shortLabel} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active results info bar when filtering */}
          {(techSearch.trim() !== '' || techCategory !== 'all') && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="text-sm font-semibold text-[#475569] dark:text-[#C5CEEA] tabular-nums">
                Mostrando <strong className="text-[#0F172A] dark:text-[#F8FAFC]">{filteredTechGuides.length}</strong>{' '}
                {filteredTechGuides.length === 1 ? 'guía práctica' : 'guías prácticas'}
                {techCategory !== 'all' && ` en ${TECH_CATEGORY_MAP[techCategory].label}`}
                {techSearch.trim() && ` para “${techSearch.trim()}”`}
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setTechCategory('all');
                  setTechSearch('');
                }}
                className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
              >
                Ver las 12 categorías
              </button>
            </div>
          )}

          {/* Grouped by 12 categories when browsing all without search, or clean grid when filtered */}
          {filteredTechGuides.length === 0 ? (
            <div className="atlas-card rounded-3xl p-12 text-center space-y-3">
              <p className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                No encontramos herramientas para “{techSearch}”.
              </p>
              <p className="text-sm text-[#475569] dark:text-[#C5CEEA]">
                Prueba buscando por tecnología o problema: React, PostgreSQL, Docker, Nginx, OWASP, RAG o Playwright.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTechSearch('');
                  setTechCategory('all');
                }}
                className="atlas-pastel-cta mt-2 px-5 py-2.5 rounded-2xl text-sm font-extrabold"
              >
                Mostrar catálogo completo
              </button>
            </div>
          ) : techSearch.trim() !== '' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredTechGuides.map((guide) => renderTechCard(guide, true))}
            </div>
          ) : (
            <div className="space-y-10">
              {groupedTechByCategory.map(({ category, items }) => (
                <section key={category.id} className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-[#D6E4F5] dark:border-[#233252] pb-3">
                    <div>
                      <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                        {String(category.order).padStart(2, '0')}. {category.label}
                      </h3>
                      <p className="mt-0.5 text-sm text-[#475569] dark:text-[#C5CEEA]">
                        {category.description}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums shrink-0">
                      {items.length} guías prácticas
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {items.map((guide) => renderTechCard(guide, false))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Plantillas de Trabajo copiables con 1 clic */}
      {activeTab === 'plantillas' && (
        <WorkTemplatesPanel
          onOpenModule={onOpenModule}
          onOpenPortfolio={onOpenPortfolio}
          initialTemplateId={initialTemplateId}
          onClearInitialTemplate={onClearInitialTemplate}
          playSound={playSound}
        />
      )}

      {/* Tab 6: Extra Video Resources (Spanish & English) across all stages */}
      {activeTab === 'videos' && (
        <VideoResourcesLibrary onOpenModule={onOpenModule} playSound={playSound} />
      )}

      {/* Openable Practical Guide Modal for any of the 103 technologies */}
      <AnimatePresence>
        {activeTechGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`Guía práctica de ${activeTechGuide.name}`}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveTechGuide(null)}
              className="fixed inset-0 bg-[#0F172A]/55 backdrop-blur-xs"
            />

            <motion.div
              key={activeTechGuide.id}
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="relative z-10 w-full max-w-[780px] max-h-[88vh] flex flex-col rounded-2xl border border-[#CBD5E1] dark:border-[#2A3B5E] bg-[#FFFFFF] dark:bg-[#111A2E] shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-6 py-5 border-b border-[#D6E4F5] dark:border-[#233252] flex items-start justify-between gap-4 shrink-0">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
                    {String(TECH_CATEGORY_MAP[activeTechGuide.categoryId].order).padStart(2, '0')}.{' '}
                    {TECH_CATEGORY_MAP[activeTechGuide.categoryId].label} · {activeTechGuide.subtitle}
                  </div>
                  <h2 className="mt-1 text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
                    {activeTechGuide.name}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTechGuide(null)}
                  aria-label="Cerrar guía"
                  className="p-2 rounded-xl border border-[#D6E4F5] dark:border-[#233252] text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F0F9FF] dark:hover:bg-[#1B2C4E] transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Guide Body */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                {/* 1. Para qué sirve en producción */}
                <section className="space-y-1.5">
                  <div className="text-xs font-mono font-bold text-[#0284C7] dark:text-[#38BDF8]">
                    1. Para qué sirve en producción
                  </div>
                  <p className="text-[15.5px] leading-relaxed font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                    {activeTechGuide.productionPurpose}
                  </p>
                </section>

                {/* 2. Cuándo usarla y cuándo NO */}
                <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-[#A7F3D0] dark:border-[#1E4D3D] bg-[#F2FBF7] dark:bg-[#0E2A22] p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#498A73] dark:text-[#9EE6CA]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>2. Cuándo usarla</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#0F172A] dark:text-[#E2E8F0]">
                      {activeTechGuide.whenToUse}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#FECDD3] dark:border-[#5C2434] bg-[#FFF4F7] dark:bg-[#2B1420] p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#B55C76] dark:text-[#FFB8CC]">
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>Cuándo NO usarla</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#0F172A] dark:text-[#E2E8F0]">
                      {activeTechGuide.whenNotToUse}
                    </p>
                  </div>
                </section>

                {/* 3. Pasos prácticos + Comandos / Código copiables */}
                <section className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-mono font-bold text-[#0284C7] dark:text-[#38BDF8]">
                      3. Pasos prácticos · {activeTechGuide.stepsLabel}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(`guide-${activeTechGuide.id}`, activeTechGuide.codeSnippet)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#CBD5E1] dark:border-[#3A3B6E] bg-[#F5F9FF] dark:bg-[#16213B] text-xs font-bold text-[#1E293B] dark:text-[#BAE6FD] hover:border-[#38BDF8] hover:bg-[#E0F2FE] dark:hover:bg-[#1F2950] transition-colors"
                    >
                      {copiedId === `guide-${activeTechGuide.id}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#55967F] dark:text-[#9EE6CA]" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copiar código (1 clic)
                        </>
                      )}
                    </button>
                  </div>

                  <ol className="space-y-2 text-sm leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                    {activeTechGuide.practicalSteps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] mt-0.5 shrink-0 tabular-nums">
                          {idx + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>

                  <pre className="rounded-2xl bg-[#0B1120] border border-[#233252] p-4 font-mono text-[13px] leading-6 text-[#F8FAFC] overflow-x-auto">
                    {activeTechGuide.codeSnippet}
                  </pre>
                </section>

                {/* 4. Error típico en producción o entrevista y cómo evitarlo */}
                <section className="rounded-2xl border border-[#FDE68A] dark:border-[#5B451B] bg-[#FFF9F0] dark:bg-[#241D11] p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#A67546] dark:text-[#FDE0A6]">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>4. Error típico en producción o entrevista</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#0F172A] dark:text-[#F8FAFC]">
                    {activeTechGuide.typicalPitfall}
                  </p>
                  <div className="pt-2 border-t border-[#FDE68A]/70 dark:border-[#5B451B] flex items-start gap-2 text-sm leading-relaxed text-[#498A73] dark:text-[#9EE6CA]">
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong className="font-bold">Cómo evitarlo: </strong>
                      {activeTechGuide.howToAvoid}
                    </span>
                  </div>
                </section>

                {/* 5. Enlace directo al módulo relacionado en la Ruta + Laboratorio interactivo */}
                {(activeTechGuide.relatedModules.length > 0 ||
                  (onOpenLab && getLabForTechGuide(activeTechGuide))) && (
                  <section className="space-y-2.5">
                    <div className="text-xs font-mono font-bold text-[#0284C7] dark:text-[#38BDF8]">
                      5. Continúa aprendiendo en la Ruta o pruébalo en vivo
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {activeTechGuide.relatedModules.map((mod) => (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => {
                            playSound('step');
                            setActiveTechGuide(null);
                            onOpenModule(mod.id);
                          }}
                          className="atlas-pastel-cta inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-extrabold hover:brightness-[1.03] transition-all whitespace-nowrap"
                        >
                          <BookOpen className="w-4 h-4" />
                          Ir a {mod.label}
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      ))}

                      {onOpenLab &&
                        (() => {
                          const targetLab = getLabForTechGuide(activeTechGuide);
                          if (!targetLab) return null;
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                playSound('step');
                                setActiveTechGuide(null);
                                onOpenLab(targetLab);
                              }}
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-[#CBD5E1] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#16213B] text-sm font-extrabold text-[#1E293B] dark:text-[#38BDF8] hover:border-[#38BDF8] hover:bg-[#E0F2FE] dark:hover:bg-[#1F2950] transition-colors whitespace-nowrap"
                            >
                              <FlaskConical className="w-4 h-4" />
                              Probar en {LAB_BY_ID[targetLab].shortLabel}
                              <ArrowUpRight className="w-4 h-4" />
                            </button>
                          );
                        })()}
                    </div>
                  </section>
                )}
              </div>

              {/* Modal Footer: Prev / Next navigation within current list */}
              <div className="px-6 py-3.5 border-t border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0D1528] flex items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  disabled={activeGuideIndex <= 0}
                  onClick={() => {
                    if (activeGuideIndex > 0) {
                      playSound('click');
                      setActiveTechGuide(filteredTechGuides[activeGuideIndex - 1]);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#334155] dark:text-[#D5DDF4] hover:text-[#0284C7] dark:hover:text-[#38BDF8] disabled:opacity-35 disabled:pointer-events-none"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Anterior
                </button>

                <span className="font-mono text-xs font-semibold text-[#475569] dark:text-[#C5CEEA] tabular-nums">
                  {activeGuideIndex >= 0
                    ? `${activeGuideIndex + 1} de ${filteredTechGuides.length}`
                    : 'Esc para cerrar'}
                </span>

                <button
                  type="button"
                  disabled={
                    activeGuideIndex < 0 || activeGuideIndex >= filteredTechGuides.length - 1
                  }
                  onClick={() => {
                    if (
                      activeGuideIndex >= 0 &&
                      activeGuideIndex < filteredTechGuides.length - 1
                    ) {
                      playSound('click');
                      setActiveTechGuide(filteredTechGuides[activeGuideIndex + 1]);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#334155] dark:text-[#D5DDF4] hover:text-[#0284C7] dark:hover:text-[#38BDF8] disabled:opacity-35 disabled:pointer-events-none"
                >
                  Siguiente
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
