import { CurriculumModule, LanguageProfile, LessonUnit, ProductionTechGuide } from '../types/atlas';

export interface SimpleGlossaryTerm {
  id: string;
  term: string;
  aliases: string[];
  /** 1–2 clear lines using an everyday analogy, zero chained jargon */
  plainMeaning: string;
  /** Short everyday analogy tag */
  analogyLabel: string;
}

/**
 * Plain-language glossary with everyday analogies (1–2 lines, no chained jargon).
 * Shown as a lightweight collapsible block before code/practice in Stage 3–4 lessons
 * and in SkillCourseStudio mini-courses.
 */
export const SIMPLE_GLOSSARY_TERMS: SimpleGlossaryTerm[] = [
  {
    id: 'runtime',
    term: 'Runtime (Entorno de ejecución)',
    aliases: ['runtime', 'node.js', 'nodejs', 'deno', 'bun', 'jvm', 'clr', 'v8'],
    analogyLabel: 'Como el reproductor donde corre un disco',
    plainMeaning:
      'Es el motor instalado en la computadora que lee tu código y lo hace funcionar. Por ejemplo, Node.js es el runtime que permite ejecutar JavaScript fuera del navegador.',
  },
  {
    id: 'framework',
    term: 'Framework (Marco de trabajo)',
    aliases: ['framework', 'express', 'fastapi', 'django', 'nestjs', 'spring', 'next.js', 'angular', 'laravel', 'rails', 'flutter'],
    analogyLabel: 'Como una cocina profesional ya equipada',
    plainMeaning:
      'Es una estructura prearmada con reglas y piezas listas para no empezar desde cero. Por ejemplo, Express (en Node.js) o FastAPI (en Python) ya traen resuelto cómo recibir peticiones web y devolver respuestas.',
  },
  {
    id: 'cliente',
    term: 'Cliente',
    aliases: ['cliente', 'client', 'navegador', 'browser', 'frontend', 'app móvil'],
    analogyLabel: 'Como el comensal que hace un pedido',
    plainMeaning:
      'Es la pantalla o dispositivo que usa la persona (tu navegador web, una app móvil o Postman) para pedir información o enviar acciones a otro equipo.',
  },
  {
    id: 'servidor',
    term: 'Servidor',
    aliases: ['servidor', 'server', 'backend', 'host', 'puerto', 'listen'],
    analogyLabel: 'Como la cocina que prepara y entrega pedidos',
    plainMeaning:
      'Es una computadora encendida todo el día escuchando peticiones por internet, procesando reglas de negocio y devolviendo la respuesta al cliente.',
  },
  {
    id: 'api',
    term: 'API',
    aliases: ['api', 'endpoint', 'interfaz de programación'],
    analogyLabel: 'Como el menú y el mesero de un restaurante',
    plainMeaning:
      'Es el conjunto de puertas y reglas acordadas para que dos programas se hablen entre sí sin necesidad de saber cómo está construido el otro por dentro.',
  },
  {
    id: 'api-rest',
    term: 'API REST',
    aliases: ['rest', 'restful', 'get ', 'post ', 'put ', 'delete ', 'código de estado', 'status 200', 'status 201', 'status 404'],
    analogyLabel: 'Como pedir por nombre de plato y verbo claro',
    plainMeaning:
      'Es el estilo más común de diseñar APIs web usando direcciones claras (como `/pedidos`) y verbos estándar (`GET` para leer, `POST` para crear, `PUT/PATCH` para actualizar, `DELETE` para borrar).',
  },
  {
    id: 'middleware',
    term: 'Middleware',
    aliases: ['middleware', 'app.use(', 'interceptor', 'filtro de petición'],
    analogyLabel: 'Como el filtro de seguridad antes de entrar a un evento',
    plainMeaning:
      'Es una función intermedia que revisa cada petición antes de que llegue a su destino final (por ejemplo, para comprobar si el usuario inició sesión, registrar logs o leer JSON).',
  },
  {
    id: 'event-loop',
    term: 'Event Loop',
    aliases: ['event loop', 'asíncrono', 'async', 'await', 'no bloqueante', 'promesa', 'promise'],
    analogyLabel: 'Como un mesero que toma otros pedidos mientras se cocina uno',
    plainMeaning:
      'Es el mecanismo que permite a un programa atender muchas tareas a la vez sin quedarse congelado esperando a que termine una consulta lenta o una descarga.',
  },
  {
    id: 'stack-trace',
    term: 'Stack Trace (Traza de pila)',
    aliases: ['stack trace', 'traceback', 'err.stack', 'pila de llamadas'],
    analogyLabel: 'Como el rastro de migas de pan de un error',
    plainMeaning:
      'Es la lista de archivos y números de línea que muestra el camino exacto que siguió el programa hasta fallar. Sirve al programador en logs internos, nunca debe mostrarse al usuario final.',
  },
  {
    id: 'contenedor',
    term: 'Contenedor (Docker)',
    aliases: ['contenedor', 'container', 'docker', 'dockerfile', 'docker-compose', 'imagen docker'],
    analogyLabel: 'Como una lonchera sellada con tu app y todo lo que necesita',
    plainMeaning:
      'Es una caja ligera y aislada que empaca tu código junto con su versión exacta de lenguaje y librerías para que funcione igual en tu PC y en producción.',
  },
  {
    id: 'proxy-inverso',
    term: 'Proxy inverso',
    aliases: ['proxy inverso', 'reverse proxy', 'nginx', 'caddy', 'traefik', 'load balancer', 'balanceador'],
    analogyLabel: 'Como el recepcionista de un edificio de oficinas',
    plainMeaning:
      'Es un servidor intermedio que recibe todas las visitas de internet primero, verifica el candado HTTPS y reenvía cada petición al servidor interno correcto.',
  },
  {
    id: 'tls-https',
    term: 'TLS / HTTPS',
    aliases: ['tls', 'https', 'ssl', 'certificado', 'cifrado en tránsito'],
    analogyLabel: 'Como enviar una carta dentro de una caja fuerte con sello oficial',
    plainMeaning:
      'Es el protocolo que cifra todo lo que viaja entre el navegador y el servidor para que nadie en la red Wi-Fi o internet pueda leer contraseñas ni alterar los datos.',
  },
  {
    id: 'cors',
    term: 'CORS',
    aliases: ['cors', 'access-control-allow-origin', 'origen cruzado'],
    analogyLabel: 'Como la lista de invitados autorizados en la puerta',
    plainMeaning:
      'Es una regla de seguridad del navegador que bloquea que una página web desconocida haga peticiones a tu API a menos que tu servidor autorice explícitamente ese dominio.',
  },
  {
    id: 'jwt',
    term: 'JWT (JSON Web Token)',
    aliases: ['jwt', 'bearer', 'token de sesión', 'autenticación'],
    analogyLabel: 'Como una pulsera de festival firmada que prueba quién eres',
    plainMeaning:
      'Es un texto corto firmado criptográficamente que el servidor entrega al iniciar sesión; el cliente lo envía en cada petición para demostrar su identidad sin mandar la contraseña otra vez.',
  },
  {
    id: 'pid',
    term: 'PID (ID de proceso)',
    aliases: ['pid', 'proceso', 'ps aux', 'kill ', 'top ', 'htop'],
    analogyLabel: 'Como el número de turno único de cada programa abierto',
    plainMeaning:
      'Es el número único que el sistema operativo asigna a cada programa que está corriendo en memoria para poder medir cuánta RAM usa o detenerlo si se traba.',
  },
  {
    id: 'pydantic',
    term: 'Pydantic',
    aliases: ['pydantic', 'basemodel', 'esquema de validación'],
    analogyLabel: 'Como un inspector de aduana para los datos que entran a Python',
    plainMeaning:
      'Es la librería de Python (usada por FastAPI) que revisa automáticamente si los datos recibidos tienen el formato correcto (por ejemplo, que un precio sea número y no texto) y rechaza los inválidos con un error claro.',
  },
  {
    id: 'uvicorn',
    term: 'Uvicorn',
    aliases: ['uvicorn', 'asgi', 'gunicorn'],
    analogyLabel: 'Como el motor que enciende y mantiene rodando una app Python',
    plainMeaning:
      'Es el servidor web rápido que arranca tu aplicación de FastAPI y la deja escuchando peticiones HTTP en un puerto (como `localhost:8000`).',
  },
  {
    id: 'rag',
    term: 'RAG (Generación Aumentada por Recuperación)',
    aliases: ['rag', 'recuperación', 'búsqueda híbrida', 'base de conocimiento'],
    analogyLabel: 'Como responder un examen con libro abierto en lugar de adivinar',
    plainMeaning:
      'Es una técnica donde primero buscas los párrafos exactos en tus propios documentos y se los pasas al modelo de IA para que responda basándose en evidencia real y no invente datos.',
  },
  {
    id: 'embeddings',
    term: 'Embeddings',
    aliases: ['embedding', 'embeddings', 'vector', 'vectorial', 'pgvector', 'similitud coseno'],
    analogyLabel: 'Como coordenadas GPS del significado de una frase',
    plainMeaning:
      'Son listas de números que representan el significado de un texto. Dos frases con ideas parecidas quedan cerca en ese mapa numérico, aunque usen palabras distintas.',
  },
  {
    id: 'token-ia',
    term: 'Token (en IA / LLMs)',
    aliases: ['tokens', 'token', 'ventana de contexto', 'context window', 'llm', 'prompt'],
    analogyLabel: 'Como las piezas de rompecabezas en las que la IA parte el texto',
    plainMeaning:
      'Es la unidad mínima de texto (una palabra corta o un trozo de palabra) que procesan y cobran los modelos de IA tanto al leer tu pregunta como al escribir su respuesta.',
  },
  {
    id: 'function-calling',
    term: 'Function Calling (Tool Calling)',
    aliases: ['function calling', 'tool calling', 'herramientas del agente', 'agente'],
    analogyLabel: 'Como darle al asistente una lista cerrada de botones seguros',
    plainMeaning:
      'Es la capacidad de un modelo de IA de pedirle a tu código que ejecute una función específica con parámetros estructurados (por ejemplo, consultar un pedido real) en vez de responder solo texto.',
  },
  {
    id: 'mcp',
    term: 'MCP (Model Context Protocol)',
    aliases: ['mcp', 'model context protocol'],
    analogyLabel: 'Como un cable USB-C universal para conectar la IA a tus herramientas',
    plainMeaning:
      'Es un estándar abierto para conectar modelos de IA con bases de datos, repositorios o APIs de forma uniforme, con permisos claros y sin escribir integraciones distintas para cada herramienta.',
  },
  {
    id: 'sse',
    term: 'SSE (Server-Sent Events)',
    aliases: ['sse', 'server-sent events', 'streaming', 'stream'],
    analogyLabel: 'Como una transmisión en vivo de radio desde el servidor',
    plainMeaning:
      'Es una conexión HTTP abierta que permite al servidor enviarte actualizaciones poco a poco en tiempo real (como ver aparecer palabra por palabra la respuesta de un chat de IA).',
  },
  {
    id: 'idempotencia',
    term: 'Idempotencia',
    aliases: ['idempotencia', 'idempotent', 'idempotency', 'doble cobro'],
    analogyLabel: 'Como presionar el botón del ascensor 5 veces y que solo venga una vez',
    plainMeaning:
      'Es la propiedad de una operación donde repetir la misma petición varias veces (por ejemplo, si falló el internet al pagar) produce exactamente el mismo resultado sin duplicar cobros ni registros.',
  },
  {
    id: 'rate-limiting',
    term: 'Rate Limiting (Límite de tasa)',
    aliases: ['rate limit', 'rate limiting', '429', 'throttling', 'fuerza bruta'],
    analogyLabel: 'Como un límite de retiros diarios en un cajero automático',
    plainMeaning:
      'Es un tope de cuántas peticiones puede hacer un mismo usuario o IP en un minuto para proteger tu servidor contra abusos, bots o facturas inesperadas.',
  },
  {
    id: 'json',
    term: 'JSON',
    aliases: ['json', 'payload', 'application/json'],
    analogyLabel: 'Como una ficha de datos con etiquetas que cualquier lenguaje entiende',
    plainMeaning:
      'Es un formato de texto ligero basado en pares `"clave": valor` (como `{"precio": 25}`) que usan los clientes y servidores para intercambiarse información.',
  },
  {
    id: 'variables-entorno',
    term: 'Variables de entorno (.env)',
    aliases: ['.env', 'process.env', 'os.environ', 'variable de entorno', 'secretos'],
    analogyLabel: 'Como notas guardadas en una caja aparte fuera del código',
    plainMeaning:
      'Son valores de configuración (contraseñas de base de datos, claves API, puertos) que viven fuera del código fuente para no subir secretos a Git ni mezclar pruebas con producción.',
  },
  {
    id: 'orm',
    term: 'ORM (Prisma, SQLAlchemy, Drizzle)',
    aliases: ['orm', 'prisma', 'sqlalchemy', 'drizzle', 'typeorm', 'sequelize'],
    analogyLabel: 'Como un traductor entre tu código y las tablas SQL',
    plainMeaning:
      'Es una librería que te permite leer y guardar registros de la base de datos usando objetos y funciones de tu lenguaje, generando consultas SQL seguras por debajo.',
  },
];

