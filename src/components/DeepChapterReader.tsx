import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Copy,
  FileText,
  Lightbulb,
  RotateCcw,
  Terminal,
} from '../lib/icons';
import { DeepChapterContent, DeepDeskTraceRow, LessonUnit } from '../types/atlas';
import { SoundKind } from '../lib/sound';

type ChapterSectionId = 'lectura' | 'ejemplos' | 'guiada' | 'independiente' | 'razonamiento';
type ScratchLang = 'pseudocode' | 'python' | 'javascript';

interface DeepChapterReaderProps {
  chapter: DeepChapterContent;
  lessonId: string;
  isCompleted: boolean;
  isDbActive: boolean;
  onCompleteLesson: (lessonId: string) => void;
  nextLessonInModule: LessonUnit | null;
  onSelectLesson: (lessonId: string) => void;
  completedLabelDb: string;
  completedLabelFree: string;
  completeCtaLabel: string;
  playSound: (kind: SoundKind) => void;
}

const CHAPTER_SECTIONS: Array<{ id: ChapterSectionId; num: number; short: string }> = [
  { id: 'lectura', num: 1, short: '1. Lectura' },
  { id: 'ejemplos', num: 2, short: '2. Ejemplos (3)' },
  { id: 'guiada', num: 3, short: '3. Práctica guiada' },
  { id: 'independiente', num: 4, short: '4. Proyecto libre' },
  { id: 'razonamiento', num: 5, short: '5. Razonamiento (3)' },
];

