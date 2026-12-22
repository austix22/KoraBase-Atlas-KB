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
