import {
  CommandEntry,
  EncyclopediaEntry,
  LanguageProfile,
  SrsCard,
} from '../types/atlas';

export interface HomeDemoScenario {
  id: string;
  label: string;
  description: string;
  inputLabel: string;
  inputUnit: string;
  inputMin: number;
  inputMax: number;
  inputStep: number;
  defaultInput: number;
  toggleLabel: string;
  defaultToggle: boolean;
  evaluate: (value: number, flag: boolean) => {
    pseudocode: Array<{ line: string; active: boolean }>;
    python: Array<{ line: string; active: boolean }>;
    javascript: Array<{ line: string; active: boolean }>;
    resultLabel: string;
    resultTone: 'ok' | 'info' | 'warn';
  };
}

export const HOME_DEMO_SCENARIOS: HomeDemoScenario[] = [
  {
    id: 'envio',
    label: 'Envío gratis',
    description: 'Decide si un pedido califica para entrega sin costo.',
    inputLabel: 'Compra',
    inputUnit: '$',
    inputMin: 15,
    inputMax: 90,
    inputStep: 5,
    defaultInput: 45,
    toggleLabel: 'Pase anual',
    defaultToggle: false,
    evaluate: (compra, pase) => {
      const gratis = compra >= 50 || pase;
      const total = gratis ? compra : compra + 6;
      return {
        pseudocode: [
          { line: `compra = ${compra}`, active: true },
          { line: `pase = ${pase ? 'VERDADERO' : 'FALSO'}`, active: true },
          { line: `SI compra >= 50 O pase ENTONCES`, active: true },
          { line: `    envio = 0`, active: gratis },
          { line: `SINO`, active: !gratis },
          { line: `    envio = 6`, active: !gratis },
          { line: `DEVOLVER compra + envio`, active: true },
        ],
        python: [
          { line: `compra = ${compra}`, active: true },
          { line: `pase = ${pase ? 'True' : 'False'}`, active: true },
          { line: `if compra >= 50 or pase:`, active: true },
          { line: `    envio = 0`, active: gratis },
          { line: `else:`, active: !gratis },
          { line: `    envio = 6`, active: !gratis },
          { line: `print(compra + envio)  # ${total}`, active: true },
        ],
        javascript: [
          { line: `const compra = ${compra};`, active: true },
          { line: `const pase = ${pase};`, active: true },
          { line: `const envio = (compra >= 50 || pase)`, active: true },
          { line: `  ? 0`, active: gratis },
          { line: `  : 6;`, active: !gratis },
          { line: `console.log(compra + envio); // ${total}`, active: true },
        ],
        resultLabel: gratis
          ? `Total $${total} · Envío gratis aplicado`
          : `Total $${total} · Incluye $6 de envío`,
        resultTone: gratis ? 'ok' : 'info',
      };
    },
  },
  {
    id: 'acceso',
    label: 'Control de acceso',
    description: 'Valida permisos antes de abrir un recurso privado.',
    inputLabel: 'Intentos fallidos',
    inputUnit: '',
    inputMin: 0,
    inputMax: 5,
    inputStep: 1,
    defaultInput: 1,
    toggleLabel: 'Clave válida',
    defaultToggle: true,
    evaluate: (intentos, claveOk) => {
      const bloqueado = intentos >= 3;
      const pasa = !bloqueado && claveOk;
      return {
        pseudocode: [
          { line: `intentos = ${intentos}`, active: true },
          { line: `claveValida = ${claveOk ? 'VERDADERO' : 'FALSO'}`, active: true },
          { line: `SI intentos >= 3 ENTONCES`, active: true },
          { line: `    DEVOLVER "Cuenta bloqueada"`, active: bloqueado },
          { line: `SI claveValida ENTONCES`, active: !bloqueado },
          { line: `    DEVOLVER "Acceso concedido"`, active: pasa },
          { line: `DEVOLVER "Clave incorrecta"`, active: !bloqueado && !claveOk },
        ],
        python: [
          { line: `intentos = ${intentos}`, active: true },
          { line: `clave_valida = ${claveOk ? 'True' : 'False'}`, active: true },
          { line: `if intentos >= 3:`, active: true },
          { line: `    estado = "Cuenta bloqueada"`, active: bloqueado },
          { line: `elif clave_valida:`, active: !bloqueado },
          { line: `    estado = "Acceso concedido"`, active: pasa },
          { line: `else: estado = "Clave incorrecta"`, active: !bloqueado && !claveOk },
        ],
        javascript: [
          { line: `const intentos = ${intentos};`, active: true },
          { line: `const claveValida = ${claveOk};`, active: true },
          { line: `if (intentos >= 3) return "Bloqueada";`, active: bloqueado },
          { line: `if (claveValida) return "Concedido";`, active: pasa },
          { line: `return "Clave incorrecta";`, active: !bloqueado && !claveOk },
        ],
        resultLabel: bloqueado
          ? 'Bloqueada por seguridad (3+ intentos)'
          : pasa
            ? 'Acceso concedido · Sesión lista'
            : 'Clave incorrecta · Reintentar',
        resultTone: bloqueado ? 'warn' : pasa ? 'ok' : 'info',
      };
    },
  },
  {
    id: 'descuento',
    label: 'Descuento por volumen',
    description: 'Calcula precio final según unidades en el carrito.',
    inputLabel: 'Unidades',
    inputUnit: 'u.',
    inputMin: 1,
    inputMax: 12,
    inputStep: 1,
    defaultInput: 6,
    toggleLabel: 'Cupón extra 5%',
    defaultToggle: false,
    evaluate: (unidades, cupon) => {
      const base = unidades * 10;
      const pct = (unidades >= 5 ? 15 : 0) + (cupon ? 5 : 0);
      const finalPrice = Number((base * (1 - pct / 100)).toFixed(2));
      return {
        pseudocode: [
          { line: `base = ${unidades} * 10  (${base})`, active: true },
          { line: `descuento = 0`, active: true },
          { line: `SI unidades >= 5 ENTONCES`, active: true },
          { line: `    descuento = 15%`, active: unidades >= 5 },
          { line: `SI cupon ENTONCES`, active: true },
          { line: `    descuento = descuento + 5%`, active: cupon },
          { line: `total = base * (1 - descuento)`, active: true },
        ],
        python: [
          { line: `base = ${unidades} * 10`, active: true },
          { line: `pct = 0.15 if ${unidades} >= 5 else 0.0`, active: true },
          { line: `if ${cupon ? 'True' : 'False'}:`, active: true },
          { line: `    pct += 0.05`, active: cupon },
          { line: `total = round(base * (1 - pct), 2)`, active: true },
          { line: `print(f"${finalPrice}")`, active: true },
        ],
        javascript: [
          { line: `const base = ${unidades} * 10;`, active: true },
          { line: `let pct = ${unidades} >= 5 ? 0.15 : 0;`, active: true },
          { line: `if (${cupon}) pct += 0.05;`, active: cupon },
          { line: `const total = +(base * (1 - pct)).toFixed(2);`, active: true },
          { line: `console.log(total); // ${finalPrice}`, active: true },
        ],
        resultLabel: `Total $${finalPrice} (${pct}% de ahorro aplicado)`,
        resultTone: pct > 0 ? 'ok' : 'info',
      };
    },
  },
];

