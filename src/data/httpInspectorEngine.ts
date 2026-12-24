export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';
export type AuthTokenMode = 'valid' | 'none' | 'invalid';
export type HttpFlowNodeId = 'client' | 'server' | 'database' | 'response';

export interface HttpTaskRecord {
  id: number;
  titulo: string;
  prioridad: 'alta' | 'media' | 'baja';
  completada: boolean;
}

export interface HttpFlowStep {
  node: HttpFlowNodeId;
  label: string;
  subtitle: string;
  durationMs: number;
  status: 'ok' | 'error' | 'skipped';
  detail: string;
}

export interface HttpRequestInput {
  method: HttpMethod;
  path: string;
  authMode: AuthTokenMode;
  bodyText: string;
  dbDown: boolean;
}

export interface HttpExecutionResult {
  requestId: string;
  method: HttpMethod;
  path: string;
  authMode: AuthTokenMode;
  authHeaderSent: string | null;
  status: number;
  statusText: string;
  semanticFamily: '2xx' | '4xx' | '5xx';
  totalMs: number;
  stoppedAt: HttpFlowNodeId;
  reachedDatabase: boolean;
  responseHeaders: Record<string, string>;
  responseBody: unknown;
  spanishMeaning: string;
  realWorldTip: string;
  internalServerLog?: string;
  steps: HttpFlowStep[];
  nextTasks: HttpTaskRecord[];
  nextIdCounter: number;
}

export type HttpPresetId = 'get-list' | 'post-create' | 'not-found' | 'auth-401' | 'db-500';

export interface HttpBuilderPreset {
  id: HttpPresetId;
  label: string;
  method: HttpMethod;
  path: string;
  authMode: AuthTokenMode;
  bodyText: string;
  dbDown: boolean;
}

export const INITIAL_HTTP_TASKS: HttpTaskRecord[] = [
  {
    id: 1,
    titulo: 'Diseñar endpoints REST de /api/tareas',
    prioridad: 'alta',
    completada: true,
  },
  {
    id: 2,
    titulo: 'Validar cabecera Authorization Bearer',
    prioridad: 'alta',
    completada: false,
  },
  {
    id: 3,
    titulo: 'Probar respuestas 400, 404 y 500',
    prioridad: 'media',
    completada: false,
  },
];

export const HTTP_PRESETS: Record<HttpPresetId, HttpBuilderPreset> = {
  'get-list': {
    id: 'get-list',
    label: 'GET /api/tareas',
    method: 'GET',
    path: '/api/tareas',
    authMode: 'valid',
    bodyText: '',
    dbDown: false,
  },
  'post-create': {
    id: 'post-create',
    label: 'POST nueva tarea',
    method: 'POST',
    path: '/api/tareas',
    authMode: 'valid',
    bodyText: JSON.stringify(
      {
        titulo: 'Implementar pruebas de integración',
        prioridad: 'alta',
        completada: false,
      },
      null,
      2
    ),
    dbDown: false,
  },
  'not-found': {
    id: 'not-found',
    label: 'GET ID inexistente (404)',
    method: 'GET',
    path: '/api/tareas/999',
    authMode: 'valid',
    bodyText: '',
    dbDown: false,
  },
  'auth-401': {
    id: 'auth-401',
    label: 'Sin token (401)',
    method: 'POST',
    path: '/api/tareas',
    authMode: 'none',
    bodyText: JSON.stringify(
      {
        titulo: 'Intentar crear sin autenticación',
        prioridad: 'media',
      },
      null,
      2
    ),
    dbDown: false,
  },
  'db-500': {
    id: 'db-500',
    label: 'Caída de BD (500)',
    method: 'GET',
    path: '/api/tareas',
    authMode: 'valid',
    bodyText: '',
    dbDown: true,
  },
};

export function resolveHttpPresetId(preset?: string): HttpPresetId {
  if (preset && preset in HTTP_PRESETS) {
    return preset as HttpPresetId;
  }
  return 'get-list';
}

export const HTTP_MISSIONS_STORAGE_KEY = 'korabase_http_inspector_missions_v1';

export interface HttpMission {
  id: string;
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  description: string;
  hint: string;
  quickPreset: {
    method: HttpMethod;
    path: string;
    authMode: AuthTokenMode;
    bodyText: string;
    dbDown: boolean;
  };
  verify: (res: HttpExecutionResult) => boolean;
}

