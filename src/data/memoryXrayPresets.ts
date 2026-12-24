export type XrayLanguage = 'pseudo' | 'python' | 'javascript';

export type XrayPresetId =
  | 'envio-variables'
  | 'acceso-if-else'
  | 'carrito-for'
  | 'clave-while';

export interface XrayMemoryCell {
  name: string;
  type: 'número' | 'texto' | 'booleano' | 'lista';
  value: string;
  address: string;
  note?: string;
}

export interface XrayExecutionStep {
  stepNumber: number;
  /** 1-based line number guaranteed to align 1:1 across Pseudocódigo, Python and JavaScript */
  line: number;
  memory: XrayMemoryCell[];
  /** Variable names created or modified on this exact step (triggers visual pulse) */
  mutatedVars: string[];
  /** Accumulated console output lines up to this step */
  consoleLines: string[];
  /** One clear Spanish sentence explaining what the computer just thought/did */
  explanation: string;
  /** Optional branch/loop badge for visual clarity */
  phaseTag?: string;
}

export interface XrayPreset {
  id: XrayPresetId;
  shortLabel: string;
  title: string;
  topicBadge: string;
  summary: string;
  moduleId: string;
  moduleLabel: string;
  /** Exact 1:1 line-aligned code arrays for all 3 languages */
  code: Record<XrayLanguage, string[]>;
  steps: XrayExecutionStep[];
}

function buildCarritoSteps(): XrayExecutionStep[] {
  const precios = [12, 25, 18, 10];
  const steps: XrayExecutionStep[] = [];
  const consoleLines: string[] = [];
  let total = 0;
  let stepNum = 1;

  steps.push({
    stepNumber: stepNum++,
    line: 1,
    memory: [
      {
        name: 'precios',
        type: 'lista',
        value: '[12, 25, 18, 10]',
        address: '0x100',
        note: '4 productos',
      },
    ],
    mutatedVars: ['precios'],
    consoleLines: [],
    explanation: 'Guarda en RAM la lista `precios` con los 4 montos del carrito.',
    phaseTag: 'Inicio',
  });

  steps.push({
    stepNumber: stepNum++,
    line: 2,
    memory: [
      { name: 'precios', type: 'lista', value: '[12, 25, 18, 10]', address: '0x100' },
      {
        name: 'total',
        type: 'número',
        value: '0',
        address: '0x104',
        note: 'acumulador',
      },
    ],
    mutatedVars: ['total'],
    consoleLines: [],
    explanation: 'Inicializa el acumulador `total` en 0 antes de empezar a sumar.',
    phaseTag: 'Inicio',
  });

  for (let i = 0; i < precios.length; i++) {
    const precio = precios[i];
    const prevTotal = total;

    steps.push({
      stepNumber: stepNum++,
      line: 3,
      memory: [
        { name: 'precios', type: 'lista', value: '[12, 25, 18, 10]', address: '0x100' },
        { name: 'total', type: 'número', value: String(total), address: '0x104', note: 'acumulador' },
        { name: 'i', type: 'número', value: String(i), address: '0x108', note: `vuelta ${i + 1}/4` },
        ...(i > 0
          ? [{ name: 'precio', type: 'número' as const, value: String(precios[i - 1]), address: '0x10C' }]
          : []),
      ],
      mutatedVars: ['i'],
      consoleLines: [...consoleLines],
      explanation: `Actualiza el contador \`i\` a ${i}. Como ${i} < 4 es verdadero, entra a la vuelta ${i + 1}.`,
      phaseTag: `Vuelta ${i + 1}`,
    });

    steps.push({
      stepNumber: stepNum++,
      line: 4,
      memory: [
        { name: 'precios', type: 'lista', value: '[12, 25, 18, 10]', address: '0x100' },
        { name: 'total', type: 'número', value: String(total), address: '0x104', note: 'acumulador' },
        { name: 'i', type: 'número', value: String(i), address: '0x108', note: `índice actual` },
        { name: 'precio', type: 'número', value: String(precio), address: '0x10C', note: `precios[${i}]` },
      ],
      mutatedVars: ['precio'],
      consoleLines: [...consoleLines],
      explanation: `Lee la posición ${i} de la lista (\`precios[${i}]\`) y guarda ${precio} en la caja \`precio\`.`,
      phaseTag: `Vuelta ${i + 1}`,
    });

    total += precio;

    steps.push({
      stepNumber: stepNum++,
      line: 5,
      memory: [
        { name: 'precios', type: 'lista', value: '[12, 25, 18, 10]', address: '0x100' },
        { name: 'total', type: 'número', value: String(total), address: '0x104', note: `${prevTotal} + ${precio}` },
        { name: 'i', type: 'número', value: String(i), address: '0x108' },
        { name: 'precio', type: 'número', value: String(precio), address: '0x10C' },
      ],
      mutatedVars: ['total'],
      consoleLines: [...consoleLines],
      explanation: `Suma \`total\` (${prevTotal}) + \`precio\` (${precio}) y actualiza el acumulador a ${total}.`,
      phaseTag: `Vuelta ${i + 1}`,
    });

    consoleLines.push(`Ítem ${i + 1}: +$${precio}`);

    steps.push({
      stepNumber: stepNum++,
      line: 6,
      memory: [
        { name: 'precios', type: 'lista', value: '[12, 25, 18, 10]', address: '0x100' },
        { name: 'total', type: 'número', value: String(total), address: '0x104' },
        { name: 'i', type: 'número', value: String(i), address: '0x108' },
        { name: 'precio', type: 'número', value: String(precio), address: '0x10C' },
      ],
      mutatedVars: [],
      consoleLines: [...consoleLines],
      explanation: `Muestra en la consola el detalle del producto ${i + 1} antes de pasar a la siguiente vuelta.`,
      phaseTag: `Vuelta ${i + 1}`,
    });
  }

  steps.push({
    stepNumber: stepNum++,
    line: 3,
    memory: [
      { name: 'precios', type: 'lista', value: '[12, 25, 18, 10]', address: '0x100' },
      { name: 'total', type: 'número', value: String(total), address: '0x104', note: 'suma completa' },
      { name: 'i', type: 'número', value: '4', address: '0x108', note: 'fin del rango' },
      { name: 'precio', type: 'número', value: '10', address: '0x10C' },
    ],
    mutatedVars: ['i'],
    consoleLines: [...consoleLines],
    explanation: 'Comprueba la condición del ciclo: ya no quedan índices (< 4 es falso), así que sale del `for`.',
    phaseTag: 'Salida del ciclo',
  });

  consoleLines.push(`Total del carrito: $${total}`);

  steps.push({
    stepNumber: stepNum++,
    line: 8,
    memory: [
      { name: 'precios', type: 'lista', value: '[12, 25, 18, 10]', address: '0x100' },
      { name: 'total', type: 'número', value: String(total), address: '0x104', note: 'resultado final' },
    ],
    mutatedVars: [],
    consoleLines: [...consoleLines],
    explanation: 'Imprime el total acumulado ($65) una sola vez, fuera del ciclo.',
    phaseTag: 'Fin',
  });

  return steps;
}

