export type NetSecTabId = 'packet' | 'appsec';

export type PacketStationId = 'dns' | 'tls' | 'firewall' | 'proxy' | 'docker';

export type PacketFailureMode = 'none' | 'dns_down' | 'firewall_port_22' | 'container_stopped';

export interface PacketInspectPair {
  label: string;
  value: string;
}

export interface PacketStationTrace {
  id: PacketStationId;
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  shortStatus: string;
  durationMs: number;
  status: 'ok' | 'error' | 'skipped';
  technicalSummary: string;
  inspectPairs: PacketInspectPair[];
  diagnosisTip: string;
}

export interface PacketJourneyResult {
  rawUrl: string;
  protocol: string;
  hostname: string;
  path: string;
  resolvedIp: string;
  targetPort: number;
  failureMode: PacketFailureMode;
  succeeded: boolean;
  failedStationId: PacketStationId | null;
  httpOutcome: string;
  totalMs: number;
  summaryMessage: string;
  stations: PacketStationTrace[];
}

export interface PacketUrlPreset {
  label: string;
  url: string;
  failureMode: PacketFailureMode;
}

export const PACKET_URL_PRESETS: PacketUrlPreset[] = [
  {
    label: 'Tienda HTTPS (Sano)',
    url: 'https://tienda.ejemplo.com/productos',
    failureMode: 'none',
  },
  {
    label: 'API Cursos HTTPS',
    url: 'https://api.korabase.example/v1/cursos',
    failureMode: 'none',
  },
  {
    label: 'Puerto 22 bloqueado',
    url: 'https://tienda.ejemplo.com:22/admin',
    failureMode: 'firewall_port_22',
  },
];

const KNOWN_DOMAINS: Record<string, { ip: string; container: string }> = {
  'tienda.ejemplo.com': { ip: '203.0.113.42', container: 'tienda-web:3000' },
  'api.korabase.example': { ip: '198.51.100.24', container: 'cursos-api:3000' },
  'app.ejemplo.org': { ip: '192.0.2.88', container: 'portal-app:3000' },
};

function parseSimulatedUrl(rawInput: string): {
  protocol: string;
  hostname: string;
  path: string;
  explicitPort: number | null;
} {
  const trimmed = rawInput.trim() || 'https://tienda.ejemplo.com/productos';
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    const portNum = parsed.port ? Number(parsed.port) : null;
    return {
      protocol: parsed.protocol.replace(':', '').toUpperCase(),
      hostname: parsed.hostname.toLowerCase() || 'tienda.ejemplo.com',
      path: `${parsed.pathname || '/'}${parsed.search || ''}`,
      explicitPort: Number.isFinite(portNum) ? portNum : null,
    };
  } catch {
    return {
      protocol: 'HTTPS',
      hostname: 'tienda.ejemplo.com',
      path: '/productos',
      explicitPort: null,
    };
  }
}

