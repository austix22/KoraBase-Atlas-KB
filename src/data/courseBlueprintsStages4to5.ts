import { CourseBlueprint } from '../types/atlas';

/**
 * Programas completos de curso (Etapas 4 y 5) — Contenido original de KoraBase Atlas.
 * Carga horaria realista de nivel avanzado y producción (16 h – 60 h por módulo),
 * guías semanales, proyectos prácticos y referencias abiertas públicas.
 */
export const COURSE_BLUEPRINTS_STAGES_4_TO_5: Record<string, CourseBlueprint> = {
  'etapa-4-ciencia-datos': {
    moduleId: 'etapa-4-ciencia-datos',
    estimatedHours: 36,
    recommendedWeeks: '3–4 semanas',
    hoursBreakdown: { theory: 10, guidedPractice: 12, projectsAndLabs: 14 },
    prerequisites: [
      'Dominar SQL intermedio (JOINs y GROUP BY del Módulo 1.3).',
      'Programación en Python básica (Módulo 1.2).',
    ],
    learningOutcomes: [
      'Auditar y limpiar conjuntos de datos reales (nulos, duplicados, outliers y fechas inconsistentes) antes de analizarlos.',
      'Aplicar estadística descriptiva con criterio crítico (mediana vs media, percentiles, dispersión y sesgos).',
      'Escribir SQL analítico avanzado con CTEs (`WITH`), `CASE WHEN`, pivotes y funciones de ventana (`OVER`, `PARTITION BY`, `RANK`, promedios móviles).',
      'Diseñar visualizaciones honestas que comuniquen decisiones reales sin distorsionar escalas.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Los datos en el mundo real casi nunca llegan limpios ni ordenados. Un ingeniero capaz de limpiar datasets, escribir CTEs y funciones de ventana en SQL y detectar medias engañosas ahorra decisiones de negocio erróneas.',
      commonPitfalls: [
        'Reportar el promedio (media) de salarios o tiempos de respuesta cuando unos pocos valores extremos distorsionan el resultado (usar mediana y p95).',
        'Sacar conclusiones con muestras diminutas o confundir correlación temporal con causalidad.',
        'Recortar el eje Y en gráficos de barras exagerando diferencias mínimas.',
      ],
      industryStandard:
        'Transformaciones reproducibles en SQL con CTEs legibles, verificación de calidad de datos automatizada (conteo de nulos/duplicados) y reportes basados en percentiles y cohortes.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Limpieza de datos y estadística descriptiva sin engaños',
        hoursTarget: 10,
        objectives: [
          'Identificar valores faltantes, duplicados silenciosos y anomalías de formato.',
          'Comparar media, mediana, desviación estándar y percentiles p50/p90/p99 sobre datos sesgados.',
        ],
        practiceDeliverable: 'Script reproducible de auditoría y limpieza de un dataset de pedidos con reporte de calidad.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'SQL analítico: CTEs, CASE WHEN y cohortes',
        hoursTarget: 12,
        objectives: [
          'Encadenar transformaciones complejas con CTEs legibles en lugar de subconsultas ilegibles.',
          'Construir análisis de retención por cohorte mensual y embudos de conversión (funnels).',
        ],
        practiceDeliverable: 'Paquete de consultas CTE para embudo de registro → compra → recompra.',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'Funciones de ventana (Window Functions) y storytelling visual',
        hoursTarget: 14,
        objectives: [
          'Dominar `ROW_NUMBER()`, `RANK()`, `LAG()`, `LEAD()` y sumas/promedios móviles con `ROWS BETWEEN`.',
          'Crear un reporte ejecutivo claro eligiendo el tipo de gráfica correcto para cada pregunta.',
        ],
        practiceDeliverable: 'Informe analítico completo de negocio con SQL avanzado y recomendaciones accionables.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-4-1-1',
        level: 'Práctica guiada',
        estimatedHours: '4 h',
        title: 'Auditoría de calidad de datos y reporte de latencias por percentil',
        scenario:
          'Analiza un registro de 50,000 tiempos de respuesta de una API donde el 2% de las peticiones fallan o tardan 15 segundos.',
        requirements: [
          'Detectar y cuantificar registros nulos, negativos y duplicados.',
          'Calcular media, mediana (p50), p95 y p99 por endpoint demostrando por qué la media oculta el problema.',
          'Segmentar tiempos por hora del día para ubicar la ventana de saturación.',
        ],
        edgeCases: [
          'Endpoints con menos de 10 muestras (marcar muestra insuficiente).',
          'Tiempos en segundos mezclados con milisegundos.',
        ],
        evaluationRubric: [
          'Documenta cada regla de limpieza aplicada y cuántas filas afectó.',
          'Justifica con números por qué p95 es mejor SLA que el promedio.',
        ],
      },
      {
        id: 'p-4-1-2',
        level: 'Problema intermedio',
        estimatedHours: '5 h',
        title: 'Ranking de productos y variación mes a mes con Window Functions',
        scenario:
          'Con una tabla de ventas mensuales, genera un tablero SQL que muestre crecimiento porcentual respecto al mes anterior y el top 3 por categoría.',
        requirements: [
          'Usar `LAG()` para comparar cada mes contra el mes previo y calcular variación %.',
          'Usar `DENSE_RANK() OVER (PARTITION BY categoria ORDER BY ingresos DESC)` para obtener el Top 3.',
          'Calcular un promedio móvil de 3 meses para suavizar estacionalidad.',
        ],
        edgeCases: [
          'Primer mes de cada serie donde `LAG()` devuelve NULL.',
          'Mes previo con ingresos en 0 (evitar división por cero usando `NULLIF`).',
        ],
        evaluationRubric: [
          'Usa `NULLIF` y CTEs limpios con nombres descriptivos.',
          'Maneja empates de forma explícita eligiendo `RANK` vs `DENSE_RANK`.',
        ],
      },
      {
        id: 'p-4-1-3',
        level: 'Proyecto integrador',
        estimatedHours: '6 h',
        title: 'Análisis completo de retención y abandono (Churn) por cohortes',
        scenario:
          'Una plataforma SaaS nota que los ingresos se estancan aunque siguen llegando usuarios nuevos. Descubre en qué mes y segmento ocurre el abandono.',
        requirements: [
          'Construir tabla de cohortes mensuales en SQL puro usando CTEs.',
          'Segmentar retención por canal de adquisición y plan contratado.',
          'Entregar un informe ejecutivo de 1 página con 3 hallazgos respaldados por datos y 2 hipótesis accionables.',
        ],
        edgeCases: [
          'Usuarios que cancelan y reactivan meses después.',
          'Cohorte más reciente aún incompleta (no comparar mes parcial contra meses completos).',
        ],
        evaluationRubric: [
          'Todas las métricas son reproducibles corriendo un único script SQL.',
          'Distingue claramente entre hallazgos observados e hipótesis causales.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'PostgreSQL Official Docs — Window Functions & CTEs (WITH)',
        author: 'PostgreSQL Global Development Group',
        license: 'PostgreSQL License',
        type: 'Documentación oficial',
        url: 'https://www.postgresql.org/docs/current/tutorial-window.html',
        note: 'Documentación oficial impecable para dominar OVER(), PARTITION BY, frames y CTEs.',
      },
      {
        title: 'OpenStax — Introductory Statistics (2nd Edition)',
        author: 'Rice University / OpenStax',
        license: 'CC BY 4.0',
        type: 'Libro abierto',
        url: 'https://openstax.org/details/books/introductory-statistics-2e',
        note: 'Fundamentos rigurosos y abiertos de estadística descriptiva, distribuciones y sesgos.',
      },
      {
        title: 'Python Data Science Handbook (Free Online Edition)',
        author: 'Jake VanderPlas',
        license: 'CC BY-NC-ND',
        type: 'Libro abierto',
        url: 'https://jakevdp.github.io/PythonDataScienceHandbook/',
        note: 'Guía abierta de referencia para limpieza, análisis exploratorio y visualización con Python.',
      },
    ],
  },

  'etapa-4-redes': {
    moduleId: 'etapa-4-redes',
    estimatedHours: 30,
    recommendedWeeks: '3 semanas',
    hoursBreakdown: { theory: 10, guidedPractice: 10, projectsAndLabs: 10 },
    prerequisites: [
      'Manejar la terminal básica (Módulo 2.4) y conceptos HTTP de Backend (Módulo 3.4).',
    ],
    learningOutcomes: [
      'Rastrear el viaje completo de una petición desde que escribes una URL hasta que responde el servidor (DNS → TCP → TLS → HTTP).',
      'Comprender direcciones IP, subredes básicas, NAT, puertos, sockets y diferencia real entre TCP y UDP.',
      'Entender HTTPS/TLS (certificados, cifrado asimétrico/simétrico) y configurar CORS sin abrir vulnerabilidades.',
      'Diagnosticar fallos de conectividad y latencia reales usando `ping`, `dig`/`nslookup`, `traceroute`, `ss`/`netstat` y `curl -v`.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Cuando una app falla con "CORS blocked", "Connection refused", "DNS_PROBE_FINISHED_NXDOMAIN" o "502 Bad Gateway", entender las capas de red te permite diagnosticar la causa exacta en 2 minutos en vez de copiar soluciones al azar.',
      commonPitfalls: [
        'Poner `Access-Control-Allow-Origin: *` junto con credenciales o sin entender qué protege CORS.',
        'Confundir un puerto cerrado por firewall con un proceso que solo escucha en `127.0.0.1` en vez de `0.0.0.0`.',
        'Ignorar timeouts en llamadas de red salientes, dejando hilos bloqueados indefinidamente.',
      ],
      industryStandard:
        'Todo tráfico externo usa HTTPS/TLS 1.2+, CORS restringido a orígenes explícitos, timeouts configurados en clientes HTTP y diagnóstico metódico capa por capa (DNS → ruta → puerto → TLS → HTTP).',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'IP, LAN/WAN, DNS, puertos y TCP vs UDP',
        hoursTarget: 10,
        objectives: [
          'Comprender IPs públicas vs privadas (RFC 1918), localhost, puertos conocidos y sockets.',
          'Rastrear resoluciones DNS (registros A, AAAA, CNAME, MX, TXT y TTL).',
          'Comparar entrega garantizada (TCP) frente a baja latencia (UDP).',
        ],
        practiceDeliverable: 'Mapa trazado con comandos reales (`dig`, `traceroute`) del recorrido hacia 3 dominios públicos.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'HTTPS/TLS, certificados y CORS explicado de verdad',
        hoursTarget: 10,
        objectives: [
          'Entender cómo funciona el handshake TLS, cadenas de confianza y expiración de certificados.',
          'Comprender el modelo de mismo origen (Same-Origin Policy), preflight `OPTIONS` y cabeceras CORS.',
        ],
        practiceDeliverable: 'Guía práctica de depuración CORS y verificación de certificados con `curl -v` y `openssl`.',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'Diagnóstico metódico de incidentes de red',
        hoursTarget: 10,
        objectives: [
          'Diferenciar errores DNS, timeouts de firewall, 502 Bad Gateway y 504 Gateway Timeout.',
          'Aplicar un árbol de diagnóstico reproducible ante cualquier fallo de conectividad.',
        ],
        practiceDeliverable: 'Manual de diagnóstico paso a paso resolviendo 6 escenarios reales de caída de red.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-4-2-1',
        level: 'Práctica guiada',
        estimatedHours: '3 h',
        title: 'Autopsia completa de una petición HTTPS con `curl -v` y `dig`',
        scenario:
          'Documenta cada fase real al consultar un endpoint HTTPS público desde tu terminal.',
        requirements: [
          'Capturar resolución DNS, handshake TLS (versión y emisor del certificado), cabeceras de petición y respuesta.',
          'Medir tiempos separados: DNS lookup, TCP connect, TLS handshake y TTFB (Time To First Byte).',
          'Explicar cada línea clave con tus propias palabras.',
        ],
        edgeCases: [
          'Sitio con redirección 301/302 (`curl -L` vs sin `-L`).',
          'Diferencia entre conexión HTTP/1.1 y HTTP/2.',
        ],
        evaluationRubric: [
          'Identifica correctamente IP resuelta, versión TLS y código HTTP.',
          'Distingue latencia de red de tiempo de procesamiento del servidor.',
        ],
      },
      {
        id: 'p-4-2-2',
        level: 'Problema intermedio',
        estimatedHours: '3.5 h',
        title: 'Resolución de 4 fallos reales de CORS y Cookies entre Frontend y API',
        scenario:
          'El frontend corre en `app.midominio.com` y llama a `api.midominio.com` con cabecera `Authorization` y cookies de sesión, pero el navegador bloquea la petición.',
        requirements: [
          'Explicar por qué se dispara una petición preflight `OPTIONS` y qué 4 cabeceras debe devolver el servidor.',
          'Configurar lista blanca de orígenes permitidos por entorno (dev vs prod) sin usar `*` con credenciales.',
          'Probar el comportamiento real con `curl -X OPTIONS` simulando un navegador.',
        ],
        edgeCases: [
          'Petición desde origen no autorizado (debe rechazarse sin filtrar datos).',
          'Cabecera personalizada `X-Request-Id` no declarada en `Access-Control-Allow-Headers`.',
        ],
        evaluationRubric: [
          'Nunca recomienda desactivar seguridad del navegador ni usar `*` con cookies.',
          'Explica claramente por qué `curl` sí funciona aunque el navegador bloquee CORS.',
        ],
      },
      {
        id: 'p-4-2-3',
        level: 'Proyecto integrador',
        estimatedHours: '4 h',
        title: 'Runbook de diagnóstico de incidentes de red (de 0 a causa raíz)',
        scenario:
          'Un cliente reporta "la app no carga". Construye el protocolo de diagnóstico desde la capa física/DNS hasta el código de aplicación.',
        requirements: [
          'Cubrir 6 fallos tipo: dominio mal configurado, puerto bloqueado, servicio caído en localhost, certificado vencido, 502 en proxy inverso y 504 por consulta lenta.',
          'Indicar para cada fallo: síntoma exacto, comando de verificación, salida esperada y solución concreta.',
        ],
        edgeCases: [
          'Servicio funcionando dentro del servidor (`localhost`) pero inaccesible desde fuera.',
        ],
        evaluationRubric: [
          'Sigue orden lógico de capas para aislar la causa raíz sin adivinar.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Computer Networks: A Systems Approach',
        author: 'Larry L. Peterson & Bruce S. Davie',
        license: 'CC BY 4.0',
        type: 'Libro abierto',
        url: 'https://book.systemsapproach.org/',
        note: 'Libro clásico universitario disponible bajo CC BY 4.0 sobre protocolos TCP/IP, enrutamiento y congestión.',
      },
      {
        title: 'High Performance Browser Networking',
        author: 'Ilya Grigorik',
        license: 'Edición web gratuita oficial',
        type: 'Libro abierto',
        url: 'https://hpbn.co/',
        note: 'Explicación extraordinaria sobre TCP, TLS, HTTP/2 y optimización real de redes web.',
      },
      {
        title: 'MDN Web Docs — CORS & Web Security',
        author: 'Mozilla Contributors',
        license: 'CC BY-SA 2.5',
        type: 'Documentación oficial',
        url: 'https://developer.mozilla.org/es/docs/Web/HTTP/CORS',
        note: 'Referencia abierta exacta sobre políticas de origen, preflight y cabeceras HTTP.',
      },
    ],
  },

  'etapa-4-sistemas-docker': {
    moduleId: 'etapa-4-sistemas-docker',
    estimatedHours: 40,
    recommendedWeeks: '4 semanas',
    hoursBreakdown: { theory: 11, guidedPractice: 13, projectsAndLabs: 16 },
    prerequisites: [
      'Conocer terminal básica (Módulo 2.4), Backend (Módulo 3.4) y Redes (Módulo 4.2).',
    ],
    learningOutcomes: [
      'Comprender cómo el sistema operativo gestiona procesos, memoria RAM, señales, usuarios y permisos de archivo.',
      'Administrar servidores Linux desde la terminal (procesos, servicios `systemd`, logs, SSH y variables de entorno).',
      'Empaquetar aplicaciones en contenedores Docker reproducibles usando Dockerfiles multi-stage optimizados y usuarios no-root.',
      'Orquestar stacks completos (App + Base de Datos + Caché + Proxy Inverso Nginx) con Docker Compose y volúmenes persistentes.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'El clásico "en mi máquina sí funciona" desaparece cuando entiendes el sistema operativo y empaquetas tu software en contenedores reproducibles detrás de un proxy inverso limpio. Esto convierte tu código en un servicio operable.',
      commonPitfalls: [
        'Ejecutar contenedores Docker como `root` o copiar `.env` y `node_modules` dentro de la imagen por falta de `.dockerignore`.',
        'Guardar archivos o bases de datos dentro del sistema de archivos efímero del contenedor sin montar un volumen persistente.',
        'Romper la caché de capas del Dockerfile copiando todo el código antes de instalar dependencias.',
      ],
      industryStandard:
        'Dockerfiles multi-stage ligeros (Alpine/Slim), `.dockerignore` estricto, usuario sin privilegios, healthchecks explícitos y Nginx/Caddy como proxy inverso con TLS.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Fundamentos de SO: procesos, memoria, permisos y shell Linux',
        hoursTarget: 10,
        objectives: [
          'Inspeccionar CPU, memoria, puertos abiertos y procesos activos (`ps`, `top`/`htop`, `free`, `ss`).',
          'Dominar usuarios, grupos y permisos (`chmod`, `chown`) y manejo de señales (`SIGTERM` vs `SIGKILL`).',
        ],
        practiceDeliverable: 'Script de diagnóstico de salud de servidor Linux y guía de permisos seguros.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Docker desde cero: imágenes, capas, contenedores y volúmenes',
        hoursTarget: 10,
        objectives: [
          'Distinguir imagen vs contenedor, capas inmutables y persistencia mediante volúmenes nombrados.',
          'Escribir Dockerfiles multi-stage aprovechando la caché de capas y `.dockerignore`.',
        ],
        practiceDeliverable: 'Imagen Docker multi-stage optimizada (<150 MB) ejecutando una API como usuario no-root.',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'Docker Compose, redes internas y persistencia real',
        hoursTarget: 10,
        objectives: [
          'Conectar múltiples servicios por nombre DNS interno dentro de redes aisladas de Docker.',
          'Configurar `healthcheck`, `depends_on` con condición saludable y variables de entorno externas.',
        ],
        practiceDeliverable: 'Stack reproducible `docker-compose.yml` con Frontend + Backend + PostgreSQL + Redis.',
      },
      {
        weekLabel: 'Semana 4',
        focusTitle: 'Proxy inverso (Nginx/Caddy) y despliegue reproducible',
        hoursTarget: 10,
        objectives: [
          'Configurar un proxy inverso que enrute `/api` al backend, sirva estáticos y aplique compresión y cabeceras.',
          'Simular reinicios, persistencia de volumen y actualización de versión sin pérdida de datos.',
        ],
        practiceDeliverable: 'Infraestructura completa en contenedores con proxy inverso y guía de operación.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-4-3-1',
        level: 'Práctica guiada',
        estimatedHours: '4 h',
        title: 'Optimización de Dockerfile multi-stage (de 950 MB a <120 MB)',
        scenario:
          'Recibes un Dockerfile ingenuo que tarda 4 minutos en reconstruir ante cada cambio mínimo, pesa casi 1 GB y corre como `root`.',
        requirements: [
          'Crear `.dockerignore` excluyendo `.git`, `node_modules`, `dist` y `.env`.',
          'Reordenar la copia de `package.json`/`requirements.txt` antes del código fuente para reutilizar caché.',
          'Dividir en etapa `builder` y etapa `runtime` ejecutando con usuario sin privilegios y `HEALTHCHECK`.',
        ],
        edgeCases: [
          'Dependencias nativas que requieren compilación en `builder` pero no en `runtime`.',
        ],
        evaluationRubric: [
          'La reconstrucción tras cambiar una línea de código tarda segundos.',
          'El proceso corre con UID no-root y la imagen no contiene secretos.',
        ],
      },
      {
        id: 'p-4-3-2',
        level: 'Problema intermedio',
        estimatedHours: '5 h',
        title: 'Stack multi-servicio con Docker Compose y prueba de persistencia',
        scenario:
          'Levanta una API conectada a PostgreSQL y Redis donde la base de datos NO queda expuesta al exterior innecesariamente.',
        requirements: [
          'Definir red interna privada, volumen persistente para PostgreSQL y healthchecks reales.',
          'Verificar que al destruir y recrear los contenedores (`docker compose down && up`) los datos permanecen intactos.',
          'Externalizar toda configuración sensible en `.env.example`.',
        ],
        edgeCases: [
          'La API arranca 2 segundos antes de que PostgreSQL acepte conexiones (resolver con `condition: service_healthy`).',
        ],
        evaluationRubric: [
          'Un único comando `docker compose up --build` levanta todo el entorno sin pasos manuales.',
        ],
      },
      {
        id: 'p-4-3-3',
        level: 'Proyecto integrador',
        estimatedHours: '7 h',
        title: 'Arquitectura completa detrás de Proxy Inverso Nginx',
        scenario:
          'Configura Nginx como punto de entrada único en el puerto 80/443 sirviendo el frontend estático y redirigiendo `/api/*` al servicio backend en red interna.',
        requirements: [
          'Escribir `nginx.conf` con `proxy_pass`, cabeceras `X-Forwarded-For` / `X-Real-IP`, compresión gzip y límites de tamaño de body.',
          'Ocultar el puerto interno del backend del host público (solo accesible desde Nginx).',
          'Documentar cómo leer logs de acceso y error y cómo recargar configuración sin cortar conexiones.',
        ],
        edgeCases: [
          'Rutas de SPA (ej. `/ruta/modulo-1`) al recargar página (manejar con `try_files $uri /index.html`).',
        ],
        evaluationRubric: [
          'Frontend y API comparten el mismo origen sin conflictos de CORS.',
          'Configuración limpia, comentada y verificable localmente.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Operating Systems: Three Easy Pieces (OSTEP)',
        author: 'Remzi & Andrea Arpaci-Dusseau (UW-Madison)',
        license: 'Edición PDF gratuita oficial',
        type: 'Libro abierto',
        url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/',
        note: 'El mejor libro universitario abierto del mundo sobre procesos, memoria virtual, concurrencia y sistemas de archivos.',
      },
      {
        title: 'Docker Curriculum — Hands-on Guide',
        author: 'Prakhar Srivastav',
        license: 'MIT License',
        type: 'Guía técnica',
        url: 'https://docker-curriculum.com/',
        note: 'Guía abierta muy práctica sobre contenedores, Dockerfiles y despliegue multi-contenedor.',
      },
      {
        title: 'Official Docker Documentation',
        author: 'Docker Inc. / Open Source Docs',
        license: 'Apache 2.0',
        type: 'Documentación oficial',
        url: 'https://docs.docker.com/get-started/',
        note: 'Guía oficial sobre multi-stage builds, redes, volúmenes y Docker Compose.',
      },
    ],
  },

  'etapa-4-cloud-seguridad': {
    moduleId: 'etapa-4-cloud-seguridad',
    estimatedHours: 32,
    recommendedWeeks: '3 semanas',
    hoursBreakdown: { theory: 10, guidedPractice: 11, projectsAndLabs: 11 },
    prerequisites: [
      'Conocer desarrollo Web (Módulos 3.3 y 3.4), Redes (4.2) y Docker (4.3).',
    ],
    learningOutcomes: [
      'Elegir con criterio entre modelos nube (IaaS, PaaS, SaaS, Serverless) evaluando costos, operación y vendor lock-in.',
      'Gestionar secretos, variables de entorno y rotación de credenciales sin exponer claves en repositorios ni navegadores.',
      'Prevenir las vulnerabilidades críticas del OWASP Top 10: Inyección SQL, XSS, CSRF, control de acceso roto (IDOR) y configuraciones inseguras.',
      'Aplicar el principio de mínimo privilegio, cabeceras de seguridad HTTP y auditoría básica de dependencias.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'La seguridad no es una capa que se pega al final: una sola clave filtrada en Git o una consulta SQL concatenada puede comprometer todos los datos de tus usuarios en minutos. Diseñar seguro desde el inicio cuesta una fracción que responder a una brecha.',
      commonPitfalls: [
        'Subir un archivo `.env` con claves reales a un repositorio público (los bots las encuentran en segundos).',
        "Construir consultas SQL concatenando strings (`WHERE email = '` + email + `'`) en lugar de usar parámetros.",
        'Insertar HTML de usuarios con `innerHTML` o `dangerouslySetInnerHTML` sin sanitización.',
      ],
      industryStandard:
        'Consultas parametrizadas al 100%, secretos fuera del código fuente, validación de autorización en servidor (nunca solo ocultando botones en frontend), cabeceras CSP/HSTS y principio de mínimo privilegio.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Modelos Cloud, variables de entorno y gestión de secretos',
        hoursTarget: 10,
        objectives: [
          'Comparar VPS/IaaS, PaaS gestionado y Serverless según tráfico, presupuesto y tamaño del equipo.',
          'Separar configuración pública vs secretos de servidor y establecer protocolos de rotación.',
        ],
        practiceDeliverable: 'Matriz de arquitectura cloud y checklist de gestión de secretos por entorno.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'OWASP Top 10 práctico: SQLi, XSS, CSRF e IDOR',
        hoursTarget: 12,
        objectives: [
          'Analizar cómo funciona exactamente cada ataque y escribir la defensa correcta en código real.',
          'Aplicar validación por listas blancas, escape contextual y tokens/cookies `HttpOnly`, `Secure`, `SameSite`.',
        ],
        practiceDeliverable: 'Auditoría y corrección de 6 fragmentos vulnerables reales con pruebas de verificación.',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'Endurecimiento de producción y revisión AppSec completa',
        hoursTarget: 10,
        objectives: [
          'Configurar cabeceras HTTP de seguridad (CSP, HSTS, X-Content-Type-Options) y auditoría de paquetes.',
          'Aplicar el principio de mínimo privilegio a usuarios de BD, claves API y permisos de servidor.',
        ],
        practiceDeliverable: 'Informe de auditoría AppSec completo sobre una aplicación Full-Stack.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-4-4-1',
        level: 'Práctica guiada',
        estimatedHours: '3.5 h',
        title: 'Clínica de código vulnerable: reparar SQLi, XSS e IDOR',
        scenario:
          'Recibes una mini-API de blog con 5 vulnerabilidades críticas sembradas y debes remediar cada una explicando el vector de ataque.',
        requirements: [
          'Reemplazar consultas concatenadas por consultas parametrizadas.',
          'Eliminar inyecciones XSS en comentarios usando escape seguro del framework.',
          'Añadir verificación de pertenencia (`post.author_id === req.user.id`) en edición y borrado.',
        ],
        edgeCases: [
          'Campos opcionales que podrían intentar sobrescribir `role: "admin"` (Mass Assignment).',
        ],
        evaluationRubric: [
          'Cada corrección incluye una prueba que intenta explotar el fallo y confirma el bloqueo.',
        ],
      },
      {
        id: 'p-4-4-2',
        level: 'Problema intermedio',
        estimatedHours: '3.5 h',
        title: 'Diseño de cookies de sesión, cabeceras de seguridad y rate limiting',
        scenario:
          'Endurece una aplicación web contra robo de sesión, clickjacking y ataques de fuerza bruta en `/login`.',
        requirements: [
          'Configurar cookies con `HttpOnly`, `Secure` y `SameSite=Lax/Strict` justificando cada bandera.',
          'Definir política CSP, `X-Frame-Options` / `frame-ancestors` y límites por IP y cuenta.',
          'Diseñar respuesta de login que no revele si el correo existe o no (anti-enumeración).',
        ],
        edgeCases: [
          'Aplicación detrás de un proxy inverso (asegurar `trust proxy` para leer la IP real y no bloquear a todos).',
        ],
        evaluationRubric: [
          'Explica claramente qué ataque mitiga cada cabecera y qué pasa si falta.',
        ],
      },
      {
        id: 'p-4-4-3',
        level: 'Proyecto integrador',
        estimatedHours: '4 h',
        title: 'Plan de despliegue Cloud con presupuesto controlado y Threat Model',
        scenario:
          'Diseña el despliegue en la nube y el modelo de amenazas (STRIDE ligero) para una app SaaS de 5,000 usuarios.',
        requirements: [
          'Comparar costo mensual estimado y carga operativa entre PaaS vs VPS con Docker.',
          'Listar 6 amenazas concretas (fuga de claves, abuso de endpoints, pérdida de BD, etc.) con sus controles.',
          'Incluir plan de respuesta ante fuga accidental de una clave API.',
        ],
        edgeCases: [
          'Pico inesperado de tráfico o ataque DDoS básico (límites de facturación y alertas).',
        ],
        evaluationRubric: [
          'Contempla alertas de presupuesto, mínimo privilegio y rotación sin downtime.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'OWASP Cheat Sheet Series',
        author: 'OWASP Foundation',
        license: 'CC BY-SA 4.0',
        type: 'Guía técnica',
        url: 'https://cheatsheetseries.owasp.org/',
        note: 'La biblioteca abierta más completa y práctica de ingeniería de seguridad aplicativa.',
      },
      {
        title: 'OWASP Top Ten Web Application Security Risks',
        author: 'OWASP Foundation',
        license: 'CC BY-SA 4.0',
        type: 'Guía técnica',
        url: 'https://owasp.org/www-project-top-ten/',
        note: 'Estándar mundial de las 10 categorías de vulnerabilidades web más críticas.',
      },
      {
        title: 'Google SRE Book (Site Reliability Engineering)',
        author: 'Google (Free Official Online Edition)',
        license: 'CC BY-NC-ND 4.0',
        type: 'Libro abierto',
        url: 'https://sre.google/sre-book/table-of-contents/',
        note: 'Principios reales de operación en la nube, SLOs, monitoreo y gestión de incidentes.',
      },
    ],
  },

  'etapa-5-qa-testing': {
    moduleId: 'etapa-5-qa-testing',
    estimatedHours: 26,
    recommendedWeeks: '2–3 semanas',
    hoursBreakdown: { theory: 7, guidedPractice: 9, projectsAndLabs: 10 },
    prerequisites: [
      'Haber completado Frontend (3.3), Backend (3.4) y Git (2.4).',
    ],
    learningOutcomes: [
      'Diseñar casos de prueba efectivos usando particiones de equivalencia y análisis de valores límite.',
      'Escribir reportes de bugs reproducibles que cualquier desarrollador pueda diagnosticar al primer intento.',
      'Implementar pruebas unitarias (patrón AAA), pruebas de integración de API y pruebas E2E de flujos críticos.',
      'Automatizar la ejecución de pruebas y linters en un pipeline CI en cada Pull Request.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Las pruebas automatizadas no son tiempo perdido: son la red de seguridad que te permite refactorizar y lanzar nuevas funciones cada semana sin miedo a romper pagos, registros o reportes existentes.',
      commonPitfalls: [
        'Probar únicamente el "camino feliz" ignorando valores límite, nulos y errores de red.',
        'Escribir tests frágiles acoplados a detalles internos en vez de probar el comportamiento observable.',
        'Confundir 100% de cobertura de líneas con ausencia de bugs (se pueden ejecutar líneas sin verificar el resultado real).',
      ],
      industryStandard:
        'Pirámide/Trofeo de pruebas equilibrado (unitarias rápidas para lógica pura, integración para API+BD, E2E solo en los flujos críticos de negocio) corriendo automáticamente en CI.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Diseño de pruebas, valores límite y reporte profesional de bugs',
        hoursTarget: 8,
        objectives: [
          'Aplicar particiones de equivalencia y fronteras (n-1, n, n+1) sobre reglas de negocio reales.',
          'Redactar reportes reproducibles con entorno, pasos exactos, resultado esperado vs obtenido y evidencia.',
        ],
        practiceDeliverable: 'Matriz de casos de prueba (20 escenarios) + 3 reportes de bug ejemplarmente redactados.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Pruebas unitarias (AAA), integración y automatización CI',
        hoursTarget: 18,
        objectives: [
          'Escribir suites unitarias limpias con Arrange-Act-Assert y dobles de prueba solo en fronteras externas.',
          'Configurar pruebas de integración HTTP y un flujo básico de GitHub Actions (lint + typecheck + test).',
        ],
        practiceDeliverable: 'Suite automatizada de pruebas unitarias + integración + workflow CI funcional.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-5-1-1',
        level: 'Práctica guiada',
        estimatedHours: '3 h',
        title: 'Suite unitaria AAA para motor de descuentos e impuestos',
        scenario:
          'Tienes una función crítica de cálculo de totales con reglas por monto, tipo de cliente y fechas de vigencia.',
        requirements: [
          'Escribir al menos 12 pruebas unitarias siguiendo estrictamente Arrange, Act y Assert.',
          'Cubrir todos los valores frontera (exactamente en el umbral, 1 centavo abajo, 1 centavo arriba).',
          'Inyectar el reloj/fecha como parámetro para que las pruebas sean 100% deterministas.',
        ],
        edgeCases: [
          'Fecha de vigencia exactamente al inicio y al final del día.',
          'Redondeo de centavos en múltiples líneas de factura.',
        ],
        evaluationRubric: [
          'Las pruebas pasan igual hoy o dentro de 5 años (cero dependencia del reloj del sistema).',
        ],
      },
      {
        id: 'p-5-1-2',
        level: 'Problema intermedio',
        estimatedHours: '3.5 h',
        title: 'Plan de pruebas de integración para API de pedidos',
        scenario:
          'Asegura que los endpoints de creación, consulta y cancelación de pedidos no rompan contratos ni integridad de BD.',
        requirements: [
          'Probar códigos 201, 200, 400, 401, 403 y 404 contra una base de datos de prueba aislada.',
          'Garantizar limpieza de datos entre pruebas para que no dependan del orden de ejecución.',
        ],
        edgeCases: [
          'Cancelar un pedido que ya fue enviado (debe fallar con 409 Conflict).',
        ],
        evaluationRubric: [
          'Cada prueba es independiente y repetible en cualquier orden.',
        ],
      },
      {
        id: 'p-5-1-3',
        level: 'Proyecto integrador',
        estimatedHours: '3.5 h',
        title: 'Pipeline CI completo + checklist de salida a producción (Release QA)',
        scenario:
          'Configura el flujo automático que valida cada cambio antes de fusionarse a `main`.',
        requirements: [
          'Escribir archivo `.github/workflows/ci.yml` ejecutando instalación limpia, lint, build y tests.',
          'Crear checklist de QA previo a lanzamiento (regresión, móvil, accesibilidad y rollback).',
        ],
        edgeCases: [
          'Fallo de una prueba debe bloquear el merge y mostrar reporte claro del error.',
        ],
        evaluationRubric: [
          'Pipeline rápido, reproducible y con pasos claramente separados.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Software Engineering: A Modern Approach — Cap. 8 (Testing)',
        author: 'Marco Tulio Valente',
        license: 'Acceso abierto gratuito',
        type: 'Libro abierto',
        url: 'https://softengbook.org/ch8',
        note: 'Cobertura clara y práctica de pruebas unitarias, mocks, TDD e integración.',
      },
      {
        title: 'Full Stack Open — Testing React & Backend Apps',
        author: 'University of Helsinki',
        license: 'CC BY-NC-SA 3.0',
        type: 'Curso universitario',
        url: 'https://fullstackopen.com/es/part5',
        note: 'Pruebas unitarias, integración y E2E aplicadas a aplicaciones reales modernas.',
      },
      {
        title: 'MDN Web Docs — Cross-Browser Testing & Quality',
        author: 'Mozilla Contributors',
        license: 'CC BY-SA 2.5',
        type: 'Documentación oficial',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Testing',
        note: 'Guía abierta de estrategias de verificación, automatización y accesibilidad.',
      },
    ],
  },

  'etapa-5-gestion-proyectos': {
    moduleId: 'etapa-5-gestion-proyectos',
    estimatedHours: 18,
    recommendedWeeks: '2 semanas',
    hoursBreakdown: { theory: 6, guidedPractice: 6, projectsAndLabs: 6 },
    prerequisites: [
      'Conocer análisis de requerimientos y ciclo de desarrollo (Módulo 3.2).',
    ],
    learningOutcomes: [
      'Definir un MVP acotado y controlar la expansión descontrolada de alcance (scope creep) con disciplina.',
      'Estimar por rangos e hitos dividiendo épicas en tareas pequeñas de 1–2 días máximo.',
      'Operar tableros Kanban con límites de trabajo en progreso (WIP) y ceremonias ágiles sin burocracia vacía.',
      'Identificar riesgos técnicos y de negocio temprano con planes concretos de mitigación.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Más proyectos fracasan por mala gestión de alcance, tareas gigantes y riesgos ignorados que por fallos puramente técnicos. Saber planificar en entregas pequeñas y medibles te hace un líder técnico valioso.',
      commonPitfalls: [
        'Tener 12 tareas "En progreso" simultáneamente para 2 personas y no terminar ninguna a tiempo.',
        'Dar fechas exactas bajo presión sin desglosar dependencias ni margen para pruebas y despliegue.',
        'Aceptar "un pequeño cambio más" cada semana sin reajustar alcance ni fecha.',
      ],
      industryStandard:
        'Entregas verticales pequeñas (valor visible cada 1–2 semanas), límites estrictos de WIP, definición clara de "Terminado" (Definition of Done) y matriz viva de riesgos.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Alcance MVP, descomposición de tareas y estimación honesta',
        hoursTarget: 9,
        objectives: [
          'Aplicar priorización MoSCoW (Must / Should / Could / Won’t) para proteger el lanzamiento.',
          'Dividir historias en cortes verticales pequeños y estimar con rangos optimista/probable/pesimista.',
        ],
        practiceDeliverable: 'Backlog priorizado de un proyecto de 6 semanas con cortes verticales y criterios de terminado.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Flujo Kanban, WIP, Scrum ligero y matriz de riesgos',
        hoursTarget: 9,
        objectives: [
          'Diseñar un tablero Kanban con límites WIP y métricas de flujo (Lead Time / Cycle Time).',
          'Identificar los 5 riesgos principales de un proyecto y asignar dueño y plan B.',
        ],
        practiceDeliverable: 'Plan operativo completo de entrega con tablero Kanban y registro de riesgos.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-5-2-1',
        level: 'Práctica guiada',
        estimatedHours: '2 h',
        title: 'Recorte de alcance (Anti-Scope Creep) para lanzar en 4 semanas',
        scenario:
          'Un cliente pide 22 funcionalidades para su versión 1 en solo 4 semanas con 2 desarrolladores.',
        requirements: [
          'Clasificar las 22 funcionalidades con MoSCoW dejando un MVP coherente y lanzable.',
          'Proponer fase 1 (semanas 1–4) y fase 2 (semanas 5–8) explicando el valor de negocio de cada corte.',
        ],
        edgeCases: [
          'El cliente insiste en que "todo es prioridad alta" (usar criterio de costo vs impacto).',
        ],
        evaluationRubric: [
          'El MVP resuelve el flujo completo de principio a fin sin quedarse a medias.',
        ],
      },
      {
        id: 'p-5-2-2',
        level: 'Problema intermedio',
        estimatedHours: '2 h',
        title: 'Diagnóstico de cuello de botella en un tablero Kanban atascado',
        scenario:
          'El equipo tiene 9 tareas en "Revisión de código" y 6 en "QA", pero lleva 2 semanas sin desplegar nada.',
        requirements: [
          'Proponer límites WIP concretos por columna y reglas de colaboración para destrabar el flujo.',
          'Definir una "Definition of Done" realista que incluya pruebas y despliegue.',
        ],
        edgeCases: [
          'Llegada de un bug urgente de producción a mitad de semana (carril expedito con límite 1).',
        ],
        evaluationRubric: [
          'Prioriza terminar trabajo empezado antes de abrir tareas nuevas.',
        ],
      },
      {
        id: 'p-5-2-3',
        level: 'Proyecto integrador',
        estimatedHours: '2.5 h',
        title: 'Plan de proyecto, hitos y matriz de riesgos para tu Proyecto Final',
        scenario:
          'Prepara el plan real de ejecución de tu Proyecto Integrador antes de escribir la primera línea de código.',
        requirements: [
          'Desglosar el proyecto en 4 hitos semanales con entregables demostrables.',
          'Incluir matriz de 6 riesgos técnicos/tiempo con probabilidad, impacto y mitigación.',
        ],
        edgeCases: [
          'Retraso de 1 semana por bloqueo técnico inesperado (definir qué función opcional se recorta).',
        ],
        evaluationRubric: [
          'Plan realista, medible y alineado con tus horas semanales disponibles.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'The Scrum Guide (Official Open Reference)',
        author: 'Ken Schwaber & Jeff Sutherland',
        license: 'CC BY-SA 4.0',
        type: 'Guía técnica',
        url: 'https://scrumguides.org/',
        note: 'La guía oficial concisa (14 páginas) para entender Scrum sin burocracia añadida.',
      },
      {
        title: 'Software Engineering: Standing on the Shoulders of Giants',
        author: 'Thomas Hastings',
        license: 'CC BY-SA 4.0',
        type: 'Libro abierto',
        url: 'https://github.com/tghastings/open-swe-book',
        note: 'Libro abierto enfocado en métodos ágiles, alcance, calidad y entregas continuas.',
      },
    ],
  },

  'etapa-5-bi': {
    moduleId: 'etapa-5-bi',
    estimatedHours: 22,
    recommendedWeeks: '2 semanas',
    hoursBreakdown: { theory: 7, guidedPractice: 7, projectsAndLabs: 8 },
    prerequisites: [
      'Dominar SQL analítico y estadística descriptiva (Módulo 4.1).',
    ],
    learningOutcomes: [
      'Definir KPIs accionables alineados a decisiones de negocio en lugar de métricas de vanidad.',
      'Modelar capas de datos analíticos (esquema estrella: tablas de hechos y dimensiones) para tableros rápidos.',
      'Diseñar dashboards ejecutivos claros con jerarquía visual, metas y alertas contextuales.',
      'Evaluar experimentos y cambios de producto evitando la trampa de correlación vs causalidad.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Un dashboard lleno de 25 gráficas coloridas que nadie usa para tomar decisiones no es Business Intelligence. El verdadero BI conecta preguntas de negocio concretas con métricas confiables y definiciones únicas.',
      commonPitfalls: [
        'Celebrar "usuarios registrados totales" (métrica de vanidad que siempre sube) mientras la retención semanal cae.',
        'Tener dos áreas de la empresa calculando "ingreso neto" con fórmulas distintas en SQL.',
        'Saturar un tablero con gráficos de pastel de 12 segmentos ilegibles.',
      ],
      industryStandard:
        'Diccionario único de métricas (fórmula SQL documentada), esquema estrella limpio para analítica y tableros enfocados en 3–5 KPIs clave con contexto comparativo.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'KPIs accionables, diccionario de métricas y esquema estrella',
        hoursTarget: 11,
        objectives: [
          'Traducir objetivos estratégicos en KPIs con dueño, fórmula exacta, meta y frecuencia.',
          'Diseñar un modelo dimensional básico (`fact_ventas`, `dim_fecha`, `dim_producto`, `dim_cliente`).',
        ],
        practiceDeliverable: 'Diccionario de 8 KPIs con sus fórmulas SQL exactas y esquema estrella.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Diseño de tableros ejecutivos y pensamiento causal',
        hoursTarget: 11,
        objectives: [
          'Estructurar un dashboard en 3 niveles: resumen ejecutivo → tendencias → detalle accionable.',
          'Analizar casos reales donde una correlación engañosa llevaría a una mala decisión.',
        ],
        practiceDeliverable: 'Diseño completo de tablero BI + guía de interpretación ejecutiva.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-5-3-1',
        level: 'Práctica guiada',
        estimatedHours: '2.5 h',
        title: 'Auditoría de métricas de vanidad vs KPIs accionables',
        scenario:
          'Una tienda online reporta "visitas acumuladas" y "descargas de app", pero no sabe por qué bajó la ganancia mensual.',
        requirements: [
          'Reemplazar 5 métricas de vanidad por KPIs accionables (conversión, margen neto, tasa de recompra, CAC/LTV).',
          'Escribir la fórmula SQL exacta y la acción concreta a tomar si cada KPI baja de su umbral.',
        ],
        edgeCases: [
          'Promoción agresiva que sube ventas brutas pero destruye el margen neto.',
        ],
        evaluationRubric: [
          'Cada KPI tiene fórmula sin ambigüedad y decisión asociada.',
        ],
      },
      {
        id: 'p-5-3-2',
        level: 'Problema intermedio',
        estimatedHours: '3 h',
        title: 'Modelo dimensional (Esquema Estrella) para analítica de suscripciones',
        scenario:
          'Separa la carga analítica diseñando una tabla de hechos y 4 dimensiones sobre un negocio SaaS.',
        requirements: [
          'Definir grano exacto de la tabla de hechos (`fact_suscripcion_diaria` o `fact_cobros`).',
          'Crear vistas SQL limpias para MRR, Churn mensual y expansión de ingresos.',
        ],
        edgeCases: [
          'Suscripciones anuales prorrateadas a ingreso mensual recurrente (MRR).',
        ],
        evaluationRubric: [
          'El grano de la tabla de hechos es explícito y evita doble conteo.',
        ],
      },
      {
        id: 'p-5-3-3',
        level: 'Proyecto integrador',
        estimatedHours: '3 h',
        title: 'Especificación completa de Dashboard Ejecutivo para dirección',
        scenario:
          'Diseña la maqueta, jerarquía visual y consultas SQL de un tablero semanal para un negocio de educación online.',
        requirements: [
          'Máximo 5 KPIs principales arriba con comparativa vs periodo anterior y meta.',
          '2 gráficas de tendencia + 1 tabla de alertas accionables (cursos con alta deserción).',
        ],
        edgeCases: [
          'Estacionalidad por vacaciones (comparar contra mismo mes del año anterior además del mes previo).',
        ],
        evaluationRubric: [
          'Legible en 10 segundos y libre de ruido visual.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'PostgreSQL Documentation — Views & Materialized Views',
        author: 'PostgreSQL Global Development Group',
        license: 'PostgreSQL License',
        type: 'Documentación oficial',
        url: 'https://www.postgresql.org/docs/current/rules-materializedviews.html',
        note: 'Cómo estructurar capas semánticas y vistas materializadas eficientes para tableros BI.',
      },
      {
        title: 'Fundamentals of Data Visualization (Free Online Edition)',
        author: 'Claus O. Wilke',
        license: 'Lectura abierta en línea',
        type: 'Libro abierto',
        url: 'https://clauswilke.com/dataviz/',
        note: 'Guía excelente y clara para elegir gráficas honestas, escalas correctas y diseño legible.',
      },
    ],
  },

  'etapa-5-comunicacion': {
    moduleId: 'etapa-5-comunicacion',
    estimatedHours: 16,
    recommendedWeeks: '1–2 semanas',
    hoursBreakdown: { theory: 5, guidedPractice: 5, projectsAndLabs: 6 },
    prerequisites: [
      'Haber construido al menos 2 proyectos prácticos en etapas anteriores.',
    ],
    learningOutcomes: [
      'Investigar documentación oficial, RFCs y código fuente eficientemente sin depender de respuestas superficiales.',
      'Redactar archivos `README.md`, guías de contribución y `ADRs` (Architecture Decision Records) claros y concisos.',
      'Comunicar trade-offs técnicos, riesgos y avances a personas no técnicas con claridad y empatía.',
      'Hacer y recibir revisiones de código (Code Reviews) constructivas centradas en el código y nunca en la persona.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'A medida que creces como ingeniero, escribir texto claro es casi tan importante como escribir código claro. Un buen README ahorra horas a cada persona que entra al proyecto; un buen ADR evita repetir debates arquitectónicos cada 6 meses.',
      commonPitfalls: [
        'Escribir documentación kilométrica desactualizada en vez de guías cortas pegadas al repositorio.',
        'Explicar problemas de negocio usando jerga técnica incomprensible para clientes o gerencia.',
        'Dejar comentarios pasivo-agresivos o vagos ("esto está mal") en un Code Review.',
      ],
      industryStandard:
        'Documentación como código (Markdown en Git), ADRs breves de 1 página, PRs con contexto/evidencia y comunicación ejecutiva orientada a impacto y opciones.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Investigación técnica, READMEs ejemplares y ADRs',
        hoursTarget: 8,
        objectives: [
          'Aprender a leer documentación oficial, changelogs e issues para diagnosticar problemas nuevos.',
          'Escribir un README completo (propósito, instalación rápida, arquitectura, pruebas y licencia) y 2 ADRs.',
        ],
        practiceDeliverable: 'Paquete de documentación profesional (README + 2 ADRs) para un proyecto real.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Code Reviews constructivos y presentaciones técnicas',
        hoursTarget: 8,
        objectives: [
          'Practicar revisiones de PR separando bloqueantes, sugerencias y preguntas.',
          'Preparar una presentación de 5 minutos explicando arquitectura y valor a audiencias mixtas.',
        ],
        practiceDeliverable: 'Guion de presentación técnica + simulación de Code Review completo.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-5-4-1',
        level: 'Práctica guiada',
        estimatedHours: '2 h',
        title: 'Transforma un README pobre en documentación de nivel producción',
        scenario:
          'Toma uno de tus proyectos anteriores cuyo README solo tiene el título y conviértelo en una guía impecable.',
        requirements: [
          'Incluir problema que resuelve, diagrama rápido de arquitectura, pasos exactos de ejecución en <3 minutos, variables de entorno y cómo correr pruebas.',
          'Probar tus propias instrucciones en una carpeta limpia para garantizar que no falta ningún paso.',
        ],
        edgeCases: [
          'Diferencias de comandos entre Linux/macOS y Windows.',
        ],
        evaluationRubric: [
          'Un tercero puede levantar el proyecto sin preguntarte nada por chat.',
        ],
      },
      {
        id: 'p-5-4-2',
        level: 'Problema intermedio',
        estimatedHours: '2 h',
        title: 'Redacción de 2 ADRs y un resumen ejecutivo ante un incidente',
        scenario:
          'Documenta por qué elegiste PostgreSQL sobre MongoDB (ADR) y redacta un correo claro explicando una caída de 15 minutos y su prevención a dirección.',
        requirements: [
          'Cada ADR incluye: Contexto, Opciones consideradas, Decisión y Consecuencias (positivas y negativas).',
          'El resumen del incidente evita culpas personales (postmortem sin culpables) y detalla acciones preventivas con fecha.',
        ],
        edgeCases: [
          'Reconocer con honestidad un trade-off negativo de tu propia decisión.',
        ],
        evaluationRubric: [
          'Breve, honesto, concreto y comprensible en menos de 2 minutos de lectura.',
        ],
      },
      {
        id: 'p-5-4-3',
        level: 'Proyecto integrador',
        estimatedHours: '2.5 h',
        title: 'Presentación de arquitectura y demo de 5 minutos',
        scenario:
          'Prepara la narrativa completa (estructura de diapositivas + guion de demo + preguntas frecuentes) para defender tu Proyecto Final.',
        requirements: [
          'Cubrir: problema real, demostración viva, decisiones técnicas clave, pruebas/seguridad y próximos pasos.',
          'Preparar plan B por si falla internet o el entorno durante la demostración.',
        ],
        edgeCases: [
          'Responder una pregunta técnica cuya respuesta desconoces con rigor profesional.',
        ],
        evaluationRubric: [
          'Conecta cada decisión técnica con un beneficio concreto para el usuario o el equipo.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Google Technical Writing Courses (Free Official Courses)',
        author: 'Google Developers',
        license: 'CC BY 4.0',
        type: 'Curso universitario',
        url: 'https://developers.google.com/tech-writing',
        note: 'Cursos gratuitos excepcionales para escribir documentación técnica clara, precisa y escaneable.',
      },
      {
        title: 'Architecture Decision Records (ADR) Community Guide',
        author: 'ADR GitHub Organization',
        license: 'CC0 / Dominio Público',
        type: 'Guía técnica',
        url: 'https://adr.github.io/',
        note: 'Plantillas abiertas y mejores prácticas para registrar decisiones de arquitectura.',
      },
    ],
  },

  'etapa-5-gestion-innovacion': {
    moduleId: 'etapa-5-gestion-innovacion',
    estimatedHours: 18,
    recommendedWeeks: '2 semanas',
    hoursBreakdown: { theory: 6, guidedPractice: 6, projectsAndLabs: 6 },
    prerequisites: [
      'Conocer desarrollo web y gestión básica de proyectos.',
    ],
    learningOutcomes: [
      'Investigar problemas reales de usuarios mediante entrevistas sin sesgos antes de escribir código.',
      'Diseñar prototipos de baja fidelidad y experimentos rápidos para validar hipótesis con mínimo costo.',
      'Definir un Producto Mínimo Viable (MVP) verdaderamente útil y medir aprendizaje real tras cada iteración.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Un ingeniero que entiende el problema del usuario construye productos que la gente realmente usa, en lugar de pasar 6 meses programando una solución elegante para un problema que nadie tenía.',
      commonPitfalls: [
        'Hacer preguntas sesgadas ("¿Verdad que usarías mi app?") que solo generan cumplidos falsos.',
        'Confundir MVP con un producto roto o inacabado en lugar de un alcance pequeño pero impecable.',
        'Enamorarse de la primera idea y negarse a iterar cuando los usuarios muestran fricción real.',
      ],
      industryStandard:
        'Descubrimiento continuo de problemas, prototipado rápido en papel/wireframe, pruebas con 5 usuarios reales y ciclos cortos de construir → medir → aprender.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Detección de problemas reales, entrevistas y propuesta de valor',
        hoursTarget: 9,
        objectives: [
          'Formular hipótesis falsables sobre un dolor concreto de usuario.',
          'Diseñar guion de entrevistas enfocado en hechos pasados, no en promesas futuras.',
        ],
        practiceDeliverable: 'Informe de descubrimiento con 5 entrevistas reales y mapa de fricciones.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Prototipado rápido, MVP funcional e iteración con evidencia',
        hoursTarget: 9,
        objectives: [
          'Crear wireframe clickeable o maqueta rápida y observar a 3–5 personas usándola sin intervenir.',
          'Sintetizar hallazgos en 3 mejoras priorizadas para el MVP.',
        ],
        practiceDeliverable: 'Prototipo validado + plan de iteración basado en observaciones reales.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-5-5-1',
        level: 'Práctica guiada',
        estimatedHours: '2 h',
        title: 'Guion de entrevista sin sesgos y matriz de hipótesis',
        scenario:
          'Antes de construir tu proyecto final, valida si el problema que quieres resolver ocurre realmente cada semana.',
        requirements: [
          'Redactar 3 hipótesis críticas (problema, solución, adopción) y qué evidencia las refutaría.',
          'Escribir 8 preguntas abiertas centradas en cómo resuelven el problema hoy (herramientas actuales, tiempo perdido, frustraciones).',
        ],
        edgeCases: [
          'Entrevistado que solo da respuestas cortas o amables (técnica de pedir el último ejemplo concreto).',
        ],
        evaluationRubric: [
          'Ninguna pregunta induce la respuesta ni menciona tu solución antes de explorar el problema.',
        ],
      },
      {
        id: 'p-5-5-2',
        level: 'Problema intermedio',
        estimatedHours: '2 h',
        title: 'Prueba de usabilidad con 3 usuarios sobre prototipo rápido',
        scenario:
          'Observa a 3 personas intentar completar 3 tareas clave en tu wireframe o versión inicial sin darles pistas.',
        requirements: [
          'Registrar dónde dudaron, qué malinterpretaron y cuánto tardaron.',
          'Priorizar los 5 hallazgos más importantes por severidad y facilidad de corrección.',
        ],
        edgeCases: [
          'Resistir el impulso de explicar "ah, es que tienes que hacer clic ahí".',
        ],
        evaluationRubric: [
          'Separa observaciones objetivas de interpretaciones y propone cambios concretos.',
        ],
      },
      {
        id: 'p-5-5-3',
        level: 'Proyecto integrador',
        estimatedHours: '2.5 h',
        title: 'Ficha de Producto y Plan de Iteración MVP → v1.1',
        scenario:
          'Consolida el alcance, métricas de éxito y hoja de ruta de tu producto integrador.',
        requirements: [
          'Definir público objetivo, flujo central único, 3 métricas de adopción/retención y experimento de validación.',
        ],
        edgeCases: [
          'Definir criterio claro para pivotar o simplificar si la métrica principal no se cumple.',
        ],
        evaluationRubric: [
          'Documento accionable que guía directamente la ingeniería del proyecto final.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'MIT OpenCourseWare — New Enterprises / Product Innovation',
        author: 'MIT Sloan / OCW',
        license: 'CC BY-NC-SA 4.0',
        type: 'Curso universitario',
        url: 'https://ocw.mit.edu/',
        note: 'Material universitario abierto sobre validación de clientes, propuesta de valor y desarrollo disciplinado de producto.',
      },
      {
        title: 'USWDS & Nielsen Norman Open Usability Principles',
        author: 'U.S. Web Design System (Dominio Público)',
        license: 'CC0 / Dominio Público',
        type: 'Guía técnica',
        url: 'https://designsystem.digital.gov/design-principles/',
        note: 'Principios públicos de diseño centrado en el usuario, accesibilidad y validación temprana.',
      },
    ],
  },

  'etapa-5-proyecto-final': {
    moduleId: 'etapa-5-proyecto-final',
    estimatedHours: 60,
    recommendedWeeks: '5–6 semanas',
    hoursBreakdown: { theory: 6, guidedPractice: 12, projectsAndLabs: 42 },
    prerequisites: [
      'Haber completado las Etapas 1 a 4 y los módulos de calidad y diseño de la Etapa 5.',
    ],
    learningOutcomes: [
      'Concebir, diseñar, construir, probar, asegurar y desplegar una aplicación Full-Stack real de principio a fin.',
      'Integrar base de datos relacional normalizada, API REST autenticada, frontend responsive accesible y contenedores Docker.',
      'Aplicar auditoría QA + AppSec (OWASP) + pipeline CI automatizado antes del lanzamiento.',
      'Documentar arquitectura, decisiones técnicas (ADRs), métricas y presentar el proyecto con estándar de portafolio profesional.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Los ejercicios aislados enseñan piezas; un proyecto integrador real de 60 horas une todas las piezas y te enfrenta a los problemas verdaderos de la ingeniería: integración, estados límite, seguridad, despliegue y documentación. Esta es tu carta de presentación profesional.',
      commonPitfalls: [
        'Intentar construir un clon gigante de Netflix o Amazon en vez de un producto enfocado pero pulido al 100%.',
        'Dejar las pruebas, el diseño responsive y el despliegue para el último día.',
        'Publicar un repositorio sin README claro, sin capturas ni instrucciones reproducibles.',
      ],
      industryStandard:
        'Repositorio público limpio, commits atómicos, CI en verde, entorno reproducible en Docker, cero secretos filtrados, demo en vivo y documentación arquitectónica clara.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Descubrimiento, alcance MVP, SRS ligero y modelo de datos',
        hoursTarget: 10,
        objectives: [
          'Definir el problema real, historias de usuario, criterios de aceptación y mapa de pantallas.',
          'Diseñar esquema SQL normalizado, índices iniciales y 2 ADRs arquitectónicos.',
        ],
        practiceDeliverable: 'Repositorio inicial con SRS, diagrama ER, scripts SQL y plan de hitos.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Backend, persistencia, autenticación y contratos de API',
        hoursTarget: 12,
        objectives: [
          'Construir la API REST en capas conectada a la base de datos con validación estricta y auth segura.',
          'Escribir pruebas de integración para los endpoints principales.',
        ],
        practiceDeliverable: 'API funcional probada con colección de ejemplos y migraciones reproducibles.',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'Frontend responsive, accesibilidad e integración completa',
        hoursTarget: 14,
        objectives: [
          'Construir la interfaz completa con todos los estados (carga, vacío, error, éxito) en escritorio y móvil.',
          'Conectar frontend y backend validando flujos de usuario de punta a punta.',
        ],
        practiceDeliverable: 'Aplicación Full-Stack integrada operando localmente de extremo a extremo.',
      },
      {
        weekLabel: 'Semana 4',
        focusTitle: 'Endurecimiento AppSec, QA automatizado y Dockerización',
        hoursTarget: 12,
        objectives: [
          'Ejecutar checklist OWASP (SQLi, XSS, IDOR, secretos, cabeceras) y ampliar suite de tests.',
          'Empaquetar con Dockerfile multi-stage, Docker Compose y workflow CI en verde.',
        ],
        practiceDeliverable: 'Auditoría QA/AppSec documentada + contenedores + pipeline CI pasando.',
      },
      {
        weekLabel: 'Semana 5',
        focusTitle: 'Despliegue, métricas, README profesional y defensa final',
        hoursTarget: 12,
        objectives: [
          'Desplegar en entorno real con HTTPS, backups configurados y panel/métricas básicas de uso.',
          'Pulir README, grabar demo breve de 3–5 minutos y preparar defensa técnica.',
        ],
        practiceDeliverable: 'Producto desplegado en producción + portafolio completo + presentación final.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-5-6-1',
        level: 'Práctica guiada',
        estimatedHours: '12 h',
        title: 'Hito 1: Arquitectura, Esquema SQL y Contrato API del Proyecto Final',
        scenario:
          'Antes de programar la interfaz, sienta las bases sólidas de tu producto integrador.',
        requirements: [
          'Elegir un dominio real (ej. gestor de clínica, plataforma de tutorías, inventario multi-sucursal o finanzas colaborativas).',
          'Entregar diagrama C4 nivel 1–2, esquema SQL en 3FN y especificación de endpoints.',
        ],
        edgeCases: [
          'Verificar que el alcance quepa realmente en 5–6 semanas de desarrollo disciplinado.',
        ],
        evaluationRubric: [
          'Diseño revisado sin sobreingeniería y listo para implementar vertical por vertical.',
        ],
      },
      {
        id: 'p-5-6-2',
        level: 'Problema intermedio',
        estimatedHours: '20 h',
        title: 'Hito 2: Implementación Full-Stack + Pruebas + Auditoría AppSec',
        scenario:
          'Construye los flujos verticales completos con calidad de ingeniería real.',
        requirements: [
          'Autenticación real + autorización por propiedad/rol + al menos 2 flujos transaccionales completos.',
          'Frontend responsive probado en 360px y 1280px con navegación accesible.',
          'Mínimo 15 pruebas automatizadas (unitarias + integración) corriendo en CI.',
        ],
        edgeCases: [
          'Caída temporal de API, formularios con datos inválidos y acceso no autorizado.',
        ],
        evaluationRubric: [
          'Cero secretos en Git, consultas parametrizadas al 100% y código modular.',
        ],
      },
      {
        id: 'p-5-6-3',
        level: 'Proyecto integrador',
        estimatedHours: '28 h',
        title: 'Hito 3: Producción, Observabilidad y Defensa de Portafolio',
        scenario:
          'Lleva tu aplicación a producción real con documentación impecable y defensa técnica.',
        requirements: [
          'Despliegue reproducible con Docker / PaaS, HTTPS activo y healthcheck monitoreado.',
          'README profesional con arquitectura, capturas, instrucciones en 3 comandos y aprendizajes (ADRs).',
          'Presentación de 5 minutos demostrando el producto vivo y explicando tus decisiones técnicas.',
        ],
        edgeCases: [
          'Restauración probada de backup y manejo limpio de errores 404/500 en producción.',
        ],
        evaluationRubric: [
          'Proyecto digno de presentar en una entrevista de ingeniería de software real.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'OSSU Computer Science — Final Project Guidelines',
        author: 'Open Source Society University',
        license: 'MIT License',
        type: 'Currículo abierto',
        url: 'https://github.com/ossu/computer-science',
        note: 'Estándares abiertos de proyectos finales integradores de ciencias de la computación.',
      },
      {
        title: 'Full Stack Open — CI/CD & Containers (Parts 11–12)',
        author: 'University of Helsinki',
        license: 'CC BY-NC-SA 3.0',
        type: 'Curso universitario',
        url: 'https://fullstackopen.com/es/part11',
        note: 'Guía práctica universitaria para automatizar CI/CD y desplegar apps Full-Stack en contenedores.',
      },
      {
        title: 'roadmap.sh — Project Ideas & Engineering Checklists',
        author: 'Open Source Community',
        license: 'MIT / Abierto',
        type: 'Currículo abierto',
        url: 'https://roadmap.sh/projects',
        note: 'Ideas de proyectos graduados por dificultad para seguir ampliando tu portafolio.',
      },
    ],
  },
};