const CodeBlock: React.FC<{
  title: string;
  code: string;
  badge?: string;
  onCopy?: () => void;
}> = ({ title, code, badge, onCopy }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopied(true);
    onCopy?.();
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="rounded-2xl border border-[#233252] bg-[#0B1120] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[#1E293B] bg-[#0F172A] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-xs font-bold text-[#7DD3FC] truncate">{title}</span>
          {badge && (
            <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-full bg-[#173052] text-[#BAE6FD] shrink-0">
              {badge}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#263659] bg-[#16213B] text-xs font-semibold text-[#CBD5E1] hover:text-white shrink-0"
        >
          {copied ? (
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
      <pre className="p-4 font-mono text-[13.5px] leading-[1.65] text-[#E2E8F0] overflow-x-auto">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const DeskTraceTable: React.FC<{
  title?: string;
  columns: string[];
  rows: DeepDeskTraceRow[];
}> = ({ title, columns, rows }) => (
  <div className="rounded-2xl border border-[#CBD5E1] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] overflow-hidden">
    {title && (
      <div className="px-4 py-3 border-b border-[#DCE6F2] dark:border-[#233252] bg-[#EFF6FF] dark:bg-[#13223D] text-xs font-extrabold text-[#0C4A6E] dark:text-[#BAE6FD]">
        {title}
      </div>
    )}
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-[13.5px]">
        <thead>
          <tr className="border-b border-[#DCE6F2] dark:border-[#233252] text-[#475569] dark:text-[#94A3B8] bg-white/70 dark:bg-[#0F172A]">
            <th className="py-2.5 px-3 font-bold whitespace-nowrap">Paso</th>
            <th className="py-2.5 px-3 font-bold whitespace-nowrap">Instrucción / Evento</th>
            {columns.map((col) => (
              <th
                key={col}
                className="py-2.5 px-3 font-mono font-bold text-[#0284C7] dark:text-[#38BDF8] whitespace-nowrap"
              >
                {col}
              </th>
            ))}
            <th className="py-2.5 px-3 font-bold min-w-[200px]">Observación</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
          {rows.map((row, idx) => (
            <tr
              key={idx}
              className="bg-white/60 dark:bg-[#0B1120]/40 hover:bg-[#F0F9FF]/80 dark:hover:bg-[#142744]/50 transition-colors"
            >
              <td className="py-2.5 px-3 font-mono text-xs font-extrabold text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap">
                {row.step}
              </td>
              <td className="py-2.5 px-3 font-mono text-xs text-[#334155] dark:text-[#CBD5E1] whitespace-nowrap">
                {row.instruction}
              </td>
              {columns.map((col) => (
                <td
                  key={col}
                  className="py-2.5 px-3 font-mono text-xs font-bold tabular-nums text-[#0369A1] dark:text-[#7DD3FC] whitespace-nowrap"
                >
                  {row.values[col] ?? '—'}
                </td>
              ))}
              <td className="py-2.5 px-3 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                {row.note}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const DeepChapterReader: React.FC<DeepChapterReaderProps> = ({
  chapter,
  lessonId,
  isCompleted,
  isDbActive,
  onCompleteLesson,
  nextLessonInModule,
  onSelectLesson,
  completedLabelDb,
  completedLabelFree,
  completeCtaLabel,
  playSound,
}) => {
  const [activeSection, setActiveSection] = useState<ChapterSectionId>('lectura');
  const [showAllSections, setShowAllSections] = useState(false);

  // Per-example language toggle (Python vs JavaScript)
  const [exampleLang, setExampleLang] = useState<Record<string, 'python' | 'javascript'>>({});

  // Guided practice state (student scratchpads + collapsible solutions)
  const [guidedDrafts, setGuidedDrafts] = useState<Record<number, string>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<number, boolean>>({});
  const [guidedSolutionLang, setGuidedSolutionLang] = useState<'python' | 'javascript'>('python');

  // Independent projects state (scratchpad language, student code, self-eval checklist)
  const [indepLang, setIndepLang] = useState<Record<string, ScratchLang>>({});
  const [indepCode, setIndepCode] = useState<Record<string, string>>({});
  const [indepChecks, setIndepChecks] = useState<Record<string, boolean>>({});

  // Reasoning questions state (student notes, selected option, revealed feedback)
  const [reasoningNotes, setReasoningNotes] = useState<Record<string, string>>({});
  const [reasoningSelected, setReasoningSelected] = useState<Record<string, string>>({});
  const [reasoningSubmitted, setReasoningSubmitted] = useState<Record<string, boolean>>({});

  const goSection = (next: ChapterSectionId) => {
    playSound('step');
    setShowAllSections(false);
    setActiveSection(next);
    window.scrollTo({ top: 140, behavior: 'smooth' });
  };

  const isVisible = (id: ChapterSectionId) => showAllSections || activeSection === id;

  const getScratchKey = (problemId: string, lang: ScratchLang) => `${problemId}::${lang}`;

  const solvedReasoningCount = chapter.reasoningQuestions.questions.filter(
    (q) => reasoningSubmitted[q.id]
  ).length;

  return (
    <div className="max-w-[720px] space-y-8">
      {/* Chapter Meta Strip & View Mode */}
      <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E0F2FE] dark:bg-[#173052] text-xs font-extrabold text-[#0C4A6E] dark:text-[#BAE6FD]">
              <BookOpen className="w-3.5 h-3.5" />
              {chapter.chapterTag}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F1F5F9] dark:bg-[#16213B] text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
              <Clock className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
              {chapter.estimatedMinutes}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound('toggle');
              setShowAllSections((v) => !v);
            }}
            className="btn-tactile-soft px-3.5 py-1.5 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#0F172A] dark:text-[#E2E8F0]"
          >
            {showAllSections ? 'Ver por secciones' : 'Ver capítulo completo'}
          </button>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#233252]">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8] mb-2">
            Qué dominarás al terminar este capítulo
          </div>
          <ul className="space-y-1.5">
            {chapter.learningObjectives.map((obj, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#0EA5E9] shrink-0 mt-1" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 5-Section Tactile Chapter Navigation */}
      <nav
        aria-label="Secciones del capítulo"
        className="flex flex-wrap items-center gap-2"
      >
        {CHAPTER_SECTIONS.map((sec) => {
          const active = !showAllSections && activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => goSection(sec.id)}
              aria-current={active ? 'step' : undefined}
              className={`btn-tactile-soft px-3.5 py-2 rounded-full border text-xs font-bold transition-all whitespace-nowrap ${
                active
                  ? 'atlas-pastel-active'
                  : 'border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#CBD5E1]'
              }`}
            >
              {sec.short}
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          SECCIÓN 1 · LECTURA DE FONDO
          ===================================================================== */}
      {isVisible('lectura') && (
        <section className="space-y-6" aria-labelledby="sec-lectura-heading">
          <div className="surface-tactile rounded-2xl p-6 sm:p-8 space-y-8">
            <header className="space-y-3 border-b border-[#E2E8F0] dark:border-[#233252] pb-6">
              <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                Sección 1 de 5 · Lectura de fondo
              </div>
              <h2
                id="sec-lectura-heading"
                className="text-2xl sm:text-[26px] font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug"
              >
                Fundamentos del pensamiento algorítmico
              </h2>
              <p className="text-base leading-[1.78] text-[#334155] dark:text-[#CBD5E1]">
                {chapter.reading.intro}
              </p>
            </header>

            {chapter.reading.subsections.map((sub) => (
              <article key={sub.id} className="space-y-4">
                <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                  {sub.heading}
                </h3>

                <div className="space-y-3.5">
                  {sub.paragraphs.map((p, idx) => (
                    <p
                      key={idx}
                      className="text-[15.5px] leading-[1.82] text-[#1E293B] dark:text-[#E2E8F0]"
                    >
                      {p}
                    </p>
                  ))}
                </div>

                {sub.bulletPoints && (
                  <div className="grid grid-cols-1 gap-3 pt-1">
                    {sub.bulletPoints.map((bp, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-[#DCE6F2] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] p-4 sm:p-5"
                      >
                        <div className="text-[15px] font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                          {bp.title}
                        </div>
                        <p className="mt-1.5 text-sm leading-[1.72] text-[#334155] dark:text-[#CBD5E1]">
                          {bp.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {sub.comparisonTable && (
                  <div className="rounded-2xl border border-[#CBD5E1] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] overflow-hidden mt-2">
                    <div className="px-4 py-3 border-b border-[#DCE6F2] dark:border-[#233252] bg-[#EFF6FF] dark:bg-[#13223D] text-xs font-extrabold text-[#0C4A6E] dark:text-[#BAE6FD]">
                      {sub.comparisonTable.caption}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-[#DCE6F2] dark:border-[#233252] bg-white dark:bg-[#0F172A] text-xs font-extrabold text-[#334155] dark:text-[#94A3B8]">
                            {sub.comparisonTable.headers.map((h) => (
                              <th key={h} className="py-3 px-3.5 whitespace-nowrap">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                          {sub.comparisonTable.rows.map((row, rIdx) => (
                            <tr
                              key={rIdx}
                              className="align-top bg-white/60 dark:bg-[#0B1120]/40"
                            >
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`py-3 px-3.5 text-[13.5px] leading-relaxed ${
                                    cIdx === 0
                                      ? 'font-extrabold text-[#0F172A] dark:text-[#F8FAFC] min-w-[145px]'
                                      : 'text-[#334155] dark:text-[#CBD5E1] min-w-[170px]'
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {sub.diagramSnippet && (
                  <CodeBlock
                    title={sub.diagramSnippet.title}
                    code={sub.diagramSnippet.code}
                    badge="Arquitectura E→P→S"
                    onCopy={() => playSound('click')}
                  />
                )}

                {sub.callout && (
                  <div
                    className={`rounded-2xl border p-4 sm:p-5 flex items-start gap-3 ${
                      sub.callout.tone === 'warning'
                        ? 'border-[#F59E0B]/40 bg-[#FFFBEB] dark:bg-[#F59E0B]/10'
                        : 'border-[#7DD3FC] dark:border-[#2B6CB0] bg-[#F0F9FF] dark:bg-[#13223D]'
                    }`}
                  >
                    <Lightbulb className="w-5 h-5 text-[#0284C7] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                        {sub.callout.label}
                      </div>
                      <p className="text-sm leading-relaxed text-[#0F172A] dark:text-[#E2E8F0]">
                        {sub.callout.body}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>

          {!showAllSections && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => goSection('ejemplos')}
                className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold"
              >
                Continuar a 2. Ejemplos resueltos (3)
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          SECCIÓN 2 · 3 EJEMPLOS RESUELTOS PASO A PASO
          ===================================================================== */}
      {isVisible('ejemplos') && (
        <section className="space-y-6" aria-labelledby="sec-ejemplos-heading">
          <div className="space-y-2">
            <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
              Sección 2 de 5 · Ejemplos resueltos paso a paso
            </div>
            <h2
              id="sec-ejemplos-heading"
              className="text-2xl sm:text-[26px] font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Tres problemas reales: de simple a casos borde
            </h2>
            <p className="text-[15.5px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
              Estudia cada ejemplo siguiendo el mismo flujo que usarás en proyectos reales: análisis del contrato, pseudocódigo completo, prueba de escritorio línea por línea y traducción exacta a Python y JavaScript.
            </p>
          </div>

          {chapter.workedExamples.map((ex) => {
            const lang = exampleLang[ex.id] ?? 'python';
            return (
              <article
                key={ex.id}
                className="surface-tactile rounded-2xl p-6 sm:p-7 space-y-6"
              >
                <div className="space-y-2.5 border-b border-[#E2E8F0] dark:border-[#233252] pb-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#E0F2FE] dark:bg-[#173052] text-xs font-extrabold text-[#0C4A6E] dark:text-[#BAE6FD]">
                      {ex.badge}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        ex.level.includes('Caso borde')
                          ? 'bg-[#FEF3C7] dark:bg-[#F59E0B]/20 text-[#92400E] dark:text-[#FDE68A]'
                          : 'bg-[#F1F5F9] dark:bg-[#16213B] text-[#334155] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {ex.level}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {ex.title}
                  </h3>
                  <p className="text-[15px] leading-[1.76] text-[#1E293B] dark:text-[#E2E8F0]">
                    {ex.statement}
                  </p>
                </div>

                {/* Formal E->P->S Analysis */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  <div className="rounded-2xl border border-[#DCE6F2] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] p-4 space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                      Entradas
                    </div>
                    <ul className="space-y-1.5 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                      {ex.analysis.inputs.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#DCE6F2] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] p-4 space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#5EEAD4]">
                      Salidas
                    </div>
                    <ul className="space-y-1.5 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                      {ex.analysis.outputs.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#DCE6F2] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] p-4 space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#D97706] dark:text-[#FCD34D]">
                      Restricciones
                    </div>
                    <ul className="space-y-1.5 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                      {ex.analysis.constraints.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Complete Pseudocode */}
                <CodeBlock
                  title="Pseudocódigo completo"
                  code={ex.pseudocode}
                  badge="Español estructurado"
                  onCopy={() => playSound('click')}
                />

                {/* Step-by-step Desk Trace Table */}
                <DeskTraceTable
                  title={ex.traceTitle}
                  columns={ex.traceColumns}
                  rows={ex.traceRows}
                />

                {/* Exact Python & JavaScript Translation */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      <Code2 className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                      Traducción exacta a código real
                    </div>
                    <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F1F5F9] dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#233252]">
                      {(['python', 'javascript'] as const).map((l) => (
                        <button
                          key={l}
                          type="button"
                          onClick={() => {
                            playSound('toggle');
                            setExampleLang((prev) => ({ ...prev, [ex.id]: l }));
                          }}
                          className={`px-3.5 py-1 rounded-full text-xs font-mono font-extrabold transition-all ${
                            lang === l
                              ? 'atlas-pastel-active'
                              : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                          }`}
                        >
                          {l === 'python' ? 'Python' : 'JavaScript'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <CodeBlock
                    title={lang === 'python' ? 'Implementación en Python 3' : 'Implementación en JavaScript (ES6+)'}
                    code={lang === 'python' ? ex.pythonCode : ex.javascriptCode}
                    badge={lang === 'python' ? 'python' : 'javascript'}
                    onCopy={() => playSound('click')}
                  />
                </div>

                {/* Engineering takeaway */}
                <div className="rounded-2xl border border-[#7DD3FC]/80 dark:border-[#2B6CB0] bg-[#F0F9FF] dark:bg-[#13223D] p-4 flex items-start gap-3">
                  <Lightbulb className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                  <p className="text-sm leading-relaxed text-[#0F172A] dark:text-[#E2E8F0]">
                    <strong className="font-extrabold">Nota de ingeniería: </strong>
                    {ex.engineeringNote}
                  </p>
                </div>
              </article>
            );
          })}

          {!showAllSections && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => goSection('lectura')}
                className="btn-tactile-soft inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-bold text-[#334155] dark:text-[#CBD5E1]"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver a Lectura
              </button>
              <button
                type="button"
                onClick={() => goSection('guiada')}
                className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold"
              >
                Continuar a 3. Práctica guiada
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          SECCIÓN 3 · PRÁCTICA GUIADA (3 PASOS CON SOLUCIÓN COLAPSABLE)
          ===================================================================== */}
      {isVisible('guiada') && (
        <section className="space-y-6" aria-labelledby="sec-guiada-heading">
          <div className="surface-tactile rounded-2xl p-6 sm:p-7 space-y-4">
            <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
              Sección 3 de 5 · Práctica guiada (3 pasos)
            </div>
            <h2
              id="sec-guiada-heading"
              className="text-2xl sm:text-[26px] font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              {chapter.guidedPractice.title}
            </h2>
            <p className="text-[15.5px] leading-[1.78] text-[#1E293B] dark:text-[#E2E8F0]">
              {chapter.guidedPractice.scenario}
            </p>
            <div className="rounded-2xl border border-[#DCE6F2] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] p-4 space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#334155] dark:text-[#94A3B8]">
                Especificaciones del ejercicio
              </div>
              <ul className="space-y-1.5 text-sm text-[#334155] dark:text-[#CBD5E1]">
                {chapter.guidedPractice.contextDetails.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                      →
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {chapter.guidedPractice.steps.map((gStep) => {
            const isOpen = Boolean(openSolutions[gStep.stepNumber]);
            return (
              <div
                key={gStep.stepNumber}
                className="surface-tactile rounded-2xl p-6 sm:p-7 space-y-5"
              >
                <div className="space-y-2">
                  <span className="inline-flex px-3 py-1 rounded-full bg-[#E0F2FE] dark:bg-[#173052] text-xs font-extrabold text-[#0C4A6E] dark:text-[#BAE6FD]">
                    Paso {gStep.stepNumber} de 3
                  </span>
                  <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {gStep.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                    {gStep.goal}
                  </p>
                </div>

                <ol className="space-y-2 pl-1">
                  {gStep.instructions.map((ins, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#F1F5F9] dark:bg-[#16213B] border border-[#CBD5E1] dark:border-[#263659] font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{ins}</span>
                    </li>
                  ))}
                </ol>

                <div className="space-y-2">
                  <label
                    htmlFor={`guided-step-${gStep.stepNumber}`}
                    className="block text-xs font-extrabold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]"
                  >
                    Tu borrador de trabajo (escribe antes de abrir la solución)
                  </label>
                  <textarea
                    id={`guided-step-${gStep.stepNumber}`}
                    value={guidedDrafts[gStep.stepNumber] ?? ''}
                    onChange={(e) =>
                      setGuidedDrafts((prev) => ({
                        ...prev,
                        [gStep.stepNumber]: e.target.value,
                      }))
                    }
                    rows={6}
                    spellCheck={false}
                    placeholder={gStep.promptPlaceholder}
                    className="w-full rounded-2xl border border-[#CBD5E1] dark:border-[#263659] bg-[#F8FAFC] dark:bg-[#0B1120] p-4 font-mono text-[13.5px] leading-relaxed text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none"
                  />
                </div>

                {/* Collapsible Reference Solution */}
                <div className="pt-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      playSound('toggle');
                      setOpenSolutions((prev) => ({
                        ...prev,
                        [gStep.stepNumber]: !prev[gStep.stepNumber],
                      }));
                    }}
                    className="btn-tactile-soft w-full px-4 py-3 rounded-2xl border border-[#CBD5E1] dark:border-[#263659] bg-[#F8FAFC] dark:bg-[#16213B] flex items-center justify-between gap-3 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                      {isOpen
                        ? 'Ocultar solución de referencia'
                        : 'Comparar con solución de referencia (colapsable)'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#475569] dark:text-[#94A3B8] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="mt-4 space-y-4 rounded-2xl border border-[#7DD3FC] dark:border-[#2B6CB0] bg-[#F0F9FF]/60 dark:bg-[#0E1930] p-4 sm:p-5">
                      <p className="text-sm leading-relaxed text-[#0F172A] dark:text-[#E2E8F0]">
                        {gStep.solutionSummary}
                      </p>

                      {gStep.solutionPseudocode && (
                        <CodeBlock
                          title={`Solución de referencia · Paso ${gStep.stepNumber}`}
                          code={gStep.solutionPseudocode}
                          onCopy={() => playSound('click')}
                        />
                      )}

                      {gStep.solutionTrace && (
                        <DeskTraceTable
                          title="Prueba de escritorio de verificación (ingreso = $2000, fijos = $1150, variables = $550)"
                          columns={gStep.solutionTrace.columns}
                          rows={gStep.solutionTrace.rows}
                        />
                      )}

                      {gStep.solutionPython && gStep.solutionJavascript && (
                        <div className="space-y-3">
                          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#233252]">
                            {(['python', 'javascript'] as const).map((l) => (
                              <button
                                key={l}
                                type="button"
                                onClick={() => {
                                  playSound('toggle');
                                  setGuidedSolutionLang(l);
                                }}
                                className={`px-3.5 py-1 rounded-full text-xs font-mono font-extrabold ${
                                  guidedSolutionLang === l
                                    ? 'atlas-pastel-active'
                                    : 'text-[#475569] dark:text-[#94A3B8]'
                                }`}
                              >
                                {l === 'python' ? 'Python' : 'JavaScript'}
                              </button>
                            ))}
                          </div>
                          <CodeBlock
                            title={
                              guidedSolutionLang === 'python'
                                ? 'Solución completa en Python'
                                : 'Solución completa en JavaScript'
                            }
                            code={
                              guidedSolutionLang === 'python'
                                ? gStep.solutionPython
                                : gStep.solutionJavascript
                            }
                            onCopy={() => playSound('click')}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {!showAllSections && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => goSection('ejemplos')}
                className="btn-tactile-soft inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-bold text-[#334155] dark:text-[#CBD5E1]"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver a Ejemplos
              </button>
              <button
                type="button"
                onClick={() => goSection('independiente')}
                className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold"
              >
                Continuar a 4. Práctica independiente
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          SECCIÓN 4 · PRÁCTICA INDEPENDIENTE (2 PROYECTOS SIN PISTAS)
          ===================================================================== */}
      {isVisible('independiente') && (
        <section className="space-y-6" aria-labelledby="sec-indep-heading">
          <div className="space-y-2">
            <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
              Sección 4 de 5 · Práctica independiente (sin pistas)
            </div>
            <h2
              id="sec-indep-heading"
              className="text-2xl sm:text-[26px] font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Dos proyectos cortos para resolver desde cero
            </h2>
            <p className="text-[15.5px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
              {chapter.independentPractice.intro}
            </p>
          </div>

          {chapter.independentPractice.problems.map((prob) => {
            const currentLang: ScratchLang = indepLang[prob.id] ?? 'python';
            const scratchKey = getScratchKey(prob.id, currentLang);
            const currentText =
              indepCode[scratchKey] ?? prob.starterScratchpad[currentLang];
            const checkedCount = prob.evaluationCriteria.filter(
              (_, idx) => indepChecks[`${prob.id}-${idx}`]
            ).length;

            return (
              <article
                key={prob.id}
                className="surface-tactile rounded-2xl p-6 sm:p-7 space-y-6"
              >
                <div className="space-y-2.5 border-b border-[#E2E8F0] dark:border-[#233252] pb-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#E0F2FE] dark:bg-[#173052] text-xs font-extrabold text-[#0C4A6E] dark:text-[#BAE6FD]">
                      Problema {prob.number} de 2
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#F1F5F9] dark:bg-[#16213B] text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
                      {prob.difficulty}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {prob.title}
                  </h3>
                  <p className="text-[15px] leading-[1.78] text-[#1E293B] dark:text-[#E2E8F0]">
                    {prob.statement}
                  </p>
                </div>

                {/* Requirements */}
                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                    Requisitos técnicos obligatorios
                  </div>
                  <ul className="space-y-1.5">
                    {prob.requirements.map((req, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]"
                      >
                        <span className="font-mono font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                          •
                        </span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Input / Expected Output Examples */}
                <div className="space-y-2.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#334155] dark:text-[#94A3B8]">
                    Casos de prueba (Entrada → Salida esperada)
                  </div>
                  <div className="grid grid-cols-1 gap-2.5">
                    {prob.ioExamples.map((io, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-[#DCE6F2] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] p-3.5 space-y-1.5"
                      >
                        <div className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                          {io.label}
                        </div>
                        <div className="font-mono text-xs text-[#334155] dark:text-[#CBD5E1]">
                          <strong className="text-[#0284C7] dark:text-[#38BDF8]">Entrada:</strong>{' '}
                          {io.input}
                        </div>
                        <div className="font-mono text-xs text-[#0F766E] dark:text-[#5EEAD4]">
                          <strong>Salida esperada:</strong> {io.expectedOutput}
                        </div>
                        {io.note && (
                          <div className="text-xs text-[#92400E] dark:text-[#FDE68A] pt-0.5">
                            Nota: {io.note}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Free-form Sandbox Scratchpad (no hints, real editor space) */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      <Terminal className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                      Tu editor de solución (o cópialo en tu IDE local)
                    </div>
                    <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F1F5F9] dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#233252]">
                      {(
                        [
                          { id: 'pseudocode', label: 'Pseudocódigo' },
                          { id: 'python', label: 'Python' },
                          { id: 'javascript', label: 'JS' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            playSound('toggle');
                            setIndepLang((prev) => ({ ...prev, [prob.id]: opt.id }));
                          }}
                          className={`px-3 py-1 rounded-full text-xs font-mono font-extrabold ${
                            currentLang === opt.id
                              ? 'atlas-pastel-active'
                              : 'text-[#475569] dark:text-[#94A3B8]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    value={currentText}
                    onChange={(e) =>
                      setIndepCode((prev) => ({
                        ...prev,
                        [scratchKey]: e.target.value,
                      }))
                    }
                    rows={10}
                    spellCheck={false}
                    aria-label={`Editor de solución para ${prob.title}`}
                    className="w-full rounded-2xl border border-[#233252] bg-[#0B1120] p-4 font-mono text-[13.5px] leading-relaxed text-[#E2E8F0] focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setIndepCode((prev) => ({
                          ...prev,
                          [scratchKey]: prob.starterScratchpad[currentLang],
                        }));
                      }}
                      className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#475569] dark:text-[#CBD5E1]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reiniciar editor
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        navigator.clipboard?.writeText(currentText).catch(() => {});
                      }}
                      className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copiar mi código
                    </button>
                  </div>
                </div>

                {/* Self-evaluation Rubric */}
                <div className="rounded-2xl border border-[#DCE6F2] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                      Criterios de evaluación (autoverificación)
                    </span>
                    <span className="font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                      {checkedCount}/{prob.evaluationCriteria.length} verificados
                    </span>
                  </div>
                  <div className="space-y-2">
                    {prob.evaluationCriteria.map((crit, idx) => {
                      const key = `${prob.id}-${idx}`;
                      const checked = Boolean(indepChecks[key]);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            playSound('click');
                            setIndepChecks((prev) => ({ ...prev, [key]: !prev[key] }));
                          }}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm flex items-start gap-2.5 transition-colors ${
                            checked
                              ? 'border-[#14B8A6] bg-[#F0FDFA] dark:bg-[#0D9488]/15 text-[#0F766E] dark:text-[#99F6E4] font-semibold'
                              : 'border-[#DCE6F2] dark:border-[#233252] bg-white dark:bg-[#111A2E] text-[#334155] dark:text-[#CBD5E1]'
                          }`}
                        >
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              checked ? 'text-[#0D9488] dark:text-[#5EEAD4]' : 'text-[#94A3B8]'
                            }`}
                          />
                          <span>{crit}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}

          {!showAllSections && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => goSection('guiada')}
                className="btn-tactile-soft inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-bold text-[#334155] dark:text-[#CBD5E1]"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver a Práctica guiada
              </button>
              <button
                type="button"
                onClick={() => goSection('razonamiento')}
                className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold"
              >
                Continuar a 5. Preguntas de razonamiento
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          SECCIÓN 5 · PREGUNTAS DE RAZONAMIENTO (3 CASOS REALES)
          ===================================================================== */}
      {isVisible('razonamiento') && (
        <section className="space-y-6" aria-labelledby="sec-razonamiento-heading">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                Sección 5 de 5 · Preguntas de razonamiento
              </span>
              <span className="font-mono text-xs font-bold text-[#475569] dark:text-[#94A3B8] tabular-nums">
                {solvedReasoningCount}/{chapter.reasoningQuestions.questions.length} revisadas
              </span>
            </div>
            <h2
              id="sec-razonamiento-heading"
              className="text-2xl sm:text-[26px] font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Diagnóstico de casos reales de ingeniería
            </h2>
            <p className="text-[15.5px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
              {chapter.reasoningQuestions.intro}
            </p>
          </div>

          {chapter.reasoningQuestions.questions.map((q) => {
            const pickedId = reasoningSelected[q.id];
            const submitted = Boolean(reasoningSubmitted[q.id]);
            const pickedOption = q.options.find((o) => o.id === pickedId);
            const isCorrect = Boolean(pickedOption?.isCorrect);

            return (
              <article
                key={q.id}
                className="surface-tactile rounded-2xl p-6 sm:p-7 space-y-5"
              >
                <div className="space-y-2">
                  <span className="inline-flex px-3 py-1 rounded-full bg-[#E0F2FE] dark:bg-[#173052] text-xs font-extrabold text-[#0C4A6E] dark:text-[#BAE6FD]">
                    Caso de razonamiento {q.number} de 3
                  </span>
                  <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {q.title}
                  </h3>
                  <p className="text-[15px] leading-[1.76] text-[#1E293B] dark:text-[#E2E8F0]">
                    {q.scenario}
                  </p>
                </div>

                {q.codeSnippet && (
                  <CodeBlock
                    title="Fragmento en revisión"
                    code={q.codeSnippet}
                    badge="Auditoría lógica"
                    onCopy={() => playSound('click')}
                  />
                )}

                <div className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {q.question}
                </div>

                {/* Student reasoning reflection box */}
                <div className="space-y-1.5">
                  <label
                    htmlFor={`reason-note-${q.id}`}
                    className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8]"
                  >
                    Tu análisis breve (opcional, recomendable antes de elegir):
                  </label>
                  <textarea
                    id={`reason-note-${q.id}`}
                    value={reasoningNotes[q.id] ?? ''}
                    onChange={(e) =>
                      setReasoningNotes((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    rows={2}
                    placeholder="Explica con tus palabras qué falla o qué consecuencia tendría en producción..."
                    className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#263659] bg-[#F8FAFC] dark:bg-[#0B1120] p-3 text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none"
                  />
                </div>

                {/* Diagnosis options */}
                <div className="space-y-2.5">
                  {q.options.map((opt) => {
                    const selected = pickedId === opt.id;
                    let stateClasses =
                      'border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#1E293B] dark:text-[#E2E8F0]';
                    if (submitted && opt.isCorrect) {
                      stateClasses =
                        'border-[#14B8A6] bg-[#F0FDFA] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#99F6E4] font-bold';
                    } else if (submitted && selected && !opt.isCorrect) {
                      stateClasses =
                        'border-[#F43F5E] bg-[#FFF1F2] dark:bg-[#E11D48]/15 text-[#9F1239] dark:text-[#FDA4AF]';
                    } else if (selected) {
                      stateClasses = 'atlas-pastel-active font-bold';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setReasoningSelected((prev) => ({ ...prev, [q.id]: opt.id }));
                        }}
                        className={`btn-tactile-soft w-full text-left px-4 py-3.5 rounded-2xl border text-sm leading-relaxed transition-all ${stateClasses}`}
                      >
                        <span className="font-mono font-extrabold mr-2 uppercase">
                          {opt.id})
                        </span>
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={!pickedId}
                    onClick={() => {
                      if (!pickedId) return;
                      setReasoningSubmitted((prev) => ({ ...prev, [q.id]: true }));
                      playSound(isCorrect ? 'success' : 'error');
                    }}
                    className="btn-tactile-primary px-5 py-2.5 rounded-xl text-sm font-extrabold disabled:opacity-45 disabled:pointer-events-none"
                  >
                    Comprobar razonamiento
                  </button>
                </div>

                {/* Detailed Engineering Feedback */}
                {submitted && (
                  <div
                    className={`rounded-2xl border p-5 space-y-3.5 ${
                      isCorrect
                        ? 'border-[#14B8A6]/60 bg-[#F0FDFA] dark:bg-[#0D9488]/12'
                        : 'border-[#F59E0B]/60 bg-[#FFFBEB] dark:bg-[#F59E0B]/10'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-[#0D9488] dark:text-[#5EEAD4] shrink-0" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-[#D97706] dark:text-[#FCD34D] shrink-0" />
                      )}
                      <span>
                        {isCorrect
                          ? 'Diagnóstico correcto — análisis técnico completo'
                          : 'Revisa el análisis técnico — aquí está la causa raíz'}
                      </span>
                    </div>

                    <div className="space-y-2.5 text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
                      <p>
                        <strong className="font-extrabold">Diagnóstico: </strong>
                        {q.detailedFeedback.diagnosis}
                      </p>
                      <p>
                        <strong className="font-extrabold">Por qué falla en producción: </strong>
                        {q.detailedFeedback.whyItFails}
                      </p>
                      <p>
                        <strong className="font-extrabold">Cómo corregirlo: </strong>
                        {q.detailedFeedback.howToFix}
                      </p>
                    </div>

                    {q.detailedFeedback.fixedSnippet && (
                      <CodeBlock
                        title="Versión corregida"
                        code={q.detailedFeedback.fixedSnippet}
                        onCopy={() => playSound('click')}
                      />
                    )}
                  </div>
                )}
              </article>
            );
          })}

          {/* Complete Lesson & Next Lesson Footer */}
          <div className="surface-tactile rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            {!showAllSections ? (
              <button
                type="button"
                onClick={() => goSection('independiente')}
                className="btn-tactile-soft inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-bold text-[#334155] dark:text-[#CBD5E1]"
              >
                <ArrowLeft className="w-4 h-4" />
                Anterior
              </button>
            ) : (
              <span className="text-sm font-bold text-[#475569] dark:text-[#CBD5E1]">
                Fin del capítulo 1.1.1
              </span>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onCompleteLesson(lessonId);
                  playSound('complete');
                }}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-extrabold transition-all whitespace-nowrap ${
                  isCompleted
                    ? 'btn-tactile-soft border border-[#14B8A6] bg-[#F0FDFA] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#99F6E4]'
                    : 'btn-tactile-primary'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted
                  ? isDbActive
                    ? completedLabelDb
                    : completedLabelFree
                  : completeCtaLabel}
              </button>

              {nextLessonInModule && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('step');
                    onSelectLesson(nextLessonInModule.id);
                  }}
                  className="btn-tactile-soft inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap"
                >
                  {nextLessonInModule.order}. {nextLessonInModule.title}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