const GLOSSARY_BY_ID = new Map<string, SimpleGlossaryTerm>(
  SIMPLE_GLOSSARY_TERMS.map((item) => [item.id, item])
);

const MODULE_PRIORITY_TERMS: Record<string, string[]> = {
  'etapa-3-estructuras-datos': ['runtime', 'event-loop', 'stack-trace'],
  'etapa-3-analisis-diseno': ['cliente', 'servidor', 'api', 'api-rest', 'json'],
  'etapa-3-frontend': ['cliente', 'framework', 'api', 'json', 'cors', 'event-loop'],
  'etapa-3-backend-apis': ['servidor', 'cliente', 'api-rest', 'framework', 'middleware', 'jwt', 'json', 'stack-trace'],
  'etapa-3-movil-multiplataforma': ['cliente', 'framework', 'api-rest', 'json', 'tls-https'],
  'etapa-4-ciencia-datos': ['json', 'runtime', 'variables-entorno'],
  'etapa-4-redes': ['cliente', 'servidor', 'tls-https', 'cors', 'proxy-inverso'],
  'etapa-4-sistemas-docker': ['pid', 'contenedor', 'servidor', 'proxy-inverso', 'variables-entorno', 'runtime'],
  'etapa-4-cloud-seguridad': ['variables-entorno', 'tls-https', 'jwt', 'cors', 'rate-limiting'],
  'etapa-4-redes-empresariales': ['servidor', 'cliente', 'tls-https', 'proxy-inverso'],
  'etapa-4-arquitectura-escala': ['proxy-inverso', 'idempotencia', 'rate-limiting', 'event-loop', 'api-rest'],
  'etapa-4-devsecops': ['jwt', 'cors', 'variables-entorno', 'contenedor', 'rate-limiting', 'tls-https'],
  'etapa-4-ia-aplicada': ['rag', 'embeddings', 'token-ia', 'function-calling', 'mcp', 'sse', 'json'],
};

