import { LessonCommonMistakeBlock, PredictionGateSpec } from '../types/atlas';

export interface Stage3PrimmOverride {
  predictionGate: PredictionGateSpec;
  commonMistake: LessonCommonMistakeBlock;
}

/**
 * Bespoke predictionGate + commonMistake blocks for all 23 Stage 3 Core lessons
 * (3.1 Estructuras de Datos, 3.2 Análisis/Diseño, 3.3 Frontend, 3.4 Backend/APIs).
 */
export const STAGE3_CORE_PRIMM_OVERRIDES: Record<string, Stage3PrimmOverride> = {
  // === 3.1 Estructuras de Datos (6/6) ===
  'm31-l1-pilas-lifo': {
    predictionGate: {
      question: 'En una pila LIFO haces `push("A")`, `push("B")`, `push("C")` y luego `pop()`. ¿Qué elemento sale?',
      codeLanguage: 'Python',
      codeLines: [
        'pila = []',
        'pila.append("A")',
        'pila.append("B")',
        'pila.append("C")',
        'print(pila.pop())',
      ],
      options: [
        { id: 'a', label: '"C" (el último en entrar es el primero en salir)', isCorrect: true },
        { id: 'b', label: '"A"', isCorrect: false, whyTrap: '"A" saldría primero en una cola (FIFO), no en una pila (LIFO).' },
        { id: 'c', label: '["A", "B", "C"]', isCorrect: false, whyTrap: '`pop()` extrae y devuelve solo el último elemento (`"C"`).' },
      ],
      stepByStepTrace: [
        '1. Pila tras 3 appends: `["A", "B", "C"]` (tope = `"C"`).',
        '2. `pila.pop()` extrae y devuelve `"C"`.',
      ],
      explanation: 'Las pilas siguen el principio LIFO: cada `pop()` saca el elemento más reciente del tope.',
    },
    commonMistake: {
      title: 'Validar paréntesis solo contando `(` y `)` sin comprobar el orden',
      language: 'Python',
      brokenCode: 'return texto.count("(") == texto.count(")")  # Acepta ")(" como válido!',
      symptomOutput: 'parentesis_balanceados(")(") -> True (incorrecto)',
      fixedCode: 'pila = []\nfor c in texto:\n    if c == "(": pila.append(c)\n    elif c == ")":\n        if not pila: return False\n        pila.pop()\nreturn len(pila) == 0',
      whyItHappens: 'Un contador simple no detecta un cierre `)` antes de su apertura `(`; una pila sí.',
    },
  },

  'm31-l2-colas-fifo': {
    predictionGate: {
      question: 'Tienes la cola `["T1", "T2", "T3", "T4"]` y atiendes a los primeros 2 en orden FIFO. ¿Quiénes salen y quiénes quedan?',
      codeLanguage: 'Python',
      codeLines: [
        'cola = ["T1", "T2", "T3", "T4"]',
        'atendidos = cola[:2]',
        'restantes = cola[2:]',
        'print(atendidos, restantes)',
      ],
      options: [
        { id: 'a', label: 'atendidos: ["T1", "T2"], restantes: ["T3", "T4"]', isCorrect: true },
        { id: 'b', label: 'atendidos: ["T4", "T3"], restantes: ["T1", "T2"]', isCorrect: false, whyTrap: 'Eso sería orden LIFO (pila); en FIFO salen primero los que llegaron antes.' },
        { id: 'c', label: 'atendidos: ["T2", "T3"], restantes: ["T1", "T4"]', isCorrect: false, whyTrap: 'El corte `[:2]` toma los índices `0` y `1` (`T1` y `T2`).' },
      ],
      stepByStepTrace: [
        '1. Los primeros en entrar fueron `"T1"` y `"T2"`.',
        '2. Quedan en espera `["T3", "T4"]`.',
      ],
      explanation: 'FIFO preserva estrictamente el orden de llegada: primero en entrar, primero en salir.',
    },
    commonMistake: {
      title: 'Usar `lista.pop(0)` en un bucle grande en Python en lugar de `collections.deque`',
      language: 'Python',
      brokenCode: 'while cola:\n    tarea = cola.pop(0)  # O(n) en cada paso -> O(n^2) total',
      symptomOutput: 'Latencia se dispara al procesar 100,000 elementos',
      fixedCode: 'from collections import deque\ncola = deque(tareas)\nwhile cola:\n    tarea = cola.popleft()  # O(1)',
      whyItHappens: '`pop(0)` en una lista desplaza en memoria todos los elementos restantes; `deque.popleft()` es O(1).',
    },
  },

  'm31-l3-listas-enlazadas': {
    predictionGate: {
      question: 'Al recorrer esta lista enlazada, ¿qué valor imprime `contar`?',
      codeLanguage: 'Python',
      codeLines: [
        'nodo = {"valor": 10, "siguiente": {"valor": 20, "siguiente": None}}',
        'contar = 0',
        'while nodo is not None:',
        '    contar += 1',
        '    nodo = nodo["siguiente"]',
        'print(contar)',
      ],
      options: [
        { id: 'a', label: '2', isCorrect: true },
        { id: 'b', label: '3', isCorrect: false, whyTrap: '`None` marca el final de la lista, no es un nodo adicional.' },
        { id: 'c', label: '30', isCorrect: false, whyTrap: 'El bucle suma `+1` por cada nodo visitado, no suma `nodo["valor"]`.' },
      ],
      stepByStepTrace: [
        '1. Visita nodo 10 → `contar = 1`, avanza a nodo 20.',
        '2. Visita nodo 20 → `contar = 2`, avanza a `None` → sale del `while`.',
      ],
      explanation: 'Recorrer una lista enlazada consiste en avanzar `nodo = nodo["siguiente"]` hasta alcanzar `None`.',
    },
    commonMistake: {
      title: 'Olvidar avanzar el puntero `nodo = nodo["siguiente"]` dentro del `while`',
      language: 'Python',
      brokenCode: 'while nodo is not None:\n    contar += 1  # Bucle infinito: nodo nunca cambia',
      symptomOutput: 'Ejecución bloqueada (timeout)',
      fixedCode: 'while nodo is not None:\n    contar += 1\n    nodo = nodo["siguiente"]',
      whyItHappens: 'Sin mover el puntero al siguiente nodo, la condición `nodo is not None` nunca llega a ser falsa.',
    },
  },

  'm31-l4-tablas-hash': {
    predictionGate: {
      question: '¿Por qué `len(set(ids)) < len(ids)` detecta duplicados en tiempo O(n) en lugar de O(n²)?',
      codeLanguage: 'Python',
      codeLines: [
        'def tiene_duplicados(ids):',
        '    return len(set(ids)) < len(ids)',
        'print(tiene_duplicados(["a", "b", "a"]))',
      ],
      options: [
        { id: 'a', label: 'Imprime True; cada inserción en `set` es O(1) promedio gracias a hashing', isCorrect: true },
        { id: 'b', label: 'Imprime False porque `set` conserva los repetidos', isCorrect: false, whyTrap: '`set` elimina automáticamente duplicados (`{"a", "b"}` tiene longitud 2 < 3).' },
        { id: 'c', label: 'Imprime True pero cuesta O(n²) igual que dos bucles anidados', isCorrect: false, whyTrap: 'Construir un `set` recorre la lista una sola vez (O(n)).' },
      ],
      stepByStepTrace: [
        '1. `set(["a", "b", "a"])` produce `{"a", "b"}` (longitud 2).',
        '2. `2 < 3` → `True`.',
      ],
      explanation: 'Las tablas hash (`set` / `dict`) convierten búsquedas lineales lentas en operaciones de tiempo constante O(1).',
    },
    commonMistake: {
      title: 'Buscar pertenencia con `x in lista` dentro de otro `for` (O(n²) oculto)',
      language: 'Python',
      brokenCode: 'vistos = []\nfor x in ids:\n    if x in vistos: return True  # Recorre toda la lista en cada paso!\n    vistos.append(x)',
      symptomOutput: 'Lento a partir de ~20,000 elementos',
      fixedCode: 'vistos = set()\nfor x in ids:\n    if x in vistos: return True  # O(1)\n    vistos.add(x)',
      whyItHappens: '`x in lista` es O(n), mientras que `x in set()` es O(1).',
    },
  },

  'm31-l5-arboles-basicos': {
    predictionGate: {
      question: '¿Qué ocurre si llamas `sumar_arbol(raiz)` cuando olvidaste el caso base `if nodo is None: return 0`?',
      codeLanguage: 'Python',
      codeLines: [
        'def sumar_arbol(nodo):',
        '    return nodo["valor"] + sumar_arbol(nodo["izq"]) + sumar_arbol(nodo["der"])',
      ],
      options: [
        { id: 'a', label: 'Falla con TypeError al llegar a una hoja cuyo hijo `izq` es None', isCorrect: true },
        { id: 'b', label: 'Devuelve la suma exacta de todos los nodos', isCorrect: false, whyTrap: 'Al llamar `sumar_arbol(None)` intenta hacer `None["valor"]` y lanza `TypeError`.' },
        { id: 'c', label: 'Devuelve 0 automáticamente', isCorrect: false, whyTrap: 'Sin caso base explícito, la recursión nunca sabe cuándo detenerse.' },
      ],
      stepByStepTrace: [
        '1. Baja hasta una hoja donde `nodo["izq"]` es `None`.',
        '2. Llama `sumar_arbol(None)` → `None["valor"]` lanza `TypeError`.',
      ],
      explanation: 'Toda recursión sobre árboles comienza con su caso base: `if nodo is None: return 0`.',
    },
    commonMistake: {
      title: 'Omitir el caso base en recorridos recursivos de árboles',
      language: 'Python',
      brokenCode: 'def sumar_arbol(nodo):\n    return nodo["valor"] + sumar_arbol(nodo["izq"]) + sumar_arbol(nodo["der"])',
      symptomOutput: 'TypeError: "NoneType" object is not subscriptable',
      fixedCode: 'def sumar_arbol(nodo):\n    if nodo is None:\n        return 0\n    return nodo["valor"] + sumar_arbol(nodo["izq"]) + sumar_arbol(nodo["der"])',
      whyItHappens: 'Las hojas tienen hijos `None`; el caso base detiene la recursión limpiamente.',
    },
  },

  'm31-l6-grafos-bigo': {
    predictionGate: {
      question: 'En el grafo `{"A": ["B"], "B": ["A"]}`, ¿qué pasa si haces DFS/BFS sin llevar un conjunto `visitados`?',
      codeLanguage: 'Python',
      codeLines: [
        'grafo = {"A": ["B"], "B": ["A"]}',
        '# A -> B -> A -> B -> ... sin `visitados`',
      ],
      options: [
        { id: 'a', label: 'Entra en un ciclo infinito (o RecursionError) saltando entre A y B', isCorrect: true },
        { id: 'b', label: 'Se detiene solo después de visitar B una vez', isCorrect: false, whyTrap: 'Como B apunta de vuelta a A, sin `visitados` vuelve a explorar A infinitamente.' },
        { id: 'c', label: 'Borra la arista B -> A automáticamente', isCorrect: false, whyTrap: 'Recorrer el grafo no modifica sus aristas.' },
      ],
      stepByStepTrace: [
        '1. Visita A → encola/llama B.',
        '2. Visita B → vuelve a llamar A sin saber que ya fue visitado → ciclo infinito.',
      ],
      explanation: 'A diferencia de los árboles, los grafos pueden tener ciclos; lleva siempre un `set` de `visitados`.',
    },
    commonMistake: {
      title: 'Consultar `grafo[origen]` sin comprobar si el nodo existe en el grafo',
      language: 'Python',
      brokenCode: 'def son_vecinos(grafo, origen, destino):\n    return destino in grafo[origen]',
      symptomOutput: 'KeyError: "Z" cuando se pregunta por un nodo desconectado o inexistente',
      fixedCode: 'def son_vecinos(grafo, origen, destino):\n    return destino in grafo.get(origen, [])',
      whyItHappens: 'Usar `.get(origen, [])` maneja limpiamente nodos inexistentes devolviendo `False`.',
    },
  },

  // === 3.2 Análisis y Diseño de Sistemas (5/5) ===
  'm32-l1-requerimientos': {
    predictionGate: {
      question: '¿Cuál de estas dos especificaciones es un Requerimiento No Funcional (RNF) realmente verificable?',
      codeLanguage: 'Especificación',
      codeLines: [
        'A) "El endpoint de checkout debe responder en < 300 ms (p95) con 200 usuarios concurrentes."',
        'B) "El sitio debe sentirse súper veloz y moderno."',
      ],
      options: [
        { id: 'a', label: 'A (es medible con pruebas de carga y orienta la arquitectura)', isCorrect: true },
        { id: 'b', label: 'B (es mejor dejarlo abierto para no limitar al equipo)', isCorrect: false, whyTrap: '"Súper veloz" es subjetivo e imposible de verificar con pruebas.' },
        { id: 'c', label: 'Ninguna; el rendimiento no es un requerimiento', isCorrect: false, whyTrap: 'Rendimiento, concurrencia y seguridad son los RNF más críticos en producción.' },
      ],
      stepByStepTrace: [
        '1. A define métrica (`p95 < 300 ms`) y condición (`200 concurrentes`).',
        '2. B no puede comprobarse objetivamente en QA.',
      ],
      explanation: 'Todo RNF debe expresarse con números verificables para guiar diseño y pruebas.',
    },
    commonMistake: {
      title: 'Redactar RNF subjetivos sin cifras medibles',
      language: 'Markdown',
      brokenCode: 'RNF-1: El sistema debe ser rápido, escalable y seguro.',
      symptomOutput: 'El día del lanzamiento nadie coincide en qué tan rápido debía ser y colapsa bajo carga',
      fixedCode: 'RNF-1: p95 < 400 ms con 300 usuarios concurrentes y tasa de error < 0.5%.',
      whyItHappens: 'Sin umbrales numéricos, ni arquitectura ni QA tienen un objetivo verificable.',
    },
  },

  'm32-l2-historias-usuario': {
    predictionGate: {
      question: '¿Qué le falta a esta historia de usuario para estar lista para entrar a un sprint?',
      codeLanguage: 'Ticket',
      codeLines: [
        'Como cliente quiero aplicar un cupón de descuento en el carrito.',
        'Criterios de aceptación: (ninguno)',
      ],
      options: [
        { id: 'a', label: 'Criterios de aceptación verificables incluyendo casos borde (cupón expirado, monto mínimo, no permitir total < 0)', isCorrect: true },
        { id: 'b', label: 'El código SQL completo ya escrito por el Product Manager', isCorrect: false, whyTrap: 'La historia define el *qué* y sus reglas verificables, no la implementación interna.' },
        { id: 'c', label: 'Nada: está lista para programar de inmediato', isCorrect: false, whyTrap: 'Sin criterios de aceptación cada persona asumirá reglas distintas sobre cupones inválidos.' },
      ],
      stepByStepTrace: [
        '1. La historia explica el valor, pero omite reglas de negocio clave.',
        '2. Agregar criterios Given/When/Then alinea a Producto, Dev y QA.',
      ],
      explanation: 'Los criterios de aceptación convierten una idea ambigua en casos de prueba claros.',
    },
    commonMistake: {
      title: 'Iniciar desarrollo sin acordar criterios de aceptación ni casos de error',
      language: 'Markdown',
      brokenCode: 'Ticket: Agregar cupones al checkout.',
      symptomOutput: 'QA devuelve el ticket 3 veces por reglas no discutidas (expiración, duplicados, totales negativos)',
      fixedCode: 'Criterio 1: Cupón vigente aplica %; Criterio 2: Cupón vencido devuelve 400; Criterio 3: Total mínimo $0.',
      whyItHappens: 'Asumir reglas en silencio siempre cuesta retrabajo al final del sprint.',
    },
  },

  'm32-l3-diagramas-casos-uso': {
    predictionGate: {
      question: 'En una máquina de estados de pedidos (`creado → pagado → enviado` o `cancelado`), ¿qué debe responder el backend si alguien intenta cambiar `cancelado` a `enviado`?',
      codeLanguage: 'Estados',
      codeLines: [
        'TRANSICIONES = {',
        '  "creado": ["pagado", "cancelado"],',
        '  "pagado": ["enviado", "cancelado"],',
        '  "cancelado": []',
        '}',
      ],
      options: [
        { id: 'a', label: 'Rechazar la transición ilegal con HTTP 409 Conflict', isCorrect: true },
        { id: 'b', label: 'Permitir el cambio porque el cliente tiene sesión iniciada', isCorrect: false, whyTrap: 'Un pedido cancelado y reembolsado jamás debe enviarse a bodega.' },
        { id: 'c', label: 'Borrar el pedido de la base de datos', isCorrect: false, whyTrap: 'Debe rechazarse conservando el historial de auditoría.' },
      ],
      stepByStepTrace: [
        '1. Estado actual: `"cancelado"`.',
        '2. `"enviado"` no está en `TRANSICIONES["cancelado"]` (`[]`) → `409 Conflict`.',
      ],
      explanation: 'Modelar estados y transiciones evita inconsistencias operativas graves en producción.',
    },
    commonMistake: {
      title: 'Validar transiciones de estado únicamente ocultando botones en la UI',
      language: 'JavaScript',
      brokenCode: '// Frontend oculta el botón, pero el backend hace:\nawait db.orders.update(id, { status: req.body.status });',
      symptomOutput: 'Webhooks retrasados o peticiones directas reviven pedidos cancelados',
      fixedCode: 'if (!TRANSICIONES[order.status].includes(nextStatus)) return res.status(409).json({ error: "Transición inválida" });',
      whyItHappens: 'La integridad del dominio siempre debe validarse en el servidor.',
    },
  },

  'm32-l4-arquitectura-capas': {
    predictionGate: {
      question: '¿En qué capa debe vivir la función pura `calcularImpuesto(subtotal, tasa)`?',
      codeLanguage: 'Arquitectura',
      codeLines: [
        'Capa 1 (Routes/HTTP): lee req.body y responde res.status().json()',
        'Capa 2 (Services/Dominio): reglas de negocio puras',
        'Capa 3 (Repositories/BD): consultas SQL / ORM',
      ],
      options: [
        { id: 'a', label: 'En la Capa 2 (Servicios / Dominio), desacoplada de HTTP y de SQL', isCorrect: true },
        { id: 'b', label: 'Mezclada dentro de la consulta SQL del repositorio', isCorrect: false, whyTrap: 'Acopla la regla matemática a un motor SQL concreto y dificulta pruebas unitarias rápidas.' },
        { id: 'c', label: 'Copiada dentro de cada controlador HTTP', isCorrect: false, whyTrap: 'Duplica reglas de negocio y obliga a levantar HTTP para probarlas.' },
      ],
      stepByStepTrace: [
        '1. `calcularImpuesto` es una regla pura de negocio.',
        '2. En Capa 2 se prueba en 1 ms sin BD ni servidor web.',
      ],
      explanation: 'Separar HTTP, dominio y datos hace el sistema testeable, mantenible y fácil de evolucionar.',
    },
    commonMistake: {
      title: 'Escribir SQL y reglas de negocio directamente dentro de los handlers HTTP',
      language: 'JavaScript',
      brokenCode: 'app.post("/facturas", async (req, res) => {\n  const r = await db.query("SELECT ...");\n  const total = r.rows[0].p * 1.16;\n  res.json({ total });\n});',
      symptomOutput: 'Imposible testear `total` sin levantar Express y PostgreSQL',
      fixedCode: '// invoiceService.calculateTotal(price) probado con tests unitarios en 2 ms',
      whyItHappens: 'Mezclar transporte HTTP, lógica y persistencia vuelve rígida toda la base de código.',
    },
  },

  'm32-l5-elegir-herramientas': {
    predictionGate: {
      question: 'Equipo de 2 devs full-stack JS/TS tiene 5 semanas para lanzar un MVP de 200 usuarios/día. ¿Qué opción reduce más el riesgo de fracaso?',
      codeLanguage: 'Decisión de Stack',
      codeLines: [
        'Opción 1: Monolito modular TypeScript + PostgreSQL gestionado + PaaS.',
        'Opción 2: 6 microservicios (Go, Rust, Python) + Kafka + Kubernetes propio.',
      ],
      options: [
        { id: 'a', label: 'Opción 1: aprovecha lo que el equipo domina y entrega el MVP a tiempo con baja carga operativa', isCorrect: true },
        { id: 'b', label: 'Opción 2: indispensable desde el día 1 para 200 usuarios/día', isCorrect: false, whyTrap: '200 usuarios/día los atiende holgadamente un solo servidor + PostgreSQL; Opción 2 quema las 5 semanas en infraestructura.' },
        { id: 'c', label: 'Cambiar de lenguaje cada semana durante el proyecto', isCorrect: false, whyTrap: 'Multiplica fricción y deuda técnica sin aportar valor.' },
      ],
      stepByStepTrace: [
        '1. Restricciones: 2 personas, 5 semanas, 200 usuarios/día.',
        '2. Opción 1 minimiza complejidad accidental y entrega valor real.',
      ],
      explanation: 'El mejor stack es el más simple que resuelve tus restricciones reales de equipo, plazo y escala.',
    },
    commonMistake: {
      title: 'Elegir tecnologías por moda sin evaluar el costo operativo para el equipo actual',
      language: 'Arquitectura',
      brokenCode: '2 devs + 6 microservicios + 3 lenguajes + Kubernetes auto-administrado',
      symptomOutput: 'Semana 5 sin MVP desplegado por pasar el 80% del tiempo configurando infraestructura',
      fixedCode: '1 monolito modular limpio + PostgreSQL gestionado + CI automático',
      whyItHappens: 'La complejidad distribuida tiene un costo fijo enorme que solo se justifica cuando el tráfico o el número de equipos lo exige.',
    },
  },

  // === 3.3 Desarrollo Frontend (6/6) ===
  'm33-l1-html-semantico': {
    predictionGate: {
      question: '¿Por qué `<button type="button" onClick={guardar}>Guardar</button>` es superior a `<div onClick={guardar}>Guardar</div>`?',
      codeLanguage: 'HTML',
      codeLines: [
        '<div onClick="guardar()">Guardar</div>',
        '<!-- vs -->',
        '<button type="button" onClick="guardar()">Guardar</button>',
      ],
      options: [
        { id: 'a', label: '`<button>` soporta foco con Tab, activación con Enter/Espacio y rol accesible de forma nativa', isCorrect: true },
        { id: 'b', label: '`<div>` no puede recibir estilos CSS', isCorrect: false, whyTrap: 'Ambos reciben CSS; la ventaja de `<button>` es accesibilidad y teclado nativos.' },
        { id: 'c', label: 'No existe ninguna diferencia práctica', isCorrect: false, whyTrap: 'Un `<div>` excluye a usuarios de teclado y lectores de pantalla.' },
      ],
      stepByStepTrace: [
        '1. `<button>` entra al orden de tabulación automáticamente.',
        '2. El lector de pantalla lo anuncia como "Botón: Guardar".',
      ],
      explanation: 'Usar etiquetas semánticas (`<main>`, `<nav>`, `<button>`, `<label>`) da accesibilidad y SEO gratis.',
    },
    commonMistake: {
      title: 'Usar `<div onClick>` para botones y omitir `<label>` en inputs',
      language: 'HTML',
      brokenCode: '<div class="btn" onclick="pagar()">Pagar</div>\n<input placeholder="Correo" />',
      symptomOutput: 'Inaccesible por teclado y falla auditorías Lighthouse/WCAG',
      fixedCode: '<label for="email">Correo</label>\n<input id="email" type="email" />\n<button type="button">Pagar</button>',
      whyItHappens: 'Un `placeholder` desaparece al escribir y un `<div>` no responde a teclado.',
    },
  },

  'm33-l2-css-flexbox-grid': {
    predictionGate: {
      question: 'Con `grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))` en un contenedor de `1200px` (sin gap), ¿cuántas columnas enteras caben?',
      codeLanguage: 'CSS',
      codeLines: [
        '.catalogo {',
        '  display: grid;',
        '  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));',
        '}',
      ],
      options: [
        { id: 'a', label: '4 columnas (4 × 280 = 1120 <= 1200; 5 × 280 = 1400 no cabe)', isCorrect: true },
        { id: 'b', label: '5 columnas', isCorrect: false, whyTrap: '`5 × 280 = 1400px`, que supera el ancho de `1200px`.' },
        { id: 'c', label: 'Siempre 1 columna', isCorrect: false, whyTrap: '`auto-fit` crea tantas columnas como quepan de mínimo 280px.' },
      ],
      stepByStepTrace: [
        '1. `Math.floor(1200 / 280) = 4`.',
        '2. Cada columna se reparte `1fr` (300px) ocupando todo el ancho.',
      ],
      explanation: 'CSS Grid con `auto-fit` y `minmax()` crea cuadrículas fluidas sin romper en pantallas medianas.',
    },
    commonMistake: {
      title: 'Fijar anchos rígidos en píxeles (`width: 500px`) dentro de tarjetas',
      language: 'CSS',
      brokenCode: '.card { width: 500px; } /* Desborda cualquier teléfono de 375px */',
      symptomOutput: 'Scroll horizontal molesto en dispositivos móviles',
      fixedCode: '.card { width: 100%; max-width: 500px; }',
      whyItHappens: 'Un ancho fijo ignora el tamaño real del viewport móvil; usa `width: 100%` + `max-width` o Grid/Flex.',
    },
  },

  'm33-l3-js-ts-interactivo': {
    predictionGate: {
      question: '¿Qué imprime `console.log(datos)` cuando olvidas `await` frente a una función `async`?',
      codeLanguage: 'JavaScript',
      codeLines: [
        'async function cargar() { return ["A", "B"]; }',
        'const datos = cargar(); // ¡Falta await!',
        'console.log(datos);',
      ],
      options: [
        { id: 'a', label: 'Promise { ["A", "B"] } (una Promesa, no el arreglo directamente)', isCorrect: true },
        { id: 'b', label: '["A", "B"]', isCorrect: false, whyTrap: 'Toda función `async` devuelve siempre una `Promise`; sin `await` no obtienes el arreglo.' },
        { id: 'c', label: 'undefined', isCorrect: false, whyTrap: 'Devuelve un objeto `Promise`, por lo que `datos.map(...)` fallaría con `TypeError`.' },
      ],
      stepByStepTrace: [
        '1. `cargar()` retorna una `Promise` resuelta.',
        '2. Sin `await`, `datos` guarda la `Promise` y no el arreglo.',
      ],
      explanation: 'Usa `await` dentro de funciones `async` (envuelto en `try/catch`) para leer el valor resuelto de una Promesa.',
    },
    commonMistake: {
      title: 'Olvidar `await` o no comprobar `res.ok` al llamar `fetch()`',
      language: 'JavaScript',
      brokenCode: 'const res = await fetch("/api/items");\nconst data = await res.json(); // No revisa si res.status fue 404/500',
      symptomOutput: 'La UI intenta iterar un objeto de error como si fuera una lista de productos',
      fixedCode: 'const res = await fetch("/api/items");\nif (!res.ok) throw new Error(`HTTP ${res.status}`);\nconst data = await res.json();',
      whyItHappens: '`fetch()` solo rechaza la Promesa en fallos de red, NO en errores HTTP 400/404/500.',
    },
  },

  'm33-l4-estado-componentes': {
    predictionGate: {
      question: 'En React, ¿por qué mutar `favoritos.push("p3"); setFavoritos(favoritos)` suele NO actualizar la pantalla?',
      codeLanguage: 'JavaScript',
      codeLines: [
        'const [favoritos, setFavoritos] = useState(["p1", "p2"]);',
        'favoritos.push("p3");',
        'setFavoritos(favoritos); // Misma referencia en memoria!',
      ],
      options: [
        { id: 'a', label: 'React compara referencias (`Object.is`): como es el mismo arreglo en memoria, cree que nada cambió y omite el render', isCorrect: true },
        { id: 'b', label: 'React prohíbe arreglos con más de 2 elementos', isCorrect: false, whyTrap: 'React maneja miles de elementos; el fallo es mutar la referencia existente.' },
        { id: 'c', label: '`push` borra el arreglo en React', isCorrect: false, whyTrap: '`push` sí muta el arreglo, pero sin nueva referencia React no dispara re-render.' },
      ],
      stepByStepTrace: [
        '1. `favoritos.push("p3")` modifica el arreglo en sitio.',
        '2. `Object.is(prev, next)` es `true` → React salta el re-render.',
      ],
      explanation: 'Actualiza estado en React de forma inmutable: `setFavoritos((prev) => [...prev, "p3"])`.',
    },
    commonMistake: {
      title: 'Mutar arreglos u objetos del estado directamente en React',
      language: 'JavaScript',
      brokenCode: 'lista.push(id);\nsetLista(lista);',
      symptomOutput: 'El botón no cambia visualmente hasta que otro componente fuerza un render',
      fixedCode: 'setLista((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);',
      whyItHappens: 'Crear una nueva referencia de arreglo garantiza que React detecte el cambio al instante.',
    },
  },

  'm33-l5-formularios-validacion': {
    predictionGate: {
      question: '¿Qué pasa si un `<form onSubmit={handleSubmit}>` olvida llamar `e.preventDefault()`?',
      codeLanguage: 'JavaScript',
      codeLines: [
        'function handleSubmit(e) {',
        '  // ¡Falta e.preventDefault()!',
        '  enviarRegistro(correo, clave);',
        '}',
      ],
      options: [
        { id: 'a', label: 'El navegador recarga la página completa por defecto, cortando el envío asíncrono y perdiendo el estado de la SPA', isCorrect: true },
        { id: 'b', label: 'El formulario no hace nada al presionar Enter', isCorrect: false, whyTrap: 'Al contrario: dispara el comportamiento nativo de recargar toda la página.' },
        { id: 'c', label: 'Valida automáticamente la contraseña en el servidor', isCorrect: false, whyTrap: 'Solo recarga la URL con los datos en query string.' },
      ],
      stepByStepTrace: [
        '1. Usuario pulsa Enviar.',
        '2. Sin `e.preventDefault()`, el navegador recarga la página y cancela tu `fetch`.',
      ],
      explanation: 'Intercepta `onSubmit` con `e.preventDefault()`, valida en cliente para UX y valida siempre de nuevo en el backend.',
    },
    commonMistake: {
      title: 'Confiar únicamente en el atributo HTML `required` sin validar en el servidor',
      language: 'HTML',
      brokenCode: '<input type="number" min="1" required /> <!-- Sin validación en backend -->',
      symptomOutput: 'Un atacante envía `cantidad: -5` directo con `curl` y pasa la validación',
      fixedCode: '// Validar en frontend (UX) + validar con Zod/Pydantic en backend (seguridad)',
      whyItHappens: 'El navegador está bajo control del usuario; la única frontera de seguridad confiable es el servidor.',
    },
  },

  'm33-l6-diseno-responsive': {
    predictionGate: {
      question: 'Con breakpoints Mobile-First (`<640` mobile, `640..1023` tablet, `>=1024` desktop), ¿cómo se clasifica una pantalla de exactamente `640px`?',
      codeLanguage: 'JavaScript',
      codeLines: [
        'function obtenerBreakpoint(anchoPx) {',
        '  if (anchoPx < 640) return "mobile";',
        '  if (anchoPx < 1024) return "tablet";',
        '  return "desktop";',
        '}',
        'console.log(obtenerBreakpoint(640));',
      ],
      options: [
        { id: 'a', label: '"tablet"', isCorrect: true },
        { id: 'b', label: '"mobile"', isCorrect: false, whyTrap: '`640 < 640` es falso, así que pasa a la segunda condición (`640 < 1024` → `"tablet"`).' },
        { id: 'c', label: '"desktop"', isCorrect: false, whyTrap: '`"desktop"` aplica recién desde `1024px` en adelante.' },
      ],
      stepByStepTrace: [
        '1. `640 < 640` es `false`.',
        '2. `640 < 1024` es `true` → devuelve `"tablet"`.',
      ],
      explanation: 'Mobile-First aplica estilos base para móvil y añade capas progresivas con `min-width: 640px` y `1024px`.',
    },
    commonMistake: {
      title: 'Olvidar `<meta name="viewport" content="width=device-width, initial-scale=1">`',
      language: 'HTML',
      brokenCode: '<!-- Sin meta viewport en index.html -->',
      symptomOutput: 'El celular renderiza la web como si midiera 980px y se ve diminuta',
      fixedCode: '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
      whyItHappens: 'Sin la etiqueta `viewport`, los navegadores móviles simulan un escritorio reducido e ignoran tus breakpoints móviles.',
    },
  },

  // === 3.4 Desarrollo Backend y APIs (6/6) ===
  'm34-l1-cliente-servidor-http': {
    predictionGate: {
      question: '¿Cuál de estos verbos HTTP NO es idempotente por defecto (enviarlo 2 veces puede crear 2 registros distintos)?',
      codeLanguage: 'HTTP',
      codeLines: [
        'GET    /api/pedidos/42',
        'PUT    /api/pedidos/42  { "estado": "pagado" }',
        'POST   /api/pedidos     { "producto": "Café", "total": 5 }',
      ],
      options: [
        { id: 'a', label: 'POST (repetirlo sin clave de idempotencia crea 2 pedidos/cobros)', isCorrect: true },
        { id: 'b', label: 'GET', isCorrect: false, whyTrap: '`GET` solo lee datos y nunca debe cambiar el estado del servidor.' },
        { id: 'c', label: 'PUT', isCorrect: false, whyTrap: '`PUT` reemplaza el mismo recurso con el mismo estado: 1 vez o 5 veces deja el mismo resultado.' },
      ],
      stepByStepTrace: [
        '1. `GET` y `PUT` repetidos dejan el mismo estado final.',
        '2. `POST` repetido crea un nuevo recurso en cada petición.',
      ],
      explanation: 'Por eso en pagos con `POST` se envía un encabezado `Idempotency-Key` para evitar cobros duplicados.',
    },
    commonMistake: {
      title: 'Usar `GET` para borrar o modificar registros en el servidor',
      language: 'JavaScript',
      brokenCode: 'app.get("/api/pedidos/borrar/:id", async (req, res) => { await db.delete(req.params.id); });',
      symptomOutput: 'Prefetch del navegador o enlaces compartidos borran registros sin confirmación',
      fixedCode: 'app.delete("/api/pedidos/:id", requireAuth, async (req, res) => { ... });',
      whyItHappens: '`GET` debe ser seguro y sin efectos secundarios; las mutaciones usan `POST`/`PUT`/`PATCH`/`DELETE`.',
    },
  },

  'm34-l2-rutas-rest': {
    predictionGate: {
      question: 'Un cliente llama `GET /api/pedidos/12.5`. ¿Qué debe devolver `parsear_id_ruta("12.5")`?',
      codeLanguage: 'Python',
      codeLines: [
        'def parsear_id_ruta(param):',
        '    if not isinstance(param, str) or not param.isdigit():',
        '        return None',
        '    val = int(param)',
        '    return val if val > 0 else None',
        'print(parsear_id_ruta("12.5"))',
      ],
      options: [
        { id: 'a', label: 'None (y el endpoint responde HTTP 400 Bad Request)', isCorrect: true },
        { id: 'b', label: '12', isCorrect: false, whyTrap: '`"12.5".isdigit()` es `False` por el punto decimal; se rechaza estrictamente.' },
        { id: 'c', label: '12.5', isCorrect: false, whyTrap: 'Un ID de tabla entero nunca debe aceptar decimales.' },
      ],
      stepByStepTrace: [
        '1. `"12.5".isdigit()` devuelve `False`.',
        '2. Retorna `None` para responder `400` antes de tocar la base de datos.',
      ],
      explanation: 'Valida estrictamente todos los parámetros de ruta (`:id`) antes de consultar la base de datos.',
    },
    commonMistake: {
      title: 'Usar `parseInt("12abc", 10)` sin validar que todo el parámetro sea numérico',
      language: 'JavaScript',
      brokenCode: 'const id = parseInt("12abc", 10); // Devuelve 12 en silencio!',
      symptomOutput: 'Acepta URLs basura como `/pedidos/12abc` como si fueran el pedido 12',
      fixedCode: 'if (!/^\\d+$/.test(param) || Number(param) <= 0) return null;',
      whyItHappens: '`parseInt` se detiene en el primer carácter no numérico en vez de rechazar la cadena.',
    },
  },

  'm34-l3-json-codigos-estado': {
    predictionGate: {
      question: 'Tu endpoint `POST /api/pedidos` creó exitosamente un pedido nuevo y `GET /api/pedidos/999` no encontró nada. ¿Qué códigos HTTP corresponden?',
      codeLanguage: 'HTTP',
      codeLines: [
        'POST /api/pedidos     -> pedido creado en BD',
        'GET  /api/pedidos/999 -> registro no existe',
      ],
      options: [
        { id: 'a', label: '201 Created para el POST y 404 Not Found para el GET', isCorrect: true },
        { id: 'b', label: '200 OK para ambos con `{ "ok": false }` en el segundo', isCorrect: false, whyTrap: 'Devolver 200 en errores rompe la semántica HTTP, cachés y monitoreo.' },
        { id: 'c', label: '500 Internal Server Error cuando el ID 999 no existe', isCorrect: false, whyTrap: 'Que un recurso no exista es un `404` del cliente, no un fallo interno `500` del servidor.' },
      ],
      stepByStepTrace: [
        '1. Creación exitosa → `201 Created`.',
        '2. Recurso inexistente → `404 Not Found`.',
      ],
      explanation: 'Usar códigos HTTP precisos (`200`, `201`, `400`, `401`, `403`, `404`, `500`) permite que clientes y alertas reaccionen bien.',
    },
    commonMistake: {
      title: 'Devolver HTTP `200 OK` cuando ocurrió un error de validación o no se encontró el recurso',
      language: 'JavaScript',
      brokenCode: 'if (!pedido) return res.status(200).json({ error: "No encontrado" });',
      symptomOutput: '`res.ok` es `true` en el frontend y las métricas de error marcan 0%',
      fixedCode: 'if (!pedido) return res.status(404).json({ error: "No encontrado" });',
      whyItHappens: 'Tanto el navegador como Prometheus/Grafana dependen del código de estado HTTP real.',
    },
  },

  'm34-l4-autenticacion-sesiones-tokens': {
    predictionGate: {
      question: 'Un usuario SÍ inició sesión con un JWT válido (rol `cliente`), pero intenta entrar a `DELETE /api/admin/usuarios/5`. ¿Qué código HTTP corresponde?',
      codeLanguage: 'HTTP Auth',
      codeLines: [
        'Authorization: Bearer <jwt_valido_rol_cliente>',
        'DELETE /api/admin/usuarios/5  # Requiere rol admin',
      ],
      options: [
        { id: 'a', label: '403 Forbidden (sabemos quién es, pero no tiene permiso para esa acción)', isCorrect: true },
        { id: 'b', label: '401 Unauthorized', isCorrect: false, whyTrap: '`401` es cuando falta sesión o el token es inválido/expirado; aquí sí está autenticado pero sin permiso (`403`).' },
        { id: 'c', label: '200 OK', isCorrect: false, whyTrap: 'Permitiría escalada de privilegios.' },
      ],
      stepByStepTrace: [
        '1. Autenticación (JWT válido) → pasa.',
        '2. Autorización (`rol === "admin"`) → falla → `403 Forbidden`.',
      ],
      explanation: '401 = "no sé quién eres" (autenticación); 403 = "sé quién eres, pero no tienes permiso" (autorización).',
    },
    commonMistake: {
      title: 'Confiar en un `userId` enviado en el body JSON en lugar del token verificado',
      language: 'JavaScript',
      brokenCode: 'const { userId } = req.body; // El atacante puede poner el ID de otro cliente!',
      symptomOutput: 'Cualquier usuario puede ver o modificar datos ajenos (IDOR)',
      fixedCode: 'const userId = req.user.id; // Extraído del JWT/sesión verificada en el servidor',
      whyItHappens: 'Nunca confíes en identificadores de usuario enviados por el cliente en el body o query.',
    },
  },

  'm34-l5-conectar-api-db': {
    predictionGate: {
      question: 'Al construir un filtro dinámico `WHERE <campo> = ?`, ¿por qué el nombre de la columna `campo` necesita una lista blanca además de usar `?` para el valor?',
      codeLanguage: 'Python',
      codeLines: [
        'PERMITIDOS = ("id", "email", "estado")',
        'if campo not in PERMITIDOS:',
        '    return None',
        'sql = f"SELECT * FROM usuarios WHERE {campo} = ?"',
      ],
      options: [
        { id: 'a', label: 'Porque los parámetros `?` solo protegen VALORES, no nombres de columnas; sin lista blanca, `campo` permitiría inyección SQL', isCorrect: true },
        { id: 'b', label: 'Porque `?` funciona también para nombres de tablas y columnas', isCorrect: false, whyTrap: 'En SQL estándar los placeholders (`?` / `$1`) solo aceptan valores literales, nunca identificadores.' },
        { id: 'c', label: 'Solo para ahorrar memoria RAM', isCorrect: false, whyTrap: 'Es una defensa de seguridad obligatoria contra SQL Injection en columnas/ORDER BY dinámicos.' },
      ],
      stepByStepTrace: [
        '1. Si `campo = "id; DROP TABLE usuarios"`, la lista blanca devuelve `None` antes de armar el SQL.',
        '2. Si `campo = "email"`, arma el SQL seguro y pasa `valor` aparte en `params`.',
      ],
      explanation: 'Combina consultas parametrizadas (`?` / `$1`) para valores con listas blancas estrictas para columnas u ordenamientos.',
    },
    commonMistake: {
      title: 'Abrir una conexión nueva a PostgreSQL en cada petición HTTP sin pool',
      language: 'JavaScript',
      brokenCode: 'app.get("/users", async (req, res) => {\n  const client = new Client(); await client.connect(); // Sin pool ni cierre!\n});',
      symptomOutput: 'FATAL: sorry, too many clients already a los 2 minutos de tráfico',
      fixedCode: 'const pool = new Pool({ max: 20 }); // Reutilizado en todo el servidor',
      whyItHappens: 'Un pool compartido reutiliza conexiones abiertas y protege la BD contra saturación.',
    },
  },

  'm34-l6-errores-validacion-api': {
    predictionGate: {
      question: 'En un middleware global de errores en producción, ¿qué debe devolver al cliente ante una excepción inesperada de BD?',
      codeLanguage: 'JavaScript',
      codeLines: [
        'app.use((err, req, res, next) => {',
        '  console.error(err);',
        '  res.status(500).json({ error: "Error interno del servidor" });',
        '});',
      ],
      options: [
        { id: 'a', label: 'Registra el stack trace solo en logs internos y responde un mensaje genérico seguro con HTTP 500', isCorrect: true },
        { id: 'b', label: 'Debe enviar `err.stack` y la consulta SQL completa en el JSON al navegador', isCorrect: false, whyTrap: 'Exponer `err.stack` o errores SQL revela rutas internas y nombres de tablas a atacantes.' },
        { id: 'c', label: 'Debe responder HTTP 200 OK', isCorrect: false, whyTrap: 'Un fallo inesperado del servidor siempre debe devolver `500`.' },
      ],
      stepByStepTrace: [
        '1. `console.error(err)` guarda el diagnóstico completo en el servidor.',
        '2. El cliente recibe `500` con un mensaje limpio sin filtrar secretos.',
      ],
      explanation: 'Separa los logs técnicos (para desarrolladores) de los mensajes HTTP (para usuarios y clientes).',
    },
    commonMistake: {
      title: 'Filtrar `err.message` o `err.stack` directamente al cliente en respuestas 500',
      language: 'JavaScript',
      brokenCode: 'res.status(500).json({ error: err.message, stack: err.stack });',
      symptomOutput: 'Exposición de nombres de tablas SQL, rutas del servidor y versiones de librerías',
      fixedCode: 'console.error(err);\nres.status(500).json({ error: "Error interno del servidor" });',
      whyItHappens: 'Los detalles internos ayudan al equipo en logs privados, pero ayudan a atacantes si salen en la respuesta HTTP.',
    },
  },
};