export function simulatePacketJourney(
  rawUrl: string,
  failureMode: PacketFailureMode
): PacketJourneyResult {
  const { protocol, hostname, path, explicitPort } = parseSimulatedUrl(rawUrl);
  const domainInfo = KNOWN_DOMAINS[hostname] ?? {
    ip: '203.0.113.42',
    container: 'web-app:3000',
  };
  const resolvedIp = domainInfo.ip;
  const targetPort =
    failureMode === 'firewall_port_22'
      ? 22
      : explicitPort ?? (protocol === 'HTTP' ? 80 : 443);

  const dnsMs = 18;
  const tlsMs = 32;
  const fwMs = 6;
  const proxyMs = 9;
  const dockerMs = 24;

  // Failure 1: DNS down
  if (failureMode === 'dns_down') {
    const stations: PacketStationTrace[] = [
      {
        id: 'dns',
        number: 1,
        title: 'Resolución DNS',
        shortStatus: 'NXDOMAIN / Sin respuesta',
        durationMs: 85,
        status: 'error',
        technicalSummary: `El resolvedor DNS no logró traducir "${hostname}" a una dirección IP (servidor DNS caído o registro A ausente).`,
        inspectPairs: [
          { label: 'Dominio consultado', value: hostname },
          { label: 'Resultado DNS', value: 'SERVFAIL / NXDOMAIN' },
          { label: 'IP resuelta', value: 'Ninguna (paquete detenido)' },
        ],
        diagnosisTip:
          'En producción se diagnostica con `dig +trace` o `nslookup` antes de tocar el servidor web.',
      },
      {
        id: 'tls',
        number: 2,
        title: 'Conexión TCP / TLS',
        shortStatus: 'No iniciada',
        durationMs: 0,
        status: 'skipped',
        technicalSummary: 'Sin una dirección IP de destino, el cliente no puede abrir el socket TCP.',
        inspectPairs: [{ label: 'Estado', value: 'Omitida por fallo previo en DNS' }],
        diagnosisTip: 'Si el navegador muestra ERR_NAME_NOT_RESOLVED, el problema está en DNS.',
      },
      {
        id: 'firewall',
        number: 3,
        title: 'Firewall / Puertos',
        shortStatus: 'No alcanzado',
        durationMs: 0,
        status: 'skipped',
        technicalSummary: 'Ningún paquete llegó al perímetro del servidor.',
        inspectPairs: [{ label: 'Estado', value: 'Omitida' }],
        diagnosisTip: 'Resuelve primero la traducción DNS.',
      },
      {
        id: 'proxy',
        number: 4,
        title: 'Reverse Proxy (Nginx)',
        shortStatus: 'Sin tráfico entrante',
        durationMs: 0,
        status: 'skipped',
        technicalSummary: 'Nginx nunca recibió la petición.',
        inspectPairs: [{ label: 'Estado', value: 'Omitida' }],
        diagnosisTip: 'Si los logs de acceso de Nginx están vacíos, el tráfico se perdió antes.',
      },
      {
        id: 'docker',
        number: 5,
        title: 'Contenedor Docker',
        shortStatus: 'Sin tráfico entrante',
        durationMs: 0,
        status: 'skipped',
        technicalSummary: 'La aplicación en el puerto interno 3000 sigue sana, pero nadie pudo encontrar su IP.',
        inspectPairs: [{ label: 'Contenedor', value: domainInfo.container }],
        diagnosisTip: 'Reiniciar Docker no arregla un DNS caído.',
      },
    ];

    return {
      rawUrl,
      protocol,
      hostname,
      path,
      resolvedIp: '—',
      targetPort,
      failureMode,
      succeeded: false,
      failedStationId: 'dns',
      httpOutcome: 'ERR_NAME_NOT_RESOLVED',
      totalMs: 85,
      summaryMessage: `El paquete se detuvo en la Estación 1 (DNS): no se pudo obtener la IP de ${hostname}.`,
      stations,
    };
  }

  // Failure 2: Firewall blocks port 22 (or non-80/443 port)
  const portBlocked =
    failureMode === 'firewall_port_22' || (targetPort !== 443 && targetPort !== 80);

  if (portBlocked) {
    const stations: PacketStationTrace[] = [
      {
        id: 'dns',
        number: 1,
        title: 'Resolución DNS',
        shortStatus: `IP ${resolvedIp}`,
        durationMs: dnsMs,
        status: 'ok',
        technicalSummary: `Registro A encontrado: "${hostname}" apunta correctamente a la IP pública ${resolvedIp}.`,
        inspectPairs: [
          { label: 'Dominio', value: hostname },
          { label: 'Registro A', value: resolvedIp },
          { label: 'TTL caché', value: '300 s' },
        ],
        diagnosisTip: 'DNS respondió bien: el dominio sí apunta al servidor correcto.',
      },
      {
        id: 'tls',
        number: 2,
        title: 'Conexión TCP / TLS',
        shortStatus: `Intentando puerto ${targetPort}`,
        durationMs: 14,
        status: 'ok',
        technicalSummary: `El cliente intenta abrir un paquete TCP SYN hacia ${resolvedIp}:${targetPort}.`,
        inspectPairs: [
          { label: 'Destino', value: `${resolvedIp}:${targetPort}` },
          { label: 'Protocolo', value: targetPort === 443 ? 'TCP + TLS 1.3' : 'TCP directo' },
        ],
        diagnosisTip: 'El cliente ya tiene la IP y envía el primer paquete hacia el puerto elegido.',
      },
      {
        id: 'firewall',
        number: 3,
        title: 'Firewall / Puertos',
        shortStatus: `Puerto ${targetPort} BLOQUEADO`,
        durationMs: 42,
        status: 'error',
        technicalSummary: `Regla de Firewall (UFW / Security Group) descartó el tráfico al puerto ${targetPort}. Solo están abiertos al público 443 (HTTPS) y 80 (redirección).`,
        inspectPairs: [
          { label: 'Puerto solicitado', value: `${targetPort} (DENY)` },
          { label: 'Puertos públicos', value: '443 (HTTPS) · 80 (HTTP)' },
          { label: 'Política SSH (22)', value: 'Cerrado a Internet (solo VPN/bastion)' },
        ],
        diagnosisTip:
          'Bloquear el puerto 22 a Internet es buena práctica de seguridad; para web usa el puerto 443.',
      },
      {
        id: 'proxy',
        number: 4,
        title: 'Reverse Proxy (Nginx)',
        shortStatus: 'No alcanzado',
        durationMs: 0,
        status: 'skipped',
        technicalSummary: 'El paquete fue descartado antes de llegar a Nginx.',
        inspectPairs: [{ label: 'Estado', value: 'Protegido por firewall' }],
        diagnosisTip: 'Comprueba reglas con `ufw status` o el Security Group en tu nube.',
      },
      {
        id: 'docker',
        number: 5,
        title: 'Contenedor Docker',
        shortStatus: 'Aislado y protegido',
        durationMs: 0,
        status: 'skipped',
        technicalSummary: 'La app en el puerto interno 3000 nunca recibió la conexión bloqueada.',
        inspectPairs: [{ label: 'Puerto interno', value: '127.0.0.1:3000' }],
        diagnosisTip: 'Mantén los puertos internos cerrados al exterior.',
      },
    ];

    return {
      rawUrl,
      protocol,
      hostname,
      path,
      resolvedIp,
      targetPort,
      failureMode,
      succeeded: false,
      failedStationId: 'firewall',
      httpOutcome: `CONNECTION_REFUSED / DROP (Puerto ${targetPort})`,
      totalMs: dnsMs + 14 + 42,
      summaryMessage: `El paquete se detuvo en la Estación 3 (Firewall): el puerto ${targetPort} está bloqueado por seguridad.`,
      stations,
    };
  }

  // Failure 3: Docker container stopped -> Nginx returns 502 Bad Gateway
  if (failureMode === 'container_stopped') {
    const totalMs = dnsMs + tlsMs + fwMs + proxyMs + 35;
    const stations: PacketStationTrace[] = [
      {
        id: 'dns',
        number: 1,
        title: 'Resolución DNS',
        shortStatus: `IP ${resolvedIp}`,
        durationMs: dnsMs,
        status: 'ok',
        technicalSummary: `DNS resolvió "${hostname}" a ${resolvedIp} sin errores.`,
        inspectPairs: [
          { label: 'Dominio', value: hostname },
          { label: 'IP pública', value: resolvedIp },
        ],
        diagnosisTip: 'DNS está operativo.',
      },
      {
        id: 'tls',
        number: 2,
        title: 'Conexión TCP / TLS',
        shortStatus: 'TLS 1.3 · Candado OK',
        durationMs: tlsMs,
        status: 'ok',
        technicalSummary:
          'Handshake TCP + TLS 1.3 completado: certificado válido emitido para el dominio y canal cifrado establecido.',
        inspectPairs: [
          { label: 'Cifrado', value: 'TLS 1.3 (HTTPS)' },
          { label: 'Certificado', value: `Válido para ${hostname}` },
        ],
        diagnosisTip: 'El candado HTTPS funcionó porque el certificado vive en el Reverse Proxy.',
      },
      {
        id: 'firewall',
        number: 3,
        title: 'Firewall / Puertos',
        shortStatus: `Puerto ${targetPort} PERMITIDO`,
        durationMs: fwMs,
        status: 'ok',
        technicalSummary: `El firewall permitió tráfico entrante al puerto ${targetPort} (HTTPS) y mantiene cerrado el puerto 22.`,
        inspectPairs: [
          { label: 'Puerto entrante', value: `${targetPort} (ALLOW)` },
          { label: 'Puerto 22 (SSH)', value: 'BLOQUEADO a público' },
        ],
        diagnosisTip: 'La red perimetral dejó pasar la petición correctamente.',
      },
      {
        id: 'proxy',
        number: 4,
        title: 'Reverse Proxy (Nginx)',
        shortStatus: 'Reenvía a :3000 → 502',
        durationMs: proxyMs,
        status: 'ok',
        technicalSummary: `Nginx recibió GET ${path} cifrado en :${targetPort} e intentó reenviarlo por la red interna a http://${domainInfo.container}.`,
        inspectPairs: [
          { label: 'Entrada externa', value: `:${targetPort} (${protocol})` },
          { label: 'Upstream interno', value: `http://${domainInfo.container}` },
        ],
        diagnosisTip:
          'Un 502 Bad Gateway casi siempre significa: Nginx está vivo, pero tu app/contenedor detrás se cayó.',
      },
      {
        id: 'docker',
        number: 5,
        title: 'Contenedor Docker',
        shortStatus: 'APAGADO · 502 Bad Gateway',
        durationMs: 35,
        status: 'error',
        technicalSummary: `El contenedor ${domainInfo.container} está detenido (Exited 137). Nginx no obtuvo respuesta del puerto interno 3000 y devolvió 502 Bad Gateway al navegador.`,
        inspectPairs: [
          { label: 'Contenedor', value: domainInfo.container },
          { label: 'Estado Docker', value: 'Exited (apagado)' },
          { label: 'Respuesta HTTP', value: '502 Bad Gateway' },
        ],
        diagnosisTip:
          'Diagnóstico real: ejecuta `docker ps -a` y `docker logs --tail 50` para ver por qué murió el proceso.',
      },
    ];

    return {
      rawUrl,
      protocol,
      hostname,
      path,
      resolvedIp,
      targetPort,
      failureMode,
      succeeded: false,
      failedStationId: 'docker',
      httpOutcome: '502 Bad Gateway (Contenedor apagado)',
      totalMs,
      summaryMessage:
        'DNS, TLS, Firewall y Nginx funcionaron bien, pero el paquete falló en la Estación 5 porque el contenedor Docker está apagado (502 Bad Gateway).',
      stations,
    };
  }

  // Healthy end-to-end journey
  const totalMs = dnsMs + tlsMs + fwMs + proxyMs + dockerMs;
  const stations: PacketStationTrace[] = [
    {
      id: 'dns',
      number: 1,
      title: 'Resolución DNS',
      shortStatus: `IP ${resolvedIp}`,
      durationMs: dnsMs,
      status: 'ok',
      technicalSummary: `El navegador consultó el DNS y tradujo el nombre humano "${hostname}" a la dirección IP ${resolvedIp}.`,
      inspectPairs: [
        { label: 'Dominio', value: hostname },
        { label: 'Registro A', value: resolvedIp },
        { label: 'TTL', value: '300 s' },
      ],
      diagnosisTip: 'Sin DNS tendrías que memorizar IPs como 203.0.113.42 para abrir cada sitio.',
    },
    {
      id: 'tls',
      number: 2,
      title: 'Conexión TCP / TLS',
      shortStatus: 'TLS 1.3 · Candado OK',
      durationMs: tlsMs,
      status: 'ok',
      technicalSummary:
        'Se completó el saludo de 3 pasos (TCP SYN/SYN-ACK/ACK) y el handshake TLS 1.3 verificando el certificado del servidor. Todo el tráfico viaja cifrado.',
      inspectPairs: [
        { label: 'Protocolo', value: 'TCP + TLS 1.3 (HTTPS)' },
        { label: 'Certificado', value: `Verificado (${hostname})` },
        { label: 'Cifrado', value: 'Activo (candado seguro)' },
      ],
      diagnosisTip: 'TLS protege contraseñas, cookies y tokens contra espionaje en redes Wi-Fi públicas.',
    },
    {
      id: 'firewall',
      number: 3,
      title: 'Firewall / Puertos',
      shortStatus: `Puerto ${targetPort} PERMITIDO`,
      durationMs: fwMs,
      status: 'ok',
      technicalSummary: `El firewall inspeccionó el puerto destino (${targetPort}) y permitió el acceso. Puertos administrativos como el 22 (SSH) permanecen bloqueados al público.`,
      inspectPairs: [
        { label: 'Puerto abierto', value: `${targetPort} (ALLOW)` },
        { label: 'Puerto 22 (SSH)', value: 'BLOQUEADO a Internet' },
        { label: 'Puerto 3000 (App)', value: 'Solo red interna' },
      ],
      diagnosisTip: 'Exponer solo el puerto 443 reduce drásticamente la superficie de ataque.',
    },
    {
      id: 'proxy',
      number: 4,
      title: 'Reverse Proxy (Nginx)',
      shortStatus: 'Redirige → :3000 interno',
      durationMs: proxyMs,
      status: 'ok',
      technicalSummary: `Nginx recibió GET ${path} en el puerto externo ${targetPort}, descifró TLS y lo redirigió de forma interna hacia el contenedor en el puerto 3000.`,
      inspectPairs: [
        { label: 'Entrada pública', value: `:${targetPort} (HTTPS)` },
        { label: 'Ruta solicitada', value: path },
        { label: 'proxy_pass', value: `http://${domainInfo.container}` },
      ],
      diagnosisTip:
        'El reverse proxy centraliza certificados TLS, compresión, límites de tráfico y balanceo.',
    },
    {
      id: 'docker',
      number: 5,
      title: 'Contenedor Docker',
      shortStatus: 'Puerto 3000 · 200 OK',
      durationMs: dockerMs,
      status: 'ok',
      technicalSummary: `La aplicación aislada dentro del contenedor ${domainInfo.container} procesó ${path} sin exponer el sistema anfitrión y devolvió 200 OK a través de Nginx.`,
      inspectPairs: [
        { label: 'Contenedor', value: domainInfo.container },
        { label: 'Aislamiento', value: 'Namespaces + red privada bridge' },
        { label: 'Respuesta', value: '200 OK (HTML/JSON entregado)' },
      ],
      diagnosisTip:
        'El contenedor escucha en :3000 solo dentro de la red privada Docker; el host sigue aislado.',
    },
  ];

  return {
    rawUrl,
    protocol,
    hostname,
    path,
    resolvedIp,
    targetPort,
    failureMode,
    succeeded: true,
    failedStationId: null,
    httpOutcome: '200 OK · Respuesta entregada',
    totalMs,
    summaryMessage: `¡Recorrido completo en ${totalMs} ms! El paquete atravesó las 5 estaciones desde DNS hasta el contenedor Docker en puerto interno 3000.`,
    stations,
  };
}