export const SRS_CARDS: SrsCard[] = [
  {
    id: 'srs-variable',
    area: 'Código',
    term: 'Variable',
    question: '¿Qué es realmente una variable en la memoria del equipo?',
    analogy: 'Una caja etiquetada en una estantería: el nombre no cambia, pero el contenido sí puede reemplazarse.',
    answer: 'Un espacio reservado en memoria RAM identificado por un nombre simbólico que almacena un valor de un tipo determinado.',
    codeHint: 'precio = 45',
  },
  {
    id: 'srs-casting',
    area: 'Código',
    term: 'Conversión de tipos (Casting)',
    question: '¿Por qué "5" + "5" devuelve "55" y cómo obtienes 10?',
    analogy: 'Dos etiquetas de papel pegadas lado a lado no se suman como monedas hasta convertirlas a número.',
    answer: 'Con cadenas de texto el operador + concatena. Debes convertir explícitamente los valores con int()/Number() antes de operar.',
    codeHint: 'int("5") + int("5")  # 10',
  },
  {
    id: 'srs-primary-key',
    area: 'Bases de Datos',
    term: 'Clave Primaria (PRIMARY KEY)',
    question: '¿Para qué sirve una clave primaria en una tabla SQL?',
    analogy: 'El número de pasaporte de cada ciudadano: no puede repetirse ni quedar en blanco.',
    answer: 'Identifica de forma única e irrepetible cada fila de una tabla y permite enlazar registros de otras tablas mediante claves foráneas.',
    codeHint: 'id INTEGER PRIMARY KEY',
  },
  {
    id: 'srs-acid',
    area: 'Bases de Datos',
    term: 'Transacción ACID',
    question: '¿Por qué una transferencia bancaria debe ejecutarse dentro de una transacción?',
    analogy: 'O salen $100 de una cuenta y entran $100 en la otra, o no ocurre ningún movimiento.',
    answer: 'Garantiza atomicidad, consistencia, aislamiento y durabilidad: si falla un paso intermedio, ROLLBACK revierte todo sin dejar datos corruptos.',
    codeHint: 'BEGIN; UPDATE ...; UPDATE ...; COMMIT;',
  },
  {
    id: 'srs-index-sql',
    area: 'Bases de Datos',
    term: 'Índice B-Tree',
    question: '¿Por qué un índice acelera SELECT pero hace ligeramente más lento INSERT?',
    analogy: 'El índice alfabético de un libro te ahorra leer 500 páginas, pero debes actualizarlo cada vez que añades una página nueva.',
    answer: 'Mantiene una estructura ordenada auxiliar para localizar filas en tiempo logarítmico O(log n), pero el motor debe actualizarla en cada escritura.',
    codeHint: 'CREATE INDEX idx_email ON usuarios(email);',
  },
  {
    id: 'srs-git-branch',
    area: 'Infraestructura',
    term: 'Rama en Git (Branch)',
    question: '¿Por qué creamos una rama antes de desarrollar una nueva función?',
    analogy: 'Un borrador paralelo de un libro: corriges y pruebas capítulos enteros sin manchar el ejemplar publicado.',
    answer: 'Permite aislar cambios en una línea independiente de commits para revisarlos y probarlos antes de integrarlos a main.',
    codeHint: 'git switch -c feat/buscador',
  },
  {
    id: 'srs-hashmap',
    area: 'Código',
    term: 'Tabla Hash / Diccionario',
    question: '¿Qué ventaja clave ofrece un diccionario frente a buscar en una lista?',
    analogy: 'Casilleros con número de llave directa en lugar de abrir todas las puertas una por una.',
    answer: 'Acceso, inserción y búsqueda en tiempo promedio constante O(1) mediante una función hash sobre la clave.',
    codeHint: 'const mapa = new Map(); mapa.get("id_42");',
  },
  {
    id: 'srs-api-rest',
    area: 'Web',
    term: 'API REST',
    question: '¿Qué papel cumple una API REST entre el cliente y el servidor?',
    analogy: 'El mesero que recibe tu orden con reglas claras y trae el plato desde la cocina sin dejarte entrar a las ollas.',
    answer: 'Una interfaz sobre HTTP que expone recursos mediante URLs y verbos estándar (GET, POST, PUT, DELETE) devolviendo datos estructurados como JSON.',
    codeHint: 'GET /api/lecciones/1 -> 200 OK',
  },
  {
    id: 'srs-dns',
    area: 'Infraestructura',
    term: 'DNS (Sistema de Nombres de Dominio)',
    question: '¿Qué hace DNS antes de que tu navegador descargue una página web?',
    analogy: 'La libreta de contactos del teléfono: traduces un nombre fácil de recordar al número real al que debes marcar.',
    answer: 'Resuelve un nombre de dominio legible (ejemplo.dev) a su dirección IP numérica consultando cachés locales y servidores autoritativos.',
    codeHint: 'nslookup korabase.dev',
  },
  {
    id: 'srs-docker',
    area: 'Infraestructura',
    term: 'Contenedor Docker',
    question: '¿Qué diferencia práctica existe entre un contenedor y una máquina virtual?',
    analogy: 'La lunchera compartimentada: cada comida viaja aislada con sus propios utensilios dentro de la misma mochila, sin cargar otra cocina entera.',
    answer: 'El contenedor comparte el kernel del sistema operativo anfitrión, arrancando en milisegundos con mucho menos consumo de RAM.',
    codeHint: 'docker run --rm -p 3000:3000 mi-app',
  },
  {
    id: 'srs-sql-injection',
    area: 'Infraestructura',
    term: 'Inyección SQL',
    question: '¿Cómo se evita de raíz una inyección SQL?',
    analogy: 'Poner los datos dentro de un sobre cerrado para que el correo nunca los confunda con instrucciones de entrega.',
    answer: 'Usando siempre consultas parametrizadas (prepared statements) en lugar de concatenar entradas de usuario dentro del texto SQL.',
    codeHint: 'db.query("SELECT * FROM users WHERE id = $1", [id])',
  },
  {
    id: 'srs-testing-pyramid',
    area: 'Gestión y Calidad',
    term: 'Pirámide de pruebas (QA)',
    question: '¿Por qué conviene tener más pruebas unitarias que pruebas E2E?',
    analogy: 'Revisar cada tornillo en segundos antes de sacar el auto entero a la pista de pruebas.',
    answer: 'Las pruebas unitarias corren en milisegundos y aíslan fallos rápido; las E2E validan flujos críticos completos pero son más lentas y costosas.',
    codeHint: 'expect(calcularEnvio(55)).toBe(0);',
  },
];

