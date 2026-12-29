import { LessonDeepGuide } from './deepGuidesTypes';

/**
 * 23 unique, hand-crafted deep guides covering 100% of Stage 3 Core:
 * - Module 3.1 Estructuras de Datos (6/6)
 * - Module 3.2 Análisis y Diseño de Sistemas (5/5)
 * - Module 3.3 Desarrollo Frontend (6/6)
 * - Module 3.4 Desarrollo Backend y APIs (6/6)
 */
export const DEEP_GUIDES_STAGE_3_CORE: Record<string, LessonDeepGuide> = {
  // =========================================================================
  // MÓDULO 3.1 · ESTRUCTURAS DE DATOS Y BIG-O (6/6)
  // =========================================================================
  'm31-l1-pilas-lifo': {
    lessonId: 'm31-l1-pilas-lifo',
    moduleCode: '3.1',
    plainLanguage:
      'Una pila (Stack) es como una torre de platos limpios: siempre pones el plato nuevo arriba (`push`) y siempre sacas primero el último que pusiste (`pop`). A esa regla se le llama LIFO (*Last In, First Out*).',
    underTheHood:
      'Tanto `push` como `pop` al final de un arreglo toman tiempo constante O(1) porque no necesitan mover otros elementos en memoria. El propio motor de Python, JavaScript o Java usa una pila real (*Call Stack*) para recordar qué función llamó a cuál y dónde regresar cuando termina cada `return`.',
    productionCase:
      'El botón "Deshacer" (Ctrl+Z) de un editor, el botón "Atrás" del navegador y el validador de paréntesis/JSON de un compilador (`parentesisBalanceados`) usan una pila: cada `(` hace `push` y cada `)` hace `pop` comprobando que la pila no esté vacía.',
    whyItBreaks:
      'El fallo clásico al validar paréntesis es solo contar cuántos `(` y `)` hay sin usar pila: `")("` tiene uno de cada uno pero está mal ordenado. Regla práctica: haz `pop` solo si la pila tiene elementos (si está vacía al ver `)`, devuelve `false` de inmediato) y al final exige `pila.length === 0`.',
  },

  'm31-l2-colas-fifo': {
    lessonId: 'm31-l2-colas-fifo',
    moduleCode: '3.1',
    plainLanguage:
      'Una cola (Queue) es exactamente como la fila de una panadería: la primera persona que llega es la primera en ser atendida (FIFO: *First In, First Out*).',
    underTheHood:
      'En Python usar `lista.pop(0)` (o `array.shift()` en JS) cuesta O(n) porque obliga a desplazar todos los elementos restantes una posición a la izquierda; para colas reales de alto volumen se usa `collections.deque` (O(1) en ambos extremos) o brokers dedicados como RabbitMQ/SQS.',
    productionCase:
      'En producción, una cola de impresión, un sistema de turnos de soporte o una cola de envío de correos procesa tareas en orden de llegada sin congelar la petición HTTP del usuario mientras se genera un PDF pesado.',
    whyItBreaks:
      'Hacer `pop(0)` en un arreglo de 100,000 elementos dentro de un bucle degrada el rendimiento a O(n²) y congela el servidor. Regla práctica: usa `deque` en Python o un índice puntero (`head`) en JS cuando necesites colas eficientes en memoria.',
  },

  'm31-l3-listas-enlazadas': {
    lessonId: 'm31-l3-listas-enlazadas',
    moduleCode: '3.1',
    plainLanguage:
      'Una lista enlazada es como una búsqueda del tesoro donde cada pista (nodo) tiene un valor y una flecha (`siguiente`) que te dice dónde está la siguiente pista, terminando cuando una flecha apunta a `null`/`None`.',
    underTheHood:
      'A diferencia de un arreglo contiguo en RAM, los nodos de una lista enlazada pueden vivir dispersos en el *heap*. Insertar o borrar al inicio es O(1) cambiando solo un puntero, pero acceder al elemento número `k` cuesta O(n) porque debes caminar nodo por nodo desde `cabeza`.',
    productionCase:
      'Las listas doblemente enlazadas son el corazón de las cachés **LRU** (*Least Recently Used*, como las de Redis o navegadores): combinadas con un mapa hash permiten mover el elemento recién usado al frente y expulsar el más viejo en O(1).',
    whyItBreaks:
      'Olvidar comprobar `nodo !== null` antes de leer `nodo.siguiente` provoca `NullPointerException`/`TypeError`, y olvidar avanzar `nodo = nodo.siguiente` causa un bucle infinito. Regla práctica: protege siempre el caso `cabeza === null` y avanza el puntero en cada vuelta del `while`.',
  },

  'm31-l4-tablas-hash': {
    lessonId: 'm31-l4-tablas-hash',
    moduleCode: '3.1',
    plainLanguage:
      'Una tabla hash (`dict`, `Map`, `Set`) es como un guardarropa con casilleros numerados por una fórmula matemática: en vez de revisar 10,000 abrigos uno por uno para hallar el tuyo, la fórmula te dice directo el número de casillero exacto en un paso.',
    underTheHood:
      'Una función hash transforma la clave en un índice entero del arreglo interno, logrando búsquedas, inserciones y borrados en O(1) promedio. Cuando dos claves distintas caen en el mismo casillero (*colisión*), la estructura las resuelve internamente (encadenamiento o direccionamiento abierto) sin que tú tengas que hacerlo a mano.',
    productionCase:
      'Detectar IDs duplicados (`tieneDuplicados`) en 50,000 registros con dos bucles `for` anidados hace 2,500 millones de comparaciones O(n²) y tarda segundos; con un `Set` hace 50,000 pasos O(n) y termina en menos de 5 milisegundos.',
    whyItBreaks:
      'Los principiantes escriben `if x in lista:` dentro de un `for` sobre otra lista, creando un O(n²) oculto que solo se nota cuando la app crece a miles de usuarios. Regla práctica: siempre que necesites buscar pertenencia repetidamente, convierte la lista en un `Set` o `dict` antes del bucle.',
  },

  'm31-l5-arboles-basicos': {
    lessonId: 'm31-l5-arboles-basicos',
    moduleCode: '3.1',
    plainLanguage:
      'Un árbol en computación es como el árbol genealógico o el explorador de carpetas de tu computadora (dibujado con la raíz arriba): un nodo raíz se ramifica en hijos, que a su vez tienen sus propios hijos hasta llegar a las hojas.',
    underTheHood:
      'Los árboles se recorren de forma natural con recursión (definiendo un caso base `if nodo is None: return 0`) o con una cola (BFS por niveles) / pila (DFS en profundidad). En un árbol balanceado de búsqueda (como los B-Tree de PostgreSQL y SQLite), cada paso descarta la mitad de los datos, buscando entre 1 millón de filas en ~20 saltos O(log n).',
    productionCase:
      'El DOM de toda página HTML, los menús de categorías anidadas de una tienda, los árboles de sintaxis (AST) de TypeScript y los índices B-Tree de bases de datos SQL son árboles reales en producción.',
    whyItBreaks:
      'Escribir una función recursiva sin caso base claro (`if not nodo: return 0`) provoca desbordamiento de pila (`RecursionError` / `Maximum call stack size exceeded`). Regla práctica: escribe SIEMPRE el caso base en la primera línea de toda función recursiva sobre árboles.',
  },

  'm31-l6-grafos-bigo': {
    lessonId: 'm31-l6-grafos-bigo',
    moduleCode: '3.1',
    plainLanguage:
      'Un grafo es como el mapa del metro o una red social: nodos (estaciones o personas) conectados por aristas (rutas o amistades) en cualquier dirección, incluso formando ciclos. Y Big-O es la etiqueta que dice qué tan rápido crece el tiempo de tu algoritmo cuando los datos se multiplican por 1,000.',
    underTheHood:
      'La representación más usada en memoria es la *lista de adyacencia* (`{ "A": ["B", "C"] }`), que ahorra memoria en grafos dispersos frente a una matriz N×N. Al recorrer un grafo (BFS para ruta más corta sin pesos, DFS para explorar componentes), debes mantener un `Set` de `visitados` o quedarás girando en círculos infinitos si existe un ciclo.',
    productionCase:
      'Google Maps (rutas mínimas), LinkedIn ("conexiones de 2.º grado"), npm/pip (orden de dependencias de paquetes) y OSPF (rutas de red) usan grafos reales; entender O(1) vs O(log n) vs O(n) vs O(n²) te permite detectar cuellos de botella antes de desplegar.',
    whyItBreaks:
      'Recorrer un grafo sin un `Set` de `visitados` o asumir que un nodo siempre existe como clave en el diccionario (`grafo["Z"]`) causa bucles infinitos o `KeyError`. Regla práctica: valida `origen in grafo` y marca cada nodo como visitado en cuanto lo encolas.',
  },

  // =========================================================================
  // MÓDULO 3.2 · ANÁLISIS Y DISEÑO DE SISTEMAS (5/5)
  // =========================================================================
  'm32-l1-requerimientos': {
    lessonId: 'm32-l1-requerimientos',
    moduleCode: '3.2',
    plainLanguage:
      'Los Requerimientos Funcionales (RF) dicen *qué* debe hacer el sistema ("el usuario puede reservar una cita"), y los Requerimientos No Funcionales (RNF) dicen *qué tan bien* debe hacerlo con números medibles ("responder en < 400 ms con 300 usuarios a la vez").',
    underTheHood:
      'Los RF definen tus endpoints, pantallas y tablas; los RNF (latencia, concurrencia, disponibilidad, seguridad, retención de datos) son los que realmente dictan la arquitectura técnica (si necesitas caché, índices, réplicas, cifrado o colas).',
    productionCase:
      'Un portal de venta de boletos cumple el 100% de sus RF en pruebas locales con 1 usuario, pero colapsa el día del estreno porque nunca se definió el RNF de "soportar 2,000 compras simultáneas sin sobrevender asientos".',
    whyItBreaks:
      'Escribir RNF vagos como "el sistema debe ser rápido y seguro" no sirve para diseñar ni probar nada. Regla práctica: convierte cada RNF en una cifra verificable (latencia p95, usuarios concurrentes, porcentaje de uptime o estándar OWASP).',
  },

  'm32-l2-historias-usuario': {
    lessonId: 'm32-l2-historias-usuario',
    moduleCode: '3.2',
    plainLanguage:
      'Una Historia de Usuario describe una necesidad desde los ojos de quien usa el software ("Como comprador, quiero aplicar un cupón para reducir mi total") y se cierra con Criterios de Aceptación concretos que definen exactamente cuándo está terminada.',
    underTheHood:
      'Los criterios de aceptación en formato *Dado / Cuando / Entonces* (*Given / When / Then*) se traducen casi 1-a-1 en pruebas automatizadas de aceptación y eliminan interpretaciones distintas entre Producto, Desarrollo y QA.',
    productionCase:
      'En una historia de cupones, escribir explícitamente "Dado un cupón expirado, al aplicarlo devuelve HTTP 400; y el total nunca puede bajar de $0" evita que Dev y QA pierdan 2 días discutiendo reglas no escritas.',
    whyItBreaks:
      'Empezar a programar un ticket que solo dice "Hacer cupones" sin casos borde (expirado, monto negativo, uso duplicado) garantiza retrabajo. Regla práctica: antes de tocar código, confirma al menos 1 criterio feliz y 2 criterios de error/borde en el ticket.',
  },

  'm32-l3-diagramas-casos-uso': {
    lessonId: 'm32-l3-diagramas-casos-uso',
    moduleCode: '3.2',
    plainLanguage:
      'Diagramar flujos, casos de uso y estados antes de programar es como dibujar el mapa de rutas antes de construir las carreteras: te deja ver en 10 minutos qué caminos faltan, qué actores participan y qué transiciones deben estar prohibidas.',
    underTheHood:
      'Una máquina de estados finitos define los estados posibles de una entidad (`creado → pagado → enviado → entregado` o `cancelado`) y las únicas transiciones válidas. Trasladar ese mapa a un diccionario de transiciones en el backend impide estados corruptos en la base de datos.',
    productionCase:
      'Sin máquina de estados en un e-commerce, un webhook retrasado puede cambiar un pedido `cancelado` (ya reembolsado) a `en_preparacion`, enviando mercancía gratis a un cliente que ya recuperó su dinero.',
    whyItBreaks:
      'Dejar los diagramas solo como adorno en papel y validar transiciones únicamente ocultando botones en el frontend. Regla práctica: haz diagramas simples en 15 minutos y haz cumplir sus reglas en el servidor devolviendo `409 Conflict` ante transiciones ilegales.',
  },

  'm32-l4-arquitectura-capas': {
    lessonId: 'm32-l4-arquitectura-capas',
    moduleCode: '3.2',
    plainLanguage:
      'La arquitectura en capas es como dividir un restaurante en recepción (Rutas/HTTP), cocina (Servicios/Reglas de negocio) y bodega (Repositorios/BD): si cambias de proveedor de ingredientes, no tienes que remodelar el comedor.',
    underTheHood:
      'Separar `Controlador (HTTP)` → `Servicio (Dominio puro)` → `Repositorio (SQL/ORM)` aísla las reglas de negocio de los detalles de infraestructura. Así puedes probar la lógica de impuestos en 5 ms sin levantar Express ni PostgreSQL, y cambiar de base de datos tocando solo la capa de repositorio.',
    productionCase:
      'Cuando una empresa migra de REST a GraphQL o de SQLite a PostgreSQL, un backend en capas conserva intacta su capa de servicios y sus pruebas unitarias; uno acoplado obliga a reescribir todo desde cero.',
    whyItBreaks:
      'Meter consultas SQL crudas y cálculos financieros directamente dentro del handler `app.post("/pagos", ...)` vuelve imposible reutilizar o testear la lógica. Regla práctica: las rutas solo parsean entrada/salida HTTP; las reglas de negocio viven en servicios puros y el SQL en repositorios.',
  },

  'm32-l5-elegir-herramientas': {
    lessonId: 'm32-l5-elegir-herramientas',
    moduleCode: '3.2',
    plainLanguage:
      'Elegir el stack tecnológico no es buscar "la herramienta más famosa de internet", sino elegir la herramienta que mejor resuelve tus restricciones reales de hoy: tamaño del equipo, plazo, tráfico esperado y costo de mantenimiento.',
    underTheHood:
      'Cada tecnología adicional (un segundo lenguaje, una cola extra, Kubernetes) introduce *complejidad accidental*: más pipelines CI, más monitoreo, más onboarding y más puntos de fallo. La llamada "tecnología aburrida y probada" (PostgreSQL, monolith modular, PaaS) suele entregar el doble de rápido con menos incidentes.',
    productionCase:
      'Para un equipo de 2 personas con 5 semanas para lanzar un MVP de 200 usuarios/día, un monolito modular en el lenguaje que ya dominan + PostgreSQL gestionado entrega a tiempo; montar 6 microservicios en Kubernetes quema las 5 semanas en configuración.',
    whyItBreaks:
      'Adoptar arquitecturas de empresas con 500 ingenieros para un proyecto de 2 personas (*resume-driven development*). Regla práctica: elige la opción más simple que cumpla tus RNF de los próximos 12 meses y documenta el porqué en un ADR corto.',
  },

  // =========================================================================
  // MÓDULO 3.3 · DESARROLLO FRONTEND (6/6)
  // =========================================================================
  'm33-l1-html-semantico': {
    lessonId: 'm33-l1-html-semantico',
    moduleCode: '3.3',
    plainLanguage:
      'HTML semántico significa usar la etiqueta que describe el significado real de cada bloque (`<header>`, `<nav>`, `<main>`, `<button>`, `<article>`) en lugar de construir toda la página con `<div>` anónimos.',
    underTheHood:
      'El navegador construye dos árboles: el DOM visual y el *Árbol de Accesibilidad* que leen los lectores de pantalla, el teclado (`Tab` / `Enter`) y los buscadores (SEO). Un `<button>` nativo ya incluye foco por teclado, activación con Espacio/Enter y rol accesible gratis; un `<div onClick>` no trae nada de eso.',
    productionCase:
      'Usar un solo `<h1>` principal, un `<main>` claro, `<label htmlFor>` en cada input y botones reales `<button>` permite que personas con discapacidad visual o navegación por teclado completen un checkout sin bloqueos y mejora el posicionamiento en Google.',
    whyItBreaks:
      'Usar `<div onClick>` para botones y saltar niveles de encabezados (`<h1>` → `<h4>`) por tamaño visual rompe lectores de pantalla y pruebas automatizadas de accesibilidad. Regla práctica: elige etiquetas por significado y controla el tamaño visual siempre con CSS.',
  },

  'm33-l2-css-flexbox-grid': {
    lessonId: 'm33-l2-css-flexbox-grid',
    moduleCode: '3.3',
    plainLanguage:
      'Flexbox es para alinear elementos en UNA dirección a la vez (una fila de botones o una columna de menú), mientras que CSS Grid es para diseñar cuadrículas en DOS dimensiones simultáneas (filas y columnas de tarjetas o paneles).',
    underTheHood:
      'El navegador calcula primero el tamaño de los contenedores y luego distribuye el espacio sobrante según `justify-content`, `align-items`, `gap` y unidades fraccionales (`1fr`). Con `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))` el propio motor CSS calcula cuántas columnas caben sin escribir 5 media queries manuales.',
    productionCase:
      'En un catálogo de productos o tablero de cursos, usar Grid con `minmax(280px, 1fr)` y `gap` adapta automáticamente de 4 columnas en monitor grande a 2 en tablet y 1 en móvil sin desbordamientos horizontales.',
    whyItBreaks:
      'Poner anchos fijos en píxeles (`width: 450px`) dentro de tarjetas o abusar de `position: absolute` rompe el diseño apenas alguien abre la web en un teléfono de 375 px. Regla práctica: usa Flexbox para 1D, Grid para 2D, `gap` en lugar de márgenes frágiles y evita anchos fijos rígidos.',
  },

  'm33-l3-js-ts-interactivo': {
    lessonId: 'm33-l3-js-ts-interactivo',
    moduleCode: '3.3',
    plainLanguage:
      'JavaScript le da interactividad a la página (reaccionar a clics, filtrar listas, llamar APIs), y TypeScript le añade un cinturón de seguridad que revisa los tipos de tus datos ANTES de que el usuario abra la web.',
    underTheHood:
      'En el navegador, el código JS corre en un solo hilo principal coordinado por el *Event Loop*: las operaciones lentas (`fetch`, temporizadores) son asíncronas (`Promise` / `async-await`) para no congelar los clics ni animaciones. TypeScript verifica tipos en tiempo de compilación y luego se compila a JavaScript limpio sin costo extra en producción.',
    productionCase:
      'Al filtrar tareas pendientes (`tareas.filter(t => !t.hecha).map(t => t.titulo)`), TypeScript te avisa en el editor si escribiste `t.hecho` por error en vez de `t.hecha`, evitando que la lista aparezca vacía silenciosamente en producción.',
    whyItBreaks:
      'Olvidar `await` delante de una función asíncrona guarda una `Promise` en vez de los datos reales, y usar `any` en TypeScript apaga la protección de tipos. Regla práctica: usa `async/await` con `try/catch`, métodos inmutables (`.filter`, `.map`) y evita `any`.',
  },

  'm33-l4-estado-componentes': {
    lessonId: 'm33-l4-estado-componentes',
    moduleCode: '3.3',
    plainLanguage:
      'En frameworks modernos como React, la interfaz es una fotografía directa del estado (`UI = f(estado)`): no modificas botones a mano con `document.getElementById`, sino que actualizas el estado de forma inmutable y el framework actualiza solo lo que cambió.',
    underTheHood:
      'React compara la referencia anterior y nueva del estado (`Object.is`): si mutas un arreglo en su lugar (`favoritos.push(id)`), la referencia sigue siendo la misma y React NO re-renderiza el componente. Crear una copia nueva (`[...favoritos, id]` o `.filter(...)`) garantiza renders predecibles.',
    productionCase:
      'En un botón de "Guardar en favoritos" (`alternarFavorito(listaIds, id)`), devolver un nuevo arreglo agregando o quitando el ID mantiene el icono, el contador del header y la lista sincronizados al instante desde una sola fuente de verdad.',
    whyItBreaks:
      'Duplicar estado derivado (guardar `items` Y aparte `totalItems` en otro `useState`) hace que ambos se desincronicen. Regla práctica: guarda solo el estado mínimo esencial, calcula valores derivados sobre la marcha y actualiza arreglos/objetos siempre de forma inmutable.',
  },

  'm33-l5-formularios-validacion': {
    lessonId: 'm33-l5-formularios-validacion',
    moduleCode: '3.3',
    plainLanguage:
      'Validar formularios en el frontend es como ayudar al cliente a llenar bien una solicitud en la ventanilla antes de enviarla: das feedback inmediato y amable, pero el servidor SIEMPRE vuelve a validar porque el navegador se puede saltar.',
    underTheHood:
      'Un formulario controlado vincula el valor de cada `<input>` al estado, intercepta el evento `onSubmit` con `e.preventDefault()`, ejecuta reglas puras de validación (correo válido, longitud mínima de clave) y deshabilita el botón mientras dura el envío para evitar peticiones duplicadas.',
    productionCase:
      'En un registro de cuenta (`validarRegistro(correo, clave)`), mostrar mensajes claros junto a cada campo ("La contraseña necesita al menos 8 caracteres") reduce el abandono frente a un mensaje genérico "Error en formulario".',
    whyItBreaks:
      'Confiar únicamente en validación del frontend es un fallo crítico de seguridad (cualquiera puede llamar directo a la API con `curl`). Regla práctica: valida en frontend para buena experiencia de usuario y valida de nuevo en backend por seguridad real.',
  },

  'm33-l6-diseno-responsive': {
    lessonId: 'm33-l6-diseno-responsive',
    moduleCode: '3.3',
    plainLanguage:
      'El diseño *responsive* (*Mobile-First*) significa diseñar primero para la pantalla pequeña de un teléfono y luego aprovechar el espacio extra en tablet y escritorio mediante puntos de quiebre (*breakpoints*), en lugar de encoger una web gigante.',
    underTheHood:
      'Con la etiqueta `<meta name="viewport" content="width=device-width, initial-scale=1">`, el navegador reporta el ancho real en píxeles CSS y aplica estilos progresivos según breakpoints estándar (`< 640px` móvil, `640–1023px` tablet, `>= 1024px` escritorio), evitando scroll horizontal y manteniendo áreas táctiles mínimas de ~44×44 px.',
    productionCase:
      'Más del 60% del tráfico web actual llega desde teléfonos móviles: una tabla de facturas o un menú que desborda la pantalla en 375 px impide pulsar el botón de pagar y hunde la conversión.',
    whyItBreaks:
      'Probar tu app únicamente en un monitor de 27 pulgadas y descubrir en producción que en celular los textos se cortan o los botones se enciman. Regla práctica: prueba cada pantalla en DevTools a 375 px, 768 px y 1280 px antes de abrir tu Pull Request.',
  },

  // =========================================================================
  // MÓDULO 3.4 · DESARROLLO BACKEND Y APIS (6/6)
  // =========================================================================
  'm34-l1-cliente-servidor-http': {
    lessonId: 'm34-l1-cliente-servidor-http',
    moduleCode: '3.4',
    plainLanguage:
      'HTTP es el idioma de preguntas y respuestas entre cliente y servidor: cada petición lleva un verbo (`GET`, `POST`, `PUT`, `DELETE`), una dirección (URL), encabezados (metadatos) y opcionalmente un cuerpo (datos JSON); el servidor contesta con un código numérico y una respuesta.',
    underTheHood:
      'HTTP es un protocolo *stateless* (sin memoria entre peticiones): cada solicitud debe traer todo lo necesario para entenderse (como su token de sesión). Además, `GET`, `PUT` y `DELETE` son **idempotentes** (repetir la misma petición por un corte de red produce el mismo estado), mientras que `POST` no lo es por defecto.',
    productionCase:
      'Si un cliente presiona "Pagar" con mala señal y su teléfono reintenta un `POST /pagos`, sin una clave de idempotencia terminarías cobrándole dos veces; en cambio reintentar un `GET /pedidos/42` es siempre seguro.',
    whyItBreaks:
      'Usar `GET /borrar-usuario?id=5` para borrar datos viola HTTP: un enlace, precarga del navegador o bot de Google puede disparar borrados accidentales. Regla práctica: `GET` jamás debe modificar datos en el servidor; usa `POST`/`PUT`/`PATCH`/`DELETE` para mutaciones.',
  },

  'm34-l2-rutas-rest': {
    lessonId: 'm34-l2-rutas-rest',
    moduleCode: '3.4',
    plainLanguage:
      'En una API REST las URLs nombran *recursos* en plural (`/pedidos`, `/pedidos/42`) y el verbo HTTP indica la *acción* (`GET` leer, `POST` crear, `PATCH/PUT` actualizar, `DELETE` borrar), evitando rutas llenas de verbos inventados.',
    underTheHood:
      'El router del framework (Express, FastAPI) extrae parámetros de ruta (`/pedidos/:id`), parámetros de filtro (`?estado=pagado&limit=20`) y el cuerpo JSON. Todos los parámetros de URL llegan como texto: validar que `:id` sea un entero positivo estricto antes de consultar la BD evita errores 500 y consultas absurdas.',
    productionCase:
      'Si alguien pide `GET /api/pedidos/abc` o `/api/pedidos/-5`, una validación limpia (`parsearIdRuta`) responde inmediatamente `400 Bad Request` en 1 ms sin siquiera molestar a PostgreSQL.',
    whyItBreaks:
      'Mezclar convenciones inconsistentes (`/getUsers`, `/crear_pedido`, `/DeleteItem`) hace imposible predecir cómo usar tu API. Regla práctica: usa sustantivos en plural en minúsculas (`/usuarios/:id/pedidos`), verbos HTTP estándar y valida siempre los parámetros de ruta.',
  },

  'm34-l3-json-codigos-estado': {
    lessonId: 'm34-l3-json-codigos-estado',
    moduleCode: '3.4',
    plainLanguage:
      'El código de estado HTTP es el semáforo universal de tu API: `2xx` significa éxito (`200 OK`, `201 Created`), `4xx` significa que el cliente envió algo inválido o sin permiso (`400`, `401`, `403`, `404`, `409`), y `5xx` significa que falló tu servidor (`500`, `504`).',
    underTheHood:
      'Los clientes web, apps móviles, proxies y sistemas de monitoreo (Sentry, Grafana) leen el código de estado HTTP para saber si deben reintentar, mostrar un aviso al usuario o disparar una alerta P1 de servidor caído. El encabezado `Content-Type: application/json` indica cómo parsear el cuerpo.',
    productionCase:
      'Al crear un pedido devuelves `201 Created` con el recurso; si piden un ID inexistente devuelves `404 Not Found` con `{ "error": "No encontrado" }`. Si devolvieras `200 OK` con `{ "error": "No encontrado" }`, tus alertas de monitoreo creerían que el servicio va al 100% de éxito mientras los clientes fallan.',
    whyItBreaks:
      'Responder siempre `200 OK` para errores o confundir `401 Unauthorized` (no autenticado) con `403 Forbidden` (autenticado pero sin permiso) confunde al frontend y al equipo de operaciones. Regla práctica: elige siempre el código HTTP semántico correcto junto con un JSON de error uniforme.',
  },

  'm34-l4-autenticacion-sesiones-tokens': {
    lessonId: 'm34-l4-autenticacion-sesiones-tokens',
    moduleCode: '3.4',
    plainLanguage:
      'Autenticación responde "¿quién eres?" (iniciar sesión con contraseña verificada) y Autorización responde "¿qué tienes permitido hacer?". Un token JWT o cookie de sesión es como una pulsera firmada de evento que pruebas en cada puerta sin volver a dar tu contraseña.',
    underTheHood:
      'En APIs con `Authorization: Bearer <token>`, el middleware extrae el token, verifica su firma criptográfica y su fecha de expiración (`exp`) en el servidor, y coloca la identidad confiable en `req.user`. Las contraseñas jamás se guardan en texto plano ni con SHA-256 simple: se hashean con funciones lentas con sal como `bcrypt` o `Argon2`.',
    productionCase:
      'Un middleware de autenticación revisa primero que el encabezado empiece exactamente por `"Bearer "` (`extraerBearerToken`), rechaza tokens faltantes o expirados con `401` y luego el endpoint verifica que el recurso pertenezca a `req.user.id` (evitando IDOR).',
    whyItBreaks:
      'Confiar en un `user_id` enviado en el body JSON del cliente o guardar contraseñas sin hash abre brechas críticas inmediatas. Regla práctica: obtén SIEMPRE el usuario actual del token/sesión verificado en el servidor y usa cookies `HttpOnly` o expiraciones cortas.',
  },

  'm34-l5-conectar-api-db': {
    lessonId: 'm34-l5-conectar-api-db',
    moduleCode: '3.4',
    plainLanguage:
      'Conectar tu API a una base de datos usando un *pool de conexiones* es como tener un equipo fijo de 10 repartidores listos en la puerta en lugar de contratar y despedir un repartidor nuevo por cada pedido que entra.',
    underTheHood:
      'Abrir una conexión TCP + handshake TLS + autenticación con PostgreSQL cuesta decenas de milisegundos; un pool reutiliza conexiones abiertas y controla el máximo concurrente para no saturar la BD. Y al enviar consultas, los *prepared statements* (`WHERE email = $1`) separan estrictamente el código SQL de los datos del usuario.',
    productionCase:
      'Si tu API permite filtrar por un campo dinámico (`construirConsultaSegura(campo, valor)`), debes pasar `campo` por una lista blanca fija (`["id", "email", "estado"]`) y enviar `valor` como parámetro `?` / `$1`: así bloqueas cualquier inyección SQL aunque el atacante manipule la URL.',
    whyItBreaks:
      'Abrir una conexión nueva sin cerrarla en cada petición agota el límite de PostgreSQL (`too many clients`) en minutos, y concatenar strings en SQL abre inyección SQL. Regla práctica: usa un pool compartido por proceso, lista blanca para columnas/ordenamientos y consultas parametrizadas siempre.',
  },

  'm34-l6-errores-validacion-api': {
    lessonId: 'm34-l6-errores-validacion-api',
    moduleCode: '3.4',
    plainLanguage:
      'Un manejador centralizado de errores es como un protocolo único de atención al cliente en tu servidor: si algo falla en cualquier ruta, registras todos los detalles técnicos en privado para tu equipo y devuelves al cliente un mensaje limpio y seguro.',
    underTheHood:
      'Al validar cada entrada con un esquema estricto (Zod en Node/TS, Pydantic en FastAPI) en la frontera del endpoint, rechazas payloads corruptos o nulos con `400/422` antes de tocar tu lógica o BD. Para errores inesperados (`500`), el middleware central atrapa la excepción, imprime el *stack trace* solo en logs internos del servidor y responde un JSON genérico.',
    productionCase:
      'Si un bug de PostgreSQL devuelve `"relation users_prod does not exist at line 42"` directo al navegador, le regalas a un atacante el nombre de tus tablas y tu stack interno. Registrar `console.error(err)` en servidor y devolver `{ "error": "Error interno del servidor" }` protege tu arquitectura.',
    whyItBreaks:
      'Devolver `err.message` o `err.stack` al cliente o asumir que `req.body` siempre existe (`null` crashea) deja la API frágil y expuesta. Regla práctica: valida toda entrada antes de procesarla, usa un middleware global de errores y nunca filtres detalles internos en respuestas 500.',
  },
};