// ============================================================================
// TAB 2: CAJA DE SEGURIDAD APPSEC (100% SIMULATED & SAFE IN CLIENT)
// ============================================================================

export type AppSecChallengeId = 'sqli' | 'xss' | 'secrets';

export const APPSEC_STORAGE_KEY = 'korabase_appsec_challenges_v1';

export interface AppSecPatchOption {
  id: string;
  label: string;
  code: string;
  isCorrect: boolean;
  feedback: string;
}

export const SQLI_PATCH_OPTIONS: AppSecPatchOption[] = [
  {
    id: 'sqli-wrong-strip',
    label: 'Quitar espacios con .replace(" ", "")',
    code: 'const clean = email.replaceAll(" ", "");\nconst sql = `SELECT * FROM usuarios WHERE email = \'${clean}\'`;',
    isCorrect: false,
    feedback:
      'Insuficiente: un atacante puede inyectar SQL sin usar espacios (por ejemplo con comentarios `/**/` o paréntesis). Nunca concatenes texto en SQL.',
  },
  {
    id: 'sqli-correct-prepared',
    label: 'Consulta parametrizada (Prepared Statement)',
    code: "const sql = 'SELECT id, email FROM usuarios WHERE email = $1 AND password_hash = $2';\nconst rows = await db.query(sql, [email, passwordHash]);",
    isCorrect: true,
    feedback:
      '¡Correcto! Con marcadores de parámetro (`$1`, `$2` o `?`), la base de datos trata la entrada estrictamente como dato literal, jamás como código SQL.',
  },
  {
    id: 'sqli-wrong-maxlength',
    label: 'Limitar el <input> a 30 caracteres en HTML',
    code: '<input name="email" maxLength={30} />',
    isCorrect: false,
    feedback:
      'Insuficiente: `' + "' OR '1'='1" + '` mide solo 11 caracteres y cualquiera puede saltar el HTML enviando una petición directa con curl o Postman.',
  },
];

