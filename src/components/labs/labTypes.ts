import { SoundKind } from '../../lib/sound';

export type LabId =
  | 'flujo'
  | 'memoria'
  | 'web'
  | 'terminal'
  | 'sql'
  | 'http'
  | 'apifullstack'
  | 'docker'
  | 'laboral'
  | 'rayosx'
  | 'gitgraph'
  | 'netsec'
  | 'netcli'
  | 'prodops'
  | 'bizfin';

export type LabDifficulty = 'Inicial' | 'Intermedio' | 'Avanzado';

export interface LabCatalogItem {
  id: LabId;
  shortLabel: string;
  title: string;
  subtitle: string;
  simulatesSummary: string;
  stageNumber: 1 | 2 | 3 | 4 | 5 | 6;
  stageLabel: string;
  difficulty: LabDifficulty;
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
    simulatesSummary:
      'Simula decisiones condicionales, caminos de ejecución y el recorrido de datos entre nodos de un diagrama de flujo o secuencia.',
    stageNumber: 1,
    stageLabel: 'Etapa 1 · Pensamiento Computacional',
    difficulty: 'Inicial',
    moduleId: 'etapa-1-logica-pseudocodigo',
    moduleLabel: '1.1 Lógica y Pseudocódigo',
  },
  {
    id: 'memoria',
    shortLabel: 'Algoritmos y RAM',
    title: 'Sandbox de Algoritmos y Memoria RAM',
    subtitle: 'Ejecuta línea a línea, inspecciona direcciones de memoria y entiende errores en español.',
    simulatesSummary:
      'Simula la ejecución paso a paso de variables, ciclos y direcciones de memoria RAM con explicaciones claras de errores.',
    stageNumber: 1,
    stageLabel: 'Etapa 1 · Pensamiento Computacional',
    difficulty: 'Inicial',
    moduleId: 'etapa-1-fundamentos-programacion',
    moduleLabel: '1.2 Fundamentos de Programación',
  },
  {
    id: 'rayosx',
    shortLabel: 'Rayos X RAM',
    title: 'Rayos X de Memoria y Flujo',
    subtitle: 'Ejecuta Pseudocódigo, Python y JS línea a línea con RAM visual animada, pulsos de mutación y consola.',
    simulatesSummary:
      'Simula en cámara lenta (0.5x, 1x, 2x) cómo cambian las variables en RAM, las ramas if/else y los ciclos for y while con resaltado sincronizado 1:1 en Pseudocódigo, Python y JavaScript.',
    stageNumber: 1,
    stageLabel: 'Etapa 1 · Pensamiento Computacional',
    difficulty: 'Inicial',
    moduleId: 'etapa-1-logica-pseudocodigo',
    moduleLabel: '1.1 y 1.2 Variables, If y Ciclos',
  },
  {
    id: 'sql',
    shortLabel: 'SQL Visual',
    title: 'Laboratorio SQL Visual',
    subtitle: 'Explora clientes y pedidos (PK/FK), arma consultas en modo visual o consola y anima el orden real de ejecución.',
    simulatesSummary:
      'Simula tablas relacionales clientes (6 filas) y pedidos (8 filas) con llaves PK/FK, Constructor Visual + Consola SQL, animación paso a paso FROM → JOIN → WHERE → SELECT → ORDER BY y 5 misiones verificables.',
    stageNumber: 1,
    stageLabel: 'Etapa 1 · Pensamiento Computacional',
    difficulty: 'Inicial',
    moduleId: 'etapa-1-bases-datos-sql',
    moduleLabel: '1.3 Bases de Datos SQL',
  },
  {
    id: 'terminal',
    shortLabel: 'Terminal y Git',
    title: 'Terminal Multi-Shell y Árbol Visual de Git',
    subtitle: 'Practica Bash, PowerShell/CMD y Git con carpetas virtuales y gráfico de ramas animado.',
    simulatesSummary:
      'Simula un sistema de archivos virtual en Bash/PowerShell y un repositorio Git con commits, ramas y fusiones animadas.',
    stageNumber: 2,
    stageLabel: 'Etapa 2 · Código y Datos',
    difficulty: 'Intermedio',
    moduleId: 'etapa-2-git-terminal',
    moduleLabel: '2.4 Git y Terminal',
  },
  {
    id: 'gitgraph',
    shortLabel: 'Grafo Git',
    title: 'Grafo Git Interactivo',
    subtitle: 'Visualiza commits, ramas, puntero HEAD animado, merges y conflictos de config.js en SVG en vivo.',
    simulatesSummary:
      'Simula un grafo DAG de Git con botones guiados y mini terminal sincronizados (commit, branch, switch, merge, log, revert), inspector de nodos, resolvedor visual de conflictos y 5 misiones verificables.',
    stageNumber: 2,
    stageLabel: 'Etapa 2 · Código y Datos',
    difficulty: 'Intermedio',
    moduleId: 'etapa-2-git-terminal',
    moduleLabel: '2.4 Git y Terminal',
  },
  {
    id: 'web',
    shortLabel: 'Web + Flex/Grid',
    title: 'Constructor Web en Vivo y Playground Flexbox/Grid',
    subtitle: 'Edita HTML, CSS y JS con vista previa segura o mueve cajas en vivo con CSS copiable.',
    simulatesSummary:
      'Simula el renderizado en vivo de HTML, CSS y JavaScript junto a un laboratorio visual interactivo de Flexbox y CSS Grid.',
    stageNumber: 3,
    stageLabel: 'Etapa 3 · Diseño y Web',
    difficulty: 'Intermedio',
    moduleId: 'etapa-3-frontend',
    moduleLabel: '3.3 Desarrollo Frontend',
  },
  {
    id: 'http',
    shortLabel: 'Inspector HTTP',
    title: 'Inspector HTTP y APIs',
    subtitle: 'Envía peticiones GET/POST/PUT/DELETE, prueba tokens Bearer y sigue el paquete animado entre Cliente, API y BD.',
    simulatesSummary:
      'Simula un flujo animado en 4 bloques (Cliente → Servidor API → Base de Datos → Respuesta), mini-Postman sobre /api/tareas, auth Bearer (401/403), validación JSON (400), caída de BD (500) y 5 retos verificables.',
    stageNumber: 3,
    stageLabel: 'Etapa 3 · Diseño y Web',
    difficulty: 'Intermedio',
    moduleId: 'etapa-3-backend-apis',
    moduleLabel: '3.4 Backend y APIs',
  },
  {
    id: 'apifullstack',
    shortLabel: 'Fetch + API + SQL',
    title: 'Laboratorio Full-Stack: Frontend fetch() ↔ API REST ↔ PostgreSQL',
    subtitle: 'Conecta una app real con fetch/async-await, prueba Token Bearer (401), JSON roto (400), caída BD (500) y mira el SQL parametrizado en vivo.',
    simulatesSummary:
      'Simula el ciclo completo de una app conectada: botones en Frontend → código fetch() real en JS → middleware Auth Bearer (401) → validación JSON (400) → consulta SQL parametrizada ($1, $2) en PostgreSQL y respuesta en vivo.',
    stageNumber: 3,
    stageLabel: 'Etapa 3 · Diseño y Web',
    difficulty: 'Intermedio',
    moduleId: 'etapa-3-backend-apis',
    moduleLabel: '3.4 Backend, APIs y BD',
  },
  {
    id: 'docker',
    shortLabel: 'Docker Visual',
    title: 'Simulador Visual de Docker y Compose',
    subtitle: 'Levanta contenedores, mira tráfico en la red privada interna y comprueba volúmenes persistentes.',
    simulatesSummary:
      'Simula imágenes, contenedores aislados, puertos expuestos, redes internas de Docker Compose y persistencia en volúmenes.',
    stageNumber: 4,
    stageLabel: 'Etapa 4 · Infraestructura y Seguridad',
    difficulty: 'Avanzado',
    moduleId: 'etapa-4-sistemas-docker',
    moduleLabel: '4.3 SO, Servidores y Docker',
  },
  {
    id: 'netsec',
    shortLabel: 'Red + AppSec',
    title: 'Viaje de un Paquete y Caja de Seguridad AppSec',
    subtitle: 'Anima el viaje DNS → TLS → Firewall → Nginx → Docker con fallos simulados y resuelve 3 retos AppSec.',
    simulatesSummary:
      'Laboratorio dual: (1) recorrido de un paquete por 5 estaciones con diagnóstico de fallos DNS/Firewall/Docker y (2) Caja AppSec segura para parchar SQL Injection, XSS y secretos .env en Git.',
    stageNumber: 4,
    stageLabel: 'Etapa 4 · Infraestructura y Seguridad',
    difficulty: 'Intermedio',
    moduleId: 'etapa-4-cloud-seguridad',
    moduleLabel: '4.2–4.4 Redes, Docker y AppSec',
  },
  {
    id: 'netcli',
    shortLabel: 'Redes CLI y GRE',
    title: 'Simulador de Redes Empresariales: CLI, VLANs, Routing y Túneles GRE',
    subtitle: 'Configura interfaces, Inter-VLAN 802.1Q, rutas estáticas y túneles GRE en consola CLI + calculadora CIDR y visor de encapsulamiento.',
    simulatesSummary:
      'Simulador estilo laboratorio de redes empresariales (nivel Switching, Routing y Túneles): topología HQ ↔ Sucursal, consola CLI (show, no shutdown, intervlan, ip route, tunnel gre up, ping), laboratorio CIDR/Subnetting y visor GRE/IPsec/802.1Q.',
    stageNumber: 4,
    stageLabel: 'Etapa 4 · Infraestructura y Redes',
    difficulty: 'Avanzado',
    moduleId: 'etapa-4-redes-empresariales',
    moduleLabel: '4.5 Switching, Routing y GRE',
  },
  {
    id: 'prodops',
    shortLabel: 'Producción y Empresa',
    title: 'Simulador de Incidentes en Producción, Sprint y Empresa',
    subtitle: 'Diagnostica caídas reales con logs/métricas On-Call y dirige un sprint de 4 semanas equilibrando presupuesto, alcance, BI y equipo.',
    simulatesSummary:
      'Laboratorio dual de Etapa 5: (1) Incidente P1 en producción con logs filtrables, rollback seguro y postmortem sin culpas; (2) Gestión de Sprint B2B con presupuesto, scope creep, deuda técnica, BI y lanzamiento Go/No-Go.',
    stageNumber: 5,
    stageLabel: 'Etapa 5 · Calidad, Producción y Empresa',
    difficulty: 'Intermedio',
    moduleId: 'etapa-5-gestion-proyectos',
    moduleLabel: '5.1–5.6 Calidad, Gestión y BI',
  },
  {
    id: 'bizfin',
    shortLabel: 'Finanzas y Cotizador',
    title: 'Simulador de Finanzas de Empresa, SaaS (CAC/LTV) y Cotizador de Proyectos',
    subtitle: 'Calcula en vivo margen bruto, punto de equilibrio, flujo de caja, LTV/CAC, Payback y cotizaciones freelance por hitos 40/30/30.',
    simulatesSummary:
      'Laboratorio dual de Administración y Empresa: (1) Unit Economics SaaS/Producto con 6 variables en tiempo real y diagnóstico financiero automático; (2) Cotizador profesional de proyectos con contingencia, impuestos y plan de cobro.',
    stageNumber: 5,
    stageLabel: 'Etapa 5 · Administración y Empresa',
    difficulty: 'Inicial',
    moduleId: 'etapa-5-administracion-finanzas',
    moduleLabel: '5.7 Finanzas y 6.5 Cotizaciones',
  },
  {
    id: 'laboral',
    shortLabel: 'Escenarios Laborales',
    title: 'Simulador de Escenarios Laborales',
    subtitle: 'Responde 8 conversaciones reales de trabajo en equipo y mide su efecto en confianza, proyecto y bienestar.',
    simulatesSummary:
      'Simula 8 situaciones reales de equipos de software (Code Reviews, clientes, scope creep, bloqueos, horarios, seguridad con IA y entrevistas) en una interfaz tipo chat con 3 medidores en vivo.',
    stageNumber: 6,
    stageLabel: 'Etapa 6 · Equipo y Vida Laboral',
    difficulty: 'Inicial',
    moduleId: 'etapa-6-comunicacion-feedback',
    moduleLabel: '6.1–6.4 Etapa 6 completa',
  },
];

export const LAB_BY_ID: Record<LabId, LabCatalogItem> = LAB_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<LabId, LabCatalogItem>
);
