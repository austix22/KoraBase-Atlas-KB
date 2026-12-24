import React, { useEffect } from 'react';
import { BookOpen, Database, HeartHandshake, Scale, X } from 'lucide-react';
import { KoraBaseLogo } from './KoraBaseLogo';

interface LegalAboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LEGAL_SECTIONS = [
  {
    id: 'naturaleza',
    title: 'Naturaleza de la plataforma',
    icon: Scale,
    accentClass: 'text-[#0284C7] dark:text-[#38BDF8] bg-[#E0F2FE] dark:bg-[#0EA5E9]/15',
    body: 'KoraBase Atlas es un proyecto independiente de divulgación, referencia técnica y práctica interactiva diseñado para apoyar el aprendizaje autodidacta en desarrollo de software y trabajo en equipo. Esta plataforma no constituye una universidad, instituto técnico ni entidad educativa formal, y no emite títulos, diplomas, grados académicos ni certificaciones con validez oficial ante ministerios de educación o entes reguladores.',
  },
  {
    id: 'respaldo',
    title: 'Respaldo de contenidos y enlaces externos',
    icon: BookOpen,
    accentClass: 'text-[#2563EB] dark:text-[#60A5FA] bg-[#DBEAFE] dark:bg-[#2563EB]/15',
    body: 'Las guías técnicas y de habilidades laborales se elaboran tomando como referencia documentación oficial, estándares abiertos y bibliografía reconocida de la industria (como MDN Web Docs, documentación oficial de lenguajes, OWASP, Scrum Guide y guías públicas de ingeniería). Cada módulo enlaza a las fuentes originales para consulta directa; las marcas y documentación citada pertenecen a sus respectivos propietarios.',
  },
  {
    id: 'bienestar',
    title: 'Alcance de la sección de relaciones laborales y bienestar',
    icon: HeartHandshake,
    accentClass: 'text-[#0D9488] dark:text-[#2DD4BF] bg-[#CCFBF1] dark:bg-[#0D9488]/15',
    body: 'Los módulos sobre comunicación, manejo de conflictos, organización personal y prevención del desgaste laboral tienen un fin exclusivamente educativo e informativo enfocado en buenas prácticas de equipo. En ningún caso constituyen terapia psicológica, diagnóstico de salud mental, asesoría médica ni asesoría legal o laboral. Si atraviesas una situación de salud mental o conflicto legal en tu trabajo, busca apoyo de profesionales debidamente acreditados en tu país.',
  },
  {
    id: 'privacidad',
    title: 'Privacidad y almacenamiento local',
    icon: Database,
    accentClass: 'text-[#0284C7] dark:text-[#38BDF8] bg-[#E0F2FE] dark:bg-[#0EA5E9]/15',
    body: 'El progreso de lectura, respuestas de práctica y configuraciones se almacenan de forma local en tu navegador (offline-first), sin requerir registro ni envío de datos personales a servidores externos.',
  },
] as const;

export const LegalAboutModal: React.FC<LegalAboutModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B1120]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-about-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#141E36] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <KoraBaseLogo className="w-9 h-9" />
            <div className="min-w-0">
              <h2
                id="legal-about-modal-title"
                className="text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] truncate"
              >
                Acerca de y Aviso Legal
              </h2>
              <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                KoraBase Atlas · Guía independiente de autoaprendizaje y referencia técnica
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="btn-tactile-soft w-9 h-9 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#1B2846] text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-white flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-4">
          {LEGAL_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <section
                key={section.id}
                className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#141E36] p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${section.accentClass}`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 space-y-1.5">
                    <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                      {section.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                      {section.body}
                    </p>
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {/* Footer Action */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#141E36] flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            100% offline en el navegador · Sin cuentas obligatorias
          </span>
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile-primary px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
