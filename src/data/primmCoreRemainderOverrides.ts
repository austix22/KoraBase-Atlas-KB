import { LessonCommonMistakeBlock, PredictionGateSpec } from '../types/atlas';

export interface CoreRemainderPrimmOverride {
  predictionGate: PredictionGateSpec;
  commonMistake: LessonCommonMistakeBlock;
}

/**
 * Bespoke predictionGate + commonMistake blocks for the remaining 35 Core Track lessons:
 * - 4.2 Redes Web (6), 4.3 SO/Docker (6), 4.4 Cloud/AppSec (5)
 * - 5.1 QA/Testing (5), 5.6 Proyecto Final (5)
 * - 6.1 Comunicación/Code Reviews (4), 6.4 Ética/Empleabilidad (4)
 */
export const CORE_REMAINDER_PRIMM_OVERRIDES: Record<string, CoreRemainderPrimmOverride> = {
  // === 4.2 Redes Web (6) ===
  'm42-l1-ip-redes-locales': {
    predictionGate: {
      question: 'Tu servidor escucha en `192.168.1.15:3000` dentro de tu casa. ¿Qué pasa si un cliente en otra ciudad abre esa URL?',
      codeLanguage: 'Red IPv4',
      codeLines: [
        'Host local: 192.168.1.15/24 (RFC 1918)',
        'Cliente externo intenta: http://192.168.1.15:3000',
      ],
      options: [
        { id: 'a', label: 'Falla por timeout porque 192.168.x.x es una IP privada no enrutable en internet', isCorrect: true },
        { id: 'b', label: 'Abre tu servidor instantáneamente si el puerto es 3000', isCorrect: false, whyTrap: 'Las IPs privadas solo existen dentro de cada LAN local.' },
        { id: 'c', label: 'Redirige automáticamente a HTTPS', isCorrect: false, whyTrap: 'El paquete nunca sale enrutado hacia tu casa por internet.' },
      ],
      stepByStepTrace: [
        '1. El router del cliente ve `192.168.1.15` (privada) y busca en SU propia LAN.',
        '2. No existe tu servidor ahí → timeout.',
      ],
      explanation: 'Las IPs RFC 1918 son exclusivas de redes locales; para exponer servicios usa servidores/PaaS con IP pública y HTTPS.',
    },
    commonMistake: {
      title: 'Compartir `localhost:3000` o `192.168.x.x` con usuarios externos',
      language: 'URL',
      brokenCode: 'const API_URL = "http://localhost:3000/api"; // Subido a producción',
      symptomOutput: 'Failed to fetch en todos los dispositivos excepto tu propia laptop',
      fixedCode: 'const API_URL = import.meta.env.VITE_API_URL; // https://api.midominio.com',
      whyItHappens: '`localhost` siempre apunta al propio dispositivo de quien abre la página.',
    },
  },

  'm42-l2-dns-agenda': {
    predictionGate: {
      question: 'Al correr `nslookup api.miapp.com` aparece `NXDOMAIN`. ¿Qué significa exactamente?',
      codeLanguage: 'DNS',
      codeLines: [
        '$ nslookup api.miapp.com',
        '** server can\'t find api.miapp.com: NXDOMAIN',
      ],
      options: [
        { id: 'a', label: 'No existe ningún registro DNS (`A`/`AAAA`/`CNAME`) publicado para `api.miapp.com`', isCorrect: true },
        { id: 'b', label: 'Tu base de datos PostgreSQL está apagada', isCorrect: false, whyTrap: 'La petición ni siquiera llegó al servidor porque falló la resolución del nombre.' },
        { id: 'c', label: 'Tu certificado SSL caducó hoy', isCorrect: false, whyTrap: 'TLS se valida después de resolver DNS y conectar por TCP.' },
      ],
      stepByStepTrace: [
        '1. El resolver consulta la zona `miapp.com`.',
        '2. No encuentra el host `api` → responde `NXDOMAIN`.',
      ],
      explanation: 'Crea el registro `A` o `CNAME` correspondiente y confirma con `dig` o `nslookup`.',
    },
    commonMistake: {
      title: 'Cambiar la IP del servidor sin bajar antes el TTL del registro DNS',
      language: 'DNS',
      brokenCode: 'api.miapp.com  86400  IN  A  203.0.113.10  # TTL de 24 horas',
      symptomOutput: 'Mitad de los usuarios siguen cayendo al servidor viejo durante un día entero',
      fixedCode: 'api.miapp.com  60     IN  A  203.0.113.45  # Bajar TTL a 60s 24h antes de migrar',
      whyItHappens: 'Los resolvers cachean la IP vieja durante todo el tiempo que indique el TTL anterior.',
    },
  },

  'm42-l3-puertos-sockets': {
    predictionGate: {
      question: 'Al iniciar tu servidor en el puerto 3000 aparece `EADDRINUSE: address already in use :::3000`. ¿Cuál es la causa?',
      codeLanguage: 'Terminal',
      codeLines: [
        '$ npm run dev',
        'Error: listen EADDRINUSE: address already in use :::3000',
      ],
      options: [
        { id: 'a', label: 'Otro proceso ya está escuchando en el puerto TCP 3000 en esa interfaz', isCorrect: true },
        { id: 'b', label: 'Tu laptop perdió la conexión Wi-Fi', isCorrect: false, whyTrap: 'Escuchar en `localhost:3000` es local y no depende de internet.' },
        { id: 'c', label: 'Falta instalar `express` en `node_modules`', isCorrect: false, whyTrap: 'Un paquete faltante daría `MODULE_NOT_FOUND`, no `EADDRINUSE`.' },
      ],
      stepByStepTrace: [
        '1. El kernel comprueba si el puerto 3000 está libre.',
        '2. Ya hay un socket en estado `LISTEN` → rechaza con `EADDRINUSE`.',
      ],
      explanation: 'Localiza el PID con `lsof -i :3000` / `netstat -ano | findstr 3000` y detén ese proceso.',
    },
    commonMistake: {
      title: 'Exponer el puerto de PostgreSQL (5432) o Redis (6379) abierto al público `0.0.0.0`',
      language: 'Docker',
      brokenCode: 'ports:\n  - "5432:5432"  # Expuesto a todo internet en un VPS sin firewall',
      symptomOutput: 'Escaneos automatizados de bots atacan tu base de datos en minutos',
      fixedCode: 'ports:\n  - "127.0.0.1:5432:5432"  # O solo red interna privada de Docker/VPC',
      whyItHappens: 'Solo el proxy inverso (80/443) debe mirar a internet; las bases de datos van en red privada.',
    },
  },

  'm42-l4-http-https-certificados': {
    predictionGate: {
      question: '¿Qué protege exactamente HTTPS/TLS entre el navegador y tu servidor?',
      codeLanguage: 'TLS / HTTPS',
      codeLines: [
        'Cliente <--- [TLS 1.3 cifrado + Certificado CA] ---> Servidor',
      ],
      options: [
        { id: 'a', label: 'Confidencialidad (cifrado en tránsito), integridad (nadie altera paquetes) y autenticidad del dominio', isCorrect: true },
        { id: 'b', label: 'Impide automáticamente inyección SQL y bugs en tu código backend', isCorrect: false, whyTrap: 'TLS cifra el transporte, pero no valida entradas SQL ni permisos en tu servidor.' },
        { id: 'c', label: 'Hace que el servidor no necesite contraseñas', isCorrect: false, whyTrap: 'TLS protege la transmisión de credenciales, no reemplaza la autenticación.' },
      ],
      stepByStepTrace: [
        '1. Valida el certificado del dominio contra la CA.',
        '2. Cifra todo el contenido HTTP en tránsito.',
      ],
      explanation: 'HTTPS es obligatorio en producción, pero complementa (no reemplaza) la seguridad aplicativa.',
    },
    commonMistake: {
      title: 'Desactivar verificación TLS (`NODE_TLS_REJECT_UNAUTHORIZED=0`) para callar un error',
      language: 'Env',
      brokenCode: 'NODE_TLS_REJECT_UNAUTHORIZED=0  # Acepta cualquier certificado falso',
      symptomOutput: 'Vulnerable a ataques Man-in-the-Middle (MitM) en producción',
      fixedCode: '# Renovar certificado válido o instalar la CA corporativa en NODE_EXTRA_CA_CERTS',
      whyItHappens: 'Apagar la validación de certificados anula la protección contra suplantación de servidores.',
    },
  },

  'm42-l5-cors-explicado-facil': {
    predictionGate: {
      question: 'Tu backend tiene `Access-Control-Allow-Origin: *` y tu frontend envía `fetch(url, { credentials: "include" })`. ¿Qué hace el navegador?',
      codeLanguage: 'HTTP / CORS',
      codeLines: [
        'Response: Access-Control-Allow-Origin: *',
        'Frontend: fetch("https://api.web.com/me", { credentials: "include" })',
      ],
      options: [
        { id: 'a', label: 'Bloquea la respuesta: el estándar CORS prohíbe wildcard `*` cuando se envían cookies/credenciales', isCorrect: true },
        { id: 'b', label: 'La deja pasar porque `*` permite todo sin excepción', isCorrect: false, whyTrap: 'Por seguridad, `*` es incompatible con `credentials: "include"`.' },
        { id: 'c', label: 'Reintenta usando HTTP sin cifrar', isCorrect: false, whyTrap: 'El navegador bloquea el acceso de JS a la respuesta y muestra error CORS en consola.' },
      ],
      stepByStepTrace: [
        '1. El navegador exige origen explícito (`https://app.web.com`) + `Access-Control-Allow-Credentials: true`.',
        '2. Al ver `*`, bloquea la lectura desde JS.',
      ],
      explanation: 'Define siempre una lista blanca explícita de orígenes permitidos en tu servidor.',
    },
    commonMistake: {
      title: 'Reflejar ciegamente cualquier encabezado `Origin` recibido con `credentials: true`',
      language: 'JavaScript',
      brokenCode: 'res.setHeader("Access-Control-Allow-Origin", req.headers.origin); // Acepta sitios atacantes!',
      symptomOutput: 'Cualquier sitio malicioso puede leer datos privados usando la sesión del usuario',
      fixedCode: 'if (ALLOWED_ORIGINS.includes(origin)) res.setHeader("Access-Control-Allow-Origin", origin);',
      whyItHappens: 'Sin validar contra una lista blanca, reflejar `Origin` equivale a abrir la puerta a todo internet con cookies incluidas.',
    },
  },

  'm42-l6-diagnostico-red': {
    predictionGate: {
      question: '`ping api.demo.com` responde en 15 ms, pero `curl https://api.demo.com` devuelve `Connection refused` en puerto 443. ¿Qué está fallando?',
      codeLanguage: 'Diagnóstico CLI',
      codeLines: [
        '$ ping -c 1 api.demo.com -> 15 ms (OK)',
        '$ curl https://api.demo.com -> Failed to connect port 443: Connection refused',
      ],
      options: [
        { id: 'a', label: 'DNS y red funcionan, pero el servicio web/proxy en el puerto 443 está detenido o rechazado por firewall', isCorrect: true },
        { id: 'b', label: 'El dominio `api.demo.com` no existe en DNS', isCorrect: false, whyTrap: '`ping` resolvió el dominio a su IP y recibió respuesta.' },
        { id: 'c', label: 'No hay conexión a internet en tu computadora', isCorrect: false, whyTrap: 'Con internet caído el `ping` fallaría.' },
      ],
      stepByStepTrace: [
        '1. DNS OK + ICMP OK.',
        '2. TCP 443 responde RST (`Connection refused`) → revisa Nginx/proceso en el servidor.',
      ],
      explanation: 'Aislar cada capa con `dig`, `ping` y `curl -Iv` señala en segundos el componente exacto que falló.',
    },
    commonMistake: {
      title: 'Reiniciar la base de datos o reescribir código antes de verificar DNS y `curl -Iv`',
      language: 'Bash',
      brokenCode: '# Reiniciar todo a ciegas durante 40 minutos sin leer qué capa falló',
      symptomOutput: 'Mayor tiempo de caída y pérdida de evidencia del incidente',
      fixedCode: 'dig +short api.demo.com && curl -Iv https://api.demo.com/health',
      whyItHappens: 'Un diagnóstico por capas de 15 segundos te evita tocar componentes sanos.',
    },
  },

  // === 4.3 SO y Docker (6) ===
  'm43-l1-procesos-ram-permisos': {
    predictionGate: {
      question: 'Tu proceso en Linux termina abruptamente con `Killed (exit code 137)` sin imprimir stack trace. ¿Qué ocurrió?',
      codeLanguage: 'Linux',
      codeLines: [
        '$ python procesar_2gb.py',
        'Killed  (exit code 137 = 128 + 9 SIGKILL)',
      ],
      options: [
        { id: 'a', label: 'El OOM Killer del kernel mató el proceso por agotar la memoria RAM disponible', isCorrect: true },
        { id: 'b', label: 'Hay un error de indentación en la línea 137', isCorrect: false, whyTrap: 'Un `IndentationError` devuelve exit code `1` e imprime traceback.' },
        { id: 'c', label: 'El script terminó exitosamente', isCorrect: false, whyTrap: 'Solo exit code `0` significa éxito.' },
      ],
      stepByStepTrace: [
        '1. El script intenta cargar 2 GB en un contenedor con 512 MB de RAM.',
        '2. El kernel envía `SIGKILL` (9) → código de salida `128 + 9 = 137`.',
      ],
      explanation: 'Usa streaming por lotes para archivos grandes y vigila consumo de RAM en contenedores.',
    },
    commonMistake: {
      title: 'Usar `chmod 777` para "arreglar" cualquier error de permisos en Linux',
      language: 'Bash',
      brokenCode: 'chmod -R 777 /var/www/app  # Cualquier usuario/proceso puede leer y modificar todo',
      symptomOutput: 'Brecha de seguridad grave (y SSH incluso rechaza llaves con permisos 777)',
      fixedCode: 'chmod 755 deploy.sh && chmod 600 .env',
      whyItHappens: 'Otorga solo los permisos necesarios al propietario correcto en vez de abrir todo el sistema.',
    },
  },

  'm43-l2-bash-linux': {
    predictionGate: {
      question: '¿Qué diferencia crítica hay entre `echo ".env" > .gitignore` y `echo ".env" >> .gitignore`?',
      codeLanguage: 'Bash',
      codeLines: [
        'echo ".env" > .gitignore   # Opción 1',
        'echo ".env" >> .gitignore  # Opción 2',
      ],
      options: [
        { id: 'a', label: '`>` sobrescribe y borra todo el contenido previo de `.gitignore`; `>>` agrega la línea al final sin borrar nada', isCorrect: true },
        { id: 'b', label: 'Ambos hacen exactamente lo mismo', isCorrect: false, whyTrap: '`>` trunca el archivo a cero antes de escribir.' },
        { id: 'c', label: '`>>` borra el archivo `.gitignore`', isCorrect: false, whyTrap: '`>>` es el operador seguro de añadir al final (*append*).' },
      ],
      stepByStepTrace: [
        '1. `>` reemplaza el archivo completo.',
        '2. `>>` conserva las líneas existentes y añade `.env` al final.',
      ],
      explanation: 'Verifica siempre `>` (sobrescribir) vs `>>` (añadir) al redirigir salida en Bash.',
    },
    commonMistake: {
      title: 'Abrir un log de 2 GB con `cat` en lugar de filtrarlo con `grep` y `tail`',
      language: 'Bash',
      brokenCode: 'cat /var/log/api/app.log',
      symptomOutput: 'Terminal congelada imprimiendo millones de líneas inútiles',
      fixedCode: 'grep "ERROR" /var/log/api/app.log | tail -n 30',
      whyItHappens: 'Las tuberías (`|`) procesan el archivo en streaming devolviendo solo lo relevante en milisegundos.',
    },
  },

  'm43-l3-powershell-cmd': {
    predictionGate: {
      question: 'En Windows PowerShell 5.1, ¿cuál de estos comandos define la variable `NODE_ENV` correctamente antes de compilar?',
      codeLanguage: 'PowerShell',
      codeLines: [
        'A) export NODE_ENV=production && npm run build',
        'B) $env:NODE_ENV="production"; npm run build',
      ],
      options: [
        { id: 'a', label: 'B (`$env:VAR` y `;` son la sintaxis nativa de Windows PowerShell 5.1)', isCorrect: true },
        { id: 'b', label: 'A (`export` y `&&` son nativos en PowerShell 5.1)', isCorrect: false, whyTrap: 'PowerShell 5.1 rechaza tanto `export` como el operador `&&`.' },
        { id: 'c', label: 'Ninguno; Windows no tiene variables de entorno', isCorrect: false, whyTrap: 'Windows usa `$env:NOMBRE` en PowerShell.' },
      ],
      stepByStepTrace: [
        '1. `$env:NODE_ENV="production"` define la variable para la sesión.',
        '2. `;` ejecuta `npm run build` a continuación.',
      ],
      explanation: 'En proyectos multiplataforma, usar `cross-env` en `package.json` evita diferencias entre Bash y PowerShell.',
    },
    commonMistake: {
      title: 'Asumir que `;` en PowerShell se detiene si falla el primer comando',
      language: 'PowerShell',
      brokenCode: 'npm run lint; npm run build  # Corre build aunque lint haya fallado!',
      symptomOutput: 'Se despliega código con errores de TypeScript',
      fixedCode: 'npm run lint; if ($LASTEXITCODE -eq 0) { npm run build }',
      whyItHappens: '`;` ejecuta ambos comandos sin importar el error; comprueba `$LASTEXITCODE` cuando dependan entre sí.',
    },
  },

  'm43-l4-que-es-docker': {
    predictionGate: {
      question: 'Levantaste PostgreSQL en Docker SIN `-v` (volumen), creaste 5 tablas y luego ejecutaste `docker rm -f pg` para actualizar la imagen. ¿Qué pasó con las tablas?',
      codeLanguage: 'Docker CLI',
      codeLines: [
        'docker run -d --name pg -e POSTGRES_PASSWORD=dev postgres:16',
        '# Creas tablas... luego recreas el contenedor sin volumen:',
        'docker rm -f pg',
      ],
      options: [
        { id: 'a', label: 'Se perdieron todas porque la capa de escritura del contenedor es efímera', isCorrect: true },
        { id: 'b', label: 'Docker las guarda automáticamente dentro de la imagen `postgres:16`', isCorrect: false, whyTrap: 'Las imágenes son de solo lectura e inmutables; tus datos se destruyeron con el contenedor.' },
        { id: 'c', label: 'Se suben automáticamente a Docker Hub', isCorrect: false, whyTrap: 'Docker nunca sube datos locales a la nube.' },
      ],
      stepByStepTrace: [
        '1. Sin `-v`, los datos viven en la capa efímera del contenedor.',
        '2. `docker rm` destruye esa capa y todos los datos.',
      ],
      explanation: 'Monta siempre un volumen nombrado (`-v pgdata:/var/lib/postgresql/data`) para toda base de datos en Docker.',
    },
    commonMistake: {
      title: 'Correr bases de datos en Docker sin volumen persistente',
      language: 'Docker CLI',
      brokenCode: 'docker run -d --name pg -e POSTGRES_PASSWORD=dev postgres:16',
      symptomOutput: 'Pérdida total de datos al reiniciar o actualizar el contenedor',
      fixedCode: 'docker run -d --name pg -v pgdata:/var/lib/postgresql/data -e POSTGRES_PASSWORD=dev postgres:16',
      whyItHappens: 'Los contenedores son desechables por diseño; el volumen desacopla el ciclo de vida de los datos.',
    },
  },

  'm43-l5-dockerfile-compose': {
    predictionGate: {
      question: 'En este `Dockerfile`, ¿qué orden de instrucciones aprovecha mejor la caché de capas al editar `src/server.js`?',
      codeLanguage: 'Dockerfile',
      codeLines: [
        'Orden A: COPY . .  ->  RUN npm ci',
        'Orden B: COPY package*.json ./  ->  RUN npm ci  ->  COPY . .',
      ],
      options: [
        { id: 'a', label: 'Orden B: si `package.json` no cambió, Docker reutiliza la capa cacheada de `npm ci` en 0 segundos', isCorrect: true },
        { id: 'b', label: 'Orden A: es más rápido porque tiene menos líneas', isCorrect: false, whyTrap: 'En Orden A cualquier cambio en `src/` invalida `COPY . .` y obliga a reinstalar todo `npm ci`.' },
        { id: 'c', label: 'El orden de instrucciones en un Dockerfile no afecta la caché', isCorrect: false, whyTrap: 'Docker invalida todas las capas posteriores a la primera capa modificada.' },
      ],
      stepByStepTrace: [
        '1. En Orden B `package*.json` no cambió → caché HIT en `npm ci`.',
        '2. Solo reconstruye la capa rápida final de `COPY . .`.',
      ],
      explanation: 'Copia siempre los manifiestos de dependencias antes del código fuente y agrega `.dockerignore` + `USER node`.',
    },
    commonMistake: {
      title: 'Olvidar `.dockerignore` y copiar `node_modules/` + `.env` dentro de la imagen',
      language: 'Docker',
      brokenCode: '# Sin archivo .dockerignore + COPY . .',
      symptomOutput: 'Imagen gigante, binarios incompatibles de Windows/macOS y secretos empaquetados dentro de la imagen',
      fixedCode: '# .dockerignore:\nnode_modules\n.env\n.git\ndist',
      whyItHappens: 'Todo lo que no esté en `.dockerignore` se envía al contexto de build y puede quedar atrapado en capas de la imagen.',
    },
  },

  'm43-l6-proxies-inversos-https': {
    predictionGate: {
      question: 'Detrás de Nginx en el mismo servidor, ¿por qué `req.ip` en Express/FastAPI muestra `127.0.0.1` para todos los usuarios?',
      codeLanguage: 'Nginx / HTTP',
      codeLines: [
        'Usuario (189.20.1.5) -> Nginx (443) -> API (127.0.0.1:3000)',
        '# Sin proxy_set_header X-Forwarded-For ni trust proxy',
      ],
      options: [
        { id: 'a', label: 'Porque la conexión TCP directa hacia la API proviene de Nginx local (`127.0.0.1`), no del usuario externo', isCorrect: true },
        { id: 'b', label: 'Porque Nginx borra internet', isCorrect: false, whyTrap: 'Nginx actúa como intermediario y debe pasar la IP real en `X-Forwarded-For`.' },
        { id: 'c', label: 'Porque todos los usuarios comparten la IP `127.0.0.1` en internet', isCorrect: false, whyTrap: '`127.0.0.1` es siempre el loopback interno del propio servidor.' },
      ],
      stepByStepTrace: [
        '1. Nginx recibe la conexión del usuario y abre otra nueva hacia `127.0.0.1:3000`.',
        '2. Con `X-Forwarded-For` + `trust proxy`, la API recupera `189.20.1.5`.',
      ],
      explanation: 'Configura `X-Forwarded-For` / `X-Forwarded-Proto` en el proxy y `trust proxy` en el backend para logs y Rate Limiting exactos.',
    },
    commonMistake: {
      title: 'Activar Rate Limiting detrás de Nginx sin configurar `trust proxy`',
      language: 'JavaScript',
      brokenCode: 'app.use(rateLimit({ max: 100 })); // Sin app.set("trust proxy", 1)',
      symptomOutput: 'Todos los usuarios comparten el mismo contador (`127.0.0.1`) y se bloquea el sitio entero con 429',
      fixedCode: 'app.set("trust proxy", 1);\napp.use(rateLimit({ max: 100 }));',
      whyItHappens: 'Sin `trust proxy`, Express ignora `X-Forwarded-For` y agrupa a todos bajo la IP local del proxy.',
    },
  },

  // === 4.4 Cloud y AppSec (5) ===
  'm44-l1-nube-iaas-paas-saas': {
    predictionGate: {
      question: '¿En cuál modelo de nube eres responsable de instalar parches de seguridad del sistema operativo Linux?',
      codeLanguage: 'Cloud',
      codeLines: [
        'IaaS: VM Linux vacía (EC2 / Droplet)',
        'PaaS: Subes repo Git y el proveedor corre el runtime',
        'SaaS: Software listo por navegador',
      ],
      options: [
        { id: 'a', label: 'En IaaS (tú administras el SO, firewall y actualizaciones)', isCorrect: true },
        { id: 'b', label: 'En SaaS', isCorrect: false, whyTrap: 'En SaaS el proveedor administra toda la pila.' },
        { id: 'c', label: 'En ninguno; la nube parchea tus VMs automáticamente sin tu intervención', isCorrect: false, whyTrap: 'En IaaS la responsabilidad del SO es del cliente (*Modelo de Responsabilidad Compartida*).' },
      ],
      stepByStepTrace: [
        '1. IaaS = máximo control + mayor carga operativa.',
        '2. PaaS = foco en código y producto.',
      ],
      explanation: 'Elige PaaS + BD gestionada cuando tu equipo es pequeño para invertir tu tiempo en producto y no en administrar Linux.',
    },
    commonMistake: {
      title: 'Rentar VMs IaaS sin plan de parches, firewall ni backups automáticos',
      language: 'Operaciones',
      brokenCode: 'VPS Linux con SSH por contraseña en puerto 22 y sin actualizaciones hace 2 años',
      symptomOutput: 'Servidor comprometido por bots para minar criptomonedas',
      fixedCode: 'PaaS + BD gestionada (o IaaS con llaves SSH, firewall estricto y parches automáticos)',
      whyItHappens: 'Subestimar el costo operativo de administrar servidores expuestos a internet.',
    },
  },

  'm44-l2-variables-entorno-claves': {
    predictionGate: {
      question: 'Subiste por error `API_KEY="sk-live-..."` a GitHub público y 2 minutos después hiciste otro commit borrándola. ¿Ya estás seguro?',
      codeLanguage: 'Seguridad Git',
      codeLines: [
        'commit 1: const KEY = "sk-live-9482...";  (pushed)',
        'commit 2: const KEY = process.env.KEY;    (pushed)',
      ],
      options: [
        { id: 'a', label: 'NO: la llave sigue visible en el commit 1 y bots ya pudieron copiarla; debes revocarla y rotarla YA', isCorrect: true },
        { id: 'b', label: 'SÍ: borrarla en el commit 2 elimina cualquier rastro previo', isCorrect: false, whyTrap: 'Git preserva el historial completo de commits anteriores.' },
        { id: 'c', label: 'SÍ, siempre que nadie haya hecho clic en el repositorio todavía', isCorrect: false, whyTrap: 'Bots automatizados escanean el flujo público de commits en segundos.' },
      ],
      stepByStepTrace: [
        '1. La clave estuvo expuesta en el commit 1.',
        '2. Acción obligatoria: revocar/rotar clave en el proveedor inmediatamente.',
      ],
      explanation: 'Cualquier secreto que tocó un repositorio debe considerarse comprometido y rotarse al instante.',
    },
    commonMistake: {
      title: 'Poner secretos privados en variables `VITE_*` o `NEXT_PUBLIC_*` del frontend',
      language: 'JavaScript',
      brokenCode: 'const stripeSecret = import.meta.env.VITE_STRIPE_SECRET_KEY;',
      symptomOutput: 'Tu llave secreta queda visible en texto plano en el bundle JS de cualquier navegador',
      fixedCode: '// Usar secretos únicamente en el backend (process.env.STRIPE_SECRET_KEY)',
      whyItHappens: 'Todo lo prefijado `VITE_` o `NEXT_PUBLIC_` se incrusta directamente en el código público del cliente.',
    },
  },

  'm44-l3-inyeccion-sql': {
    predictionGate: {
      question: 'Si el usuario envía `email = "\' OR \'1\'=\'1"` en esta consulta concatenada, ¿qué ejecuta SQL?',
      codeLanguage: 'SQL',
      codeLines: [
        'sql = "SELECT * FROM users WHERE email = \'" + email + "\'"',
        '-- Resultado enviado a la BD:',
        'SELECT * FROM users WHERE email = \'\' OR \'1\'=\'1\'',
      ],
      options: [
        { id: 'a', label: 'Devuelve TODOS los usuarios de la tabla porque `\'1\'=\'1\'` siempre es verdadero', isCorrect: true },
        { id: 'b', label: 'Busca literalmente un usuario cuyo email sea `\' OR \'1\'=\'1`', isCorrect: false, whyTrap: 'Eso solo ocurre cuando usas consultas parametrizadas (`WHERE email = $1`), NO al concatenar strings.' },
        { id: 'c', label: 'Devuelve 0 filas siempre', isCorrect: false, whyTrap: '`OR \'1\'=\'1\'` vuelve verdadera la condición para cada fila.' },
      ],
      stepByStepTrace: [
        '1. La comilla cierra el string de `email`.',
        '2. `OR \'1\'=\'1\'` pasa a ser código SQL ejecutable.',
      ],
      explanation: 'Usa consultas parametrizadas (`?` / `$1`) para que las entradas del usuario jamás se interpreten como código SQL.',
    },
    commonMistake: {
      title: 'Concatenar variables con f-strings o template literals dentro de SQL',
      language: 'Python',
      brokenCode: 'cursor.execute(f"SELECT * FROM users WHERE email = \'{email}\'")',
      symptomOutput: 'Vulnerable a robo total de base de datos (SQL Injection)',
      fixedCode: 'cursor.execute("SELECT * FROM users WHERE email = ?", (email,))',
      whyItHappens: 'Pasar los valores como tupla/parámetro separado garantiza que el motor nunca los ejecute como SQL.',
    },
  },

  'm44-l4-xss-validacion': {
    predictionGate: {
      question: '¿Por qué `el.textContent = comentario` es seguro frente a `<img src=x onerror=alert(1)>` mientras que `el.innerHTML = comentario` es vulnerable?',
      codeLanguage: 'JavaScript',
      codeLines: [
        'const comentario = "<img src=x onerror=alert(1)>";',
        'box.textContent = comentario; // Seguro',
        'box.innerHTML = comentario;   // Vulnerable (XSS)',
      ],
      options: [
        { id: 'a', label: '`textContent` inserta texto literal inerte sin parsear HTML; `innerHTML` parsea etiquetas y ejecuta eventos JS', isCorrect: true },
        { id: 'b', label: '`innerHTML` bloquea automáticamente cualquier `onerror`', isCorrect: false, whyTrap: '`innerHTML` solo bloquea `<script>` directo, pero ejecuta `onerror`/`onload` de inmediato.' },
        { id: 'c', label: 'Ambos son igual de vulnerables', isCorrect: false, whyTrap: '`textContent` escapa caracteres HTML y nunca ejecuta scripts.' },
      ],
      stepByStepTrace: [
        '1. `textContent` muestra literalmente el texto `<img...>` en pantalla.',
        '2. `innerHTML` crea la imagen rota y dispara `onerror=alert(1)`.',
      ],
      explanation: 'Nunca inyectes entrada de usuario en `innerHTML` o `dangerouslySetInnerHTML` sin sanitización estricta.',
    },
    commonMistake: {
      title: 'Usar `dangerouslySetInnerHTML` o `innerHTML` con contenido escrito por usuarios',
      language: 'JavaScript',
      brokenCode: 'commentEl.innerHTML = userComment;',
      symptomOutput: 'Ejecución de JavaScript arbitrario (XSS) en sesiones de otros usuarios',
      fixedCode: 'commentEl.textContent = userComment; // O {userComment} en JSX',
      whyItHappens: 'Renderizar como texto plano escapado neutraliza el 100% de las etiquetas inyectadas.',
    },
  },

  'm44-l5-minimo-privilegio': {
    predictionGate: {
      question: 'Tu endpoint `/api/facturas/:id` tiene `requireAuth`, pero hace `findById(req.params.id)` sin verificar `user_id`. ¿Qué puede hacer el usuario #2?',
      codeLanguage: 'JavaScript',
      codeLines: [
        'app.get("/api/facturas/:id", requireAuth, async (req, res) => {',
        '  const f = await db.facturas.findById(req.params.id);',
        '  res.json(f);',
        '});',
      ],
      options: [
        { id: 'a', label: 'Leer las facturas privadas de cualquier otro cliente cambiando el `:id` en la URL (IDOR)', isCorrect: true },
        { id: 'b', label: 'Nada, porque `requireAuth` ya garantiza que solo vea sus propias facturas', isCorrect: false, whyTrap: '`requireAuth` solo verifica que inició sesión, no que sea dueño de ese recurso específico.' },
        { id: 'c', label: 'Solo puede ver sus propias facturas si el ID es par', isCorrect: false, whyTrap: 'Sin filtrar por `req.user.id`, accede a cualquier ID existente.' },
      ],
      stepByStepTrace: [
        '1. Usuario #2 tiene JWT válido → pasa `requireAuth`.',
        '2. Pide `/api/facturas/104` (del usuario #1) → el servidor se la entrega.',
      ],
      explanation: 'Filtra siempre por propiedad en el servidor: `WHERE id = $1 AND user_id = $2` usando `req.user.id`.',
    },
    commonMistake: {
      title: 'Confundir autenticación (`requireAuth`) con autorización por recurso (anti-IDOR)',
      language: 'JavaScript',
      brokenCode: 'const factura = await db.facturas.findById(req.params.id);',
      symptomOutput: 'Fuga masiva de datos entre cuentas (OWASP #1 Broken Access Control)',
      fixedCode: 'const factura = await db.facturas.findOne({ id: req.params.id, userId: req.user.id });',
      whyItHappens: 'Cada consulta sobre recursos privados debe incluir el `userId` extraído de la sesión verificada.',
    },
  },

  // === 5.1 QA y Testing (5) ===
  'm51-l1-casos-prueba': {
    predictionGate: {
      question: 'Para la regla "edad válida entre 18 y 120 inclusive", ¿cuál es el conjunto más efectivo de valores límite para detectar bugs `>` vs `>=`?',
      codeLanguage: 'QA / Testing',
      codeLines: [
        'Regla: es_mayor_de_edad(edad) -> True solo si 18 <= edad <= 120',
      ],
      options: [
        { id: 'a', label: '17, 18, 120, 121 (más negativos y texto "18")', isCorrect: true },
        { id: 'b', label: '25, 30, 35, 40', isCorrect: false, whyTrap: 'Todos caen en medio del mismo rango y no prueban ninguna frontera.' },
        { id: 'c', label: 'Solo 20', isCorrect: false, whyTrap: 'Un único caso feliz nunca detecta errores de frontera.' },
      ],
      stepByStepTrace: [
        '1. `17` y `18` verifican el límite inferior exacto.',
        '2. `120` y `121` verifican el límite superior exacto.',
      ],
      explanation: 'Los bugs de condicionales viven casi siempre en los valores límite (`n-1`, `n`, `n+1`).',
    },
    commonMistake: {
      title: 'Probar solo valores promedio dentro del camino feliz',
      language: 'Python',
      brokenCode: 'assert es_mayor_de_edad(25) is True  # No prueba 17, 18 ni "18"',
      symptomOutput: 'Bug `edad > 18` llega a producción bloqueando a personas de 18 años exactos',
      fixedCode: 'assert es_mayor_de_edad(17) is False\nassert es_mayor_de_edad(18) is True\nassert es_mayor_de_edad("18") is False',
      whyItHappens: 'Los valores frontera exponen errores *off-by-one* y coerciones de tipo al instante.',
    },
  },

  'm51-l2-reportar-bugs': {
    predictionGate: {
      question: '¿Cuál de estos dos reportes permite al desarrollador reproducir y arreglar el bug en 10 minutos?',
      codeLanguage: 'QA Report',
      codeLines: [
        'A) "El carrito no funciona, arreglen porfa."',
        'B) "Pasos: 1) Agregar item $50, 2) Aplicar cupón 100%. Esperado: $0 (200 OK). Actual: HTTP 500 ZeroDivisionError."',
      ],
      options: [
        { id: 'a', label: 'B (contiene pasos exactos, resultado esperado y resultado actual con error)', isCorrect: true },
        { id: 'b', label: 'A (es más breve y va al grano)', isCorrect: false, whyTrap: 'Sin pasos ni síntoma concreto el dev no sabe qué ocurrió ni cómo reproducirlo.' },
        { id: 'c', label: 'Ninguno; los bugs no deben escribirse', isCorrect: false, whyTrap: 'Un reporte escrito reproducible es la base del trabajo ordenado entre QA y Dev.' },
      ],
      stepByStepTrace: [
        '1. B da entrada exacta (`$50` + cupón 100%).',
        '2. Permite escribir un test unitario que reproduce el bug al instante.',
      ],
      explanation: 'Todo reporte de bug accionable incluye: Pasos, Esperado, Actual y Entorno/Evidencia.',
    },
    commonMistake: {
      title: 'Reportar bugs vagos sin pasos de reproducción ni mensaje de error',
      language: 'Markdown',
      brokenCode: 'Bug: "No me dejó pagar ayer en la tarde."',
      symptomOutput: 'El ticket rebota días enteros marcado como "No reproducible"',
      fixedCode: 'Pasos + Datos usados + Esperado + Actual + Status HTTP / Consola',
      whyItHappens: 'Sin pasos concretos, reproducir el fallo consume más tiempo que arreglarlo.',
    },
  },

  'm51-l3-pruebas-unitarias': {
    predictionGate: {
      question: 'En el patrón AAA (Arrange, Act, Assert) de una prueba unitaria, ¿qué hace cada bloque?',
      codeLanguage: 'Python',
      codeLines: [
        'subtotal, tasa = 19.99, 0.16         # 1',
        'resultado = calcular_iva(subtotal, tasa) # 2',
        'assert resultado == 3.20             # 3',
      ],
      options: [
        { id: 'a', label: '1: Arrange (prepara datos), 2: Act (ejecuta función), 3: Assert (verifica resultado)', isCorrect: true },
        { id: 'b', label: '1: Assert, 2: Arrange, 3: Act', isCorrect: false, whyTrap: 'Primero preparas (Arrange), luego ejecutas (Act) y al final verificas (Assert).' },
        { id: 'c', label: 'Las 3 líneas son solo comentarios', isCorrect: false, whyTrap: 'Si `resultado` no es `3.20`, `assert` falla el test automáticamente.' },
      ],
      stepByStepTrace: [
        '1. Arrange define `19.99` y `0.16`.',
        '2. Act llama `calcular_iva`.',
        '3. Assert confirma que devolvió `3.20` exactos.',
      ],
      explanation: 'AAA mantiene cada test unitario corto, legible y enfocado en un solo comportamiento.',
    },
    commonMistake: {
      title: 'Comparar dinero con decimales flotantes sin redondear (`19.99 * 0.16 === 3.1984`)',
      language: 'JavaScript',
      brokenCode: 'return subtotal * tasa; // 19.99 * 0.16 -> 3.1984000000000004',
      symptomOutput: 'Descuadres de centavos en facturación y fallos en asserts exactos',
      fixedCode: 'return Math.round(subtotal * tasa * 100) / 100; // 3.2',
      whyItHappens: 'La aritmética binaria IEEE-754 introduce imprecisiones en decimales; redondea o trabaja en centavos enteros.',
    },
  },

  'm51-l4-integracion-e2e': {
    predictionGate: {
      question: 'Tus 80 tests unitarios pasan en verde, pero al probar el checkout real falla porque el frontend envía `total` y el backend espera `amount`. ¿Qué tipo de test atrapa esto?',
      codeLanguage: 'Testing',
      codeLines: [
        'Frontend POST /checkout: { "total": 120 }',
        'Backend espera:          { "amount": 120 } -> 400 Bad Request',
      ],
      options: [
        { id: 'a', label: 'Un test de integración / E2E que pruebe el contrato real entre cliente y API', isCorrect: true },
        { id: 'b', label: 'Agregar 50 tests unitarios más con mocks desconectados', isCorrect: false, whyTrap: 'Los mocks hechos a mano pueden asumir el campo viejo y seguir pasando en verde mientras producción falla.' },
        { id: 'c', label: 'Ningún test puede detectar diferencias de nombres de campos', isCorrect: false, whyTrap: 'Un test de integración o E2E lo detecta en la primera ejecución.' },
      ],
      stepByStepTrace: [
        '1. Unitarios validan cada pieza aislada.',
        '2. Integración/E2E validan que las piezas realmente encajan entre sí.',
      ],
      explanation: 'Combina tests unitarios rápidos con tests de integración/E2E sobre los flujos críticos de negocio.',
    },
    commonMistake: {
      title: 'Probar todo con mocks falsos sin ningún test de integración en el flujo crítico',
      language: 'JavaScript',
      brokenCode: '// Mock devuelve { ok: true } siempre, ocultando que la ruta real cambió a /v2/checkout',
      symptomOutput: 'CI 100% verde pero checkout caído en producción',
      fixedCode: '// 1 test de integración/E2E real recorriendo carrito -> pago -> confirmación',
      whyItHappens: 'Mockear todas las fronteras evita verificar si los contratos reales siguen coincidiendo.',
    },
  },

  'm51-l5-que-automatizar-primero': {
    predictionGate: {
      question: 'Tienes tiempo para automatizar solo 3 tests antes del lanzamiento. ¿Qué 3 eliges para CI?',
      codeLanguage: 'Priorización CI',
      codeLines: [
        'A) Login/Auth, Cálculo de cobro, Permisos anti-IDOR',
        'B) Color del footer, Texto "Acerca de", Animación de hover',
      ],
      options: [
        { id: 'a', label: 'A (flujos de mayor impacto en ingresos y seguridad, con ejecución rápida en CI)', isCorrect: true },
        { id: 'b', label: 'B (porque son más fáciles de escribir)', isCorrect: false, whyTrap: 'Un bug en el color del footer no tumba el negocio; uno en cobros o permisos sí.' },
        { id: 'c', label: 'Ninguno hasta tener 6 meses libres', isCorrect: false, whyTrap: '3 tests críticos en CI ya previenen la mayoría de incidentes graves.' },
      ],
      stepByStepTrace: [
        '1. Evalúa impacto de negocio × probabilidad de regresión.',
        '2. Automatiza primero Auth, Pagos y Permisos en GitHub Actions.',
      ],
      explanation: 'Prioriza siempre pruebas rápidas sobre los flujos donde un fallo cuesta dinero, datos o confianza.',
    },
    commonMistake: {
      title: 'Correr tests solo "cuando te acuerdas" en tu PC sin integrarlos al CI',
      language: 'YAML',
      brokenCode: '# Sin workflow .github/workflows/ci.yml',
      symptomOutput: 'Alguien hace merge de un PR que rompe 4 tests sin darse cuenta',
      fixedCode: '# En ci.yml: npm ci && npm run lint && npm test && npm run build',
      whyItHappens: 'El CI garantiza que ningún PR roto pueda llegar a `main`.',
    },
  },

  // === 5.6 Proyecto Final Integrador (5) ===
  'm56-p1-idea-mvp': {
    predictionGate: {
      question: 'Tienes 3 semanas para tu proyecto final de portafolio. ¿Cuál alcance impresiona más a un equipo técnico?',
      codeLanguage: 'Portafolio',
      codeLines: [
        'Opción 1: Gestor de inventario acotado con auth, API, SQL, tests y deploy HTTPS vivo.',
        'Opción 2: Clon de ERP con 8 módulos a medias sin deploy ni pruebas.',
      ],
      options: [
        { id: 'a', label: 'Opción 1: un flujo real completo en producción demuestra ingeniería real de punta a punta', isCorrect: true },
        { id: 'b', label: 'Opción 2: más carpetas siempre se ven mejor aunque no funcione', isCorrect: false, whyTrap: 'Un proyecto roto o sin desplegar resta puntos frente a uno sólido y verificable.' },
        { id: 'c', label: 'Subir solo un README sin código', isCorrect: false, whyTrap: 'El portafolio debe demostrar código real y funcionando.' },
      ],
      stepByStepTrace: [
        '1. Alcance vertical acotado = 100% terminable en 3 semanas.',
        '2. Incluye URL viva, tests y decisiones documentadas.',
      ],
      explanation: 'Calidad, foco y despliegue real superan siempre a un proyecto gigante inconcluso.',
    },
    commonMistake: {
      title: 'Definir un alcance inabarcable que impide llegar al despliegue y a las pruebas',
      language: 'Markdown',
      brokenCode: 'MVP: Chat en vivo + Pagos + App Móvil + IA + Panel Admin en 15 días',
      symptomOutput: 'Nada desplegado ni presentable al final del plazo',
      fixedCode: 'MVP: 1 flujo central completo (CRUD + Auth + BD + Tests + Deploy HTTPS)',
      whyItHappens: 'Recortar alcance al principio es lo que permite terminar con nivel profesional.',
    },
  },

  'm56-p2-diseno-modelo-datos': {
    predictionGate: {
      question: '¿Por qué es un error guardar `"Teclado:2,Mouse:1"` en una sola columna `productos_csv` dentro de `pedidos`?',
      codeLanguage: 'SQL',
      codeLines: [
        'pedidos(id, cliente_id, productos_csv)',
        '-- (1, 5, "Teclado:2,Mouse:1")',
      ],
      options: [
        { id: 'a', label: 'Impide usar llaves foráneas, `JOIN`s, agregaciones `SUM` y rompe la Primera Forma Normal', isCorrect: true },
        { id: 'b', label: 'Porque SQL no puede guardar comas en un texto', isCorrect: false, whyTrap: 'SQL puede guardar texto, pero empaquetar relaciones ahí destruye la integridad y consultas.' },
        { id: 'c', label: 'No es un error; es el estándar recomendado', isCorrect: false, whyTrap: 'Relaciones N:M deben modelarse con una tabla intermedia `pedido_items`.' },
      ],
      stepByStepTrace: [
        '1. Separas `pedido_items(id, pedido_id FK, producto_id FK, cantidad, precio_unitario)`.',
        '2. Obtienes integridad referencial y reportes exactos.',
      ],
      explanation: 'Modelar bien tablas y relaciones antes de codificar evita migraciones dolorosas después.',
    },
    commonMistake: {
      title: 'No guardar `precio_unitario` histórico dentro de `pedido_items`',
      language: 'SQL',
      brokenCode: 'pedido_items(pedido_id, producto_id, cantidad) -- Sin precio_unitario',
      symptomOutput: 'Cuando subes el precio de un producto hoy, se alteran todas las facturas del año pasado',
      fixedCode: 'pedido_items(id, pedido_id, producto_id, cantidad, precio_unitario REAL NOT NULL)',
      whyItHappens: 'Las ventas pasadas deben congelar el precio exacto al que se facturaron.',
    },
  },

  'm56-p3-codigo-api': {
    predictionGate: {
      question: 'Tu botón "Crear pedido" dispara un `POST /api/pedidos` que tarda 1.5 s. Si no deshabilitas el botón durante `isLoading`, ¿qué pasa si el usuario hace 3 clics impacientes?',
      codeLanguage: 'JavaScript',
      codeLines: [
        'async function onConfirmar() {',
        '  await fetch("/api/pedidos", { method: "POST", body });',
        '}',
      ],
      options: [
        { id: 'a', label: 'Se envían 3 peticiones `POST` simultáneas creando 3 pedidos/cobros duplicados', isCorrect: true },
        { id: 'b', label: 'El navegador cancela los clics extra automáticamente', isCorrect: false, whyTrap: 'Cada clic ejecuta el handler y lanza un nuevo `fetch`.' },
        { id: 'c', label: 'El servidor siempre ignora los clics 2 y 3', isCorrect: false, whyTrap: 'Solo si implementaste idempotencia en el servidor; además la UI debe bloquear doble clic.' },
      ],
      stepByStepTrace: [
        '1. Deshabilitas el botón con `disabled={isLoading}`.',
        '2. En el backend respaldas con validación e idempotencia.',
      ],
      explanation: 'Toda llamada HTTP en UI debe gestionar `loading`, `error`, `empty` y `data`.',
    },
    commonMistake: {
      title: 'No mostrar estado de carga ni de error cuando falla una petición HTTP',
      language: 'JavaScript',
      brokenCode: 'const data = await (await fetch("/api/pedidos")).json();\nsetPedidos(data.items);',
      symptomOutput: 'Pantalla en blanco (`Cannot read properties of undefined`) cuando el servidor devuelve 500',
      fixedCode: 'try { setLoading(true); ... if (!res.ok) throw new Error(...); } catch (e) { setError(e.message); } finally { setLoading(false); }',
      whyItHappens: 'Asumir que la red nunca falla rompe la experiencia ante cualquier error real.',
    },
  },

  'm56-p4-qa-seguridad': {
    predictionGate: {
      question: 'Antes de publicar tu proyecto final ves que `users.password` se guarda en texto plano. ¿Cuál es el estándar correcto?',
      codeLanguage: 'AppSec',
      codeLines: [
        'A) Guardar password tal cual ("miClave123")',
        'B) Guardar hash con bcrypt o Argon2 (con sal única automática)',
      ],
      options: [
        { id: 'a', label: 'B: bcrypt o Argon2 (lentos a propósito y con sal única por usuario)', isCorrect: true },
        { id: 'b', label: 'A: si la base de datos es privada nadie la verá', isCorrect: false, whyTrap: 'Cualquier fuga de backup o SQLi expondría las contraseñas de todos los usuarios.' },
        { id: 'c', label: 'Codificar la contraseña en Base64', isCorrect: false, whyTrap: 'Base64 es reversible al instante y no ofrece ninguna seguridad.' },
      ],
      stepByStepTrace: [
        '1. Al registrar: `hash = bcrypt.hash(password, 12)`.',
        '2. Al iniciar sesión: `bcrypt.compare(password, hash)`.',
      ],
      explanation: 'Nunca guardes contraseñas en texto plano ni con hashes rápidos sin sal (MD5/SHA-1).',
    },
    commonMistake: {
      title: 'Publicar el proyecto final sin correr pruebas ni revisar secretos en Git',
      language: 'Bash',
      brokenCode: 'git push origin main  # Sin tests, sin audit, con .env rastreado',
      symptomOutput: 'Mala impresión inmediata en revisiones técnicas y riesgo de fuga de claves',
      fixedCode: 'npm run lint && npm test && npm run build && git status',
      whyItHappens: 'Un checklist breve de 5 minutos antes de publicar garantiza calidad profesional.',
    },
  },

  'm56-p5-despliegue-presentacion': {
    predictionGate: {
      question: 'Desplegaste tu app Vite en `https://usuario.github.io/mi-app/`, pero la consola muestra `404` en `/assets/index.js`. ¿Qué falló?',
      codeLanguage: 'Vite Config',
      codeLines: [
        '// vite.config.ts sin configurar `base`',
        'GET https://usuario.github.io/assets/index.js -> 404 Not Found',
      ],
      options: [
        { id: 'a', label: 'Faltó configurar `base: "/mi-app/"` (o `"./"`) en `vite.config.ts` para subrutas de GitHub Pages', isCorrect: true },
        { id: 'b', label: 'GitHub Pages no soporta archivos JavaScript', isCorrect: false, whyTrap: 'Los soporta perfecto cuando los assets se resuelven bajo la subcarpeta `/mi-app/`.' },
        { id: 'c', label: 'Faltó instalar React en el servidor de GitHub', isCorrect: false, whyTrap: 'El bundle ya está compilado en `dist/`; solo buscó en la raíz equivocada.' },
      ],
      stepByStepTrace: [
        '1. Sin `base`, busca `/assets/...` en la raíz del dominio.',
        '2. Con `base: "/mi-app/"`, carga `https://usuario.github.io/mi-app/assets/...` (200 OK).',
      ],
      explanation: 'Prueba siempre tu URL pública en ventana de incógnito tras cada deploy.',
    },
    commonMistake: {
      title: 'No probar la URL desplegada en incógnito ni verificar que el README funcione desde cero',
      language: 'Checklist',
      brokenCode: '// Funciona en mi localhost con caché y .env local -> dar por terminado',
      symptomOutput: 'El reclutador abre el enlace y encuentra pantalla en blanco o error 404',
      fixedCode: '// Smoke test completo en incógnito + clonar repo en carpeta nueva siguiendo README',
      whyItHappens: 'Tu máquina local oculta dependencias faltantes, variables no documentadas y rutas rotas.',
    },
  },

  // === 6.1 Comunicación y Code Reviews (4) ===
  'm61-l1-pedir-ayuda-ingeniero': {
    predictionGate: {
      question: '¿Qué mensaje destraba un error en 3 minutos en lugar de 2 horas?',
      codeLanguage: 'Comunicación',
      codeLines: [
        'A) "Hola, ¿estás? No me sirve el backend."',
        'B) "Al correr `POST /login` en local recibo 401. Ya verifiqué `.env` y seed de BD; el log dice `invalid signature`. ¿Usamos otro JWT_SECRET en dev?"',
      ],
      options: [
        { id: 'a', label: 'B (da contexto, error exacto, hipótesis descartadas y pregunta puntual en 1 mensaje)', isCorrect: true },
        { id: 'b', label: 'A (es mejor saludar primero y esperar respuesta antes de contar el problema)', isCorrect: false, whyTrap: 'Dividir el saludo del problema ("No Hello") añade horas de espera innecesaria.' },
        { id: 'c', label: 'Mandar 10 signos de interrogación seguidos', isCorrect: false, whyTrap: 'Genera estrés sin aportar ningún dato técnico.' },
      ],
      stepByStepTrace: [
        '1. B permite que un colega diagnostique al leerlo en 20 segundos.',
        '2. A obliga a 4 rondas de preguntas de ida y vuelta.',
      ],
      explanation: 'Pide ayuda en 1 solo mensaje autocontenido: objetivo, error exacto, qué probaste y pregunta concreta.',
    },
    commonMistake: {
      title: 'Enviar "Hola" y esperar a que respondan antes de explicar la duda técnica',
      language: 'Chat',
      brokenCode: '10:00: "Hola"\n10:45 (colega): "Hola, dime"\n11:10: "Es que me falla un test..."',
      symptomOutput: 'Más de 1 hora perdida para una respuesta que tomaba 1 minuto',
      fixedCode: '10:00: "Hola! En el test de checkout me sale X tras probar Y. ¿Sabes si cambió Z?"',
      whyItHappens: 'En comunicación asíncrona, cada turno innecesario cuesta decenas de minutos.',
    },
  },

  'm61-l2-code-reviews-constructivos': {
    predictionGate: {
      question: 'Ves un error N+1 en el PR de un compañero. ¿Cuál comentario sigue las buenas prácticas de Code Review?',
      codeLanguage: 'Code Review',
      codeLines: [
        'A) "¿Cómo pudiste escribir un N+1 aquí? Esto va a tumbar todo."',
        'B) "[Bloqueante] Este `await` dentro del `for` genera N+1 queries. Si lo cambiamos por un `WHERE id IN (...)` reducimos a 1 consulta. ¿Te parece si lo ajustamos?"',
      ],
      options: [
        { id: 'a', label: 'B (enfocado en el código y su impacto objetivo, con solución concreta y tono respetuoso)', isCorrect: true },
        { id: 'b', label: 'A (la dureza personal hace aprender más rápido)', isCorrect: false, whyTrap: 'Los ataques personales generan defensiva y rompen la colaboración del equipo.' },
        { id: 'c', label: 'Aprobar el PR sin comentar nada para evitar incomodidad', isCorrect: false, whyTrap: 'Dejar pasar un N+1 degrada producción.' },
      ],
      stepByStepTrace: [
        '1. B etiqueta severidad (`[Bloqueante]`).',
        '2. Explica causa técnica y propone solución sin atacar a la persona.',
      ],
      explanation: 'Sé duro con los problemas técnicos y amable con las personas.',
    },
    commonMistake: {
      title: 'Mezclar preferencias personales menores con bugs bloqueantes sin distinguir prioridad',
      language: 'Code Review',
      brokenCode: 'Dejar 25 comentarios sobre nombres subjetivos sin marcar cuáles bloquean el merge',
      symptomOutput: 'PR estancado días enteros y frustración del autor',
      fixedCode: 'Marcar `[Bloqueante]` para bugs/seguridad y `[Nit / Opcional]` para sugerencias menores',
      whyItHappens: 'Indicar claramente qué es obligatorio y qué es opcional acelera la revisión.',
    },
  },

  'm61-l3-traducir-tecnico-negocio': {
    predictionGate: {
      question: '¿Qué explicación ayuda a Dirección a aprobar 1 semana de trabajo técnico?',
      codeLanguage: 'Comunicación',
      codeLines: [
        'A) "Necesitamos refactorizar la complejidad ciclomática del servicio de stock."',
        'B) "Hoy tenemos 4 errores de stock por semana que generan reembolsos y retrasan entregas. Invertir 1 semana elimina esos incidentes y ahorra ~30% de tiempo en futuros cambios."',
      ],
      options: [
        { id: 'a', label: 'B (traduce la deuda técnica a impacto en clientes, costo evitado y velocidad)', isCorrect: true },
        { id: 'b', label: 'A (es más técnica y precisa para Dirección)', isCorrect: false, whyTrap: 'Sin impacto de negocio visible, la jerga interna suele ser rechazada.' },
        { id: 'c', label: 'No pedir tiempo y hacer el refactor a escondidas', isCorrect: false, whyTrap: 'Rompe la transparencia y genera sorpresas en entregas.' },
      ],
      stepByStepTrace: [
        '1. B conecta causa técnica con dolor de negocio.',
        '2. Permite tomar una decisión informada de inversión.',
      ],
      explanation: 'Habla siempre de impacto en usuarios, riesgo evitado, tiempo y costo al comunicarte con áreas no técnicas.',
    },
    commonMistake: {
      title: 'Responder "por arquitectura no se puede" sin explicar impacto ni dar alternativas',
      language: 'Comunicación',
      brokenCode: '"Técnicamente es imposible tener eso mañana, la arquitectura no lo permite."',
      symptomOutput: 'El cliente percibe bloqueo y escala el problema a gerencia',
      fixedCode: '"Sacar 12 meses al vuelo frena los cobros; para mañana podemos dar el último trimestre seguro y el jueves el anual en segundo plano."',
      whyItHappens: 'Ofrecer opciones viables te convierte en aliado estratégico en vez de cuello de botella.',
    },
  },

  'm61-l4-comunicacion-asincrona': {
    predictionGate: {
      question: 'Tu equipo está en 3 zonas horarias y debes definir un formato de respuesta API. ¿Cómo lo cierras sin perder 2 días agendando llamada?',
      codeLanguage: 'Trabajo Remoto',
      codeLines: [
        'Propuesta escrita en hilo: JSON paginado (3 pros, 1 contra).',
        'Plazo: "Si no hay objeciones antes de mañana 12:00 UTC, avanzamos."',
      ],
      options: [
        { id: 'a', label: 'Publicar la propuesta con contexto, trade-offs y fecha límite de objeciones (decisión asíncrona)', isCorrect: true },
        { id: 'b', label: 'Agendar una llamada a las 3:00 AM de los compañeros en Europa', isCorrect: false, whyTrap: 'Falta de respeto por el horario ajeno cuando un hilo escrito basta.' },
        { id: 'c', label: 'No avisar a nadie y cambiar el contrato por tu cuenta', isCorrect: false, whyTrap: 'Rompe la integración con el resto del equipo.' },
      ],
      stepByStepTrace: [
        '1. Cada zona horaria lee y comenta en su horario laboral.',
        '2. Al cumplirse el plazo, la decisión queda cerrada sin bloqueo.',
      ],
      explanation: 'Proponer una opción concreta con fecha límite evita la parálisis en equipos distribuidos.',
    },
    commonMistake: {
      title: 'Abrir preguntas abiertas infinitas sin propuesta ni fecha límite ("¿qué opinan?")',
      language: 'Comunicación',
      brokenCode: '"Chicos, ¿qué opinan de cómo deberíamos exportar los reportes?"',
      symptomOutput: 'Hilo de 40 mensajes sin conclusión durante 4 días',
      fixedCode: '"Propongo opción A (pros/contras). Si nadie objeta antes del jueves 10:00, implemento A."',
      whyItHappens: 'Dar una recomendación por defecto enfoca el debate y acelera el consenso.',
    },
  },

  // === 6.4 Ética, Negocio y Empleabilidad (4) ===
  'm64-l1-como-funciona-empresa-software': {
    predictionGate: {
      question: 'Soporte recibe 30 tickets diarios por una pantalla confusa de pago. ¿Dónde aporta más valor Ingeniería esta semana?',
      codeLanguage: 'Negocio',
      codeLines: [
        'Opción 1: Arreglar la fricción de pago (reduce 30 tickets/día y frena cancelaciones).',
        'Opción 2: Reescribir una librería interna de iconos que ya funciona bien.',
      ],
      options: [
        { id: 'a', label: 'Opción 1: resuelve un dolor real de clientes, alivia a Soporte y protege ingresos', isCorrect: true },
        { id: 'b', label: 'Opción 2: Ingeniería solo debe enfocarse en refactorizaciones internas', isCorrect: false, whyTrap: 'El software existe para crear valor para usuarios y sostener el negocio.' },
        { id: 'c', label: 'Ignorar a Soporte porque no escriben código', isCorrect: false, whyTrap: 'Soporte es el radar directo de fallos reales en producción.' },
      ],
      stepByStepTrace: [
        '1. Escuchar a Soporte identifica un fallo de alto impacto.',
        '2. Arreglarlo genera retorno inmediato para clientes y empresa.',
      ],
      explanation: 'Entender cómo gana y retiene clientes tu empresa te convierte en un ingeniero de alto impacto.',
    },
    commonMistake: {
      title: 'Aislarse en el código sin entender qué problemas enfrentan los usuarios reales',
      language: 'Producto',
      brokenCode: 'Invertir 3 semanas en una mejora técnica que nadie pidió mientras el checkout falla',
      symptomOutput: 'Desalineación con el negocio y bajo impacto percibido',
      fixedCode: 'Alinear prioridades técnicas con métricas de usuario, soporte e ingresos',
      whyItHappens: 'El mejor código es el que resuelve el problema más importante en el momento correcto.',
    },
  },

  'm64-l2-uso-etico-ia-programar': {
    predictionGate: {
      question: 'Un asistente de IA te generó una función de validación de permisos. ¿Qué debes hacer ANTES de abrir el Pull Request?',
      codeLanguage: 'Ética IA',
      codeLines: [
        '// Código generado por IA (60 líneas) para validar roles',
        '// ¿Listo para git push?',
      ],
      options: [
        { id: 'a', label: 'Leer y entender cada línea, verificar dependencias y escribir tests de casos borde (roles inválidos, undefined, null)', isCorrect: true },
        { id: 'b', label: 'Subirlo directo sin leerlo porque la IA rara vez se equivoca', isCorrect: false, whyTrap: 'Los LLMs cometen errores sutiles en casos borde y seguridad; tú eres responsable del PR.' },
        { id: 'c', label: 'Pegar la base de datos de clientes en el chat de IA para que lo pruebe', isCorrect: false, whyTrap: 'Exponer PII/secretos en chats externos viola privacidad y seguridad.' },
      ],
      stepByStepTrace: [
        '1. Revisión humana línea por línea + verificación de seguridad.',
        '2. Pruebas automatizadas de casos borde antes del merge.',
      ],
      explanation: 'La IA acelera el borrador; tu criterio de ingeniería y tus tests garantizan calidad y ética.',
    },
    commonMistake: {
      title: 'Pegar secretos o datos personales (PII) de clientes en chats públicos de IA',
      language: 'Seguridad',
      brokenCode: '// Copiar 50 filas reales de clientes con correos y DNI en un chat externo',
      symptomOutput: 'Incidente de fuga de datos y violación de confidencialidad',
      fixedCode: '// Crear 5 filas sintéticas ficticias que reproduzcan exactamente el mismo bug',
      whyItHappens: 'Anonimizar los datos toma 2 minutos y elimina por completo el riesgo legal y de privacidad.',
    },
  },

  'm64-l3-cv-honesto-portafolio': {
    predictionGate: {
      question: '¿Qué versión de sección técnica genera más entrevistas reales y confianza con evaluadores?',
      codeLanguage: 'CV / Portafolio',
      codeLines: [
        'A) 25 logos de tecnologías (incluyendo 15 que solo viste en videos) y 0 links desplegados.',
        'B) 6 tecnologías que dominas + 2 proyectos desplegados con URL viva, tests y resultados medibles.',
      ],
      options: [
        { id: 'a', label: 'B (honestidad + evidencia verificable que puedes defender en vivo)', isCorrect: true },
        { id: 'b', label: 'A (cuantas más palabras clave mejor aunque no las sepas usar)', isCorrect: false, whyTrap: 'Fallar preguntas básicas sobre algo que pusiste en tu CV hace caer toda tu candidatura.' },
        { id: 'c', label: 'Barras de porcentaje "JavaScript 93%" sin proyectos', isCorrect: false, whyTrap: 'Los porcentajes son arbitrarios y no prueban experiencia real.' },
      ],
      stepByStepTrace: [
        '1. Evidencia verificable (URL + repo limpio + tests) demuestra capacidad real.',
        '2. Te permite guiar la entrevista sobre proyectos que conoces a fondo.',
      ],
      explanation: 'Un CV honesto respaldado por 2–3 proyectos reales vale más que cualquier lista inflada.',
    },
    commonMistake: {
      title: 'Incluir tecnologías en el CV que no puedes explicar ni usar en una prueba técnica',
      language: 'CV',
      brokenCode: 'Skills: Rust, Kubernetes, Kafka, Terraform (visto 1 vez en un tutorial de 15 min)',
      symptomOutput: 'Pérdida total de credibilidad ante la primera pregunta técnica',
      fixedCode: 'Skills: Python, TypeScript, React, SQL, Docker (con 2 proyectos reales enlazados)',
      whyItHappens: 'Todo lo que escribes en tu CV es invitación abierta a ser evaluado en vivo.',
    },
  },

  'm64-l4-entrevistas-metodo-star': {
    predictionGate: {
      question: 'En una entrevista conductual, ¿qué parte del Método STAR demuestra realmente TU nivel de ingeniería?',
      codeLanguage: 'Entrevista STAR',
      codeLines: [
        'S: Contexto breve (15%)',
        'T: Tu responsabilidad (15%)',
        'A: Decisiones y acciones concretas TUYAS (50%)',
        'R: Resultado medible y aprendizaje (20%)',
      ],
      options: [
        { id: 'a', label: 'A + R (las acciones técnicas específicas que tomaste tú y el impacto medible que produjeron)', isCorrect: true },
        { id: 'b', label: 'Pasar 4 minutos contando el trasfondo de la empresa sin decir qué hiciste tú', isCorrect: false, whyTrap: 'Si solo cuentas la Situación o hablas solo en "nosotros", el entrevistador no puede evaluar tu aporte.' },
        { id: 'c', label: 'Decir que nunca has tenido errores ni conflictos', isCorrect: false, whyTrap: 'Suena poco realista y desperdicia la oportunidad de mostrar criterio y madurez.' },
      ],
      stepByStepTrace: [
        '1. Mantén S y T breves (~25 segundos).',
        '2. Dedica el núcleo a tus acciones técnicas concretas y cierra con métricas reales.',
      ],
      explanation: 'Ensayar 3–4 historias STAR propias en menos de 2 minutos transforma tus entrevistas.',
    },
    commonMistake: {
      title: 'Hablar en abstracto ("siempre trabajo duro") sin contar un caso real concreto',
      language: 'Entrevista',
      brokenCode: '"Cuando hay un bug nos organizamos bien en equipo y lo sacamos adelante."',
      symptomOutput: 'El entrevistador no obtiene evidencia concreta de tu criterio técnico',
      fixedCode: 'Historia STAR concreta: qué falló, qué investigaste tú, qué trade-off elegiste y qué métrica mejoró',
      whyItHappens: 'Los entrevistadores evalúan evidencia específica del pasado, no adjetivos genéricos.',
    },
  },
};
