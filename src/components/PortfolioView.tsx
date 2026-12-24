import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Link2,
  RotateCcw,
} from '../lib/icons';
import {
  PORTFOLIO_STAGES,
  PortfolioProfileState,
  buildPortfolioMarkdown,
  createEmptyPortfolioState,
  downloadPortfolioMarkdown,
  getPortfolioStats,
  getSafeExternalUrl,
  loadPortfolioState,
  savePortfolioState,
} from '../data/portfolioData';
import { ALL_LESSONS } from '../data/curriculum';
import { SoundKind } from '../lib/sound';

interface PortfolioViewProps {
  completedLessonIds: Set<string>;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  onOpenTemplate?: (templateId?: string) => void;
  playSound: (kind: SoundKind) => void;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  completedLessonIds,
  onOpenModule,
  onOpenTemplate,
  playSound,
}) => {
  const [portfolio, setPortfolio] = useState<PortfolioProfileState>(() => loadPortfolioState());
  const [exportState, setExportState] = useState<'idle' | 'downloaded' | 'copied'>('idle');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Automatically persist every edit offline in localStorage
  useEffect(() => {
    savePortfolioState(portfolio);
  }, [portfolio]);

  const stats = useMemo(() => getPortfolioStats(portfolio), [portfolio]);

  const markdownPreview = useMemo(
    () => buildPortfolioMarkdown(portfolio, completedLessonIds.size, ALL_LESSONS.length),
    [portfolio, completedLessonIds.size]
  );

  const updateProfileField = (
    field: 'authorName' | 'githubProfileUrl' | 'roleFocus',
    value: string
  ) => {
    setPortfolio((prev) => ({
      ...prev,
      [field]: value,
      updatedAt: new Date().toISOString(),
    }));
  };

  const updateStageField = (
    stageNumber: number,
    field: 'repoUrl' | 'demoUrl' | 'stackNote',
    value: string
  ) => {
    setPortfolio((prev) => {
      const current = prev.stages[stageNumber] ?? {
        repoUrl: '',
        demoUrl: '',
        stackNote: '',
        completedCheckIds: [],
      };
      return {
        ...prev,
        stages: {
          ...prev.stages,
          [stageNumber]: {
            ...current,
            [field]: value,
          },
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const toggleStageCheck = (stageNumber: number, checkId: string) => {
    setPortfolio((prev) => {
      const current = prev.stages[stageNumber] ?? {
        repoUrl: '',
        demoUrl: '',
        stackNote: '',
        completedCheckIds: [],
      };
      const exists = current.completedCheckIds.includes(checkId);
      const nextChecks = exists
        ? current.completedCheckIds.filter((id) => id !== checkId)
        : [...current.completedCheckIds, checkId];

      playSound(exists ? 'click' : 'pop');
      return {
        ...prev,
        stages: {
          ...prev.stages,
          [stageNumber]: {
            ...current,
            completedCheckIds: nextChecks,
          },
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleDownloadMarkdown = () => {
    playSound('success');
    downloadPortfolioMarkdown(markdownPreview);
    setExportState('downloaded');
    setTimeout(() => setExportState((curr) => (curr === 'downloaded' ? 'idle' : curr)), 2600);
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard?.writeText(markdownPreview).catch(() => {});
    playSound('copy');
    setExportState('copied');
    setTimeout(() => setExportState((curr) => (curr === 'copied' ? 'idle' : curr)), 2200);
  };

  const handleResetPortfolio = () => {
    playSound('click');
    const fresh = createEmptyPortfolioState();
    setPortfolio(fresh);
    savePortfolioState(fresh);
    setShowResetConfirm(false);
  };

  const safeProfileGithub = getSafeExternalUrl(portfolio.githubProfileUrl);

  return (
    <div className="space-y-8 pb-16">
      {/* Header + Primary Export Action */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-[680px]">
          <div className="text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
            Registro personal de proyectos propios · 100% offline en tu navegador
          </div>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-balance">
            Mi Portafolio
          </h1>
          <p className="mt-2 text-base leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
            Reúne tus repositorios de GitHub, enlaces de demo y criterios de calidad de producción en las 6 etapas. Exporta tu resumen en Markdown listo para tu perfil o postulaciones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold whitespace-nowrap"
          >
            {exportState === 'downloaded' ? (
              <>
                <Check className="w-4 h-4" />
                Descargado (PORTAFOLIO_KORABASE.md)
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Exportar resumen de portafolio (.md)
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="btn-tactile-soft inline-flex items-center gap-2 px-4 py-3 rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-bold text-[#334155] dark:text-[#D5DDF4] hover:border-[#38BDF8] transition-colors whitespace-nowrap"
          >
            {exportState === 'copied' ? (
              <>
                <Check className="w-4 h-4 text-[#0D9488] dark:text-[#2DD4BF]" />
                Markdown copiado
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copiar .md
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress & Profile Summary Card */}
      <section className="atlas-card rounded-3xl p-6 sm:p-7 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#D6E4F5] dark:border-[#233252]">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-[#475569] dark:text-[#CBD5E1] tabular-nums">
              <span className="text-[#0284C7] dark:text-[#38BDF8]">
                {stats.completedChecks}/{stats.totalChecks} criterios verificados ({stats.percent}%)
              </span>
              <span aria-hidden="true">·</span>
              <span>{stats.completedStages}/6 etapas listas</span>
              <span aria-hidden="true">·</span>
              <span>{stats.stagesWithLinks}/6 con enlaces reales</span>
              <span aria-hidden="true">·</span>
              <span>
                {completedLessonIds.size}/{ALL_LESSONS.length} lecciones registradas
              </span>
            </div>
            <div className="w-full md:w-96 h-2 rounded-full bg-[#E2E8F0] dark:bg-[#232D54] overflow-hidden mt-2">
              <div
                className="h-full atlas-pastel-bar transition-all duration-300"
                style={{ width: `${stats.percent}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenTemplate && (
              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  onOpenTemplate('tpl-readme');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0F172A] text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] hover:border-[#38BDF8] transition-colors whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                Plantillas de Trabajo
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}

            {!showResetConfirm ? (
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Limpiar datos
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#FECDD3] dark:border-[#5C2434] bg-[#FFF4F7] dark:bg-[#2B1420] text-xs">
                <span className="font-semibold text-[#9F1239] dark:text-[#FDA4AF]">
                  ¿Borrar todo?
                </span>
                <button
                  type="button"
                  onClick={handleResetPortfolio}
                  className="font-extrabold text-[#BE123C] dark:text-[#FECDD3] hover:underline"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="font-semibold text-[#475569] dark:text-[#CBD5E1] hover:underline"
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Optional Profile Metadata included in PORTAFOLIO_KORABASE.md */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
              Tu nombre o alias (opcional para el .md)
            </span>
            <input
              type="text"
              value={portfolio.authorName}
              onChange={(e) => updateProfileField('authorName', e.target.value)}
              placeholder="Ej. Ana López"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#38BDF8]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="flex items-center justify-between gap-2 text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
              <span>Perfil de GitHub (opcional)</span>
              {safeProfileGithub && (
                <a
                  href={safeProfileGithub}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                >
                  Abrir
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </span>
            <input
              type="url"
              value={portfolio.githubProfileUrl}
              onChange={(e) => updateProfileField('githubProfileUrl', e.target.value)}
              placeholder="https://github.com/tu-usuario"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#38BDF8]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
              Enfoque técnico (opcional)
            </span>
            <input
              type="text"
              value={portfolio.roleFocus}
              onChange={(e) => updateProfileField('roleFocus', e.target.value)}
              placeholder="Ej. Backend · Full-Stack TypeScript y SQL"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#38BDF8]"
            />
          </label>
        </div>
      </section>

      {/* 6 Stages Production-Quality Portfolio Checklists */}
      <div className="space-y-6">
        {PORTFOLIO_STAGES.map((spec, idx) => {
          const entry = portfolio.stages[spec.stageNumber] ?? {
            repoUrl: '',
            demoUrl: '',
            stackNote: '',
            completedCheckIds: [],
          };
          const doneCount = entry.completedCheckIds.length;
          const totalCount = spec.checks.length;
          const stageComplete = doneCount >= totalCount;
          const safeRepo = getSafeExternalUrl(entry.repoUrl);
          const safeDemo = getSafeExternalUrl(entry.demoUrl);

          return (
            <motion.section
              key={spec.stageNumber}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.03 }}
              className="atlas-card rounded-3xl p-6 sm:p-7 space-y-5"
            >
              {/* Stage Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#D6E4F5] dark:border-[#233252]">
                <div className="space-y-1.5 max-w-[760px]">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-bold">
                    <span className="text-[#0284C7] dark:text-[#38BDF8]">
                      {spec.stageTitle}
                    </span>
                    <span aria-hidden="true" className="text-[#94A3B8]">
                      ·
                    </span>
                    <span
                      className={`font-mono tabular-nums ${
                        stageComplete
                          ? 'text-[#0D9488] dark:text-[#2DD4BF]'
                          : 'text-[#475569] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {doneCount}/{totalCount} criterios{' '}
                      {stageComplete ? '· Completo' : '· En progreso'}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                    {spec.deliverableTitle}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                    {spec.deliverableSummary}
                  </p>
                </div>

                {stageComplete && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0D9488] dark:text-[#2DD4BF] shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Listo para mostrar</span>
                  </div>
                )}
              </div>

              {/* Production-Quality Checklist */}
              <div className="space-y-2.5">
                {spec.checks.map((check) => {
                  const checked = entry.completedCheckIds.includes(check.id);
                  return (
                    <label
                      key={check.id}
                      className={`flex items-start gap-3.5 rounded-2xl border p-3.5 sm:p-4 cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#99F6E4] dark:border-[#1E4D3D] bg-[#F2FBF7] dark:bg-[#0E2420]'
                          : 'border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] hover:border-[#38BDF8]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleStageCheck(spec.stageNumber, check.id)}
                        className="mt-1 h-5 w-5 rounded accent-[#0284C7] shrink-0 cursor-pointer"
                      />
                      <div className="min-w-0">
                        <div
                          className={`text-sm sm:text-[15px] font-bold leading-snug ${
                            checked
                              ? 'text-[#0F766E] dark:text-[#9EE6CA]'
                              : 'text-[#0F172A] dark:text-[#F8FAFC]'
                          }`}
                        >
                          {check.label}
                        </div>
                        <p className="mt-0.5 text-xs sm:text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                          {check.detail}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>

              {/* Repo + Demo + Stack Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <label className="block space-y-1.5">
                  <span className="flex items-center justify-between gap-2 text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
                    <span className="inline-flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
                      Repositorio de GitHub
                    </span>
                    {safeRepo && (
                      <a
                        href={safeRepo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                      >
                        Abrir
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </span>
                  <input
                    type="url"
                    value={entry.repoUrl}
                    onChange={(e) =>
                      updateStageField(spec.stageNumber, 'repoUrl', e.target.value)
                    }
                    placeholder="https://github.com/tu-usuario/proyecto"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#38BDF8]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="flex items-center justify-between gap-2 text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[#0D9488] dark:text-[#2DD4BF]" />
                      URL de demo / evidencia
                    </span>
                    {safeDemo && (
                      <a
                        href={safeDemo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                      >
                        Abrir
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </span>
                  <input
                    type="url"
                    value={entry.demoUrl}
                    onChange={(e) =>
                      updateStageField(spec.stageNumber, 'demoUrl', e.target.value)
                    }
                    placeholder="https://mi-proyecto.ejemplo.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#38BDF8]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
                    Stack o nota breve (opcional)
                  </span>
                  <input
                    type="text"
                    value={entry.stackNote}
                    onChange={(e) =>
                      updateStageField(spec.stageNumber, 'stackNote', e.target.value)
                    }
                    placeholder="Ej. TypeScript, PostgreSQL, Docker"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#38BDF8]"
                  />
                </label>
              </div>

              {/* Helpful Shortcuts to Related Module & Template */}
              <div className="pt-3 border-t border-[#D6E4F5] dark:border-[#233252] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    playSound('step');
                    onOpenModule(spec.recommendedModuleId);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#475569] dark:text-[#CBD5E1] hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Repasar {spec.recommendedModuleLabel}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>

                {onOpenTemplate && spec.recommendedTemplateId && spec.recommendedTemplateLabel && (
                  <button
                    type="button"
                    onClick={() => {
                      playSound('step');
                      onOpenTemplate(spec.recommendedTemplateId);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Usar {spec.recommendedTemplateLabel}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </motion.section>
          );
        })}
      </div>

      {/* Clear Legal Disclaimer matching REGLAS_PROYECTO.md */}
      <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] p-5 text-xs sm:text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
        <strong className="font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
          Nota sobre el resumen de portafolio:{' '}
        </strong>
        Esta vista y el archivo descargable <code className="font-mono font-bold">PORTAFOLIO_KORABASE.md</code> funcionan únicamente como un registro personal de tus propios proyectos de software. KoraBase Atlas es una guía independiente de autoaprendizaje y no emite certificados académicos, diplomas ni acreditaciones oficiales; el respaldo real ante equipos técnicos está en tu código, documentación y demos verificables.
      </div>
    </div>
  );
};