export const ENCYCLOPEDIA_ENTRIES: EncyclopediaEntry[] = [
  {
    id: 'enc-variable',
    term: 'Variable y Tipo de Dato',
    category: 'Código',
    area: 'Código',
    stageRef: 1,
    oneLiner: 'Espacio con nombre en memoria donde guardas un valor temporal con formato definido.',
    analogyTitle: 'El frasco etiquetado',
    analogy: 'Un frasco transparente con etiqueta: la etiqueta dice qué representa y su forma determina si guarda números, texto o valores lógicos.',
    technical: 'En memoria RAM cada variable referencia una dirección que almacena primitivos (enteros, flotantes, booleanos) o referencias a objetos.',
    example: 'let intentos = 3; // Número entero',
  },
  {
    id: 'enc-big-o',
    term: 'Notación Big-O',
    category: 'Código',
    area: 'Código',
    stageRef: 3,
    oneLiner: 'Mide cómo crece el tiempo o la memoria de un algoritmo conforme aumentan los datos.',
    analogyTitle: 'Cocinar para 10 vs 1,000 invitados',
    analogy: 'Estimar si duplicar invitados duplica el tiempo de preparación (O(n)) o si se mantiene constante porque solo consultas un índice directo (O(1)).',
    technical: 'Describe el crecimiento asintótico en el peor caso: O(1) constante, O(log n) logarítmico, O(n) lineal, O(n log n) ordenamiento óptimo y O(n²) cuadrático.',
    example: 'Búsqueda binaria en arreglo ordenado -> O(log n)',
  },
  {
    id: 'enc-poo',
    term: 'Encapsulamiento (POO)',
    category: 'Arquitectura',
    area: 'Código',
    stageRef: 2,
    oneLiner: 'Oculta los detalles internos de un módulo y expone solo operaciones seguras.',
    analogyTitle: 'El tablero del automóvil',
    analogy: 'Usas el volante y el pedal de freno sin tocar el circuito hidráulico: la interfaz protege el mecanismo interno contra usos inválidos.',
    technical: 'Mantiene invariantes de dominio mediante propiedades privadas y métodos públicos que validan cada transición de estado.',
    example: 'cuenta.retirar(50); // Valida saldo antes de descontar',
  },
  {
    id: 'enc-capas',
    term: 'Arquitectura en Capas y API REST',
    category: 'Arquitectura',
    area: 'Web',
    stageRef: 3,
    oneLiner: 'Separa presentación, reglas de negocio y persistencia con contratos claros.',
    analogyTitle: 'El mesero y la cocina',
    analogy: 'El cliente hace su pedido al mesero (API/Controlador), el chef aplica la receta (Servicio) y la despensa entrega los ingredientes (Repositorio/DB).',
    technical: 'Desacopla rutas HTTP de la lógica de dominio y de los detalles SQL, permitiendo probar cada capa por separado y cambiar dependencias sin reescribir todo.',
    example: 'Router HTTP -> Servicio de Pedidos -> Repositorio SQLite',
  },
  {
    id: 'enc-acid',
    term: 'Transacciones ACID',
    category: 'Bases de Datos',
    area: 'Bases de Datos',
    stageRef: 2,
    oneLiner: 'Agrupa varias operaciones SQL para que todas triunfen juntas o ninguna se aplique.',
    analogyTitle: 'La transferencia bancaria',
    analogy: 'Si envías $100 a un amigo, el descuento en tu cuenta y el abono en la suya deben ocurrir como un solo bloque inseparable; si se corta la luz a mitad de camino, el dinero vuelve intacto.',
    technical: 'Atomicidad (todo o nada), Consistencia (reglas y claves intactas), Aislamiento (transacciones concurrentes sin pisarse) y Durabilidad (persistido en disco tras COMMIT).',
    example: 'BEGIN; UPDATE cuentas SET saldo = saldo - 100 WHERE id = 1; UPDATE cuentas SET saldo = saldo + 100 WHERE id = 2; COMMIT;',
  },
  {
    id: 'enc-sql-join',
    term: 'JOIN Relacional',
    category: 'Bases de Datos',
    area: 'Bases de Datos',
    stageRef: 1,
    oneLiner: 'Combina filas de dos o más tablas usando una columna en común (clave foránea).',
    analogyTitle: 'Cruzar dos listas con matrícula',
    analogy: 'Cruzar la lista de asistencia con el directorio escolar usando el número de matrícula para ver el correo de cada estudiante presente.',
    technical: 'INNER JOIN devuelve coincidencias en ambas tablas; LEFT JOIN conserva todas las filas de la tabla izquierda aunque no tengan pareja a la derecha.',
    example: 'SELECT p.id, u.nombre FROM pedidos p JOIN usuarios u ON p.usuario_id = u.id;',
  },
  {
    id: 'enc-redis',
    term: 'Caché en Memoria (Redis)',
    category: 'Bases de Datos',
    area: 'Bases de Datos',
    stageRef: 2,
    oneLiner: 'Almacén clave-valor en RAM para lecturas en sub-milisegundos con expiración.',
    analogyTitle: 'Ingredientes sobre la mesa',
    analogy: 'Tener sal y aceite a mano en la encimera en vez de caminar hasta el almacén del sótano cada vez que preparas un plato.',
    technical: 'Absorbe lecturas repetitivas antes de golpear la base principal usando TTL (Time To Live) y estrategias Cache-Aside.',
    example: 'SETEX tarifa:usd 300 "17.15"',
  },
  {
    id: 'enc-http',
    term: 'Ciclo Petición / Respuesta HTTP',
    category: 'Redes',
    area: 'Web',
    stageRef: 3,
    oneLiner: 'Protocolo sin estado que comunica navegadores, apps móviles y servidores.',
    analogyTitle: 'Correo con códigos de acuse',
    analogy: 'Envías una solicitud indicando qué quieres hacer (GET leer, POST crear, PUT actualizar, DELETE borrar) y recibes un sello numérico (200 bien, 201 creado, 404 no existe, 500 fallo).',
    technical: 'Cada intercambio incluye método, URI, cabeceras (headers) y cuerpo opcional; el servidor responde con status code, headers y payload JSON/HTML.',
    example: 'POST /api/pedidos -> 201 Created',
  },
  {
    id: 'enc-dns',
    term: 'DNS (Sistema de Nombres de Dominio)',
    category: 'Redes',
    area: 'Infraestructura',
    stageRef: 4,
    oneLiner: 'Traduce nombres legibles por humanos a direcciones IP numéricas en milisegundos.',
    analogyTitle: 'La libreta de contactos del teléfono',
    analogy: 'Tocas el nombre "Taller Central" en vez de memorizar doce dígitos: si el taller cambia de número, actualizas la libreta y sigues llamando igual.',
    technical: 'Sistema distribuido jerárquico (registros A, AAAA, CNAME, MX, TXT) con caché controlada por TTL.',
    example: 'korabase.dev -> 203.0.113.42',
  },
  {
    id: 'enc-docker',
    term: 'Contenedor e Imagen Docker',
    category: 'Infraestructura',
    area: 'Infraestructura',
    stageRef: 4,
    oneLiner: 'Empaqueta código y dependencias exactas para ejecutar igual en cualquier equipo.',
    analogyTitle: 'La lunchera compartimentada',
    analogy: 'Cada servicio viaja en su propio compartimento sellado con su receta y cubiertos exactos; así no mezcla sabores ni depende de qué platos tenga la cocina de destino.',
    technical: 'Una imagen es una plantilla inmutable por capas definida en un Dockerfile; un contenedor es una instancia viva aislada que comparte el kernel Linux del host.',
    example: 'docker build -t api:1.0 . && docker run -p 8080:8080 api:1.0',
  },
  {
    id: 'enc-ci-cd',
    term: 'CI/CD (Integración y Entrega Continua)',
    category: 'Infraestructura',
    area: 'Gestión y Calidad',
    stageRef: 5,
    oneLiner: 'Automatiza pruebas, compilación y despliegue tras cada cambio en Git.',
    analogyTitle: 'Inspección automática en línea de ensamble',
    analogy: 'Cada vez que un mecánico ajusta un tornillo, una estación automática verifica frenos, luces y alineación antes de dejar salir el vehículo.',
    technical: 'Pipelines declarativos ejecutan linters, tests unitarios y builds reproducibles en cada Pull Request antes de publicar.',
    example: 'git push -> lint -> test -> build -> deploy',
  },
  {
    id: 'enc-appsec',
    term: 'Autenticación, Autorización y Hash',
    category: 'Seguridad',
    area: 'Infraestructura',
    stageRef: 4,
    oneLiner: 'Verifica quién eres (AuthN), qué puedes hacer (AuthZ) y protege contraseñas.',
    analogyTitle: 'Pulsera de hotel y huella irrepetible',
    analogy: 'En recepción muestras tu identificación (autenticación), recibes una pulsera que decide a qué áreas entras (autorización) y tu clave nunca se anota en papel, solo su huella matemática irrepetible (hash).',
    technical: 'Combina contraseñas con Argon2/bcrypt + salt, sesiones HttpOnly o tokens firmados de vida corta y validación de permisos en servidor en cada endpoint.',
    example: 'argon2.verify(hashGuardado, claveIngresada)',
  },
  {
    id: 'enc-sqli',
    term: 'Inyección SQL y XSS (OWASP)',
    category: 'Seguridad',
    area: 'Infraestructura',
    stageRef: 4,
    oneLiner: 'Vulnerabilidades que ocurren cuando datos del usuario se ejecutan como código.',
    analogyTitle: 'El sobre sellado de mensajería',
    analogy: 'Si escribes la dirección y el contenido de la carta mezclados en el mismo renglón, el cartero puede confundir una frase con una orden de desvío. El sobre sellado separa datos de instrucciones.',
    technical: 'Previene SQLi con consultas parametrizadas (`?`, `$1`) y XSS escapando salida HTML, evitando `innerHTML` sin sanitizar y aplicando Content-Security-Policy.',
    example: 'db.prepare("SELECT * FROM usuarios WHERE email = ?").get(email)',
  },
];

