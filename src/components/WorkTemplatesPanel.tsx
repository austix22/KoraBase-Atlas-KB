import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Check,
  Copy,
  Search,
  X,
} from '../lib/icons';
import {
  WORK_TEMPLATES,
  WORK_TEMPLATE_CATEGORIES,
  WorkTemplateCategory,
} from '../data/workTemplates';
import { SoundKind } from '../lib/sound';

interface WorkTemplatesPanelProps {
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  onOpenPortfolio?: () => void;
  initialTemplateId?: string | null;
  onClearInitialTemplate?: () => void;
  playSound: (kind: SoundKind) => void;
}

export const WorkTemplatesPanel: React.FC<WorkTemplatesPanelProps> = ({
  onOpenModule,
  onOpenPortfolio,
  initialTemplateId,
  onClearInitialTemplate,
  playSound,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'Todas' | WorkTemplateCategory>('Todas');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  useEffect(() => {
    if (!initialTemplateId) return;
    setCategory('Todas');
    setSearch('');
    setHighlightedId(initialTemplateId);
    onClearInitialTemplate?.();

    const timer = window.setTimeout(() => {
      const el = document.getElementById(`work-template-${initialTemplateId}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);

    const clearHighlight = window.setTimeout(() => {
      setHighlightedId((curr) => (curr === initialTemplateId ? null : curr));
    }, 3200);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clearHighlight);
    };
  }, [initialTemplateId, onClearInitialTemplate]);

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return WORK_TEMPLATES.filter((tpl) => {
      if (category !== 'Todas' && tpl.category !== category) return false;
      if (!q) return true;
      return (
        tpl.title.toLowerCase().includes(q) ||
        tpl.whenToUse.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q) ||
        tpl.formatLabel.toLowerCase().includes(q) ||
        tpl.keywords.some((k) => k.toLowerCase().includes(q)) ||
        tpl.content.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  const handleCopyTemplate = (id: string, content: string) => {
    navigator.clipboard?.writeText(content).catch(() => {});
    setCopiedId(id);
    playSound('copy');
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === id ? null : curr));
    }, 1800);
  };

  return (
    <div className="space-y-6">
      {/* Intro + Search & Category Filters */}
      <div className="atlas-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-xs font-mono font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
              {WORK_TEMPLATES.length} plantillas listas para el trabajo diario · Copiar en 1 clic · 100% offline
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              Plantillas de Trabajo para Ingeniería en Equipo
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
              Formatos prácticos en Markdown y texto claro para documentar proyectos, abrir Pull Requests útiles, reportar bugs, pedir ayuda con contexto, registrar ADRs y preparar entrevistas STAR.
            </p>
          </div>

          {onOpenPortfolio && (
            <button
              type="button"
              onClick={() => {
                playSound('step');
                onOpenPortfolio();
              }}
              className="btn-tactile-soft self-start md:self-center inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0F172A] text-xs sm:text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] hover:border-[#38BDF8] transition-colors whitespace-nowrap shrink-0"
            >
              <Briefcase className="w-4 h-4" />
              Ir a Mi Portafolio
              <ArrowUpRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <div className="relative max-w-md w-full">
            <Search className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar plantilla (ej. README, PR, bug, ayuda, ADR, STAR)..."
              className="w-full pl-10 pr-9 py-2.5 rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#98A4C7] focus:outline-none focus:border-[#38BDF8]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Limpiar búsqueda de plantillas"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F0F9FF] dark:hover:bg-[#1B2C4E]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {WORK_TEMPLATE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  playSound('click');
                  setCategory(cat);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all whitespace-nowrap ${
                  category === cat
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4] hover:border-[#38BDF8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Templates List */}
      {filteredTemplates.length === 0 ? (
        <div className="atlas-card rounded-3xl p-10 text-center space-y-2">
          <p className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            No encontramos plantillas para “{search}”.
          </p>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
            Prueba buscando README, Pull Request, Bug, Ayuda, ADR o STAR.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredTemplates.map((tpl) => {
            const isCopied = copiedId === tpl.id;
            const isHighlighted = highlightedId === tpl.id;
            return (
              <motion.article
                key={tpl.id}
                id={`work-template-${tpl.id}`}
                layout="position"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`atlas-card rounded-3xl p-6 flex flex-col justify-between gap-4 transition-all ${
                  isHighlighted
                    ? 'ring-2 ring-[#0284C7] dark:ring-[#38BDF8] border-[#0284C7] dark:border-[#38BDF8]'
                    : ''
                }`}
              >
                <div className="space-y-4">
                  {/* Kicker + Title + 1-click Copy CTA */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
                        <span>{tpl.category}</span>
                        <span aria-hidden="true" className="text-[#94A3B8]">
                          ·
                        </span>
                        <span className="font-mono">{tpl.formatLabel}</span>
                        <span aria-hidden="true" className="text-[#94A3B8]">
                          ·
                        </span>
                        <span>Etapa {tpl.relatedStage}</span>
                      </div>
                      <h3 className="mt-1 text-lg sm:text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                        {tpl.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyTemplate(tpl.id, tpl.content)}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                        isCopied
                          ? 'bg-[#E6F7F1] dark:bg-[#0E2E26] border border-[#6CB59B] text-[#0F766E] dark:text-[#9EE6CA]'
                          : 'btn-tactile-primary'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copiada
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copiar plantilla
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                    <strong className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      Cuándo usarla:{' '}
                    </strong>
                    {tpl.whenToUse}
                  </p>

                  {/* Copyable Markdown Preview */}
                  <pre className="rounded-2xl bg-[#0B1120] border border-[#233252] p-4 font-mono text-[12.5px] leading-relaxed text-[#E2E8F0] overflow-x-auto max-h-72 overflow-y-auto whitespace-pre-wrap">
                    {tpl.content}
                  </pre>

                  {/* Quick Usage Tips */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                      Buenas prácticas al completarla:
                    </div>
                    <ul className="space-y-1 text-xs sm:text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                      {tpl.usageTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-mono font-bold text-[#0284C7] dark:text-[#38BDF8] shrink-0">
                            {i + 1}.
                          </span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Footer shortcut to related lesson module */}
                <div className="pt-3.5 border-t border-[#D6E4F5] dark:border-[#233252] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playSound('step');
                      onOpenModule(tpl.relatedModuleId);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Ver guía en {tpl.relatedModuleLabel}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyTemplate(tpl.id, tpl.content)}
                    className="text-xs font-mono font-bold text-[#475569] dark:text-[#CBD5E1] hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors"
                  >
                    {isCopied ? '✓ Lista en portapapeles' : 'Copiar 1 clic'}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
};