export const HTTP_MISSIONS: HttpMission[] = [
  {
    id: 'h1-post-201',
    number: 1,
    title: 'Crea una tarea válida (201 Created)',
    description:
      'Envía un `POST /api/tareas` con token válido y un JSON que incluya `titulo`.',
    hint: 'Elige método POST, ruta `/api/tareas`, token válido y un JSON con `{"titulo": "Mi nueva tarea", "prioridad": "alta"}`.',
    quickPreset: {
      method: 'POST',
      path: '/api/tareas',
      authMode: 'valid',
      bodyText: '{\n  "titulo": "Documentar API de tareas",\n  "prioridad": "alta"\n}',
      dbDown: false,
    },
    verify: (res) => res.method === 'POST' && res.status === 201,
  },
  {
    id: 'h2-auth-401',
    number: 2,
    title: 'Provoca un 401 quitando el token',
    description:
      'Cambia la autenticación a "Sin token" y observa cómo el servidor frena la petición antes de llegar a la BD.',
    hint: 'Selecciona "Sin token" en la cabecera Authorization y pulsa "Enviar petición".',
    quickPreset: {
      method: 'GET',
      path: '/api/tareas',
      authMode: 'none',
      bodyText: '',
      dbDown: false,
    },
    verify: (res) => res.authMode === 'none' && res.status === 401 && !res.reachedDatabase,
  },
  {
    id: 'h3-get-404',
    number: 3,
    title: 'Consulta un ID inexistente (404 Not Found)',
    description:
      'Solicita `GET /api/tareas/999` con token válido para comprobar cómo responde la API cuando no halla el registro.',
    hint: 'Usa método GET, ruta `/api/tareas/999` y token válido.',
    quickPreset: {
      method: 'GET',
      path: '/api/tareas/999',
      authMode: 'valid',
      bodyText: '',
      dbDown: false,
    },
    verify: (res) => res.method === 'GET' && res.status === 404 && res.reachedDatabase,
  },
  {
    id: 'h4-put-200',
    number: 4,
    title: 'Actualiza una tarea con PUT (200 OK)',
    description:
      'Modifica una tarea existente enviando `PUT /api/tareas/2` con nuevos datos JSON.',
    hint: 'Selecciona método PUT, ruta `/api/tareas/2`, token válido y JSON con `{"titulo": "Token Bearer verificado", "completada": true}`.',
    quickPreset: {
      method: 'PUT',
      path: '/api/tareas/2',
      authMode: 'valid',
      bodyText:
        '{\n  "titulo": "Validar token Bearer en middleware",\n  "prioridad": "alta",\n  "completada": true\n}',
      dbDown: false,
    },
    verify: (res) => res.method === 'PUT' && res.status === 200,
  },
  {
    id: 'h5-delete-200',
    number: 5,
    title: 'Elimina una tarea con DELETE (200 OK)',
    description:
      'Borra una tarea existente usando `DELETE /api/tareas/:id` y verifica que desaparezca de la base de datos.',
    hint: 'Selecciona método DELETE, una ruta con ID existente como `/api/tareas/3` y token válido.',
    quickPreset: {
      method: 'DELETE',
      path: '/api/tareas/3',
      authMode: 'valid',
      bodyText: '',
      dbDown: false,
    },
    verify: (res) => res.method === 'DELETE' && res.status === 200,
  },
];

function makeRequestId(seed: number): string {
  const hex = ((seed * 2654435761 + Date.now()) >>> 0).toString(16).slice(0, 6);
  return `req_${hex}`;
}

function getAuthHeader(mode: AuthTokenMode): string | null {
  if (mode === 'valid') return 'Bearer token-valido';
  if (mode === 'invalid') return 'Bearer token-invalido-sin-permiso';
  return null;
}

