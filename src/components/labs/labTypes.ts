import { SoundKind } from '../../lib/sound';

export type LabId =
  | 'flujo'
  | 'memoria'
  | 'web'
  | 'terminal'
  | 'sql'
  | 'http'
  | 'docker';

export interface LabCatalogItem {
  id: LabId;
  shortLabel: string;
  title: string;
  subtitle: string;
  moduleId: string;
  moduleLabel: string;
}

export interface LabCommonProps {
  playSound: (kind: SoundKind) => void;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  onMarkTried: (labId: LabId) => void;
}

export const LAB_CATALOG: LabCatalogItem[] = [
  {
    id: 'flujo',
    shortLabel: 'Flujo y Secuencia',
    title: 'Diagramas de Flujo y Secuencia en Tiempo Real',
    subtitle: 'Edita reglas y observa paso a paso cómo viajan los datos entre nodos o capas.',
    moduleId: 'etapa-1-logica-pseudocodigo',
    moduleLabel: '1.1 Lógica y Pseudocódigo',
  },
  {
    id: 'memoria',
    shortLabel: 'Algoritmos y RAM',
    title: 'Sandbox de Algoritmos y Memoria RAM',
    subtitle: 'Ejecuta línea a línea, inspecciona direcciones de memoria y entiende errores en español.',
    moduleId: 'etapa-1-fundamentos-programacion',
    moduleLabel: '1.2 Fundamentos de Programación',
  },
  {
    id: 'web',
    shortLabel: 'Web + Flex/Grid',
    title: 'Constructor Web en Vivo y Playground Flexbox/Grid',
    subtitle: 'Edita HTML, CSS y JS con vista previa segura o mueve cajas en vivo con CSS copiable.',
    moduleId: 'etapa-3-frontend',
    moduleLabel: '3.3 Desarrollo Frontend',
  },
  {
    id: 'terminal',
    shortLabel: 'Terminal y Git',
    title: 'Terminal Multi-Shell y Árbol Visual de Git',
    subtitle: 'Practica Bash, PowerShell/CMD y Git con carpetas virtuales y gráfico de ramas animado.',
    moduleId: 'etapa-2-git-terminal',
    moduleLabel: '2.4 Git y Terminal',
  },
  {
    id: 'sql',
    shortLabel: 'SQL Animado',
    title: 'Laboratorio SQL Interactivo con Tablas Animadas',
    subtitle: 'Construye o escribe consultas y mira en vivo cómo se unen filas con llaves foráneas.',
    moduleId: 'etapa-1-bases-datos-sql',
    moduleLabel: '1.3 Bases de Datos SQL',
  },
  {
    id: 'http',
    shortLabel: 'APIs Conectadas',
    title: 'Simulador de APIs y App Conectada (Frontend ↔ Backend)',
    subtitle: 'Dispara peticiones reales desde una app, inspecciona el viaje HTTP y prueba errores 400/500.',
    moduleId: 'etapa-3-backend-apis',
    moduleLabel: '3.4 Backend y APIs',
  },
  {
    id: 'docker',
    shortLabel: 'Docker Visual',
    title: 'Simulador Visual de Docker y Compose',
    subtitle: 'Levanta contenedores, mira tráfico en la red privada interna y comprueba volúmenes persistentes.',
    moduleId: 'etapa-4-sistemas-docker',
    moduleLabel: '4.3 SO, Servidores y Docker',
  },
];

export const LAB_BY_ID: Record<LabId, LabCatalogItem> = LAB_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<LabId, LabCatalogItem>
);