const SKILL_EXPLICIT_TERMS: Record<string, string[]> = {
  'nodejs-express': ['runtime', 'framework', 'servidor', 'api-rest', 'middleware', 'event-loop', 'stack-trace'],
  fastapi: ['framework', 'pydantic', 'uvicorn', 'api-rest', 'servidor', 'json'],
  'docker-containers': ['contenedor', 'servidor', 'pid', 'variables-entorno'],
  nginx: ['proxy-inverso', 'tls-https', 'servidor', 'rate-limiting'],
  'jwt-oauth': ['jwt', 'tls-https', 'middleware', 'cors'],
  postman: ['api', 'api-rest', 'cliente', 'json'],
  prisma: ['orm', 'servidor', 'variables-entorno'],
  sqlalchemy: ['orm', 'pydantic', 'servidor'],
};

function matchTermsInText(haystack: string): string[] {
  const lower = haystack.toLowerCase();
  const matched: string[] = [];
  for (const entry of SIMPLE_GLOSSARY_TERMS) {
    const found = entry.aliases.some((alias) => {
      const a = alias.toLowerCase();
      if (a.length <= 3) {
        const escaped = a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`\\b${escaped}\\b`, 'i').test(lower);
      }
      return lower.includes(a);
    });
    if (found) matched.push(entry.id);
  }
  return matched;
}