export const XSS_PATCH_OPTIONS: AppSecPatchOption[] = [
  {
    id: 'xss-wrong-replace-alert',
    label: 'Borrar la palabra "alert" con .replace()',
    code: 'container.innerHTML = comment.replace("alert", "");',
    isCorrect: false,
    feedback:
      'Insuficiente: existen decenas de formas de ejecutar código sin usar `alert` (como `fetch`, `document.cookie` o `ALERT` en mayúsculas).',
  },
  {
    id: 'xss-correct-escape',
    label: 'Escapar salida / renderizar como texto plano seguro',
    code: '// En React: renderizar como texto (escapado automático)\n<p className="comment-text">{comentario}</p>\n// En DOM nativo: node.textContent = comentario; (NUNCA innerHTML)',
    isCorrect: true,
    feedback:
      '¡Correcto! Al escapar `<`, `>`, `&` y comillas (o usar `{texto}` / `textContent`), el navegador muestra `<script>` como texto visible inofensivo sin ejecutarlo.',
  },
  {
    id: 'xss-wrong-css',
    label: 'Ocultar etiquetas script con CSS display: none',
    code: 'script { display: none; }',
    isCorrect: false,
    feedback:
      'Incorrecto: CSS solo cambia la apariencia visual; los scripts inyectados en el DOM se ejecutan igual aunque estén ocultos.',
  },
];

