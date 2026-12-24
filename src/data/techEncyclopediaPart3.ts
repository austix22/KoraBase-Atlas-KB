import { ProductionTechGuide } from '../types/atlas';

export const TECH_GUIDES_PART_3: ProductionTechGuide[] = [
  // =========================================================================
  // 9. OBSERVABILIDAD, LOGS Y MONITOREO (5)
  // =========================================================================
  {
    id: 'sentry',
    name: 'Sentry',
    categoryId: 'observability',
    subtitle: 'Rastreo de errores en producción con stack trace',
    productionPurpose:
      'Captura excepciones reales en frontend y backend, agrupa fallos repetidos y te muestra exactamente qué línea rompió, con qué navegador y qué acciones previas.',
    whenToUse:
      'Desde el primer lanzamiento a usuarios reales: te entera de errores en segundos antes de que los clientes se quejen por correo.',
    whenNotToUse:
      'No lo uses para registrar eventos informativos masivos ni envíes contraseñas o tarjetas en los payloads adjuntos.',
    stepsLabel: 'Inicializar Sentry con release, entorno y source maps',
    practicalSteps: [
      'Configura `environment` (`production`, `staging`) y `release` (versión/commit) para saber qué despliegue introdujo el fallo.',
      'Sube source maps en el build para ver tu código TypeScript real en vez de JavaScript minificado.',
      'Filtra datos sensibles (`beforeSend`) para nunca enviar tokens ni datos personales innecesarios.',
    ],
    codeSnippet: `npm install @sentry/react

import * as Sentry from '@sentry/react';
Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  tracesSampleRate: 0.2,
});`,
    typicalPitfall:
      'Dejar `tracesSampleRate: 1.0` con mucho tráfico (agotando la cuota en horas) o no subir source maps dejando trazas ilegibles.',
    howToAvoid:
      'Muestrea trazas (0.1–0.2), adjunta source maps en CI y silencia errores irrelevantes de extensiones del navegador.',
    keywords: ['sentry', 'errores', 'stack trace', 'source maps', 'monitoreo', 'observabilidad'],
    relatedModules: [
      { id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' },
      { id: 'etapa-5-proyecto-final', label: '5.6 Proyecto Final' },
    ],
  },
  {
    id: 'prometheus-grafana',
    name: 'Prometheus + Grafana',
    categoryId: 'observability',
    subtitle: 'Métricas de sistema/API y tableros visuales',
    productionPurpose:
      'Prometheus recolecta métricas numéricas (CPU, RAM, peticiones por segundo, latencia p95) y Grafana las grafica y dispara alertas claras.',
    whenToUse:
      'Cuando necesitas ver tendencias de rendimiento, detectar fugas de memoria y medir SLOs reales en servidores o contenedores.',
    whenNotToUse:
      'No guardes texto libre ni IDs de usuario como etiquetas (labels) de métricas: eso dispara la cardinalidad y agota la RAM.',
    stepsLabel: 'Exponer /metrics y consultar latencia p95 con PromQL',
    practicalSteps: [
      'Mide las 4 señales de oro (RED/USE): tasa de tráfico, errores, duración (p95/p99) y saturación de CPU/RAM.',
      'Protege el endpoint `/metrics` para que solo Prometheus en la red privada pueda consultarlo.',
      'Crea alertas accionables (síntomas que afectan al usuario), no alertas ruidosas por picos de 5 segundos.',
    ],
    codeSnippet: `# PromQL: latencia p95 de peticiones HTTP en los últimos 5 min
histogram_quantile(
  0.95,
  sum(rate(http_request_duration_seconds_bucket[5m])) by (le, route)
)

# Tasa de errores 5xx
sum(rate(http_requests_total{status=~"5.."}[5m]))`,
    typicalPitfall:
      'Poner un `user_id` o URL sin parametrizar (`/pedidos/12345`) como label en Prometheus, creando millones de series y colapsando el servidor.',
    howToAvoid:
      'Agrupa rutas por plantilla (`/pedidos/:id`) y mantén los labels con pocos valores acotados.',
    keywords: ['prometheus', 'grafana', 'metricas', 'p95', 'promql', 'alertas', 'monitoreo'],
    relatedModules: [
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
      { id: 'etapa-5-bi', label: '5.3 Inteligencia de Negocios' },
    ],
  },
  {
    id: 'opentelemetry',
    name: 'OpenTelemetry',
    categoryId: 'observability',
    subtitle: 'Estándar abierto para trazas, métricas y logs',
    productionPurpose:
      'Instrumenta tu código una sola vez para rastrear el recorrido completo de una petición a través de API, base de datos, colas y otros servicios sin casarte con un proveedor.',
    whenToUse:
      'Arquitecturas con varios servicios o procesos asíncronos donde necesitas saber exactamente qué llamada lenta causó una demora de 4 segundos.',
    whenNotToUse:
      'Apps monolíticas muy pequeñas donde logs estructurados con `requestId` y Sentry ya resuelven el 95% de los diagnósticos.',
    stepsLabel: 'Auto-instrumentación en Node.js enviando trazas por OTLP',
    practicalSteps: [
      'Activa auto-instrumentación para HTTP, PostgreSQL y Redis antes de escribir spans manuales.',
      'Envía telemetría a un OpenTelemetry Collector (OTLP) para poder cambiar entre Jaeger, Grafana Tempo o Datadog sin tocar tu app.',
      'Propaga la cabecera estándar `traceparent` entre servicios y colas.',
    ],
    codeSnippet: `npm install @opentelemetry/sdk-node @opentelemetry/auto-instrumentations-node

// tracing.ts (cargar al inicio de la app)
const sdk = new NodeSDK({
  serviceName: 'korabase-api',
  traceExporter: new OTLPTraceExporter({ url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT }),
  instrumentations: [getNodeAutoInstrumentations()],
});
sdk.start();`,
    typicalPitfall:
      'Registrar el 100% de las trazas de endpoints triviales (`/salud`) generando facturas enormes o discos llenos.',
    howToAvoid:
      'Ignora rutas de healthcheck y configura muestreo basado en porcentaje o únicamente cuando haya error/latencia alta.',
    keywords: ['opentelemetry', 'otel', 'trazas', 'tracing', 'jaeger', 'observabilidad'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
    ],
  },
  {
    id: 'logs-estructurados',
    name: 'Logs estructurados (Pino / Winston / Serilog)',
    categoryId: 'observability',
    subtitle: 'Logs JSON con requestId para depurar en segundos',
    productionPurpose:
      'Reemplazan `console.log` sueltos por eventos JSON con nivel, marca de tiempo, duración y `requestId` para filtrar fallos con precisión en producción.',
    whenToUse:
      'En todo backend desde el día uno: cuando falla un pago en producción, poder filtrar por `requestId` ahorra horas de adivinanza.',
    whenNotToUse:
      'Nunca registres contraseñas, tokens `Authorization`, números de tarjeta ni datos personales sensibles en los logs.',
    stepsLabel: 'Logger Pino con redacción automática de secretos y requestId',
    practicalSteps: [
      'Genera un `requestId` único por petición (o léelo de `x-request-id`) y pásalo a un child logger.',
      'Usa niveles coherentes: `info` (hitos de negocio), `warn` (degradación), `error` (fallo que requiere atención).',
      'Configura `redact` para censurar automáticamente cabeceras `authorization` y campos `password`.',
    ],
    codeSnippet: `npm install pino

import pino from 'pino';
export const logger = pino({
  redact: ['req.headers.authorization', 'password', '*.token'],
});

// Log buscable en JSON
logger.info({ requestId: 'req_91a', pedidoId: 402, ms: 34 }, 'Pedido creado');`,
    typicalPitfall:
      'Dejar cientos de `console.log("aqui 1")` en texto plano sin contexto ni ID de petición, volviendo imposible correlacionar errores concurrentes.',
    howToAvoid:
      'Usa un logger estructurado en JSON con `requestId` y niveles configurables por variable `LOG_LEVEL`.',
    keywords: ['pino', 'winston', 'serilog', 'logs', 'json', 'requestid', 'depuracion'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
    ],
  },
  {
    id: 'uptime-healthchecks',
    name: 'Uptime Kuma / Healthchecks',
    categoryId: 'observability',
    subtitle: 'Monitoreo externo de disponibilidad y alertas',
    productionPurpose:
      'Verifican cada minuto desde afuera si tu web, API, certificado SSL y tareas cron siguen respondiendo y te avisan por Telegram, Slack o correo si caen.',
    whenToUse:
      'Obligatorio en cualquier servicio en producción: si tu propio servidor muere, el monitoreo externo es quien te avisa.',
    whenNotToUse:
      'No alojes el monitor de uptime únicamente en el mismo servidor que estás vigilando (si cae el servidor, también cae la alerta).',
    stepsLabel: 'Endpoint /health real + Uptime Kuma en Docker',
    practicalSteps: [
      'Crea un endpoint `/api/salud` ligero que verifique conectividad real a la base de datos (`SELECT 1`).',
      'Vigila también la fecha de expiración del certificado TLS y tus cron jobs de backups ("dead man’s switch").',
      'Despliega el monitor en otro servidor o servicio externo para recibir alertas aunque tu VPS se apague.',
    ],
    codeSnippet: `# Levantar Uptime Kuma en un servidor separado
docker run -d --restart=always -p 3001:3001 -v uptime-kuma:/app/data \\
  --name uptime-kuma louislam/uptime-kuma:1

// Endpoint de salud verificando la BD
app.get('/api/salud', async (_req, res) => {
  await db.query('SELECT 1');
  res.json({ ok: true, ts: new Date().toISOString() });
});`,
    typicalPitfall:
      'Hacer un `/health` que siempre devuelve `200 OK` estático aunque la base de datos esté caída desde hace 3 horas.',
    howToAvoid:
      'Separa `/live` (proceso vivo) de `/ready` o `/salud` (dependencias críticas respondiendo) con timeout corto.',
    keywords: ['uptime kuma', 'healthchecks', 'monitoreo', 'alertas', 'disponibilidad', 'cron'],
    relatedModules: [
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
      { id: 'etapa-5-proyecto-final', label: '5.6 Proyecto Final' },
    ],
  },

  // =========================================================================
  // 10. SEGURIDAD PRÁCTICA (APPSEC) (7)
  // =========================================================================
  {
    id: 'jwt-oauth-oidc',
    name: 'JWT, OAuth 2.0 y OIDC',
    categoryId: 'security-appsec',
    subtitle: 'Autenticación, tokens de sesión e inicio con Google/GitHub',
    productionPurpose:
      'Estandarizan cómo un usuario demuestra quién es (OIDC), delega permisos a una app (OAuth 2.0) y mantiene sesión verificada mediante tokens firmados (JWT).',
    whenToUse:
      'OAuth 2.0 + OIDC para "Iniciar sesión con Google/Microsoft" y SSO; JWT de vida corta (5–15 min) + refresh token rotativo para APIs.',
    whenNotToUse:
      'No guardes datos secretos dentro del payload de un JWT (solo está codificado en Base64, cualquiera puede leerlo).',
    stepsLabel: 'Cookies HttpOnly + flujo seguro de verificación',
    practicalSteps: [
      'Almacena tokens de sesión web en cookies `HttpOnly`, `Secure` y `SameSite=Lax/Strict` en lugar de `localStorage`.',
      'Usa siempre OAuth 2.0 con **Authorization Code + PKCE** y valida el parámetro `state` contra CSRF.',
      'Mantén Access Tokens cortos y revoca sesiones guardando Refresh Tokens hasheados en tu base de datos.',
    ],
    codeSnippet: `// Guardar sesión en cookie segura (evita robo vía XSS en localStorage)
res.cookie('access_token', tokenFirmado, {
  httpOnly: true,
  secure: true,      // solo HTTPS
  sameSite: 'lax',
  maxAge: 15 * 60 * 1000,
});`,
    typicalPitfall:
      'Guardar JWTs de 30 días en `localStorage`: un solo bug XSS permite robar la sesión completa y no puedes revocarla fácilmente.',
    howToAvoid:
      'Usa cookies `HttpOnly` + tokens cortos con rotación de refresh tokens o sesiones respaldadas en servidor/Redis.',
    keywords: ['jwt', 'oauth', 'oidc', 'autenticacion', 'sesiones', 'pkce', 'cookies'],
    relatedModules: [
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
    ],
  },
  {
    id: 'passkeys-2fa',
    name: 'Passkeys / WebAuthn y 2FA (TOTP)',
    categoryId: 'security-appsec',
    subtitle: 'Autenticación resistente a phishing y segundo factor',
    productionPurpose:
      'Eliminan el riesgo de contraseñas robadas o sitios falsos usando criptografía de llave pública (biometría del dispositivo) o códigos temporales TOTP.',
    whenToUse:
      'Cuentas administrativas, banca, paneles SaaS y cualquier producto donde proteger el acceso de los usuarios es prioritario.',
    whenNotToUse:
      'No implementes WebAuthn desde cero manipulando bytes a mano: usa librerías auditadas como SimpleWebAuthn o proveedores gestionados.',
    stepsLabel: 'Flujo de desafío (challenge) criptográfico y TOTP',
    practicalSteps: [
      'Genera un `challenge` aleatorio de un solo uso en el servidor con expiración corta para cada intento de login.',
      'Verifica en el servidor tanto la firma como el `origin` y `rpId` (esto hace que Passkeys sea inmune a phishing).',
      'Para 2FA (TOTP), ofrece siempre códigos de respaldo de un solo uso hasheados por si el usuario pierde su teléfono.',
    ],
    codeSnippet: `// Flujo WebAuthn / Passkeys en 3 pasos:
// 1. Servidor genera challenge aleatorio único y lo guarda en sesión
// 2. Navegador ejecuta navigator.credentials.get({ publicKey: opciones })
//    (desbloquea con huella/FaceID y firma con llave privada del dispositivo)
// 3. Servidor verifica firma con la llave pública registrada en BD`,
    typicalPitfall:
      'Validar el reto WebAuthn en el frontend o permitir reutilizar el mismo código TOTP varias veces en 30 segundos.',
    howToAvoid:
      'Valida siempre en el servidor, elimina el challenge tras usarlo y registra el último paso TOTP aceptado.',
    keywords: ['passkeys', 'webauthn', '2fa', 'totp', 'mfa', 'phishing', 'seguridad'],
    relatedModules: [{ id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' }],
  },
  {
    id: 'argon2-bcrypt',
    name: 'Argon2 / bcrypt',
    categoryId: 'security-appsec',
    subtitle: 'Almacenamiento seguro de contraseñas con hash y salt',
    productionPurpose:
      'Transforman cada contraseña en una huella matemática lenta, única e irreversible (con salt aleatorio) para que una filtración de base de datos no revele claves.',
    whenToUse:
      'Siempre que almacenes contraseñas de usuario: Argon2id es la recomendación actual de OWASP; bcrypt sigue siendo sólido y muy compatible.',
    whenNotToUse:
      'NUNCA uses MD5, SHA-1 ni SHA-256 simples para contraseñas: una GPU moderna prueba miles de millones por segundo.',
    stepsLabel: 'Hashear y verificar contraseñas con Argon2id',
    practicalSteps: [
      'Usa Argon2id con parámetros recomendados (memoria suficiente y salt automático único por usuario).',
      'Nunca truncues ni limites artificialmente contraseñas largas (salvo un máximo razonable como 128 caracteres contra DoS).',
      'Compara siempre con la función `verify()` de la librería, nunca comparando strings manualmente.',
    ],
    codeSnippet: `npm install argon2

import argon2 from 'argon2';

// Al registrar usuario (genera salt aleatorio automáticamente)
const hash = await argon2.hash(clavePlana, { type: argon2.argon2id });

// Al iniciar sesión
const esValida = await argon2.verify(hashGuardado, claveIngresada);`,
    typicalPitfall:
      'Guardar contraseñas en texto plano, cifradas reversiblemente con AES o usando `sha256(password)` sin salt ni costo computacional.',
    howToAvoid:
      'Aplica exclusivamente Argon2id o bcrypt/scrypt y nunca imprimas la contraseña recibida en logs.',
    keywords: ['argon2', 'bcrypt', 'hash', 'salt', 'passwords', 'owasp', 'criptografia'],
    relatedModules: [{ id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' }],
  },
  {
    id: 'cors-csrf',
    name: 'CORS y CSRF',
    categoryId: 'security-appsec',
    subtitle: 'Políticas de origen del navegador y defensa de sesiones',
    productionPurpose:
      'CORS controla qué sitios web externos pueden leer respuestas de tu API desde el navegador; CSRF evita que una página maliciosa dispare acciones usando tu cookie abierta.',
    whenToUse:
      'En toda aplicación web donde el frontend y la API comparten cookies o viven en dominios/puertos distintos.',
    whenNotToUse:
      'No confundas CORS con autenticación: CORS solo lo aplica el navegador; `curl` o un atacante directo lo ignoran por completo.',
    stepsLabel: 'Lista blanca de orígenes CORS + protección de cookies',
    practicalSteps: [
      'Configura `Access-Control-Allow-Origin` con una lista explícita de dominios permitidos (nunca `*` junto a `credentials: true`).',
      'Usa cookies `SameSite=Lax` (o `Strict`) y exige un token CSRF o cabecera personalizada en rutas que cambian estado.',
      'Recuerda que los métodos `GET` nunca deben modificar ni borrar datos.',
    ],
    codeSnippet: `// Express: CORS explícito por lista blanca
const permitidos = new Set(['https://app.ejemplo.dev', 'http://localhost:3000']);
app.use(cors({
  origin: (origen, cb) => cb(null, !origen || permitidos.has(origen)),
  credentials: true,
}));`,
    typicalPitfall:
      'Reflejar dinámicamente cualquier cabecera `Origin` recibida con `credentials: true`, abriendo la sesión de todos los usuarios a cualquier web maliciosa.',
    howToAvoid:
      'Compara siempre el origen contra una lista blanca fija y valida permisos en el servidor en cada operación.',
    keywords: ['cors', 'csrf', 'samesite', 'cookies', 'navegador', 'seguridad', 'http'],
    relatedModules: [
      { id: 'etapa-4-redes', label: '4.2 Redes' },
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
    ],
  },
  {
    id: 'owasp-top-10',
    name: 'OWASP Top 10',
    categoryId: 'security-appsec',
    subtitle: 'SQLi, XSS, IDOR/BOLA y control de acceso en código',
    productionPurpose:
      'Catálogo de referencia mundial con las 10 fallas de seguridad más explotadas en aplicaciones web y las defensas concretas que todo ingeniero debe aplicar.',
    whenToUse:
      'Como checklist obligatorio al diseñar endpoints, revisar Pull Requests y preparar entrevistas técnicas de backend/fullstack.',
    whenNotToUse:
      'No lo dejes para una auditoría una semana antes de salir a producción: la seguridad se diseña desde la primera ruta.',
    stepsLabel: 'Defensas reales contra SQLi, IDOR/BOLA y XSS',
    practicalSteps: [
      'Control de acceso (IDOR/BOLA): verifica siempre que el recurso pertenezca al usuario autenticado (`WHERE id = $1 AND user_id = $2`).',
      'Inyección SQL: usa exclusivamente consultas parametrizadas o el query builder de tu ORM, jamás concatenación de strings.',
      'XSS: deja que React/Vue escape el texto por defecto, evita `dangerouslySetInnerHTML` sin sanitizar (DOMPurify) y añade CSP.',
    ],
    codeSnippet: `// ❌ VULNERABLE (IDOR + SQLi):
// db.query("SELECT * FROM facturas WHERE id = " + req.params.id);

// ✅ SEGURO: parametrizado + validación de propiedad en servidor
const factura = await db.query(
  'SELECT id, total FROM facturas WHERE id = $1 AND usuario_id = $2',
  [req.params.id, req.usuario.id]
);`,
    typicalPitfall:
      'Creer que porque el botón "Eliminar" está oculto en el frontend, el endpoint `DELETE /api/facturas/99` está seguro.',
    howToAvoid:
      'Comprueba autenticación y propiedad del recurso en el servidor en absolutamente todas las rutas privadas.',
    keywords: ['owasp', 'sqli', 'xss', 'idor', 'bola', 'appsec', 'seguridad'],
    relatedModules: [{ id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' }],
  },
  {
    id: 'secret-managers',
    name: 'Secret Managers (Vault / Infisical / Doppler)',
    categoryId: 'security-appsec',
    subtitle: 'Gestión centralizada y rotación de claves de producción',
    productionPurpose:
      'Guardan llaves de API, contraseñas de BD y certificados cifrados con auditoría de accesos, inyectándolos al entorno sin pasar archivos `.env` por WhatsApp.',
    whenToUse:
      'Apenas un proyecto tiene más de un desarrollador o múltiples entornos (staging/producción) con llaves sensibles.',
    whenNotToUse:
      'Para configuración pública no sensible (ej. nombre de la app o puerto local), que puede vivir documentada en `.env.example`.',
    stepsLabel: 'Inyectar secretos al arrancar sin escribir archivos .env en disco',
    practicalSteps: [
      'Agrega `.env` a `.gitignore` y versiona únicamente `.env.example` con nombres de variables sin valores reales.',
      'Separa claves distintas para desarrollo, staging y producción (nunca uses claves de producción en tu laptop).',
      'Rota inmediatamente cualquier llave si se filtró por error en un commit (borrar el commit no basta: Git conserva historial).',
    ],
    codeSnippet: `# Inyectar secretos en tiempo de ejecución con Infisical o Doppler
infisical run --env=prod -- node dist/server.js

# .env.example (sí va en Git, SIN secretos)
DATABASE_URL=postgres://user:pass@localhost:5432/app
STRIPE_SECRET_KEY=`,
    typicalPitfall:
      'Subir un `.env` a GitHub y pensar que haciendo otro commit borrando el archivo la clave quedó a salvo (bots la roban en segundos).',
    howToAvoid:
      'Revoca y rota cualquier secreto expuesto al instante, y usa detección automática de secretos (gitleaks / GitHub Secret Scanning).',
    keywords: ['vault', 'infisical', 'doppler', 'secretos', 'env', 'seguridad', 'rotacion'],
    relatedModules: [{ id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' }],
  },
  {
    id: 'dependabot-trivy-audit',
    name: 'Dependabot / Trivy / npm audit',
    categoryId: 'security-appsec',
    subtitle: 'Escaneo continuo de dependencias e imágenes Docker',
    productionPurpose:
      'Detectan automáticamente librerías desactualizadas o paquetes del sistema con vulnerabilidades conocidas (CVEs) y abren PRs de actualización.',
    whenToUse:
      'En todo repositorio productivo con dependencias externas (npm, pip, Maven, Dockerfiles).',
    whenNotToUse:
      'No mezcles actualizaciones automáticas de versiones mayores sin pruebas: revisa el changelog y confía en tu CI.',
    stepsLabel: 'Auditar dependencias e imagen Docker antes de desplegar',
    practicalSteps: [
      'Activa `.github/dependabot.yml` agrupando actualizaciones menores semanales para no inundar de PRs.',
      'Escanea tu imagen Docker final con `trivy image` en CI bloqueando vulnerabilidades `CRITICAL` con parche disponible.',
      'Usa imágenes base mínimas y actualizadas (`node:22-alpine`, `distroless`) para reducir cientos de CVEs heredados.',
    ],
    codeSnippet: `# Auditar dependencias de producción en Node.js
npm audit --omit=dev

# Escanear vulnerabilidades altas y críticas en una imagen Docker
trivy image --severity HIGH,CRITICAL --ignore-unfixed mi-api:1.0`,
    typicalPitfall:
      'Ejecutar `npm audit fix --force` a ciegas, actualizando versiones mayores incompatibles y rompiendo la compilación.',
    howToAvoid:
      'Actualiza de forma controlada revisando qué vulnerabilidades afectan realmente a producción y corre tus pruebas.',
    keywords: ['dependabot', 'trivy', 'npm audit', 'cve', 'docker', 'dependencias', 'appsec'],
    relatedModules: [
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
      { id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' },
    ],
  },

  // =========================================================================
  // 11. MÓVIL, ESCRITORIO Y MULTIPLATAFORMA (7)
  // =========================================================================
  {
    id: 'kotlin-compose',
    name: 'Kotlin + Jetpack Compose',
    categoryId: 'mobile-desktop',
    subtitle: 'Desarrollo nativo Android moderno y declarativo',
    productionPurpose:
      'Construye apps nativas Android rápidas con interfaces declarativas en Kotlin, corrutinas para asincronía y acceso directo a todo el hardware.',
    whenToUse:
      'Apps Android exigentes (Bluetooth, cámara avanzada, widgets, background confiable, offline con Room/SQLite) y equipos nativos.',
    whenNotToUse:
      'Si tu equipo pequeño debe lanzar simultáneamente iOS y Android con un presupuesto ajustado (evalúa Flutter, Expo o Capacitor).',
    stepsLabel: 'Composable con estado y ViewModel con StateFlow',
    practicalSteps: [
      'Eleva el estado a un `ViewModel` exponiendo `StateFlow` inmutable para sobrevivir rotaciones de pantalla.',
      'Usa `rememberSaveable` para estado pequeño de UI y Room/SQLite para persistencia offline.',
      'Ejecuta llamadas de red y BD en corrutinas (`viewModelScope.launch`) sin bloquear el hilo principal.',
    ],
    codeSnippet: `@Composable
fun TarjetaProgreso(completadas: Int, onAvanzar: () -> Unit) {
  Column(modifier = Modifier.padding(16.dp)) {
    Text("Lecciones listas: $completadas")
    Button(onClick = onAvanzar) { Text("Continuar") }
  }
}`,
    typicalPitfall:
      'Lanzar llamadas de red o leer base de datos dentro del cuerpo de un `@Composable` disparándose en cada recomposición.',
    howToAvoid:
      'Mantén los Composables puros y mueve efectos secundarios a `ViewModel` o `LaunchedEffect`.',
    keywords: ['kotlin', 'jetpack compose', 'android', 'movil', 'nativo', 'viewmodel'],
    relatedModules: [
      { id: 'etapa-2-lenguajes-poo', label: '2.1 Lenguajes y POO' },
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
    ],
  },
  {
    id: 'swift-swiftui',
    name: 'Swift + SwiftUI',
    categoryId: 'mobile-desktop',
    subtitle: 'Desarrollo nativo iOS y ecosistema Apple',
    productionPurpose:
      'Crea interfaces nativas fluidas para iPhone, iPad y macOS con sintaxis declarativa, animaciones suaves y seguridad de tipos estricta.',
    whenToUse:
      'Productos centrados en iOS que aprovechan a fondo FaceID, Apple Pay, Widgets, notificaciones y el rendimiento nativo de Apple.',
    whenNotToUse:
      'Equipos que solo disponen de Windows/Linux para compilar (requiere macOS + Xcode para construir y firmar apps iOS).',
    stepsLabel: 'Vista declarativa SwiftUI con @State y async/await',
    practicalSteps: [
      'Usa `@Observable` / `@State` para gestionar estado limpio y `.task { ... }` para cargas asíncronas.',
      'Maneja siempre opcionales de forma segura (`if let`, `guard let`) en lugar de forzar `!`.',
      'Prueba diseño dinámico (tamaños de fuente accesibles y modo oscuro) en los Previews de Xcode.',
    ],
    codeSnippet: `struct SaludoView: View {
  @State private var activo = false
  var body: some View {
    VStack(spacing: 12) {
      Text(activo ? "Sesión iniciada" : "Modo libre")
      Button("Alternar") { activo.toggle() }
    }.padding()
  }
}`,
    typicalPitfall:
      'Usar force-unwrap (`valor!`) sobre datos de red o actualizar la interfaz fuera del `MainActor`, provocando cierres inesperados.',
    howToAvoid:
      'Anota tus ViewModels con `@MainActor` y desenvuelve opcionales con `guard let` manejando el caso nulo.',
    keywords: ['swift', 'swiftui', 'ios', 'apple', 'xcode', 'movil', 'nativo'],
    relatedModules: [
      { id: 'etapa-2-lenguajes-poo', label: '2.1 Lenguajes y POO' },
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
    ],
  },
  {
    id: 'pwas',
    name: 'PWAs (Service Workers + Web Manifest)',
    categoryId: 'mobile-desktop',
    subtitle: 'Webs instalables con soporte offline real',
    productionPurpose:
      'Convierten tu aplicación web en una app instalable con ícono en escritorio/móvil, arranque instantáneo y funcionamiento sin conexión.',
    whenToUse:
      'Herramientas de estudio, catálogos, apps de campo con señal intermitente y productos que quieren evitar la fricción de tiendas.',
    whenNotToUse:
      'Apps que dependen de funciones bloqueadas en el navegador móvil (ej. ejecución pesada en segundo plano en iOS).',
    stepsLabel: 'Web App Manifest + estrategia de caché en Service Worker',
    practicalSteps: [
      'Sirve siempre sobre HTTPS, añade `manifest.webmanifest` con íconos 192px/512px y registra un Service Worker.',
      'Usa `vite-plugin-pwa` (Workbox) para cachear activos estáticos automáticamente y avisar cuando haya una nueva versión.',
      'Usa Network-First para llamadas de API y Cache-First para fuentes e imágenes inmutables.',
    ],
    codeSnippet: `// public/manifest.webmanifest
{
  "name": "KoraBase Atlas",
  "short_name": "KoraBase",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#F5F7FB",
  "icons": [{ "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }]
}`,
    typicalPitfall:
      'Cachear `index.html` agresivamente con Cache-First, atrapando a los usuarios en una versión vieja aunque ya hayas desplegado correcciones.',
    howToAvoid:
      'Usa Network-First (o precache versionado con Workbox) para el HTML y muestra un aviso limpio de "Nueva versión disponible".',
    keywords: ['pwa', 'service worker', 'manifest', 'offline', 'workbox', 'instalable'],
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
      { id: 'etapa-5-gestion-innovacion', label: '5.5 Innovación' },
    ],
  },
  {
    id: 'capacitor',
    name: 'Capacitor',
    categoryId: 'mobile-desktop',
    subtitle: 'Empaqueta tu web React/Vite como app Android e iOS',
    productionPurpose:
      'Envuelve tu proyecto web existente dentro de un proyecto nativo real de Android/iOS dándote acceso a cámara, archivos, SQLite y notificaciones mediante plugins.',
    whenToUse:
      'Cuando ya tienes una web responsive excelente en React/Vue/Angular y quieres publicarla en Play Store / App Store sin reescribirla.',
    whenNotToUse:
      'Videojuegos 3D intensivos o apps con animaciones nativas a 120fps altamente personalizadas.',
    stepsLabel: 'Convertir un proyecto Vite en app Android/iOS con plugins',
    practicalSteps: [
      'Asegura que tu UI respete áreas seguras (`env(safe-area-inset-top)`) y botones táctiles de al menos 44px.',
      'Compila tu web (`npm run build`) y sincroniza hacia las carpetas nativas con `npx cap sync`.',
      'Usa plugins oficiales (`@capacitor/camera`, `@capacitor/filesystem`) con respaldo limpio cuando corre en navegador.',
    ],
    codeSnippet: `npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "MiApp" "com.ejemplo.miapp" --web-dir dist
npm run build
npx cap add android
npx cap sync && npx cap open android`,
    typicalPitfall:
      'Usar rutas absolutas que asumen un servidor HTTP externo o olvidar manejar el botón "Atrás" físico en Android.',
    howToAvoid:
      'Registra el listener `App.addListener("backButton", ...)` y prueba siempre en un dispositivo físico antes de publicar.',
    keywords: ['capacitor', 'ionic', 'android', 'ios', 'hibrido', 'react', 'vite'],
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
      { id: 'etapa-5-proyecto-final', label: '5.6 Proyecto Final' },
    ],
  },
  {
    id: 'flutter',
    name: 'Flutter',
    categoryId: 'mobile-desktop',
    subtitle: 'Multiplataforma con un solo código en Dart',
    productionPurpose:
      'Renderiza su propia interfaz nativa de alto rendimiento en iOS, Android, escritorio y web desde una sola base de código en Dart.',
    whenToUse:
      'Apps móviles con diseño visual muy consistente entre iOS y Android, animaciones fluidas y un solo equipo móvil.',
    whenNotToUse:
      'Sitios web públicos donde SEO, selección de texto estándar y carga inicial mínima son prioridad técnica.',
    stepsLabel: 'Arranque, widget inmutable y gestión de estado',
    practicalSteps: [
      'Divide pantallas grandes en widgets pequeños y usa `const` siempre que sea posible para ahorrar reconstrucciones.',
      'Elige un gestor de estado claro desde el inicio (Riverpod o Bloc) y sepáralo de la UI.',
      'Compila siempre en modo `--release` (`flutter build apk --release`) antes de evaluar fluidez.',
    ],
    codeSnippet: `flutter create mi_app && cd mi_app
flutter run

class BotonGuardar extends StatelessWidget {
  const BotonGuardar({super.key, required this.onTap});
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) =>
      FilledButton(onPressed: onTap, child: const Text('Guardar'));
}`,
    typicalPitfall:
      'Meter toda una pantalla de 800 líneas en un solo `StatefulWidget` llamando `setState()` en la raíz con cada cambio.',
    howToAvoid:
      'Aísla los widgets que cambian de estado y utiliza Riverpod/ValueListenableBuilder para reconstrucciones precisas.',
    keywords: ['flutter', 'dart', 'multiplataforma', 'ios', 'android', 'widgets'],
    relatedModules: [
      { id: 'etapa-2-lenguajes-poo', label: '2.1 Lenguajes y POO' },
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
    ],
  },
  {
    id: 'react-native-expo',
    name: 'React Native + Expo',
    categoryId: 'mobile-desktop',
    subtitle: 'Apps móviles nativas usando React y TypeScript',
    productionPurpose:
      'Permite a equipos React construir apps con componentes nativos reales de iOS y Android, usando Expo para routing, builds en nube (EAS) y actualizaciones.',
    whenToUse:
      'Equipos que ya dominan React/TypeScript y quieren una app móvil nativa real compartiendo lógica y tipos con su web.',
    whenNotToUse:
      'Apps que requieren procesamiento de gráficos a muy bajo nivel o donde el equipo ya trabaja puramente en Flutter o nativo.',
    stepsLabel: 'Crear proyecto Expo con Expo Router y vista nativa',
    practicalSteps: [
      'Usa Expo (SDK gestionado + EAS Build) en lugar de empezar con configuración manual de Xcode/Gradle.',
      'Utiliza `FlatList` o `FlashList` para listas largas en vez de renderizar 500 ítems dentro de un `ScrollView`.',
      'Prueba temprano en ambos sistemas operativos: sombras, teclado y permisos se comportan distinto en iOS y Android.',
    ],
    codeSnippet: `npx create-expo-app@latest mi-movil
cd mi-movil && npx expo start

import { View, Text, Pressable } from 'react-native';
export default function Inicio() {
  return (
    <View style={{ padding: 24 }}>
      <Text style={{ fontSize: 20, fontWeight: '700' }}>Hola móvil</Text>
    </View>
  );
}`,
    typicalPitfall:
      'Renderizar listas grandes con `.map()` dentro de `ScrollView`, congelando el teléfono por uso excesivo de memoria.',
    howToAvoid:
      'Usa siempre listas virtualizadas (`FlatList` / `@shopify/flash-list`) y optimiza imágenes con `expo-image`.',
    keywords: ['react native', 'expo', 'eas', 'movil', 'ios', 'android', 'typescript'],
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
      { id: 'etapa-5-proyecto-final', label: '5.6 Proyecto Final' },
    ],
  },
  {
    id: 'electron-tauri',
    name: 'Electron / Tauri',
    categoryId: 'mobile-desktop',
    subtitle: 'Apps de escritorio Windows, macOS y Linux con tecnología web',
    productionPurpose:
      'Empaquetan interfaces web como aplicaciones nativas de escritorio con acceso a archivos locales, bandejas del sistema y actualizaciones automáticas.',
    whenToUse:
      'Tauri cuando buscas binarios diminutos (~5–15 MB) y bajo consumo de RAM usando Rust; Electron cuando necesitas Chromium idéntico y acceso completo a Node.js (como VS Code).',
    whenNotToUse:
      'Si tu app no necesita acceso especial al sistema operativo, una web/PWA evita descargas e instaladores firmados.',
    stepsLabel: 'Arquitectura segura de procesos (Frontend ↔ Backend local IPC)',
    practicalSteps: [
      'En Electron, mantén `contextIsolation: true` y `nodeIntegration: false`, exponiendo solo funciones puntuales en `preload.ts`.',
      'En Tauri, define comandos Rust concretos (`#[tauri::command]`) con permisos mínimos en `capabilities`.',
      'Firma los instaladores (Code Signing) en Windows/macOS para evitar bloqueos de SmartScreen o Gatekeeper.',
    ],
    codeSnippet: `# Crear app Tauri v2 con frontend React/Vite
npm create tauri-app@latest

// Llamada segura desde React al backend nativo en Tauri
import { invoke } from '@tauri-apps/api/core';
const resumen = await invoke<string>('leer_respaldo_local', { ruta: 'progreso.db' });`,
    typicalPitfall:
      'Activar `nodeIntegration: true` en Electron cargando contenido remoto, convirtiendo cualquier XSS en ejecución de comandos en el PC del usuario.',
    howToAvoid:
      'Aísla siempre el renderer con `contextIsolation: true`, valida cada mensaje IPC y restringe las rutas de archivo permitidas.',
    keywords: ['electron', 'tauri', 'escritorio', 'desktop', 'windows', 'macos', 'linux', 'ipc'],
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
    ],
  },

  // =========================================================================
  // 12. DATOS, AUTOMATIZACIÓN E IA EN PRODUCCIÓN (8)
  // =========================================================================
  {
    id: 'pandas-polars',
    name: 'Pandas / Polars (Python)',
    categoryId: 'data-automation-ai',
    subtitle: 'Limpieza, transformación y análisis de tablas en Python',
    productionPurpose:
      'Permiten cargar millones de filas desde CSV, Parquet o SQL para limpiar nulos, cruzar fuentes, agrupar métricas y preparar reportes reproducibles.',
    whenToUse:
      'Pandas para análisis exploratorio y notebooks con ecosistema amplio; Polars para pipelines mucho más rápidos, paralelos y con menor RAM.',
    whenNotToUse:
      'Si los datos ya están en PostgreSQL/ClickHouse y un `GROUP BY` en SQL lo resuelve sin mover gigabytes por la red.',
    stepsLabel: 'Limpieza y agregación vectorizada en Polars',
    practicalSteps: [
      'Prefiere operaciones vectorizadas o lazy (`scan_parquet`) en vez de recorrer filas con bucles `for` de Python.',
      'Guarda datasets intermedios en formato **Parquet** (comprimido y tipado) en lugar de CSV gigantes.',
      'Valida tipos, duplicados y nulos explícitamente antes de calcular promedios o sumas.',
    ],
    codeSnippet: `pip install polars

import polars as pl
resumen = (
    pl.scan_parquet("ventas.parquet")
    .filter(pl.col("monto").is_not_null() & (pl.col("monto") > 0))
    .group_by("region")
    .agg(total=pl.col("monto").sum(), pedidos=pl.len())
    .collect()
)`,
    typicalPitfall:
      'Iterar fila por fila con `df.iterrows()` haciendo que un script tarde 12 minutos en vez de 0.3 segundos.',
    howToAvoid:
      'Usa expresiones vectorizadas de Polars/Pandas y procesamiento lazy para datasets grandes.',
    keywords: ['pandas', 'polars', 'python', 'parquet', 'csv', 'ciencia de datos', 'limpieza'],
    relatedModules: [{ id: 'etapa-4-ciencia-datos', label: '4.1 Ciencia de Datos' }],
  },
  {
    id: 'dbt-airflow',
    name: 'dbt / Apache Airflow',
    categoryId: 'data-automation-ai',
    subtitle: 'Pipelines ETL/ELT y orquestación de datos',
    productionPurpose:
      'Airflow programa y coordina dependencias entre tareas de extracción/carga; dbt transforma datos dentro del almacén usando SQL versionado, pruebas y linaje.',
    whenToUse:
      'Empresas con múltiples fuentes (CRM, pagos, app) que necesitan tablas analíticas limpias, probadas y actualizadas automáticamente cada noche o cada hora.',
    whenNotToUse:
      'Si solo necesitas 1 reporte diario sencillo (un cron job + script SQL o vista materializada es mucho más simple).',
    stepsLabel: 'Modelo SQL en dbt con pruebas de integridad automáticas',
    practicalSteps: [
      'En dbt, organiza modelos en capas: `staging` (limpieza 1:1) → `intermediate` → `marts` (tablas listas para BI).',
      'Agrega pruebas `unique` y `not_null` en llaves primarias para detectar datos corruptos antes de que lleguen al tablero.',
      'En Airflow, diseña tareas idempotentes usando la fecha lógica del DAG para poder re-ejecutar días pasados sin duplicar filas.',
    ],
    codeSnippet: `-- models/marts/ventas_diarias.sql (dbt)
SELECT
  DATE_TRUNC('day', creado_en) AS dia,
  COUNT(*) AS pedidos,
  SUM(total) AS ingresos
FROM {{ ref('stg_pedidos') }}
WHERE estado = 'pagado'
GROUP BY 1

# Ejecutar modelos y pruebas de calidad
dbt build`,
    typicalPitfall:
      'Hacer transformaciones críticas con lógica duplicada en 5 tableros distintos y obtener "ingresos del mes" diferentes en cada reunión.',
    howToAvoid:
      'Centraliza las definiciones oficiales en modelos dbt probados y conecta todos los tableros a esas mismas tablas.',
    keywords: ['dbt', 'airflow', 'etl', 'elt', 'pipelines', 'orquestacion', 'data engineering'],
    relatedModules: [
      { id: 'etapa-4-ciencia-datos', label: '4.1 Ciencia de Datos' },
      { id: 'etapa-5-bi', label: '5.3 Inteligencia de Negocios' },
    ],
  },
  {
    id: 'powerbi-metabase-looker',
    name: 'Power BI / Metabase / Looker Studio',
    categoryId: 'data-automation-ai',
    subtitle: 'Tableros ejecutivos conectados a bases de datos',
    productionPurpose:
      'Convierten tablas SQL en tableros claros e interactivos para seguir KPIs de negocio, retención, ventas y cuellos de botella en tiempo real.',
    whenToUse:
      'Metabase para equipos técnicos que quieren BI open-source rápido sobre Postgres/SQL; Power BI en entornos Microsoft/Excel; Looker Studio en Google.',
    whenNotToUse:
      'Nunca conectes herramientas de BI haciendo consultas analíticas pesadas directamente contra tu base transaccional principal en hora pico.',
    stepsLabel: 'Conectar Metabase a una réplica de lectura con KPI accionable',
    practicalSteps: [
      'Conecta el BI a una réplica de lectura o a vistas preagregadas para no ralentizar a los usuarios de tu app.',
      'Limita cada tablero a 4–6 métricas accionables con contexto temporal (comparado contra semana/mes anterior).',
      'Define siempre la fórmula exacta de cada KPI para evitar malentendidos entre áreas.',
    ],
    codeSnippet: `# Levantar Metabase en local o VPS conectado a tu réplica SQL
docker run -d -p 3005:3000 --name metabase metabase/metabase

-- Vista SQL limpia para el tablero (evita joins pesados en vivo)
CREATE VIEW kpi_retencion_semanal AS
SELECT semana, usuarios_activos, ROUND(100.0 * recurrentes / usuarios_activos, 1) AS pct
FROM resumen_semanal;`,
    typicalPitfall:
      'Llenar una pantalla con 20 gráficas de pastel y métricas vanidosas ("visitas acumuladas desde 2021") que no ayudan a tomar ninguna decisión.',
    howToAvoid:
      'Responde una pregunta de negocio concreta por tablero y muestra siempre tendencia, meta y responsables.',
    keywords: ['power bi', 'metabase', 'looker studio', 'bi', 'kpis', 'tableros', 'metricas'],
    relatedModules: [
      { id: 'etapa-5-bi', label: '5.3 Inteligencia de Negocios' },
      { id: 'etapa-4-ciencia-datos', label: '4.1 Ciencia de Datos' },
    ],
  },
  {
    id: 'n8n',
    name: 'n8n',
    categoryId: 'data-automation-ai',
    subtitle: 'Automatización visual de flujos, APIs y webhooks',
    productionPurpose:
      'Conecta webhooks, bases de datos, correos, Slack y modelos de IA en flujos visuales autoalojables sin escribir integraciones repetitivas desde cero.',
    whenToUse:
      'Automatizaciones operativas internas (alertas de leads, sincronizar facturas, resúmenes diarios, bots internos) donde iterar rápido importa.',
    whenNotToUse:
      'Lógica central crítica de negocio que exige pruebas unitarias estrictas, control de versiones línea por línea y latencia de milisegundos.',
    stepsLabel: 'Flujo seguro con Webhook + manejo de errores + respaldo JSON',
    practicalSteps: [
      'Configura siempre un Error Workflow global para recibir alertas cuando falle cualquier automatización.',
      'Exporta tus flujos importantes a JSON en Git y protege los webhooks con autenticación por cabecera.',
      'Agrega límites de reintentos y pausa entre lotes para no ser bloqueado por rate limits de APIs externas.',
    ],
    codeSnippet: `# Desplegar n8n persistente con Docker
docker run -d --name n8n -p 5678:5678 \\
  -e GENERIC_TIMEZONE="America/Bogota" \\
  -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n

# Flujo típico: Webhook -> Validar JSON -> Guardar en Postgres -> Avisar en Slack`,
    typicalPitfall:
      'Construir un flujo crítico sin notificaciones de error y descubrir 3 semanas después que fallaba en silencio desde que expiró un token.',
    howToAvoid:
      'Activa alertas de fallo, monitorea ejecuciones y guarda credenciales rotables en el gestor interno de n8n.',
    keywords: ['n8n', 'automatizacion', 'workflows', 'webhooks', 'integraciones', 'nocode'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-5-gestion-innovacion', label: '5.5 Innovación' },
    ],
  },
  {
    id: 'llm-structured-outputs',
    name: 'APIs de LLM + Structured Outputs (JSON)',
    categoryId: 'data-automation-ai',
    subtitle: 'Integración confiable de IA con contratos estrictos',
    productionPurpose:
      'Permite clasificar tickets, extraer datos de documentos y resumir información devolviendo siempre un JSON validado que tu software puede procesar sin romperse.',
    whenToUse:
      'Cualquier función de IA integrada en backend donde la salida alimenta una base de datos, UI o decisión programática.',
    whenNotToUse:
      'Tareas deterministas que se resuelven mejor, más barato y al 100% de precisión con una regla `if`, una regex o una consulta SQL.',
    stepsLabel: 'Contrato JSON Schema + validación posterior con Zod',
    practicalSteps: [
      'Llama siempre al proveedor de LLM desde tu servidor (`/api/*`), nunca exponiendo tu API key en el navegador.',
      'Usa Structured Outputs (JSON Schema) y vuelve a validar la respuesta con Zod/Pydantic antes de guardarla.',
      'Define timeouts, reintentos con backoff y un plan B claro si el servicio de IA responde lento.',
    ],
    codeSnippet: `// Backend: exigir salida JSON estructurada y validarla
const EsquemaTicket = z.object({
  categoria: z.enum(['facturacion', 'soporte', 'bug']),
  urgencia: z.number().int().min(1).max(5),
  resumen: z.string().max(160),
});

// 1) Enviar prompt + schema al SDK del LLM en el servidor
// 2) Validar resultado: const seguro = EsquemaTicket.parse(respuestaJson);`,
    typicalPitfall:
      'Pedirle "responde solo JSON por favor" en texto libre y hacer `JSON.parse()` sin validar, rompiendo la app cuando el modelo agrega texto extra.',
    howToAvoid:
      'Usa el modo nativo de Structured Outputs / JSON Schema del modelo y valida el resultado con Zod o Pydantic.',
    keywords: ['llm', 'ia', 'structured outputs', 'json schema', 'apis', 'zod', 'prompt'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-5-gestion-innovacion', label: '5.5 Innovación' },
    ],
  },
  {
    id: 'rag-produccion',
    name: 'RAG (Retrieval-Augmented Generation)',
    categoryId: 'data-automation-ai',
    subtitle: 'Conectar modelos de IA a tus documentos y base de datos',
    productionPurpose:
      'Busca primero los fragmentos relevantes en tu propia base de conocimiento y se los entrega al modelo para responder con datos actualizados y citas verificables.',
    whenToUse:
      'Asistentes sobre manuales internos, políticas, soporte técnico o catálogos que cambian cada semana sin necesidad de reentrenar modelos.',
    whenNotToUse:
      'Cuando todos tus documentos caben cómodamente en una sola ventana de contexto pequeña y rara vez cambian.',
    stepsLabel: 'Pipeline RAG limpio: ingesta → búsqueda híbrida → respuesta citada',
    practicalSteps: [
      'Divide documentos en fragmentos coherentes (por secciones/párrafos con solapamiento) guardando título y fuente.',
      'Combina búsqueda por palabras clave (BM25) + similitud vectorial (híbrida) y filtra por permisos del usuario.',
      'Instruye al modelo a citar las fuentes y responder "No encuentro esa información" si los fragmentos no la contienen.',
    ],
    codeSnippet: `Pipeline RAG en producción:
1. Ingesta:   Documento -> Limpiar -> Fragmentar (chunks) -> Embeddings -> DB
2. Consulta:  Pregunta -> Filtro permisos -> Top 5 fragmentos (híbrido)
3. Respuesta: Prompt + fragmentos -> LLM -> Respuesta con citas verificables`,
    typicalPitfall:
      'Culpar al modelo de alucinaciones cuando en realidad el paso de búsqueda (retrieval) trajo fragmentos irrelevantes o desactualizados.',
    howToAvoid:
      'Inspecciona y evalúa por separado la calidad del retrieval (¿estaba la respuesta en el Top-5?) antes de retocar el prompt.',
    keywords: ['rag', 'retrieval', 'embeddings', 'citas', 'ia', 'busqueda semantica'],
    relatedModules: [
      { id: 'etapa-4-ciencia-datos', label: '4.1 Ciencia de Datos' },
      { id: 'etapa-5-gestion-innovacion', label: '5.5 Innovación' },
    ],
  },
  {
    id: 'agentes-tool-calling-mcp',
    name: 'Agentes de IA, Tool Calling y MCP',
    categoryId: 'data-automation-ai',
    subtitle: 'Dar herramientas reales al modelo con límites y permisos',
    productionPurpose:
      'Permite que un modelo invoque funciones controladas (consultar pedidos, crear borradores) y se conecte de forma estándar a herramientas externas mediante MCP.',
    whenToUse:
      'Flujos multi-paso donde el orden de consulta depende de la pregunta del usuario y puedes encapsular cada acción en herramientas bien acotadas.',
    whenNotToUse:
      'Flujos fijos paso a paso (A → B → C): un workflow determinista en código es más rápido, predecible y económico que un agente autónomo.',
    stepsLabel: 'Reglas de seguridad para herramientas y servidores MCP',
    practicalSteps: [
      'Define contratos estrictos de parámetros y otorga permisos mínimos (solo lectura por defecto).',
      'Exige confirmación humana ("human-in-the-loop") antes de acciones destructivas, pagos o envíos externos.',
      'Impone un límite máximo de iteraciones (`maxSteps: 5`) y presupuesto por ejecución para evitar bucles infinitos.',
    ],
    codeSnippet: `// Definición segura de herramienta (Tool Calling)
const consultarPedidoTool = {
  name: 'consultar_pedido',
  description: 'Solo lectura: devuelve estado del pedido del usuario autenticado',
  parameters: { pedidoId: 'string' },
  execute: async ({ pedidoId }, ctx) =>
    db.buscarPedidoDeUsuario(pedidoId, ctx.usuarioId), // permiso en servidor
};`,
    typicalPitfall:
      'Darle a un agente acceso directo a ejecutar SQL arbitrario o borrar registros sin confirmación, exponiéndolo a Prompt Injection.',
    howToAvoid:
      'Trata cualquier texto externo como no confiable, valida permisos en el código de cada herramienta y limita acciones de escritura.',
    keywords: ['agentes', 'tool calling', 'function calling', 'mcp', 'ia', 'prompt injection'],
    relatedModules: [
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
      { id: 'etapa-5-gestion-innovacion', label: '5.5 Innovación' },
    ],
  },
  {
    id: 'evals-costos-ia',
    name: 'Evaluación de IA (Evals) y control de costos',
    categoryId: 'data-automation-ai',
    subtitle: 'Medir precisión, latencia y tokens antes de lanzar',
    productionPurpose:
      'Reemplaza las pruebas "a ojo" por un conjunto de casos reales medibles que detectan regresiones de calidad y evitan facturas descontroladas de tokens.',
    whenToUse:
      'Antes de cambiar un prompt, actualizar de modelo o pasar cualquier función con IA a usuarios en producción.',
    whenNotToUse:
      'Nunca lances cambios de prompt a producción probando solo 2 ejemplos felices en tu computadora.',
    stepsLabel: 'Dataset de evaluación + presupuesto y caché de respuestas',
    practicalSteps: [
      'Construye un set de 30–100 casos reales (incluyendo casos difíciles y ataques de prompt injection) con salidas esperadas.',
      'Usa modelos rápidos y económicos para tareas simples (clasificación/extracción) y reserva modelos grandes para razonamiento complejo.',
      'Registra `input_tokens`, `output_tokens`, latencia y costo por función, y aplica límites de gasto por usuario/día.',
    ],
    codeSnippet: `// Métricas mínimas por cada llamada de IA en producción
logger.info({
  feature: 'resumen_ticket',
  modelo: 'flash',
  tokensEntrada: 420,
  tokensSalida: 95,
  latenciaMs: 610,
  pasoValidacionJson: true,
}, 'eval_ia_ok');`,
    typicalPitfall:
      'Enviar el historial completo de 50 mensajes en cada turno sin recorte ni caché, multiplicando costos x10 y degradando la latencia.',
    howToAvoid:
      'Resume historial antiguo, cachea respuestas repetitivas, establece `max_tokens` y corre tus Evals en cada cambio de prompt.',
    keywords: ['evals', 'evaluacion', 'tokens', 'costos', 'latencia', 'ia', 'calidad'],
    relatedModules: [
      { id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' },
      { id: 'etapa-5-bi', label: '5.3 Inteligencia de Negocios' },
    ],
  },
];