export function executeSimulatedHttpRequest(
  input: HttpRequestInput,
  tasks: HttpTaskRecord[],
  nextIdCounter: number
): HttpExecutionResult {
  const method = input.method;
  const cleanPath = input.path.trim().replace(/\/+$/, '') || '/api/tareas';
  const requestId = makeRequestId(tasks.length + nextIdCounter);
  const authHeaderSent = getAuthHeader(input.authMode);

  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Request-Id': requestId,
    'Cache-Control': 'no-store',
  };

  const clientMs = 10;
  const serverMs = 22;

  const buildEarlyServerError = (
    status: number,
    statusText: string,
    body: unknown,
    serverDetail: string,
    spanishMeaning: string,
    realWorldTip: string,
    extraHeaders?: Record<string, string>
  ): HttpExecutionResult => {
    const respMs = 9;
    const totalMs = clientMs + serverMs + respMs;
    return {
      requestId,
      method,
      path: cleanPath,
      authMode: input.authMode,
      authHeaderSent,
      status,
      statusText,
      semanticFamily: '4xx',
      totalMs,
      stoppedAt: 'server',
      reachedDatabase: false,
      responseHeaders: {
        ...baseHeaders,
        ...extraHeaders,
        'X-Response-Time': `${totalMs}ms`,
      },
      responseBody: body,
      spanishMeaning,
      realWorldTip,
      steps: [
        {
          node: 'client',
          label: 'Navegador / Cliente',
          subtitle: `${method} ${cleanPath}`,
          durationMs: clientMs,
          status: 'ok',
          detail: authHeaderSent
            ? `Envía petición con cabecera Authorization: ${authHeaderSent}`
            : 'Envía petición SIN cabecera Authorization',
        },
        {
          node: 'server',
          label: 'Servidor API (REST)',
          subtitle: `Detenido con ${status}`,
          durationMs: serverMs,
          status: 'error',
          detail: serverDetail,
        },
        {
          node: 'database',
          label: 'Base de Datos',
          subtitle: 'No consultada',
          durationMs: 0,
          status: 'skipped',
          detail: 'Protegida: el Servidor API rechazó la petición antes de abrir consulta.',
        },
        {
          node: 'response',
          label: 'Respuesta al Cliente',
          subtitle: `${status} ${statusText}`,
          durationMs: respMs,
          status: 'error',
          detail: `Devuelve JSON estructurado con código ${status} en ${totalMs} ms.`,
        },
      ],
      nextTasks: tasks,
      nextIdCounter,
    };
  };

  // 1. Authentication & Authorization Middleware (runs at Servidor API before DB!)
  if (input.authMode === 'none') {
    return buildEarlyServerError(
      401,
      'Unauthorized',
      {
        error: 'Autenticación requerida',
        code: 'AUTH_TOKEN_MISSING',
        detalle: 'Incluye la cabecera Authorization: Bearer token-valido para acceder a /api/tareas.',
        requestId,
      },
      'Middleware auth detectó ausencia de token → responde 401 sin tocar la BD.',
      '401 Unauthorized significa "no sé quién eres": la petición llegó sin sesión o sin token válido.',
      'En producción, el frontend atrapa el 401 para renovar el token o redirigir al usuario a iniciar sesión.',
      { 'WWW-Authenticate': 'Bearer realm="KoraBase API"' }
    );
  }

  if (input.authMode === 'invalid') {
    return buildEarlyServerError(
      403,
      'Forbidden',
      {
        error: 'Acceso denegado',
        code: 'AUTH_TOKEN_FORBIDDEN',
        detalle:
          'El token enviado no tiene permisos válidos o su firma fue rechazada por el servidor.',
        requestId,
      },
      'Middleware de permisos rechazó el token inválido → responde 403 antes de la BD.',
      '403 Forbidden significa "tu credencial no tiene permiso para realizar esta acción".',
      'A diferencia del 401, repetir la petición con el mismo token seguirá fallando: se requiere un rol o permiso distinto.'
    );
  }

  // 2. Route matching: /api/tareas or /api/tareas/:id
  const collectionMatch = /^\/api\/tareas$/i.test(cleanPath);
  const itemMatch = cleanPath.match(/^\/api\/tareas\/([^/]+)$/i);

  if (!collectionMatch && !itemMatch) {
    return buildEarlyServerError(
      404,
      'Not Found',
      {
        error: 'Endpoint no encontrado',
        code: 'ROUTE_NOT_FOUND',
        detalle: `La ruta "${cleanPath}" no existe. Usa /api/tareas o /api/tareas/:id.`,
        requestId,
      },
      `Enrutador Express no encontró ninguna ruta registrada para ${cleanPath}.`,
      '404 Not Found indica que ni la ruta ni el recurso solicitado existen en el servidor.',
      'Revisa siempre mayúsculas, barras finales y el nombre plural del recurso (/api/tareas).'
    );
  }

  let parsedItemId: number | null = null;
  if (itemMatch) {
    const rawId = itemMatch[1];
    if (!/^\d+$/.test(rawId)) {
      return buildEarlyServerError(
        400,
        'Bad Request',
        {
          error: 'Parámetro :id inválido',
          code: 'INVALID_ID_PARAM',
          detalle: `Se esperaba un ID numérico entero en /api/tareas/:id, pero llegó "${rawId}".`,
          requestId,
        },
        `Validación de ruta rechazó id="${rawId}" por no ser numérico.`,
        '400 Bad Request indica que el cliente envió un parámetro o formato incorrecto.',
        'Validar tipos antes de consultar SQL evita errores innecesarios en la base de datos.'
      );
    }
    parsedItemId = Number(rawId);
  }

  // Validate method/route pairing
  if ((method === 'PUT' || method === 'DELETE') && parsedItemId === null) {
    return buildEarlyServerError(
      400,
      'Bad Request',
      {
        error: 'Falta el ID de la tarea en la URL',
        code: 'MISSING_RESOURCE_ID',
        detalle: `Para ${method}, especifica la ruta con un ID concreto, por ejemplo /api/tareas/2.`,
        requestId,
      },
      `El endpoint ${method} /api/tareas requiere un identificador /:id para evitar afectar toda la tabla.`,
      '400 Bad Request protege la API cuando una operación destructiva o de actualización omite el ID objetivo.',
      'En REST estándar, PUT y DELETE siempre operan sobre un recurso específico (/api/tareas/:id).'
    );
  }

  if (method === 'POST' && parsedItemId !== null) {
    return buildEarlyServerError(
      400,
      'Bad Request',
      {
        error: 'POST crea sobre la colección, no sobre un ID fijo',
        code: 'POST_ON_ITEM_ROUTE',
        detalle: 'Usa POST /api/tareas (sin ID) para que la base de datos asigne el nuevo ID.',
        requestId,
      },
      'El servidor espera POST sobre /api/tareas y asigna el ID automáticamente.',
      '400 Bad Request avisa cuando el verbo HTTP no coincide con el contrato de la ruta.',
      'Si quieres editar una tarea ya creada, usa PUT /api/tareas/:id.'
    );
  }

  // 3. JSON Body validation for POST and PUT (at Servidor API before DB!)
  let parsedBody: Record<string, unknown> | null = null;
  if (method === 'POST' || method === 'PUT') {
    const trimmedBody = input.bodyText.trim();
    if (!trimmedBody) {
      return buildEarlyServerError(
        400,
        'Bad Request',
        {
          error: 'Cuerpo JSON vacío',
          code: 'EMPTY_BODY',
          detalle: `Las peticiones ${method} requieren un cuerpo JSON con al menos el campo "titulo".`,
          requestId,
        },
        `Parser JSON detectó body vacío en ${method}.`,
        '400 Bad Request significa que el cliente olvidó enviar los datos obligatorios.',
        'Incluye un objeto JSON válido, por ejemplo: {"titulo": "Revisar logs", "prioridad": "alta"}.'
      );
    }

    try {
      const candidate = JSON.parse(trimmedBody);
      if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
        return buildEarlyServerError(
          400,
          'Bad Request',
          {
            error: 'El cuerpo JSON debe ser un objeto { ... }',
            code: 'INVALID_JSON_TYPE',
            detalle: 'Envía un objeto JSON con propiedades como "titulo", "prioridad" y "completada".',
            requestId,
          },
          'El validador rechazó un JSON que no es objeto.',
          '400 Bad Request indica que la estructura del payload no coincide con el esquema esperado.',
          'Las APIs REST suelen validar el cuerpo con librerías como Zod, Joi o Pydantic antes de tocar la BD.'
        );
      }
      parsedBody = candidate as Record<string, unknown>;
    } catch (err) {
      const parseDetail = err instanceof Error ? err.message : 'Sintaxis JSON inválida';
      return buildEarlyServerError(
        400,
        'Bad Request',
        {
          error: 'JSON mal formado',
          code: 'INVALID_JSON_SYNTAX',
          detalle: `No se pudo interpretar el cuerpo JSON (${parseDetail}). Revisa comillas dobles, llaves y comas finales.`,
          requestId,
        },
        'Express JSON parser falló al leer el body → responde 400 sin llegar a la BD.',
        '400 Bad Request ocurre cuando el JSON tiene errores de sintaxis (por ejemplo comillas simples o una coma sobrante).',
        'Usa siempre comillas dobles en claves y textos JSON, y evita comas después del último campo.'
      );
    }

    // Schema validation
    if (method === 'POST') {
      const titulo = parsedBody.titulo;
      if (typeof titulo !== 'string' || titulo.trim().length < 3) {
        return buildEarlyServerError(
          400,
          'Bad Request',
          {
            error: 'Campo obligatorio inválido: titulo',
            code: 'VALIDATION_ERROR',
            detalle: 'El campo "titulo" es obligatorio y debe ser un texto de al menos 3 caracteres.',
            requestId,
          },
          'Validador de esquema rechazó "titulo" ausente o demasiado corto.',
          '400 Bad Request informa al cliente qué campo exacto incumplió las reglas de negocio.',
          'Validar en el backend es obligatorio incluso si el frontend ya valida el formulario.'
        );
      }
    }

    if (
      parsedBody.prioridad !== undefined &&
      parsedBody.prioridad !== 'alta' &&
      parsedBody.prioridad !== 'media' &&
      parsedBody.prioridad !== 'baja'
    ) {
      return buildEarlyServerError(
        400,
        'Bad Request',
        {
          error: 'Valor inválido en "prioridad"',
          code: 'INVALID_PRIORITY',
          detalle: 'El campo "prioridad" solo acepta: "alta", "media" o "baja".',
          requestId,
        },
        'Validador rechazó un valor fuera del catálogo permitido en "prioridad".',
        '400 Bad Request impide guardar valores corruptos en la base de datos.',
        'Definir listas cerradas (enums) mantiene los datos limpios y predecibles.'
      );
    }

    if (parsedBody.completada !== undefined && typeof parsedBody.completada !== 'boolean') {
      return buildEarlyServerError(
        400,
        'Bad Request',
        {
          error: 'Tipo inválido en "completada"',
          code: 'INVALID_BOOLEAN',
          detalle: 'El campo "completada" debe ser booleano (true o false sin comillas).',
          requestId,
        },
        'Validador rechazó "completada" porque no es booleano.',
        '400 Bad Request señala errores de tipo (por ejemplo enviar "true" como texto en vez de true).',
        'Verificar tipos estrictos previene bugs sutiles en filtros y reportes.'
      );
    }
  }

  // 4. Database Layer
  const dbMs = 34;
  const respMs = 12;

  if (input.dbDown) {
    const totalMs = clientMs + serverMs + 65 + respMs;
    return {
      requestId,
      method,
      path: cleanPath,
      authMode: input.authMode,
      authHeaderSent,
      status: 500,
      statusText: 'Internal Server Error',
      semanticFamily: '5xx',
      totalMs,
      stoppedAt: 'database',
      reachedDatabase: true,
      responseHeaders: {
        ...baseHeaders,
        'X-Response-Time': `${totalMs}ms`,
      },
      responseBody: {
        error: 'Error interno del servidor',
        code: 'SERVICE_TEMPORARILY_UNAVAILABLE',
        mensaje: 'No pudimos completar tu solicitud en este momento. Intenta de nuevo en unos segundos.',
        requestId,
      },
      spanishMeaning:
        '500 Internal Server Error significa que el cliente hizo todo bien, pero falló algo dentro del servidor o la base de datos.',
      realWorldTip:
        'Un backend profesional NUNCA filtra contraseñas, SQL ni stack traces en la respuesta 500: devuelve un mensaje limpio con requestId y guarda el detalle técnico solo en los logs internos.',
      internalServerLog: `[LOG PRIVADO SERVIDOR] ${requestId} · ECONNREFUSED postgres://db-internal:5432/tareas · timeout tras 65ms (oculto al navegador)`,
      steps: [
        {
          node: 'client',
          label: 'Navegador / Cliente',
          subtitle: `${method} ${cleanPath}`,
          durationMs: clientMs,
          status: 'ok',
          detail: `Envía petición autenticada (${authHeaderSent}).`,
        },
        {
          node: 'server',
          label: 'Servidor API (REST)',
          subtitle: 'Auth y validación OK',
          durationMs: serverMs,
          status: 'ok',
          detail: 'Token y formato válidos. Abre consulta hacia la base de datos.',
        },
        {
          node: 'database',
          label: 'Base de Datos',
          subtitle: 'Conexión caída (ECONNREFUSED)',
          durationMs: 65,
          status: 'error',
          detail: 'La BD no responde (caída simulada). El middleware global captura la excepción.',
        },
        {
          node: 'response',
          label: 'Respuesta al Cliente',
          subtitle: '500 Internal Server Error',
          durationMs: respMs,
          status: 'error',
          detail: `Devuelve error genérico con ${requestId} sin exponer detalles internos.`,
        },
      ],
      nextTasks: tasks,
      nextIdCounter,
    };
  }

  // Execute real CRUD over in-memory tasks
  if (method === 'GET' && parsedItemId === null) {
    const totalMs = clientMs + serverMs + dbMs + respMs;
    return {
      requestId,
      method,
      path: cleanPath,
      authMode: input.authMode,
      authHeaderSent,
      status: 200,
      statusText: 'OK',
      semanticFamily: '2xx',
      totalMs,
      stoppedAt: 'response',
      reachedDatabase: true,
      responseHeaders: {
        ...baseHeaders,
        'X-Total-Count': String(tasks.length),
        'X-Response-Time': `${totalMs}ms`,
      },
      responseBody: {
        total: tasks.length,
        tareas: tasks,
      },
      spanishMeaning:
        '200 OK confirma que la lectura se completó con éxito y el JSON trae los datos actuales de la base de datos.',
      realWorldTip:
        'Las peticiones GET son seguras e idempotentes: puedes repetirlas las veces que quieras sin modificar registros.',
      steps: [
        {
          node: 'client',
          label: 'Navegador / Cliente',
          subtitle: 'GET /api/tareas',
          durationMs: clientMs,
          status: 'ok',
          detail: 'Solicita el listado completo de tareas con cabecera Bearer.',
        },
        {
          node: 'server',
          label: 'Servidor API (REST)',
          subtitle: 'Auth OK · Ruta GET',
          durationMs: serverMs,
          status: 'ok',
          detail: 'Token validado; solicita registros a la capa de datos.',
        },
        {
          node: 'database',
          label: 'Base de Datos',
          subtitle: `${tasks.length} fila(s) leídas`,
          durationMs: dbMs,
          status: 'ok',
          detail: `SELECT id, titulo, prioridad, completada FROM tareas -> ${tasks.length} registro(s).`,
        },
        {
          node: 'response',
          label: 'Respuesta al Cliente',
          subtitle: '200 OK',
          durationMs: respMs,
          status: 'ok',
          detail: `JSON serializado y entregado al cliente en ${totalMs} ms.`,
        },
      ],
      nextTasks: tasks,
      nextIdCounter,
    };
  }

  if (method === 'GET' && parsedItemId !== null) {
    const found = tasks.find((t) => t.id === parsedItemId);
    const totalMs = clientMs + serverMs + dbMs + respMs;
    if (!found) {
      return {
        requestId,
        method,
        path: cleanPath,
        authMode: input.authMode,
        authHeaderSent,
        status: 404,
        statusText: 'Not Found',
        semanticFamily: '4xx',
        totalMs,
        stoppedAt: 'database',
        reachedDatabase: true,
        responseHeaders: {
          ...baseHeaders,
          'X-Response-Time': `${totalMs}ms`,
        },
        responseBody: {
          error: 'Tarea no encontrada',
          code: 'TASK_NOT_FOUND',
          detalle: `No existe ninguna tarea con id=${parsedItemId} en la base de datos.`,
          requestId,
        },
        spanishMeaning:
          '404 Not Found indica que la ruta es correcta y la consulta llegó a la BD, pero ese ID no existe (o fue borrado).',
        realWorldTip:
          'En aplicaciones reales, recibir un 404 permite mostrar un estado claro ("Este elemento ya no existe") en lugar de romper la pantalla.',
        steps: [
          {
            node: 'client',
            label: 'Navegador / Cliente',
            subtitle: `GET ${cleanPath}`,
            durationMs: clientMs,
            status: 'ok',
            detail: `Busca la tarea con id=${parsedItemId}.`,
          },
          {
            node: 'server',
            label: 'Servidor API (REST)',
            subtitle: 'Auth y ruta OK',
            durationMs: serverMs,
            status: 'ok',
            detail: `Token válido; consulta id=${parsedItemId} en la base de datos.`,
          },
          {
            node: 'database',
            label: 'Base de Datos',
            subtitle: '0 coincidencias',
            durationMs: dbMs,
            status: 'error',
            detail: `SELECT * FROM tareas WHERE id = ${parsedItemId} -> 0 filas encontradas.`,
          },
          {
            node: 'response',
            label: 'Respuesta al Cliente',
            subtitle: '404 Not Found',
            durationMs: respMs,
            status: 'error',
            detail: `Responde 404 con detalle JSON en ${totalMs} ms.`,
          },
        ],
        nextTasks: tasks,
        nextIdCounter,
      };
    }

    return {
      requestId,
      method,
      path: cleanPath,
      authMode: input.authMode,
      authHeaderSent,
      status: 200,
      statusText: 'OK',
      semanticFamily: '2xx',
      totalMs,
      stoppedAt: 'response',
      reachedDatabase: true,
      responseHeaders: {
        ...baseHeaders,
        'X-Response-Time': `${totalMs}ms`,
      },
      responseBody: found,
      spanishMeaning:
        '200 OK devolvió exactamente el recurso solicitado por su identificador único.',
      realWorldTip:
        'Devolver un único objeto en /api/tareas/:id mantiene el contrato limpio para vistas de detalle.',
      steps: [
        {
          node: 'client',
          label: 'Navegador / Cliente',
          subtitle: `GET ${cleanPath}`,
          durationMs: clientMs,
          status: 'ok',
          detail: `Pide el detalle de la tarea #${parsedItemId}.`,
        },
        {
          node: 'server',
          label: 'Servidor API (REST)',
          subtitle: 'Auth OK · Consulta por ID',
          durationMs: serverMs,
          status: 'ok',
          detail: `Reenvía búsqueda parametrizada id=${parsedItemId}.`,
        },
        {
          node: 'database',
          label: 'Base de Datos',
          subtitle: `Fila #${parsedItemId} encontrada`,
          durationMs: dbMs,
          status: 'ok',
          detail: `SELECT * FROM tareas WHERE id = ${parsedItemId} -> 1 fila.`,
        },
        {
          node: 'response',
          label: 'Respuesta al Cliente',
          subtitle: '200 OK',
          durationMs: respMs,
          status: 'ok',
          detail: `Entrega JSON de la tarea #${parsedItemId} en ${totalMs} ms.`,
        },
      ],
      nextTasks: tasks,
      nextIdCounter,
    };
  }

  if (method === 'POST' && parsedBody) {
    const newTask: HttpTaskRecord = {
      id: nextIdCounter,
      titulo: String(parsedBody.titulo).trim(),
      prioridad:
        parsedBody.prioridad === 'alta' ||
        parsedBody.prioridad === 'media' ||
        parsedBody.prioridad === 'baja'
          ? parsedBody.prioridad
          : 'media',
      completada: Boolean(parsedBody.completada ?? false),
    };
    const updatedTasks = [...tasks, newTask];
    const totalMs = clientMs + serverMs + dbMs + respMs;

    return {
      requestId,
      method,
      path: cleanPath,
      authMode: input.authMode,
      authHeaderSent,
      status: 201,
      statusText: 'Created',
      semanticFamily: '2xx',
      totalMs,
      stoppedAt: 'response',
      reachedDatabase: true,
      responseHeaders: {
        ...baseHeaders,
        Location: `/api/tareas/${newTask.id}`,
        'X-Response-Time': `${totalMs}ms`,
      },
      responseBody: {
        mensaje: 'Tarea creada correctamente',
        tarea: newTask,
      },
      spanishMeaning:
        '201 Created confirma que el servidor creó un recurso nuevo y ya quedó guardado en la base de datos.',
      realWorldTip:
        'Como buena práctica REST, un 201 incluye la cabecera Location con la URL del recurso recién creado y devuelve el objeto con su ID asignado.',
      steps: [
        {
          node: 'client',
          label: 'Navegador / Cliente',
          subtitle: 'POST /api/tareas',
          durationMs: clientMs,
          status: 'ok',
          detail: 'Envía payload JSON y cabecera Authorization Bearer.',
        },
        {
          node: 'server',
          label: 'Servidor API (REST)',
          subtitle: 'Auth + JSON válidos',
          durationMs: serverMs,
          status: 'ok',
          detail: 'Valida campos obligatorios y prepara INSERT parametrizado.',
        },
        {
          node: 'database',
          label: 'Base de Datos',
          subtitle: `Insertada tarea #${newTask.id}`,
          durationMs: dbMs,
          status: 'ok',
          detail: `INSERT INTO tareas (...) RETURNING id -> id=${newTask.id}.`,
        },
        {
          node: 'response',
          label: 'Respuesta al Cliente',
          subtitle: '201 Created',
          durationMs: respMs,
          status: 'ok',
          detail: `Devuelve cabecera Location: /api/tareas/${newTask.id} y el registro nuevo.`,
        },
      ],
      nextTasks: updatedTasks,
      nextIdCounter: nextIdCounter + 1,
    };
  }

  if (method === 'PUT' && parsedItemId !== null && parsedBody) {
    const idx = tasks.findIndex((t) => t.id === parsedItemId);
    const totalMs = clientMs + serverMs + dbMs + respMs;
    if (idx === -1) {
      return {
        requestId,
        method,
        path: cleanPath,
        authMode: input.authMode,
        authHeaderSent,
        status: 404,
        statusText: 'Not Found',
        semanticFamily: '4xx',
        totalMs,
        stoppedAt: 'database',
        reachedDatabase: true,
        responseHeaders: {
          ...baseHeaders,
          'X-Response-Time': `${totalMs}ms`,
        },
        responseBody: {
          error: 'No se puede actualizar: tarea no encontrada',
          code: 'TASK_NOT_FOUND',
          detalle: `No existe ninguna tarea con id=${parsedItemId}.`,
          requestId,
        },
        spanishMeaning:
          '404 Not Found avisa que intentaste actualizar un ID que no existe en la base de datos.',
        realWorldTip:
          'Verifica primero los IDs activos con GET /api/tareas antes de hacer PUT.',
        steps: [
          {
            node: 'client',
            label: 'Navegador / Cliente',
            subtitle: `PUT ${cleanPath}`,
            durationMs: clientMs,
            status: 'ok',
            detail: `Envía actualización JSON para tarea #${parsedItemId}.`,
          },
          {
            node: 'server',
            label: 'Servidor API (REST)',
            subtitle: 'Auth + JSON válidos',
            durationMs: serverMs,
            status: 'ok',
            detail: 'Valida esquema y solicita UPDATE en base de datos.',
          },
          {
            node: 'database',
            label: 'Base de Datos',
            subtitle: '0 filas afectadas',
            durationMs: dbMs,
            status: 'error',
            detail: `UPDATE tareas SET ... WHERE id = ${parsedItemId} -> 0 registros encontrados.`,
          },
          {
            node: 'response',
            label: 'Respuesta al Cliente',
            subtitle: '404 Not Found',
            durationMs: respMs,
            status: 'error',
            detail: `Responde 404 en ${totalMs} ms.`,
          },
        ],
        nextTasks: tasks,
        nextIdCounter,
      };
    }

    const existing = tasks[idx];
    const updatedTask: HttpTaskRecord = {
      id: existing.id,
      titulo:
        typeof parsedBody.titulo === 'string' && parsedBody.titulo.trim().length > 0
          ? parsedBody.titulo.trim()
          : existing.titulo,
      prioridad:
        parsedBody.prioridad === 'alta' ||
        parsedBody.prioridad === 'media' ||
        parsedBody.prioridad === 'baja'
          ? parsedBody.prioridad
          : existing.prioridad,
      completada:
        typeof parsedBody.completada === 'boolean'
          ? parsedBody.completada
          : existing.completada,
    };
    const nextTasks = tasks.map((t) => (t.id === parsedItemId ? updatedTask : t));

    return {
      requestId,
      method,
      path: cleanPath,
      authMode: input.authMode,
      authHeaderSent,
      status: 200,
      statusText: 'OK',
      semanticFamily: '2xx',
      totalMs,
      stoppedAt: 'response',
      reachedDatabase: true,
      responseHeaders: {
        ...baseHeaders,
        'X-Response-Time': `${totalMs}ms`,
      },
      responseBody: {
        mensaje: 'Tarea actualizada correctamente',
        tarea: updatedTask,
      },
      spanishMeaning:
        '200 OK confirma que el registro existente fue actualizado y devuelve su versión final persistida.',
      realWorldTip:
        'PUT es idempotente: enviar el mismo PUT dos veces deja el recurso exactamente en el mismo estado.',
      steps: [
        {
          node: 'client',
          label: 'Navegador / Cliente',
          subtitle: `PUT ${cleanPath}`,
          durationMs: clientMs,
          status: 'ok',
          detail: `Envía campos actualizados para tarea #${parsedItemId}.`,
        },
        {
          node: 'server',
          label: 'Servidor API (REST)',
          subtitle: 'Auth + JSON válidos',
          durationMs: serverMs,
          status: 'ok',
          detail: 'Valida tipos y delega UPDATE parametrizado a la BD.',
        },
        {
          node: 'database',
          label: 'Base de Datos',
          subtitle: `Actualizada tarea #${parsedItemId}`,
          durationMs: dbMs,
          status: 'ok',
          detail: `UPDATE tareas SET ... WHERE id = ${parsedItemId} -> 1 fila actualizada.`,
        },
        {
          node: 'response',
          label: 'Respuesta al Cliente',
          subtitle: '200 OK',
          durationMs: respMs,
          status: 'ok',
          detail: `Devuelve el recurso actualizado en ${totalMs} ms.`,
        },
      ],
      nextTasks,
      nextIdCounter,
    };
  }

  // DELETE /api/tareas/:id
  const exists = tasks.some((t) => t.id === parsedItemId);
  const totalMs = clientMs + serverMs + dbMs + respMs;
  if (!exists) {
    return {
      requestId,
      method,
      path: cleanPath,
      authMode: input.authMode,
      authHeaderSent,
      status: 404,
      statusText: 'Not Found',
      semanticFamily: '4xx',
      totalMs,
      stoppedAt: 'database',
      reachedDatabase: true,
      responseHeaders: {
        ...baseHeaders,
        'X-Response-Time': `${totalMs}ms`,
      },
      responseBody: {
        error: 'No se puede eliminar: tarea no encontrada',
        code: 'TASK_NOT_FOUND',
        detalle: `La tarea id=${parsedItemId} no existe o ya fue eliminada.`,
        requestId,
      },
      spanishMeaning:
        '404 Not Found indica que ese registro ya no existía en la base de datos al intentar borrarlo.',
      realWorldTip:
        'Al volver a hacer GET /api/tareas podrás confirmar los IDs que siguen activos.',
      steps: [
        {
          node: 'client',
          label: 'Navegador / Cliente',
          subtitle: `DELETE ${cleanPath}`,
          durationMs: clientMs,
          status: 'ok',
          detail: `Solicita eliminar la tarea #${parsedItemId}.`,
        },
        {
          node: 'server',
          label: 'Servidor API (REST)',
          subtitle: 'Auth OK · Ruta DELETE',
          durationMs: serverMs,
          status: 'ok',
          detail: 'Autorizado; ejecuta DELETE parametrizado en la BD.',
        },
        {
          node: 'database',
          label: 'Base de Datos',
          subtitle: '0 filas borradas',
          durationMs: dbMs,
          status: 'error',
          detail: `DELETE FROM tareas WHERE id = ${parsedItemId} -> 0 filas encontradas.`,
        },
        {
          node: 'response',
          label: 'Respuesta al Cliente',
          subtitle: '404 Not Found',
          durationMs: respMs,
          status: 'error',
          detail: `Devuelve 404 en ${totalMs} ms.`,
        },
      ],
      nextTasks: tasks,
      nextIdCounter,
    };
  }

  const nextTasks = tasks.filter((t) => t.id !== parsedItemId);
  return {
    requestId,
    method,
    path: cleanPath,
    authMode: input.authMode,
    authHeaderSent,
    status: 200,
    statusText: 'OK',
    semanticFamily: '2xx',
    totalMs,
    stoppedAt: 'response',
    reachedDatabase: true,
    responseHeaders: {
      ...baseHeaders,
      'X-Response-Time': `${totalMs}ms`,
    },
    responseBody: {
      eliminada: true,
      id: parsedItemId,
      mensaje: `Tarea #${parsedItemId} eliminada de la base de datos.`,
    },
    spanishMeaning:
      '200 OK (o 204 No Content en APIs sin cuerpo) confirma que el recurso fue eliminado permanentemente.',
    realWorldTip:
      'Si vuelves a consultar GET /api/tareas o GET /api/tareas/:id ahora, comprobarás que el registro ya desapareció.',
    steps: [
      {
        node: 'client',
        label: 'Navegador / Cliente',
        subtitle: `DELETE ${cleanPath}`,
        durationMs: clientMs,
        status: 'ok',
        detail: `Envía petición DELETE autenticada para tarea #${parsedItemId}.`,
      },
      {
        node: 'server',
        label: 'Servidor API (REST)',
        subtitle: 'Auth OK · Ruta DELETE',
        durationMs: serverMs,
        status: 'ok',
        detail: 'Verifica permisos y envía orden de borrado a la BD.',
      },
      {
        node: 'database',
        label: 'Base de Datos',
        subtitle: `Eliminada tarea #${parsedItemId}`,
        durationMs: dbMs,
        status: 'ok',
        detail: `DELETE FROM tareas WHERE id = ${parsedItemId} -> 1 fila eliminada.`,
      },
      {
        node: 'response',
        label: 'Respuesta al Cliente',
        subtitle: '200 OK',
        durationMs: respMs,
        status: 'ok',
        detail: `Confirma eliminación al cliente en ${totalMs} ms.`,
      },
    ],
    nextTasks,
    nextIdCounter,
  };
}