export const COMMAND_ENTRIES: CommandEntry[] = [
  // Git
  {
    id: 'cmd-git-status',
    category: 'Git',
    command: 'git status',
    description: 'Muestra qué archivos modificaste, cuáles están en staging y en qué rama trabajas.',
    example: 'git status -s',
  },
  {
    id: 'cmd-git-branch',
    category: 'Git',
    command: 'git switch -c <rama>',
    description: 'Crea una rama nueva desde tu posición actual y te cambia a ella de inmediato.',
    example: 'git switch -c feat/login-local',
  },
  {
    id: 'cmd-git-add-commit',
    category: 'Git',
    command: 'git add . && git commit -m "<mensaje>"',
    description: 'Prepara los cambios modificados y guarda una fotografía permanente en el historial.',
    example: 'git add src/ && git commit -m "agrega validación de correo"',
  },
  {
    id: 'cmd-git-log',
    category: 'Git',
    command: 'git log --oneline --graph -n 10',
    description: 'Resume los últimos 10 commits y su árbol de ramas en un formato compacto.',
    example: 'git log --oneline --graph -n 8',
  },
  {
    id: 'cmd-git-diff',
    category: 'Git',
    command: 'git diff',
    description: 'Inspecciona línea por línea qué cambió antes de hacer staging o commit.',
    example: 'git diff --staged',
  },
  // SQL
  {
    id: 'cmd-sql-select',
    category: 'SQL',
    command: 'SELECT col FROM tabla WHERE condicion ORDER BY col DESC;',
    description: 'Consulta columnas puntuales filtrando y ordenando los resultados.',
    example: 'SELECT nombre, precio FROM productos WHERE stock > 0 ORDER BY precio DESC;',
  },
  {
    id: 'cmd-sql-join',
    category: 'SQL',
    command: 'SELECT a.col, b.col FROM tabla_a a JOIN tabla_b b ON a.b_id = b.id;',
    description: 'Combina filas relacionadas de dos tablas usando su clave foránea.',
    example: 'SELECT p.id, u.nombre, p.total FROM pedidos p JOIN usuarios u ON p.usuario_id = u.id;',
  },
  {
    id: 'cmd-sql-group',
    category: 'SQL',
    command: 'SELECT categoria, COUNT(*) FROM tabla GROUP BY categoria;',
    description: 'Agrupa registros por categoría para contar, sumar o promediar totales.',
    example: 'SELECT area, COUNT(*) AS total FROM lecciones GROUP BY area;',
  },
  {
    id: 'cmd-sql-explain',
    category: 'SQL',
    command: 'EXPLAIN QUERY PLAN <consulta>;',
    description: 'Verifica si el motor está aprovechando un índice o haciendo un escaneo completo.',
    example: 'EXPLAIN QUERY PLAN SELECT * FROM usuarios WHERE email = "ana@ejemplo.com";',
  },
  // Docker
  {
    id: 'cmd-docker-ps',
    category: 'Docker',
    command: 'docker ps -a',
    description: 'Lista todos los contenedores activos y detenidos con estado y puertos asignados.',
    example: 'docker ps --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"',
  },
  {
    id: 'cmd-docker-compose',
    category: 'Docker',
    command: 'docker compose up --build -d',
    description: 'Construye imágenes y levanta en segundo plano todo tu stack (API, DB, caché).',
    example: 'docker compose up --build -d',
  },
  {
    id: 'cmd-docker-logs',
    category: 'Docker',
    command: 'docker logs -f <contenedor> --tail 100',
    description: 'Sigue en tiempo real la salida de consola de un contenedor para depurar fallos.',
    example: 'docker logs -f api-local --tail 100',
  },
  {
    id: 'cmd-docker-exec',
    category: 'Docker',
    command: 'docker exec -it <contenedor> sh',
    description: 'Abre una terminal interactiva dentro de un contenedor en ejecución.',
    example: 'docker exec -it postgres-dev psql -U postgres',
  },
  // Linux/Bash
  {
    id: 'cmd-linux-ls',
    category: 'Linux/Bash',
    command: 'ls -la',
    description: 'Lista todos los archivos de la carpeta actual incluyendo ocultos (.env, .gitignore) y permisos.',
    example: 'ls -la src/',
  },
  {
    id: 'cmd-linux-grep',
    category: 'Linux/Bash',
    command: 'grep -rn "<texto>" .',
    description: 'Busca una palabra o función en todos los archivos mostrando ruta y número de línea.',
    example: 'grep -rn "calcularEnvio" src/',
  },
  {
    id: 'cmd-linux-port',
    category: 'Linux/Bash',
    command: 'lsof -i :3000',
    description: 'Descubre qué proceso está ocupando el puerto 3000 cuando el servidor avisa que ya está en uso.',
    example: 'lsof -i :3000',
  },
  {
    id: 'cmd-linux-chmod',
    category: 'Linux/Bash',
    command: 'chmod +x <script.sh>',
    description: 'Otorga permiso de ejecución a un script de automatización en Linux o macOS.',
    example: 'chmod +x scripts/backup.sh && ./scripts/backup.sh',
  },
  // PowerShell/CMD
  {
    id: 'cmd-ps-ls',
    category: 'PowerShell/CMD',
    command: 'Get-ChildItem -Force',
    description: 'Lista archivos y carpetas incluyendo ocultos en PowerShell (equivalente a ls -la).',
    example: 'Get-ChildItem -Force src\\',
  },
  {
    id: 'cmd-ps-find',
    category: 'PowerShell/CMD',
    command: 'Select-String -Path "src\\*" -Pattern "<texto>"',
    description: 'Busca texto dentro de archivos en PowerShell mostrando archivo y línea.',
    example: 'Select-String -Path "src\\*.ts" -Pattern "fetch"',
  },
  {
    id: 'cmd-ps-port',
    category: 'PowerShell/CMD',
    command: 'netstat -ano | findstr :3000',
    description: 'Identifica el PID del proceso que está usando el puerto 3000 en Windows CMD/PowerShell.',
    example: 'netstat -ano | findstr :3000',
  },
  {
    id: 'cmd-ps-env',
    category: 'PowerShell/CMD',
    command: '$env:PORT = "3000"',
    description: 'Define una variable de entorno temporal en la sesión actual de PowerShell.',
    example: '$env:NODE_ENV = "development"; npm run dev',
  },
  // HTTP
  {
    id: 'cmd-http-curl',
    category: 'HTTP',
    command: 'curl -i -X GET <url>',
    description: 'Envía una petición HTTP GET mostrando cabeceras de respuesta y código de estado.',
    example: 'curl -i https://api.ejemplo.dev/salud',
  },
  {
    id: 'cmd-http-post',
    category: 'HTTP',
    command: 'curl -X POST -H "Content-Type: application/json" -d \'{"k":"v"}\' <url>',
    description: 'Prueba un endpoint POST enviando un cuerpo JSON desde la terminal.',
    example: 'curl -X POST -H "Content-Type: application/json" -d \'{"total":55}\' http://localhost:3000/api/envio',
  },
];