function buildWhilePasswordSteps(): XrayExecutionStep[] {
  const pruebas = ['1234', 'admin', 'kora99'];
  const steps: XrayExecutionStep[] = [];
  const consoleLines: string[] = [];
  let intento = 0;
  let autorizado = false;
  let lastClave: string | null = null;
  let stepNum = 1;

  steps.push({
    stepNumber: stepNum++,
    line: 1,
    memory: [
      {
        name: 'pruebas',
        type: 'lista',
        value: '["1234", "admin", "kora99"]',
        address: '0x200',
        note: 'entradas simuladas',
      },
    ],
    mutatedVars: ['pruebas'],
    consoleLines: [],
    explanation: 'Carga en RAM la lista `pruebas` con las 3 claves que intentará el usuario.',
    phaseTag: 'Inicio',
  });

  steps.push({
    stepNumber: stepNum++,
    line: 2,
    memory: [
      { name: 'pruebas', type: 'lista', value: '["1234", "admin", "kora99"]', address: '0x200' },
      { name: 'intento', type: 'número', value: '0', address: '0x204', note: 'contador' },
    ],
    mutatedVars: ['intento'],
    consoleLines: [],
    explanation: 'Crea el contador `intento` en 0 para limitar el número máximo de pruebas.',
    phaseTag: 'Inicio',
  });

  steps.push({
    stepNumber: stepNum++,
    line: 3,
    memory: [
      { name: 'pruebas', type: 'lista', value: '["1234", "admin", "kora99"]', address: '0x200' },
      { name: 'intento', type: 'número', value: '0', address: '0x204' },
      { name: 'autorizado', type: 'booleano', value: 'false', address: '0x208', note: 'bandera de parada' },
    ],
    mutatedVars: ['autorizado'],
    consoleLines: [],
    explanation: 'Inicializa la bandera `autorizado` en `false`: todavía nadie ha acertado la clave.',
    phaseTag: 'Inicio',
  });

  while (!autorizado && intento < 3) {
    const idx = intento;
    const clave = pruebas[idx];

    steps.push({
      stepNumber: stepNum++,
      line: 4,
      memory: [
        { name: 'pruebas', type: 'lista', value: '["1234", "admin", "kora99"]', address: '0x200' },
        { name: 'intento', type: 'número', value: String(intento), address: '0x204' },
        { name: 'autorizado', type: 'booleano', value: String(autorizado), address: '0x208' },
        ...(lastClave !== null
          ? [{ name: 'clave', type: 'texto' as const, value: `"${lastClave}"`, address: '0x20C' }]
          : []),
      ],
      mutatedVars: [],
      consoleLines: [...consoleLines],
      explanation: `Evalúa el \`while\`: \`autorizado\` es false y \`intento\` (${intento}) < 3 → verdadero, entra al ciclo.`,
      phaseTag: `Intento ${idx + 1}`,
    });

    lastClave = clave;

    steps.push({
      stepNumber: stepNum++,
      line: 5,
      memory: [
        { name: 'pruebas', type: 'lista', value: '["1234", "admin", "kora99"]', address: '0x200' },
        { name: 'intento', type: 'número', value: String(intento), address: '0x204' },
        { name: 'autorizado', type: 'booleano', value: String(autorizado), address: '0x208' },
        { name: 'clave', type: 'texto', value: `"${clave}"`, address: '0x20C', note: `pruebas[${idx}]` },
      ],
      mutatedVars: ['clave'],
      consoleLines: [...consoleLines],
      explanation: `Toma la contraseña "${clave}" desde \`pruebas[${idx}]\` y la guarda en \`clave\`.`,
      phaseTag: `Intento ${idx + 1}`,
    });

    intento += 1;

    steps.push({
      stepNumber: stepNum++,
      line: 6,
      memory: [
        { name: 'pruebas', type: 'lista', value: '["1234", "admin", "kora99"]', address: '0x200' },
        { name: 'intento', type: 'número', value: String(intento), address: '0x204', note: 'avanza hacia el límite' },
        { name: 'autorizado', type: 'booleano', value: String(autorizado), address: '0x208' },
        { name: 'clave', type: 'texto', value: `"${clave}"`, address: '0x20C' },
      ],
      mutatedVars: ['intento'],
      consoleLines: [...consoleLines],
      explanation: `Incrementa \`intento\` a ${intento}. Sin esta línea el ciclo sería infinito.`,
      phaseTag: `Intento ${idx + 1}`,
    });

    const prevAuth = autorizado;
    autorizado = clave === 'kora99';

    steps.push({
      stepNumber: stepNum++,
      line: 7,
      memory: [
        { name: 'pruebas', type: 'lista', value: '["1234", "admin", "kora99"]', address: '0x200' },
        { name: 'intento', type: 'número', value: String(intento), address: '0x204' },
        {
          name: 'autorizado',
          type: 'booleano',
          value: String(autorizado),
          address: '0x208',
          note: autorizado ? '¡clave válida!' : 'no coincide',
        },
        { name: 'clave', type: 'texto', value: `"${clave}"`, address: '0x20C' },
      ],
      mutatedVars: autorizado !== prevAuth ? ['autorizado'] : [],
      consoleLines: [...consoleLines],
      explanation: autorizado
        ? `Compara "${clave}" con "kora99": ¡coinciden! Cambia \`autorizado\` de false a true.`
        : `Compara "${clave}" con "kora99": no coinciden, así que \`autorizado\` sigue en false.`,
      phaseTag: `Intento ${idx + 1}`,
    });

    consoleLines.push(`Intento ${intento}: ${clave}`);

    steps.push({
      stepNumber: stepNum++,
      line: 8,
      memory: [
        { name: 'pruebas', type: 'lista', value: '["1234", "admin", "kora99"]', address: '0x200' },
        { name: 'intento', type: 'número', value: String(intento), address: '0x204' },
        { name: 'autorizado', type: 'booleano', value: String(autorizado), address: '0x208' },
        { name: 'clave', type: 'texto', value: `"${clave}"`, address: '0x20C' },
      ],
      mutatedVars: [],
      consoleLines: [...consoleLines],
      explanation: `Registra el intento #${intento} ("${clave}") en la consola y vuelve al encabezado del \`while\`.`,
      phaseTag: `Intento ${idx + 1}`,
    });
  }

  steps.push({
    stepNumber: stepNum++,
    line: 4,
    memory: [
      { name: 'pruebas', type: 'lista', value: '["1234", "admin", "kora99"]', address: '0x200' },
      { name: 'intento', type: 'número', value: String(intento), address: '0x204' },
      { name: 'autorizado', type: 'booleano', value: 'true', address: '0x208', note: 'detiene el ciclo' },
      { name: 'clave', type: 'texto', value: '"kora99"', address: '0x20C' },
    ],
    mutatedVars: [],
    consoleLines: [...consoleLines],
    explanation: 'Reevalúa la condición: `autorizado` ya es true (y además intento = 3), así que la condición es falsa y sale del `while`.',
    phaseTag: 'Parada alcanzada',
  });

  consoleLines.push(`Acceso concedido en intento ${intento}`);

  steps.push({
    stepNumber: stepNum++,
    line: 10,
    memory: [
      { name: 'pruebas', type: 'lista', value: '["1234", "admin", "kora99"]', address: '0x200' },
      { name: 'intento', type: 'número', value: String(intento), address: '0x204' },
      { name: 'autorizado', type: 'booleano', value: 'true', address: '0x208' },
      { name: 'clave', type: 'texto', value: '"kora99"', address: '0x20C' },
    ],
    mutatedVars: [],
    consoleLines: [...consoleLines],
    explanation: 'Ejecuta la instrucción posterior al ciclo e imprime que el acceso fue concedido.',
    phaseTag: 'Fin',
  });

  return steps;
}