/**
 * Returns plain-language glossary terms for Stage 3 and Stage 4 lessons,
 * combining text auto-detection with module-priority terms (max 6 terms).
 */
export function resolveSimpleGlossaryForLesson(
  lesson: LessonUnit,
  module: CurriculumModule
): SimpleGlossaryTerm[] {
  if (module.stageNumber !== 3 && module.stageNumber !== 4) {
    return [];
  }

  const textParts = [
    lesson.title,
    lesson.shortSummary,
    lesson.realProblem ?? '',
    lesson.content.analogy.title,
    lesson.content.analogy.everydayStory,
    lesson.content.analogy.takeaway,
    lesson.content.pseudocode.intro,
    lesson.content.realCode.intro,
    lesson.content.realCode.snippets.python.join('\n'),
    lesson.content.realCode.snippets.javascript.join('\n'),
  ].join(' ');

  const detectedIds = matchTermsInText(textParts);
  const priorityIds = MODULE_PRIORITY_TERMS[module.id] ?? [];

  // Put detected terms that are also in module priority first, then other detected, then module priority fill
  const prioritySet = new Set(priorityIds);
  const orderedIds: string[] = [];
  const addUnique = (id: string) => {
    if (!orderedIds.includes(id) && GLOSSARY_BY_ID.has(id)) {
      orderedIds.push(id);
    }
  };

  detectedIds.filter((id) => prioritySet.has(id)).forEach(addUnique);
  detectedIds.forEach(addUnique);
  priorityIds.forEach(addUnique);

  return orderedIds
    .slice(0, 6)
    .map((id) => GLOSSARY_BY_ID.get(id)!)
    .filter(Boolean);
}