export interface SetupStep {
  id: string;
  title: string;
  why: string;
  installByOs: {
    windows: string;
    macos: string;
    linux: string;
  };
  verifyCommand: string;
  notes?: string[];
}

export const SETUP_STEPS: SetupStep[] = [
  {
    id: 'setup-editor',
    title: '1. Editor de código (VS Code)',
    why: 'Resaltado de sintaxis, terminal integrada, soporte Git y depuración paso a paso sin configuraciones pesadas.',
    installByOs: {
      windows: 'winget install Microsoft.VisualStudioCode',
      macos: 'brew install --cask visual-studio-code',
      linux: 'sudo snap install code --classic',
    },
    verifyCommand: 'code --version',
  },
  {
    id: 'setup-git',
    title: '2. Control de versiones (Git)',
    why: 'Indispensable para guardar historial local, crear ramas seguras y colaborar en cualquier equipo.',
    installByOs: {
      windows: 'winget install Git.Git',
      macos: 'xcode-select --install',
      linux: 'sudo apt update && sudo apt install -y git',
    },
    verifyCommand: 'git --version',
  },
  {
    id: 'setup-node',
    title: '3. Node.js LTS (Web, TypeScript y APIs)',
    why: 'Ejecuta JavaScript y TypeScript tanto para interfaces modernas (React/Vite) como para servidores backend.',
    installByOs: {
      windows: 'winget install OpenJS.NodeJS.LTS',
      macos: 'brew install node@22',
      linux: 'curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs',
    },
    verifyCommand: 'node -v && npm -v',
  },
  {
    id: 'setup-python',
    title: '4. Python 3 (Lógica, scripts y datos)',
    why: 'El lenguaje más claro para practicar fundamentos, automatización y análisis de datos.',
    installByOs: {
      windows: 'winget install Python.Python.3.12',
      macos: 'brew install python@3.12',
      linux: 'sudo apt install -y python3 python3-venv python3-pip',
    },
    verifyCommand: 'python3 --version',
  },
  {
    id: 'setup-docker',
    title: '5. Docker (Contenedores locales y producción)',
    why: 'Te permite levantar PostgreSQL, Redis o tu app entera con un solo comando sin ensuciar tu sistema.',
    installByOs: {
      windows: 'winget install Docker.DockerDesktop',
      macos: 'brew install --cask docker',
      linux: 'curl -fsSL https://get.docker.com | sh && sudo usermod -aG docker $USER',
    },
    verifyCommand: 'docker --version && docker compose version',
  },
  {
    id: 'setup-sqlite',
    title: '6. SQLite CLI (Bases de datos locales)',
    why: 'Te permite abrir, consultar y respaldar tu archivo korabase-progreso.db directamente desde la terminal.',
    installByOs: {
      windows: 'winget install SQLite.SQLite',
      macos: 'brew install sqlite',
      linux: 'sudo apt install -y sqlite3',
    },
    verifyCommand: 'sqlite3 --version',
  },
  {
    id: 'setup-vscode-ext',
    title: '7. Extensiones útiles de VS Code',
    why: 'Un conjunto ligero y probado para formateo automático, Python, Docker, SQLite y Git sin ralentizar tu equipo.',
    installByOs: {
      windows: 'code --install-extension dbaeumer.vscode-eslint esbenp.prettier-vscode ms-python.python ms-azuretools.vscode-docker qwtel.sqlite-viewer eamodio.gitlens',
      macos: 'code --install-extension dbaeumer.vscode-eslint esbenp.prettier-vscode ms-python.python ms-azuretools.vscode-docker qwtel.sqlite-viewer eamodio.gitlens',
      linux: 'code --install-extension dbaeumer.vscode-eslint esbenp.prettier-vscode ms-python.python ms-azuretools.vscode-docker qwtel.sqlite-viewer eamodio.gitlens',
    },
    verifyCommand: 'code --list-extensions',
    notes: [
      'ESLint + Prettier: detectan errores y formatean tu código al guardar.',
      'Python (Microsoft): autocompletado, entornos virtuales y depurador.',
      'SQLite Viewer + Docker + GitLens: inspecciona tablas .db, contenedores e historial Git sin salir del editor.',
    ],
  },
];

