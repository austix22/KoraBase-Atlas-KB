const PREDICTION_STORAGE_KEY = 'korabase_prediction_gate_v1';
const LOCAL_BRIDGE_STORAGE_KEY = 'korabase_local_bridge_v1';

export interface SavedPredictionEntry {
  selectedOptionId: string;
  isCorrect: boolean;
  answeredAt: string;
}

type PredictionStore = Record<string, SavedPredictionEntry>;
type LocalBridgeStore = Record<string, number[]>;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors in restricted browsing modes
  }
}

export function loadPredictionAnswer(lessonId: string): SavedPredictionEntry | null {
  const store = readJson<PredictionStore>(PREDICTION_STORAGE_KEY, {});
  const entry = store[lessonId];
  if (
    entry &&
    typeof entry.selectedOptionId === 'string' &&
    typeof entry.isCorrect === 'boolean'
  ) {
    return entry;
  }
  return null;
}

export function savePredictionAnswer(
  lessonId: string,
  selectedOptionId: string,
  isCorrect: boolean
): SavedPredictionEntry {
  const store = readJson<PredictionStore>(PREDICTION_STORAGE_KEY, {});
  const entry: SavedPredictionEntry = {
    selectedOptionId,
    isCorrect,
    answeredAt: new Date().toISOString(),
  };
  store[lessonId] = entry;
  writeJson(PREDICTION_STORAGE_KEY, store);
  return entry;
}

export function clearPredictionAnswer(lessonId: string): void {
  const store = readJson<PredictionStore>(PREDICTION_STORAGE_KEY, {});
  if (lessonId in store) {
    delete store[lessonId];
    writeJson(PREDICTION_STORAGE_KEY, store);
  }
}

export function loadLocalBridgeChecked(bridgeId: string): number[] {
  const store = readJson<LocalBridgeStore>(LOCAL_BRIDGE_STORAGE_KEY, {});
  const items = store[bridgeId];
  if (Array.isArray(items)) {
    return items.filter((n): n is number => typeof n === 'number');
  }
  return [];
}

export function saveLocalBridgeChecked(bridgeId: string, checkedIndices: number[]): void {
  const store = readJson<LocalBridgeStore>(LOCAL_BRIDGE_STORAGE_KEY, {});
  store[bridgeId] = Array.from(new Set(checkedIndices)).sort((a, b) => a - b);
  writeJson(LOCAL_BRIDGE_STORAGE_KEY, store);
}