/**
 * Returns plain-language glossary terms for any SkillCourseStudio mini-course,
 * with explicit foundational guarantees for nodejs-express and fastapi.
 */
export function resolveSimpleGlossaryForSkill(
  course:
    | { kind: 'tech'; item: ProductionTechGuide }
    | { kind: 'language'; item: LanguageProfile }
): SimpleGlossaryTerm[] {
  const explicitIds = SKILL_EXPLICIT_TERMS[course.item.id] ?? [];

  const haystack =
    course.kind === 'tech'
      ? [
          course.item.name,
          course.item.subtitle,
          course.item.productionPurpose,
          course.item.whenToUse,
          course.item.practicalSteps.join(' '),
          course.item.codeSnippet,
          course.item.typicalPitfall,
          course.item.keywords.join(' '),
        ].join(' ')
      : [
          course.item.name,
          course.item.category,
          course.item.paradigm,
          course.item.bestFor,
          course.item.ecosystem.join(' '),
          course.item.snippet,
        ].join(' ');

  const detectedIds = matchTermsInText(haystack);

  const orderedIds: string[] = [];
  const addUnique = (id: string) => {
    if (!orderedIds.includes(id) && GLOSSARY_BY_ID.has(id)) {
      orderedIds.push(id);
    }
  };

  explicitIds.forEach(addUnique);
  detectedIds.forEach(addUnique);

  // Fallback for general tools/languages if nothing matched directly
  if (orderedIds.length === 0) {
    if (course.kind === 'language') {
      addUnique('runtime');
      addUnique('framework');
    } else {
      addUnique('cliente');
      addUnique('servidor');
      addUnique('api');
    }
  }

  return orderedIds
    .slice(0, 6)
    .map((id) => GLOSSARY_BY_ID.get(id)!)
    .filter(Boolean);
}
