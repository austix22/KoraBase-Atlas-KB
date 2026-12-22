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
} from '../lib/icons';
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
            className="fixed inset-0 bg-[#110D26]/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-[580px] max-h-[88vh] overflow-y-auto rounded-3xl border border-[#DDD2FA] dark:border-[#494178] bg-[#FFFFFF] dark:bg-[#141C35] p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="atlas-pastel-cta w-11 h-11 rounded-2xl flex items-center justify-center shrink-0">
                  <Database className="w-5 h-5 text-[#181432]" />
                </div>
                <div>
                  <h2
                    id="db-modal-title"
                    className="text-xl font-extrabold text-[#181432] dark:text-[#F8FAFC]"
                  >
                    {dbState
                      ? 'Progreso local activo (.db)'
                      : 'Activar progreso local (.db)'}
                  </h2>
                  <p className="text-sm font-medium text-[#4A4370] dark:text-[#C5CEEA]">
                    Sin cuentas, sin nube y sin rastreo. Tu avance vive solo en tu equipo.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana"
                className="p-2 rounded-xl text-[#4A4370] dark:text-[#C5CEEA] hover:bg-[#F5F1FF] dark:hover:bg-[#1E274E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Privacy explanation */}
            <div className="mt-5 rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-gradient-to-br from-[#F7F2FF] to-[#E0F2FE] dark:from-[#121936] dark:to-[#221836] p-4 space-y-2.5 text-sm leading-relaxed text-[#332D57] dark:text-[#D5DDF4]">
              <div className="flex items-center gap-2 font-bold text-[#181432] dark:text-[#F8FAFC]">
                <ShieldCheck className="w-4 h-4 text-[#55967F] dark:text-[#9EE6CA]" />
                Arquitectura 100% offline-first
              </div>
              <p>
                Por defecto KoraBase Atlas funciona en <strong>Modo libre</strong> y solo guarda
                en <code className="font-mono font-semibold">localStorage</code> tus preferencias visuales (tema,
                sonido, lenguaje preferido y bienvenida).
              </p>
              <p>
                Al activar el archivo local{' '}
                <code className="font-mono font-bold text-[#7C6CF6] dark:text-[#38BDF8]">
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
              <div className="mt-4 rounded-2xl border border-[#55967F]/40 bg-[#F1FBF6] dark:bg-[#55967F]/15 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#447E6A] dark:text-[#9EE6CA]">
                    <CheckCircle2 className="w-4 h-4" />
                    {linkedFileName
                      ? `Sincronizado con disco: ${linkedFileName}`
                      : `Activo: ${dbState.archivo_nombre}`}
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#3F3868] dark:text-[#C5CEEA]">
                    SQLite local
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl bg-white dark:bg-[#16213B] p-3 border border-[#D6E4F5] dark:border-[#263659]">
                    <div className="font-mono text-lg font-extrabold text-[#181432] dark:text-[#F8FAFC] tabular-nums">
                      {dbState.lecciones_completadas.filter((l) => l.completada).length}
                    </div>
                    <div className="text-xs font-semibold text-[#4A4370] dark:text-[#C5CEEA]">
                      Lecciones
                    </div>
                  </div>
                  <div className="rounded-xl bg-white dark:bg-[#16213B] p-3 border border-[#D6E4F5] dark:border-[#263659]">
                    <div className="font-mono text-lg font-extrabold text-[#181432] dark:text-[#F8FAFC] tabular-nums">
                      {dbState.retos_resueltos.length}
                    </div>
                    <div className="text-xs font-semibold text-[#4A4370] dark:text-[#C5CEEA]">
                      Retos
                    </div>
                  </div>
                  <div className="rounded-xl bg-white dark:bg-[#16213B] p-3 border border-[#D6E4F5] dark:border-[#263659]">
                    <div className="font-mono text-lg font-extrabold text-[#181432] dark:text-[#F8FAFC] tabular-nums">
                      {dbState.repasos_srs.length}
                    </div>
                    <div className="text-xs font-semibold text-[#4A4370] dark:text-[#C5CEEA]">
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
                className="text-sm font-bold text-[#7C6CF6] dark:text-[#A78BFA] hover:underline"
              >
                {showSchema
                  ? 'Ocultar esquema SQLite'
                  : 'Ver esquema SQLite (4 tablas locales)'}
              </button>
              {showSchema && (
                <pre className="mt-2 rounded-2xl bg-[#18132B] border border-[#3B3062] p-4 font-mono text-xs leading-5 text-[#E2E8F0] overflow-x-auto max-h-52">
                  {SQLITE_SCHEMA_DDL}
                </pre>
              )}
            </div>

            {statusMessage && (
              <div className="mt-4 rounded-2xl border border-[#DDD2FA] dark:border-[#494178] bg-[#F7F2FF] dark:bg-[#1E1F46] px-4 py-3 text-sm font-medium text-[#181432] dark:text-[#F8FAFC]">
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
                    className="atlas-pastel-cta w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold hover:brightness-103 transition-all"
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
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-[#DDD2FA] dark:border-[#3A3B6E] bg-white dark:bg-[#16213B] text-sm font-bold text-[#181432] dark:text-[#F8FAFC] hover:border-[#A78BFA] transition-colors"
                    >
                      <FolderOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                      Vincular archivo real con File System Access API
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-[#D6E4F5] dark:border-[#263659] text-sm font-semibold text-[#3F3868] dark:text-[#D5DDF4] hover:border-[#A78BFA] transition-colors"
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
                    className="atlas-pastel-cta inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold hover:brightness-103 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Exportar .db
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-[#DDD2FA] dark:border-[#3A3B6E] text-sm font-bold text-[#181432] dark:text-[#F8FAFC] hover:border-[#A78BFA] transition-colors"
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
                    className="sm:col-span-2 px-4 py-2.5 rounded-xl text-sm font-bold text-[#B55C76] dark:text-[#F5A4BC] hover:bg-[#F5A4BC]/10 transition-colors"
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