export const MEMORY_XRAY_PRESETS: XrayPreset[] = [
  {
    id: 'envio-variables',
    shortLabel: 'Variables y envío',
    title: 'Variables y reasignación: cálculo de envío gratis',
    topicBadge: 'Variables · Reasignación',
    summary:
      'Observa cómo se reservan cajas en RAM, cómo cambia `subtotal` al agregar un producto y cómo se reasigna `envio` a 0 al superar el mínimo.',
    moduleId: 'etapa-1-logica-pseudocodigo',
    moduleLabel: '1.1.2 Variables y tipos',
    code: {
      pseudo: [
        'subtotal = 42',
        'envio = 8',
        'subtotal = subtotal + 15',
        'es_gratis = subtotal >= 50',
        'SI es_gratis ENTONCES',
        '    envio = 0',
        'FIN SI',
        'total = subtotal + envio',
        'MOSTRAR "Total a pagar: $" + total',
      ],
      python: [
        'subtotal = 42',
        'envio = 8',
        'subtotal = subtotal + 15',
        'es_gratis = subtotal >= 50',
        'if es_gratis:',
        '    envio = 0',
        '# fin del bloque if',
        'total = subtotal + envio',
        'print(f"Total a pagar: ${total}")',
      ],
      javascript: [
        'let subtotal = 42;',
        'let envio = 8;',
        'subtotal = subtotal + 15;',
        'const es_gratis = subtotal >= 50;',
        'if (es_gratis) {',
        '  envio = 0;',
        '}',
        'const total = subtotal + envio;',
        'console.log(`Total a pagar: $${total}`);',
      ],
    },
    steps: [
      {
        stepNumber: 1,
        line: 1,
        memory: [
          { name: 'subtotal', type: 'número', value: '42', address: '0x010', note: 'compra inicial' },
        ],
        mutatedVars: ['subtotal'],
        consoleLines: [],
        explanation: 'Reserva la caja `subtotal` en memoria RAM y guarda el número 42.',
        phaseTag: 'Asignación',
      },
      {
        stepNumber: 2,
        line: 2,
        memory: [
          { name: 'subtotal', type: 'número', value: '42', address: '0x010' },
          { name: 'envio', type: 'número', value: '8', address: '0x014', note: 'tarifa estándar' },
        ],
        mutatedVars: ['envio'],
        consoleLines: [],
        explanation: 'Crea la variable `envio` con el costo estándar inicial de 8.',
        phaseTag: 'Asignación',
      },
      {
        stepNumber: 3,
        line: 3,
        memory: [
          { name: 'subtotal', type: 'número', value: '57', address: '0x010', note: '42 + 15' },
          { name: 'envio', type: 'número', value: '8', address: '0x014' },
        ],
        mutatedVars: ['subtotal'],
        consoleLines: [],
        explanation: 'Lee `subtotal` (42), le suma 15 por otro artículo y sobrescribe la misma caja con 57.',
        phaseTag: 'Reasignación',
      },
      {
        stepNumber: 4,
        line: 4,
        memory: [
          { name: 'subtotal', type: 'número', value: '57', address: '0x010' },
          { name: 'envio', type: 'número', value: '8', address: '0x014' },
          { name: 'es_gratis', type: 'booleano', value: 'true', address: '0x018', note: '57 >= 50' },
        ],
        mutatedVars: ['es_gratis'],
        consoleLines: [],
        explanation: 'Evalúa `57 >= 50`: como es verdadero, guarda `true` en la variable `es_gratis`.',
        phaseTag: 'Expresión lógica',
      },
      {
        stepNumber: 5,
        line: 5,
        memory: [
          { name: 'subtotal', type: 'número', value: '57', address: '0x010' },
          { name: 'envio', type: 'número', value: '8', address: '0x014' },
          { name: 'es_gratis', type: 'booleano', value: 'true', address: '0x018' },
        ],
        mutatedVars: [],
        consoleLines: [],
        explanation: 'Revisa el condicional: `es_gratis` vale true, así que entra a ejecutar la línea 6.',
        phaseTag: 'Decisión',
      },
      {
        stepNumber: 6,
        line: 6,
        memory: [
          { name: 'subtotal', type: 'número', value: '57', address: '0x010' },
          { name: 'envio', type: 'número', value: '0', address: '0x014', note: 'envío bonificado' },
          { name: 'es_gratis', type: 'booleano', value: 'true', address: '0x018' },
        ],
        mutatedVars: ['envio'],
        consoleLines: [],
        explanation: 'Reasigna `envio` de 8 a 0: el valor anterior desaparece y queda el nuevo.',
        phaseTag: 'Reasignación',
      },
      {
        stepNumber: 7,
        line: 8,
        memory: [
          { name: 'subtotal', type: 'número', value: '57', address: '0x010' },
          { name: 'envio', type: 'número', value: '0', address: '0x014' },
          { name: 'es_gratis', type: 'booleano', value: 'true', address: '0x018' },
          { name: 'total', type: 'número', value: '57', address: '0x01C', note: '57 + 0' },
        ],
        mutatedVars: ['total'],
        consoleLines: [],
        explanation: 'Suma los valores actuales en RAM (`subtotal` 57 + `envio` 0) y guarda 57 en `total`.',
        phaseTag: 'Cálculo final',
      },
      {
        stepNumber: 8,
        line: 9,
        memory: [
          { name: 'subtotal', type: 'número', value: '57', address: '0x010' },
          { name: 'envio', type: 'número', value: '0', address: '0x014' },
          { name: 'es_gratis', type: 'booleano', value: 'true', address: '0x018' },
          { name: 'total', type: 'número', value: '57', address: '0x01C' },
        ],
        mutatedVars: [],
        consoleLines: ['Total a pagar: $57'],
        explanation: 'Envía el texto final a la consola combinando la etiqueta con la caja `total`.',
        phaseTag: 'Salida',
      },
    ],
  },
  {
    id: 'acceso-if-else',
    shortLabel: 'If / Else acceso',
    title: 'Condicional if / else: control de acceso por edad y pase',
    topicBadge: 'Condicionales · Bifurcación',
    summary:
      'Mira cómo la computadora descarta la primera rama falsa, evalúa el `else if`, ejecuta solo una ruta y salta el resto hasta la salida.',
    moduleId: 'etapa-1-logica-pseudocodigo',
    moduleLabel: '1.1.4 Condicionales Si / Sino',
    code: {
      pseudo: [
        'edad = 17',
        'tiene_pase = verdadero',
        'acceso = "pendiente"',
        'SI edad >= 18 ENTONCES',
        '    acceso = "Permitido (adulto)"',
        'SINO SI tiene_pase ENTONCES',
        '    acceso = "Permitido con pase"',
        'SINO',
        '    acceso = "Denegado"',
        'FIN SI',
        'MOSTRAR "Estado: " + acceso',
      ],
      python: [
        'edad = 17',
        'tiene_pase = True',
        'acceso = "pendiente"',
        'if edad >= 18:',
        '    acceso = "Permitido (adulto)"',
        'elif tiene_pase:',
        '    acceso = "Permitido con pase"',
        'else:',
        '    acceso = "Denegado"',
        '# fin de la decisión',
        'print(f"Estado: {acceso}")',
      ],
      javascript: [
        'const edad = 17;',
        'const tiene_pase = true;',
        'let acceso = "pendiente";',
        'if (edad >= 18) {',
        '  acceso = "Permitido (adulto)";',
        '} else if (tiene_pase) {',
        '  acceso = "Permitido con pase";',
        '} else {',
        '  acceso = "Denegado";',
        '}',
        'console.log(`Estado: ${acceso}`);',
      ],
    },
    steps: [
      {
        stepNumber: 1,
        line: 1,
        memory: [{ name: 'edad', type: 'número', value: '17', address: '0x040' }],
        mutatedVars: ['edad'],
        consoleLines: [],
        explanation: 'Guarda la edad del visitante (17) en la caja `edad`.',
        phaseTag: 'Entrada',
      },
      {
        stepNumber: 2,
        line: 2,
        memory: [
          { name: 'edad', type: 'número', value: '17', address: '0x040' },
          { name: 'tiene_pase', type: 'booleano', value: 'true', address: '0x044', note: 'pase válido' },
        ],
        mutatedVars: ['tiene_pase'],
        consoleLines: [],
        explanation: 'Registra en `tiene_pase` que la persona cuenta con un pase autorizado (`true`).',
        phaseTag: 'Entrada',
      },
      {
        stepNumber: 3,
        line: 3,
        memory: [
          { name: 'edad', type: 'número', value: '17', address: '0x040' },
          { name: 'tiene_pase', type: 'booleano', value: 'true', address: '0x044' },
          { name: 'acceso', type: 'texto', value: '"pendiente"', address: '0x048' },
        ],
        mutatedVars: ['acceso'],
        consoleLines: [],
        explanation: 'Prepara la variable de texto `acceso` con estado inicial `"pendiente"`.',
        phaseTag: 'Preparación',
      },
      {
        stepNumber: 4,
        line: 4,
        memory: [
          { name: 'edad', type: 'número', value: '17', address: '0x040' },
          { name: 'tiene_pase', type: 'booleano', value: 'true', address: '0x044' },
          { name: 'acceso', type: 'texto', value: '"pendiente"', address: '0x048' },
        ],
        mutatedVars: [],
        consoleLines: [],
        explanation: 'Evalúa `17 >= 18`: resulta falso, así que salta la línea 5 sin ejecutarla.',
        phaseTag: 'Rama 1 falsa',
      },
      {
        stepNumber: 5,
        line: 6,
        memory: [
          { name: 'edad', type: 'número', value: '17', address: '0x040' },
          { name: 'tiene_pase', type: 'booleano', value: 'true', address: '0x044' },
          { name: 'acceso', type: 'texto', value: '"pendiente"', address: '0x048' },
        ],
        mutatedVars: [],
        consoleLines: [],
        explanation: 'Prueba la segunda condición (`tiene_pase`): es verdadera, así que entra a la línea 7.',
        phaseTag: 'Rama 2 verdadera',
      },
      {
        stepNumber: 6,
        line: 7,
        memory: [
          { name: 'edad', type: 'número', value: '17', address: '0x040' },
          { name: 'tiene_pase', type: 'booleano', value: 'true', address: '0x044' },
          {
            name: 'acceso',
            type: 'texto',
            value: '"Permitido con pase"',
            address: '0x048',
            note: 'rama ejecutada',
          },
        ],
        mutatedVars: ['acceso'],
        consoleLines: [],
        explanation: 'Actualiza `acceso` a `"Permitido con pase"` y descarta automáticamente el bloque `else` (líneas 8 y 9).',
        phaseTag: 'Reasignación',
      },
      {
        stepNumber: 7,
        line: 11,
        memory: [
          { name: 'edad', type: 'número', value: '17', address: '0x040' },
          { name: 'tiene_pase', type: 'booleano', value: 'true', address: '0x044' },
          { name: 'acceso', type: 'texto', value: '"Permitido con pase"', address: '0x048' },
        ],
        mutatedVars: [],
        consoleLines: ['Estado: Permitido con pase'],
        explanation: 'Continúa después de toda la estructura condicional e imprime el estado final.',
        phaseTag: 'Salida',
      },
    ],
  },
  {
    id: 'carrito-for',
    shortLabel: 'Ciclo for carrito',
    title: 'Ciclo for: sumando un carrito con contador y acumulador',
    topicBadge: 'Ciclo for · Acumulador',
    summary:
      'Sigue vuelta a vuelta cómo avanza el índice `i`, cómo se extrae cada `precio` y cómo crece el acumulador `total` en RAM.',
    moduleId: 'etapa-1-logica-pseudocodigo',
    moduleLabel: '1.1.7 Ciclos Para y acumuladores',
    code: {
      pseudo: [
        'precios = [12, 25, 18, 10]',
        'total = 0',
        'PARA i = 0 HASTA 3 HACER',
        '    precio = precios[i]',
        '    total = total + precio',
        '    MOSTRAR "Ítem " + (i + 1) + ": +$" + precio',
        'FIN PARA',
        'MOSTRAR "Total del carrito: $" + total',
      ],
      python: [
        'precios = [12, 25, 18, 10]',
        'total = 0',
        'for i in range(len(precios)):',
        '    precio = precios[i]',
        '    total = total + precio',
        '    print(f"Ítem {i + 1}: +${precio}")',
        '# vuelve al encabezado del for',
        'print(f"Total del carrito: ${total}")',
      ],
      javascript: [
        'const precios = [12, 25, 18, 10];',
        'let total = 0;',
        'for (let i = 0; i < precios.length; i++) {',
        '  const precio = precios[i];',
        '  total = total + precio;',
        '  console.log(`Ítem ${i + 1}: +$${precio}`);',
        '}',
        'console.log(`Total del carrito: $${total}`);',
      ],
    },
    steps: buildCarritoSteps(),
  },
  {
    id: 'clave-while',
    shortLabel: 'Ciclo while clave',
    title: 'Ciclo while: validación de contraseña con condición de parada',
    topicBadge: 'Ciclo while · Parada segura',
    summary:
      'Observa cómo el ciclo repite mientras `autorizado` sea falso e `intento < 3`, y cómo se detiene exactamente al acertar la clave.',
    moduleId: 'etapa-1-logica-pseudocodigo',
    moduleLabel: '1.1.6 Ciclos Mientras',
    code: {
      pseudo: [
        'pruebas = ["1234", "admin", "kora99"]',
        'intento = 0',
        'autorizado = falso',
        'MIENTRAS NO autorizado Y intento < 3 HACER',
        '    clave = pruebas[intento]',
        '    intento = intento + 1',
        '    autorizado = clave == "kora99"',
        '    MOSTRAR "Intento " + intento + ": " + clave',
        'FIN MIENTRAS',
        'MOSTRAR "Acceso concedido en intento " + intento',
      ],
      python: [
        'pruebas = ["1234", "admin", "kora99"]',
        'intento = 0',
        'autorizado = False',
        'while not autorizado and intento < 3:',
        '    clave = pruebas[intento]',
        '    intento = intento + 1',
        '    autorizado = clave == "kora99"',
        '    print(f"Intento {intento}: {clave}")',
        '# vuelve a evaluar el while',
        'print(f"Acceso concedido en intento {intento}")',
      ],
      javascript: [
        'const pruebas = ["1234", "admin", "kora99"];',
        'let intento = 0;',
        'let autorizado = false;',
        'while (!autorizado && intento < 3) {',
        '  const clave = pruebas[intento];',
        '  intento = intento + 1;',
        '  autorizado = clave === "kora99";',
        '  console.log(`Intento ${intento}: ${clave}`);',
        '}',
        'console.log(`Acceso concedido en intento ${intento}`);',
      ],
    },
    steps: buildWhilePasswordSteps(),
  },
];

export const MEMORY_XRAY_PRESET_BY_ID: Record<XrayPresetId, XrayPreset> =
  MEMORY_XRAY_PRESETS.reduce(
    (acc, preset) => {
      acc[preset.id] = preset;
      return acc;
    },
    {} as Record<XrayPresetId, XrayPreset>
  );

export function resolveXrayPresetId(rawPreset?: string): XrayPresetId {
  if (rawPreset && rawPreset in MEMORY_XRAY_PRESET_BY_ID) {
    return rawPreset as XrayPresetId;
  }
  return 'envio-variables';
}
