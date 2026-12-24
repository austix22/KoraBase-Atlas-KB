export type WorkTemplateCategory = 'Documentación' | 'Equipo y Git' | 'Entrevistas';

export interface WorkTemplateItem {
  id: string;
  title: string;
  shortTitle: string;
  category: WorkTemplateCategory;
  whenToUse: string;
  formatLabel: string;
  relatedStage: number;
  relatedModuleId: string;
  relatedModuleLabel: string;
  keywords: string[];
  usageTips: string[];
  content: string;
}

export const WORK_TEMPLATE_CATEGORIES: Array<'Todas' | WorkTemplateCategory> = [
  'Todas',
  'Documentación',
  'Equipo y Git',
  'Entrevistas',
];

export const WORK_TEMPLATES: WorkTemplateItem[] = [
  {
    id: 'tpl-readme',
    title: 'README.md profesional de proyecto',
    shortTitle: 'README.md profesional',
    category: 'Documentación',
    whenToUse:
      'Al publicar cualquier proyecto de portafolio o repositorio de equipo para que alguien lo entienda y ejecute en menos de 3 minutos.',
    formatLabel: 'Markdown · README.md',
    relatedStage: 5,
    relatedModuleId: 'etapa-5-comunicacion',
    relatedModuleLabel: 'Módulo 5.4 · Comunicación e Investigación',
    keywords: ['readme', 'markdown', 'portafolio', 'github', 'documentación', 'proyecto'],
    usageTips: [
      'Abre con 2 líneas concretas sobre qué problema resuelve el proyecto (no solo la lista de librerías).',
      'Incluye `.env.example` con valores ficticios; nunca pegues claves ni tokens reales.',
      'Verifica tú mismo los comandos de instalación en una carpeta limpia antes de compartir el enlace.',
    ],
    content: `# Nombre del Proyecto

> Resumen en 1 o 2 frases: qué problema resuelve, para quién está pensado y qué hace exactamente.

## Demo y vista rápida

- **Demo en vivo:** https://tu-demo.ejemplo.com
- **Estado:** En desarrollo / Producción v1.0
- **Capturas o diagrama:** *(Agrega aquí una captura clara o diagrama del flujo principal)*

## Características principales

- [x] Flujo principal (ej. autenticación, CRUD, búsqueda o reportes)
- [x] Validación de entradas y manejo claro de errores HTTP
- [x] Pruebas automatizadas ejecutables con un solo comando

## Stack y arquitectura

| Capa | Tecnología | Motivo de elección |
| :--- | :--- | :--- |
| Frontend | React + TypeScript | Tipado estático y componentes reutilizables |
| Backend | Node.js + Express | API REST ligera y ecosistema maduro |
| Base de datos | PostgreSQL | Integridad relacional y consultas SQL complejas |
| Infraestructura | Docker Compose | Entorno local reproducible |

## Requisitos previos

- Node.js 20+ (o Python 3.11+)
- Docker Desktop (opcional para levantar base de datos local)

## Instalación y ejecución local

\`\`\`bash
# 1. Clonar repositorio
git clone https://github.com/tu-usuario/tu-proyecto.git
cd tu-proyecto

# 2. Configurar variables de entorno (usa valores locales de ejemplo)
cp .env.example .env

# 3. Instalar dependencias y levantar entorno
npm install
npm run dev
\`\`\`

## Variables de entorno (.env.example)

\`\`\`env
PORT=3000
DATABASE_URL=postgres://usuario_local:clave_local@localhost:5432/mi_app
JWT_SECRET=reemplazar_por_secreto_local_largo
\`\`\`

## Pruebas automatizadas

\`\`\`bash
npm test
npm run build
\`\`\`

## Decisiones técnicas y próximos pasos

- **Decisiones registradas:** Ver \`docs/adr/\` para el contexto de arquitectura.
- **Siguientes mejoras:** Paginación por cursor, observabilidad con logs estructurados.`,
  },
  {
    id: 'tpl-pr',
    title: 'Descripción de Pull Request (PR)',
    shortTitle: 'Pull Request (PR)',
    category: 'Equipo y Git',
    whenToUse:
      'Antes de pedir revisión de código en GitHub, GitLab o Bitbucket para reducir rondas de ida y vuelta y facilitar un Code Review útil.',
    formatLabel: 'Markdown · Pull Request',
    relatedStage: 6,
    relatedModuleId: 'etapa-6-comunicacion-feedback',
    relatedModuleLabel: 'Módulo 6.1 · Comunicación y Feedback',
    keywords: ['pr', 'pull request', 'code review', 'git', 'merge', 'revisión'],
    usageTips: [
      'Explica el "por qué" antes del "qué": el diff ya muestra las líneas, pero no la intención.',
      'Mantén los PRs enfocados en un solo objetivo para que puedan revisarse en menos de 15 minutos.',
      'Marca explícitamente si requiere migración de base de datos o nuevas variables en `.env`.',
    ],
    content: `## ¿Qué cambia y por qué?

<!-- Explica en 2-3 líneas el problema o requerimiento que resuelve este PR -->
- **Contexto / Ticket:** #123 — Validación de cupones expirados en el checkout.
- **Cambio principal:** Se valida \`expires_at\` en servidor antes de aplicar el descuento y se devuelve \`400 Bad Request\` con mensaje claro.

## Evidencia visual / Resultado

<!-- Si cambia UI, adjunta captura Antes / Después; si es API, muestra respuesta JSON -->
- Caso válido (\`200 OK\`): aplica descuento correctamente.
- Cupón vencido (\`400 Bad Request\`): \`{ "error": "COUPON_EXPIRED", "message": "El cupón venció el 2026-01-15." }\`

## Cómo probarlo localmente

1. Cambiar a esta rama: \`git checkout feature/validar-cupones\`
2. Ejecutar pruebas: \`npm test -- coupons\`
3. Enviar petición \`POST /api/checkout/apply-coupon\` con un código expirado y verificar respuesta \`400\`.

## Checklist antes de fusionar

- [x] Pruebas unitarias/integración agregadas o actualizadas y en verde
- [x] Sin secretos, claves ni \`console.log\` temporales en el diff
- [x] Manejo de errores y casos borde cubiertos
- [ ] Requiere nuevas variables de entorno o migración SQL *(indicar si aplica)*

## Riesgos y plan de reversión

- **Riesgo:** Bajo; cambio aislado al servicio de validación de cupones.
- **Rollback:** \`git revert <commit_merge>\` sin pérdida de datos.`,
  },
  {
    id: 'tpl-bug',
    title: 'Reporte de Bug reproducible',
    shortTitle: 'Reporte de Bug',
    category: 'Equipo y Git',
    whenToUse:
      'Al reportar un fallo a QA, a otro desarrollador o en un issue de GitHub para que puedan reproducirlo al primer intento.',
    formatLabel: 'Markdown · Issue / Bug',
    relatedStage: 5,
    relatedModuleId: 'etapa-5-qa-testing',
    relatedModuleLabel: 'Módulo 5.1 · QA y Testing',
    keywords: ['bug', 'issue', 'qa', 'error', 'reproducible', 'reporte', 'testing'],
    usageTips: [
      'Un título específico ("500 al guardar perfil con tilde en apellido") vale más que "No funciona el perfil".',
      'Copia el mensaje de error literal y el código HTTP; nunca resumas un stack trace diciendo "salió algo rojo".',
      'Indica frecuencia (siempre / intermitente) y el impacto en usuarios para priorizar bien.',
    ],
    content: `## Resumen del fallo

**Título claro:** [Módulo] Qué falla y bajo qué condición (ej. \`POST /api/pedidos\` devuelve 500 cuando el carrito tiene cantidad 0).

- **Impacto / Severidad:** Alta / Media / Baja
- **Frecuencia:** Siempre (100% reproducible) / Intermitente
- **Entorno:** Producción / Staging / Local · Navegador/SO · Versión o commit \`abc1234\`

## Pasos exactos para reproducir

1. Iniciar sesión con una cuenta de prueba (rol: cliente).
2. Ir a \`/carrito\` y dejar el campo cantidad en \`0\`.
3. Hacer clic en **"Confirmar pedido"**.

## Resultado actual

El botón queda cargando indefinidamente y la consola muestra:
\`\`\`text
HTTP 500 Internal Server Error
TypeError: Cannot read properties of undefined (reading 'subtotal')
\`\`\`

## Resultado esperado

El servidor debe responder \`400 Bad Request\` indicando que la cantidad mínima es 1 y mostrar un mensaje claro junto al campo.

## Evidencia y notas técnicas (opcional)

- **Endpoint afectado:** \`POST /api/pedidos\`
- **Hipótesis inicial:** Falta validar \`cantidad >= 1\` antes de calcular el total en \`orderService.ts\`.`,
  },
  {
    id: 'tpl-help',
    title: 'Mensaje para pedir ayuda cuando estás bloqueado',
    shortTitle: 'Pedir ayuda (bloqueo)',
    category: 'Equipo y Git',
    whenToUse:
      'Después de aplicar la regla de 30 minutos de investigación propia, para escribir por Slack, Teams o correo sin desperdiciar el tiempo del equipo.',
    formatLabel: 'Texto / Slack / Teams',
    relatedStage: 6,
    relatedModuleId: 'etapa-6-comunicacion-feedback',
    relatedModuleLabel: 'Módulo 6.1 · Pedir ayuda como ingeniero',
    keywords: ['ayuda', 'bloqueado', 'slack', 'teams', 'asincrono', 'error', 'contexto'],
    usageTips: [
      'Evita el mensaje vacío "Hola, ¿estás?" y espera respuesta; entrega todo el contexto en un solo mensaje ordenado.',
      'Demuestra qué ya comprobaste para que no te sugieran pasos que ya hiciste.',
      'Cierra con una pregunta concreta o propuesta de llamada breve de 10 minutos si hace falta.',
    ],
    content: `Hola [Nombre / Equipo], estoy bloqueado con [tarea / ticket #123] y llevo ~30 min depurando. Te comparto el resumen completo:

1. **Qué estoy intentando lograr:**
   Conectar el endpoint \`GET /api/reportes\` a la consulta filtrada por fechas en local.

2. **Error exacto que obtengo:**
   \`ERROR: column "fecha_creacion" does not exist (SQLSTATE 42703)\` al ejecutar \`npm run dev\`.

3. **Qué ya intenté y verifiqué:**
   - Corrí las migraciones locales (\`npm run migrate\`) y confirmó que está al día.
   - Revisé \`schema.sql\` y la columna aparece como \`created_at\`, pero en el branch \`main\` el servicio aún usa \`fecha_creacion\`.
   - Probé en Docker limpio y el error se reproduce igual.

4. **Mi hipótesis / pregunta concreta:**
   ¿El estándar actual del proyecto es renombrar la consulta a \`created_at\` o falta una migración pendiente en otra rama?

Si prefieres, puedo compartir pantalla 5–10 min cuando tengas un hueco. ¡Gracias!`,
  },
  {
    id: 'tpl-adr',
    title: 'Registro de Decisión de Arquitectura (ADR corto)',
    shortTitle: 'ADR (Arquitectura)',
    category: 'Documentación',
    whenToUse:
      'Cuando el equipo toma una decisión técnica relevante (elegir base de datos, auth, cola de mensajes o librería clave) y quiere evitar reabrir el mismo debate 6 meses después.',
    formatLabel: 'Markdown · docs/adr/001.md',
    relatedStage: 5,
    relatedModuleId: 'etapa-5-comunicacion',
    relatedModuleLabel: 'Módulo 5.4 · ADRs y Decisiones Técnicas',
    keywords: ['adr', 'arquitectura', 'decision', 'trade-offs', 'documentación', 'etapa 6'],
    usageTips: [
      'Mantenlo corto (1 página máximo): si es demasiado largo, nadie lo leerá ni lo actualizará.',
      'Documenta siempre las alternativas descartadas y los trade-offs; ninguna decisión técnica es perfecta.',
      'Guárdalo dentro del mismo repositorio en `docs/adr/001-nombre-decision.md` versionado con Git.',
    ],
    content: `# ADR-001: Uso de PostgreSQL como base de datos principal

- **Fecha:** 2026-03-15
- **Estado:** Aceptado *(Propuesto | Aceptado | Reemplazado por ADR-XXX)*
- **Participantes:** Equipo Backend / Arquitectura

## 1. Contexto

Necesitamos almacenar usuarios, pedidos, líneas de factura y pagos con integridad referencial estricta y consultas analíticas con múltiples \`JOIN\` y agregaciones.

## 2. Decisión

Adoptamos **PostgreSQL** como base de datos relacional principal, accediendo exclusivamente mediante consultas parametrizadas y migraciones versionadas en Git.

## 3. Alternativas consideradas

- **MongoDB (NoSQL):** Rápido para esquemas muy variables, pero exige lógica adicional en aplicación para garantizar integridad entre pedidos y pagos.
- **SQLite en disco:** Excelente para local y prototipos, pero limitado si escalamos a múltiples instancias concurrentes en producción.

## 4. Consecuencias y trade-offs

- **Positivas:** Transacciones ACID nativas, llaves foráneas verificadas por el motor, índices avanzados y soporte para JSONB si algún campo requiere flexibilidad.
- **Trade-offs asumidos:** Requiere gestionar migraciones ordenadas en cada cambio de esquema y configurar respaldos automáticos diarios.`,
  },
  {
    id: 'tpl-star',
    title: 'Plantilla de respuesta de entrevista con Método STAR',
    shortTitle: 'Entrevista (Método STAR)',
    category: 'Entrevistas',
    whenToUse:
      'Para preparar y ensayar respuestas claras de 2 minutos en entrevistas conductuales y técnicas ("cuéntame sobre un bug difícil", "un desacuerdo técnico" o "un proyecto del que estés orgulloso").',
    formatLabel: 'Guía · Método STAR',
    relatedStage: 6,
    relatedModuleId: 'etapa-6-etica-empleabilidad',
    relatedModuleLabel: 'Módulo 6.4 · Entrevistas con Método STAR',
    keywords: ['star', 'entrevista', 'empleo', 'historia', 'situación', 'resultado', 'portafolio'],
    usageTips: [
      'Dedica el 60% del tiempo a la **Acción** (qué hiciste TÚ específicamente, no solo "el equipo hizo").',
      'Cierra con un **Resultado** concreto: tiempo ahorrado, errores evitados, usuarios impactados o aprendizaje medible.',
      'Prepara al menos 2 historias listas: una sobre un reto técnico y otra sobre colaboración o desacuerdo constructivo.',
    ],
    content: `# Historia STAR: [Título corto, ej. Reducción de errores 500 en API de pedidos]

**Pregunta que responde:** *"Cuéntame sobre un problema técnico difícil que hayas resuelto o una mejora de impacto en un proyecto."*

## S — Situación (20–30 segundos)
En [nombre del proyecto / equipo], durante [contexto breve], detectamos que [problema real: ej. los envíos duplicados estaban generando pedidos repetidos y errores 500 en horas pico].

## T — Tarea (15–20 segundos)
Mi responsabilidad fue diagnosticar la causa raíz sin interrumpir el servicio actual y proponer una solución verificable antes de la entrega de esa semana.

## A — Acción (60–75 segundos · lo más importante)
1. **Diagnóstico:** Reproduje el fallo localmente revisando logs y respuestas HTTP y confirmé que faltaba validación e idempotencia en el endpoint \`POST /api/pedidos\`.
2. **Implementación:** Agregué validación de esquema en servidor, consulta parametrizada con restricción única en BD y manejo de errores \`409 Conflict\` en el frontend.
3. **Verificación y equipo:** Escribí 4 pruebas automatizadas cubriendo el caso borde, documenté el cambio en el PR y compartí un resumen breve con el equipo.

## R — Resultado (20–30 segundos)
- Se eliminaron los duplicados en pruebas de carga y el flujo pasó a responder en menos de 120 ms con mensajes claros para el usuario.
- **Aprendizaje clave:** Desde entonces diseño cada endpoint crítico pensando desde el inicio en reintentos y casos borde.`,
  },
];

export function findWorkTemplateById(id: string): WorkTemplateItem | undefined {
  return WORK_TEMPLATES.find((tpl) => tpl.id === id);
}