export function detectSimulatedSqlInjection(input: string): boolean {
  return /('|--|;|\/\*|\bor\b\s+['"]?\d+['"]?\s*=\s*['"]?\d+|\bunion\b\s+\bselect\b)/i.test(
    input
  );
}

export function detectSimulatedXssPayload(input: string): boolean {
  return /<\s*script\b|<\s*img\b[^>]*on\w+\s*=|javascript:|on(?:error|load|click)\s*=/i.test(
    input
  );
}

export function escapeHtmlPreview(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export interface NetSecInitialConfig {
  tab: NetSecTabId;
  failureMode: PacketFailureMode;
  presetUrl: string;
  appSecChallenge: AppSecChallengeId;
}

export function resolveNetSecPreset(preset?: string): NetSecInitialConfig {
  switch (preset) {
    case 'packet-dns':
      return {
        tab: 'packet',
        failureMode: 'none',
        presetUrl: 'https://tienda.ejemplo.com/productos',
        appSecChallenge: 'sqli',
      };
    case 'packet-firewall':
      return {
        tab: 'packet',
        failureMode: 'firewall_port_22',
        presetUrl: 'https://tienda.ejemplo.com:22/admin',
        appSecChallenge: 'sqli',
      };
    case 'packet-https':
      return {
        tab: 'packet',
        failureMode: 'none',
        presetUrl: 'https://api.korabase.example/v1/cursos',
        appSecChallenge: 'sqli',
      };
    case 'packet-proxy':
    case 'packet-docker':
      return {
        tab: 'packet',
        failureMode: 'none',
        presetUrl: 'https://tienda.ejemplo.com/productos',
        appSecChallenge: 'sqli',
      };
    case 'appsec-sqli':
      return {
        tab: 'appsec',
        failureMode: 'none',
        presetUrl: 'https://tienda.ejemplo.com/productos',
        appSecChallenge: 'sqli',
      };
    case 'appsec-xss':
      return {
        tab: 'appsec',
        failureMode: 'none',
        presetUrl: 'https://tienda.ejemplo.com/productos',
        appSecChallenge: 'xss',
      };
    case 'appsec-secrets':
      return {
        tab: 'appsec',
        failureMode: 'none',
        presetUrl: 'https://tienda.ejemplo.com/productos',
        appSecChallenge: 'secrets',
      };
    default:
      return {
        tab: 'packet',
        failureMode: 'none',
        presetUrl: 'https://tienda.ejemplo.com/productos',
        appSecChallenge: 'sqli',
      };
  }
}
