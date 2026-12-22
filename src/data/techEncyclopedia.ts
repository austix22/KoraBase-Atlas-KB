import { ProductionTechGuide, TechCategoryId, TechCategoryMeta } from '../types/atlas';
import { TECH_GUIDES_PART_1 } from './techEncyclopediaPart1';
import { TECH_GUIDES_PART_2 } from './techEncyclopediaPart2';
import { TECH_GUIDES_PART_3 } from './techEncyclopediaPart3';

export const TECH_CATEGORIES: TechCategoryMeta[] = [
  {
    id: 'frontend-ui',
    order: 1,
    label: 'Frontend, UI y Gráficos Web',
    shortLabel: 'Frontend y UI',
    description: 'Frameworks web, estilos, accesibilidad, animación, 3D, estado y validación.',
  },
  {
    id: 'backend-apis',
    order: 2,
    label: 'Backend, APIs y Stacks Completos',
    shortLabel: 'Backend y APIs',
    description: 'Servidores REST, microservicios, stacks MEAN/MERN/PERN, GraphQL, gRPC y tiempo real.',
  },
  {
    id: 'databases-orms',
    order: 3,
    label: 'Bases de Datos, Caché y ORMs',
    shortLabel: 'Bases de Datos',
    description: 'Motores SQL/NoSQL, caché en memoria, búsqueda, vectores, ORMs y BaaS.',
  },
  {
    id: 'messaging-queues',
    order: 4,
    label: 'Mensajería, Colas y Procesos en Segundo Plano',
    shortLabel: 'Colas y Eventos',
    description: 'Brokers, streaming de eventos, jobs asíncronos y webhooks confiables.',
  },
  {
    id: 'vcs-workflow-docs',
    order: 5,
    label: 'Control de Versiones, Flujo y Documentación de APIs',
    shortLabel: 'Git, Flujo y Docs',
    description: 'Git profesional, plataformas, contratos OpenAPI, linters, Storybook y Mermaid.',
  },
  {
    id: 'testing-qa',
    order: 6,
    label: 'Testing, QA y Calidad Automatizada',
    shortLabel: 'Testing y QA',
    description: 'Pruebas unitarias, componentes, E2E en navegadores, carga y análisis estático.',
  },
  {
    id: 'containers-devops',
    order: 7,
    label: 'Contenedores, Orquestación y DevOps',
    shortLabel: 'Docker y DevOps',
    description: 'Docker, Compose, Kubernetes, Helm, Terraform, Ansible y pipelines CI/CD.',
  },
  {
    id: 'networking-deploy',
    order: 8,
    label: 'Redes, Proxies, Dominios y Despliegue',
    shortLabel: 'Redes y Deploy',
    description: 'Proxies inversos, Cloudflare, VPN mesh, SSH/systemd, PaaS vs VPS y mapa cloud.',
  },
  {
    id: 'observability',
    order: 9,
    label: 'Observabilidad, Logs y Monitoreo',
    shortLabel: 'Observabilidad',
    description: 'Rastreo de errores, métricas, trazas distribuidas, logs JSON y healthchecks.',
  },
  {
    id: 'security-appsec',
    order: 10,
    label: 'Seguridad Práctica (AppSec)',
    shortLabel: 'Seguridad AppSec',
    description: 'Auth moderna, Passkeys, hashing, CORS/CSRF, OWASP Top 10, secretos y auditoría.',
  },
  {
    id: 'mobile-desktop',
    order: 11,
    label: 'Móvil, Escritorio y Multiplataforma',
    shortLabel: 'Móvil y Desktop',
    description: 'Apps nativas Android/iOS, PWAs, Capacitor, Flutter, React Native y escritorio.',
  },
  {
    id: 'data-automation-ai',
    order: 12,
    label: 'Datos, Automatización e IA en Producción',
    shortLabel: 'Datos e IA',
    description: 'Dataframes, pipelines ELT, BI, n8n, LLMs estructurados, RAG, agentes MCP y Evals.',
  },
];

export const PRODUCTION_TECH_GUIDES: ProductionTechGuide[] = [
  ...TECH_GUIDES_PART_1,
  ...TECH_GUIDES_PART_2,
  ...TECH_GUIDES_PART_3,
];

export const TECH_CATEGORY_MAP: Record<TechCategoryId, TechCategoryMeta> =
  TECH_CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.id] = cat;
      return acc;
    },
    {} as Record<TechCategoryId, TechCategoryMeta>
  );

export function findTechGuideById(id: string): ProductionTechGuide | undefined {
  return PRODUCTION_TECH_GUIDES.find((g) => g.id === id);
}