export const LANGUAGE_PROFILES: LanguageProfile[] = [
  {
    id: 'python',
    name: 'Python',
    category: 'Lenguaje',
    paradigm: 'Multiparadigma · Dinámico',
    bestFor: 'Aprender desde cero, ciencia de datos, automatización, scripting y APIs claras.',
    curve: 'Suave',
    ecosystem: ['FastAPI', 'Django', 'Pandas', 'pytest'],
    snippet: `def saludar(nombre: str) -> str:\n    return f"Hola, {nombre}"\n\nprint(saludar("KoraBase"))`,
    relatedModules: [
      { id: 'etapa-1-fundamentos-programacion', label: '1.2 Fundamentos' },
      { id: 'etapa-4-ciencia-datos', label: '4.1 Ciencia de Datos' },
    ],
  },
  {
    id: 'javascript',
    name: 'JavaScript / TypeScript',
    category: 'Lenguaje',
    paradigm: 'Orientado a eventos · Tipado gradual (TS)',
    bestFor: 'Interfaces web interactivas, aplicaciones full-stack y herramientas de escritorio.',
    curve: 'Suave',
    ecosystem: ['React', 'Vite', 'Node.js', 'Vitest'],
    snippet: `function saludar(nombre: string): string {\n  return \`Hola, \${nombre}\`;\n}\nconsole.log(saludar("KoraBase"));`,
    relatedModules: [
      { id: 'etapa-1-fundamentos-programacion', label: '1.2 Fundamentos' },
      { id: 'etapa-3-frontend', label: '3.3 Frontend' },
    ],
  },
  {
    id: 'java',
    name: 'Java',
    category: 'Lenguaje',
    paradigm: 'Orientado a objetos · Tipado estático',
    bestFor: 'Sistemas bancarios, backends corporativos de alta concurrencia y ecosistema Android.',
    curve: 'Moderada',
    ecosystem: ['Spring Boot', 'Maven', 'JUnit', 'PostgreSQL'],
    snippet: `public class Main {\n  static String saludar(String nombre) {\n    return "Hola, " + nombre;\n  }\n}`,
    relatedModules: [
      { id: 'etapa-2-lenguajes-poo', label: '2.1 Lenguajes y POO' },
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
    ],
  },
  {
    id: 'csharp',
    name: 'C# (.NET)',
    category: 'Lenguaje',
    paradigm: 'Orientado a objetos · Tipado estático',
    bestFor: 'APIs empresariales rápidas, software de escritorio, videojuegos (Unity) y servicios en la nube.',
    curve: 'Moderada',
    ecosystem: ['ASP.NET Core', 'Entity Framework', 'LINQ', 'xUnit'],
    snippet: `string Saludar(string nombre) => $"Hola, {nombre}";\nConsole.WriteLine(Saludar("KoraBase"));`,
    relatedModules: [
      { id: 'etapa-2-lenguajes-poo', label: '2.1 Lenguajes y POO' },
      { id: 'etapa-3-analisis-diseno', label: '3.2 Análisis y Diseño' },
    ],
  },
  {
    id: 'react',
    name: 'React',
    category: 'Frontend y Móvil',
    paradigm: 'Declarativo · Componentes',
    bestFor: 'Construir interfaces reactivas escalables con estado predecible y componentes reutilizables.',
    curve: 'Suave',
    ecosystem: ['Vite', 'TypeScript', 'Tailwind CSS', 'React Router'],
    snippet: `export function Saludo({ nombre }: { nombre: string }) {\n  return <h1>Hola, {nombre}</h1>;\n}`,
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Frontend' },
      { id: 'etapa-5-proyecto-final', label: '5.6 Proyecto Final' },
    ],
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Backend y Datos',
    paradigm: 'Event Loop · Asíncrono no bloqueante',
    bestFor: 'APIs REST/JSON de alta concurrencia, tiempo real y compartir tipos TypeScript con el frontend.',
    curve: 'Suave',
    ecosystem: ['Express', 'Fastify', 'Zod', 'Prisma'],
    snippet: `app.get("/api/salud", (_req, res) => {\n  res.json({ ok: true });\n});`,
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' },
    ],
  },
  {
    id: 'sql-engines',
    name: 'SQLite / PostgreSQL',
    category: 'Backend y Datos',
    paradigm: 'Relacional · ACID',
    bestFor: 'SQLite brilla en apps locales/embebidas sin servidor; PostgreSQL domina producción concurrente y analítica.',
    curve: 'Suave',
    ecosystem: ['SQL Estándar', 'Índices B-Tree', 'JSONB', 'Window Functions'],
    snippet: `SELECT u.nombre, COUNT(p.id) AS pedidos\nFROM usuarios u\nLEFT JOIN pedidos p ON p.usuario_id = u.id\nGROUP BY u.id;`,
    relatedModules: [
      { id: 'etapa-1-bases-datos-sql', label: '1.3 SQL Relacional' },
      { id: 'etapa-2-dba', label: '2.3 Administración DBA' },
    ],
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'Backend y Datos',
    paradigm: 'NoSQL · Documentos JSON/BSON',
    bestFor: 'Catálogos con atributos variables, perfiles dinámicos y prototipado rápido con documentos anidados.',
    curve: 'Suave',
    ecosystem: ['Aggregation Pipeline', 'Índices compuestos', 'Atlas', 'Mongoose'],
    snippet: `db.productos.find(\n  { categoria: "libros", stock: { $gt: 0 } }\n).sort({ precio: 1 });`,
    relatedModules: [
      { id: 'etapa-2-bases-datos-nosql', label: '2.2 Bases NoSQL' },
    ],
  },
  {
    id: 'redis',
    name: 'Redis',
    category: 'Backend y Datos',
    paradigm: 'Clave-valor en RAM · Sub-milisegundo',
    bestFor: 'Caché con TTL, rate limiting, sesiones rápidas, colas de trabajo y contadores en tiempo real.',
    curve: 'Suave',
    ecosystem: ['TTL / EXPIRE', 'Pub/Sub', 'Streams', 'Sorted Sets'],
    snippet: `SETEX sesion:usr_42 1800 '{"rol":"editor"}'\nINCR visitas:inicio`,
    relatedModules: [
      { id: 'etapa-2-bases-datos-nosql', label: '2.2 Bases NoSQL' },
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
    ],
  },
  {
    id: 'docker-compose',
    name: 'Docker Compose',
    category: 'Infraestructura e IA',
    paradigm: 'Infraestructura declarativa (YAML)',
    bestFor: 'Definir y arrancar juntos tu API, base de datos, caché y proxy con entornos idénticos en cualquier máquina.',
    curve: 'Moderada',
    ecosystem: ['Dockerfiles', 'Volúmenes', 'Redes privadas', 'Healthchecks'],
    snippet: `services:\n  api:\n    build: .\n    ports: ["3000:3000"]\n    depends_on: [db]`,
    relatedModules: [
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
      { id: 'etapa-5-proyecto-final', label: '5.6 Proyecto Final' },
    ],
  },
  {
    id: 'caddy-nginx',
    name: 'Caddy / Nginx',
    category: 'Infraestructura e IA',
    paradigm: 'Proxy Inverso · Servidor Web',
    bestFor: 'Recibir tráfico HTTPS (TLS automático en Caddy), servir estáticos ultrarrápido y balancear carga hacia tu API.',
    curve: 'Moderada',
    ecosystem: ['HTTPS / TLS', 'Reverse Proxy', 'Compresión Gzip/Brotli', 'Load Balancing'],
    snippet: `miapp.ejemplo.dev {\n  reverse_proxy api:3000\n}`,
    relatedModules: [
      { id: 'etapa-4-redes', label: '4.2 Redes' },
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
    ],
  },
  {
    id: 'pwas',
    name: 'PWAs (Progressive Web Apps)',
    category: 'Frontend y Móvil',
    paradigm: 'Web instalable · Offline-First',
    bestFor: 'Ofrecer experiencia tipo app instalable desde el navegador con caché local, Service Workers y arranque sin internet.',
    curve: 'Suave',
    ecosystem: ['Web App Manifest', 'Service Worker', 'Cache API', 'IndexedDB'],
    snippet: `// manifest.webmanifest\n{\n  "name": "KoraBase Atlas",\n  "display": "standalone"\n}`,
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Frontend' },
      { id: 'etapa-5-gestion-innovacion', label: '5.5 Innovación' },
    ],
  },
  {
    id: 'capacitor',
    name: 'Capacitor',
    category: 'Frontend y Móvil',
    paradigm: 'Puente híbrido Web → iOS / Android',
    bestFor: 'Empaquetar tu aplicación React/Vite como app móvil nativa con acceso a cámara, archivos y notificaciones.',
    curve: 'Suave',
    ecosystem: ['iOS / Xcode', 'Android Studio', 'Plugins nativos', 'SQLite local'],
    snippet: `npx cap add android\nnpm run build && npx cap sync`,
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Frontend' },
      { id: 'etapa-5-proyecto-final', label: '5.6 Proyecto Final' },
    ],
  },
  {
    id: 'ia-agentes',
    name: 'IA / Agentes de Software',
    category: 'Infraestructura e IA',
    paradigm: 'Modelos + Herramientas + Evaluación',
    bestFor: 'Automatizar análisis, búsqueda semántica y flujos asistidos usando herramientas bien delimitadas, límites de costo y pruebas.',
    curve: 'Moderada',
    ecosystem: ['Structured Output', 'Function Calling', 'RAG', 'Evals'],
    snippet: `// Regla de ingeniería con IA:\n// 1) Contrato JSON estricto\n// 2) Permisos mínimos en herramientas\n// 3) Evaluar con casos de prueba reales`,
    relatedModules: [
      { id: 'etapa-4-ciencia-datos', label: '4.1 Ciencia de Datos' },
      { id: 'etapa-5-gestion-innovacion', label: '5.5 Innovación' },
    ],
  },
];
