import { CodeLanguage, LessonUnit, OpenReadingReference } from '../types/atlas';
import { CHAPTER_1_1_LESSON_1 } from './chapter11L1';

export const MODULE_1_1_OPEN_READINGS: {
  disclaimer: string;
  references: OpenReadingReference[];
} = {
  disclaimer:
    'Todo el contenido, analogías, ejercicios y ejemplos de este módulo han sido redactados de forma original a partir de principios universales de ciencias de la computación. Si deseas profundizar con libros abiertos de referencia gratuita en línea, te recomendamos:',
  references: [
    {
      title: 'Think Python: How to Think Like a Computer Scientist',
      author: 'Allen B. Downey',
      note: 'Enfoque claro sobre pensamiento algorítmico, descomposición y depuración desde cero (licencia abierta).',
    },
    {
      title: 'Automate the Boring Stuff with Python',
      author: 'Al Sweigart',
      note: 'Introducción práctica orientada a resolver tareas reales con control de flujo, listas y funciones (lectura gratuita en web).',
    },
    {
      title: 'Eloquent JavaScript',
      author: 'Marijn Haverbeke',
      note: 'Referencia abierta y profunda sobre valores, expresiones, funciones y diseño limpio de programas en JavaScript.',
    },
  ],
};

export const MODULE_1_1_LESSONS: LessonUnit[] = [
  // =========================================================================
  // LECCIÓN 1
  // =========================================================================
  {
    id: 'm11-l1-algoritmo-eps',
    order: 1,
    title: 'Pensamiento algorítmico y Entrada → Proceso → Salida',
    shortSummary:
      'Capítulo completo de ingeniería (25–30 min): rigor algorítmico, modelo E→P→S en software real, pruebas de escritorio, casos borde y práctica independiente.',
    durationMin: 25,
    deepChapter: CHAPTER_1_1_LESSON_1,
    content: {
      analogy: {
        title: 'Preparar un café filtrado sigue el mismo patrón que cualquier programa',
        everydayStory:
          'Cuando preparas un café de filtro, tu cocina ejecuta un algoritmo real: necesitas ingredientes concretos al inicio (agua caliente y gramos de café = Entrada), realizas una secuencia ordenada de pasos con un orden que sí importa —no sirve echar agua antes de colocar el filtro— (Proceso) y obtienes una taza lista para beber (Salida). En software ocurre exactamente igual al calcular el total de una compra: recibes precio y cantidad, aplicas el cálculo y entregas el monto final.',
        takeaway:
          'Un algoritmo es una secuencia finita, ordenada y sin ambigüedad de pasos que transforma Entradas en una Salida predecible.',
        diagramType: 'eps_pipeline',
        diagramCaption:
          'Ajusta el precio unitario y la cantidad de tazas para ver cómo fluyen los datos por Entrada → Proceso → Salida.',
      },
      pseudocode: {
        intro:
          'Cambia el precio y la cantidad para observar cómo cada instrucción lee las entradas, calcula el proceso intermedio y genera la salida.',
        controls: [
          {
            key: 'precio',
            label: 'Precio por taza',
            type: 'number',
            min: 2,
            max: 15,
            step: 1,
            unit: '$',
            defaultValue: 4,
          },
          {
            key: 'cantidad',
            label: 'Cantidad de tazas',
            type: 'number',
            min: 1,
            max: 10,
            step: 1,
            unit: 'u.',
            defaultValue: 3,
          },
          {
            key: 'incluirPropina',
            label: 'Sumar 10% de propina',
            type: 'boolean',
            defaultValue: true,
          },
        ],
        evaluate: (values) => {
          const precio = Number(values.precio ?? 4);
          const cantidad = Number(values.cantidad ?? 3);
          const propinaOn = Boolean(values.incluirPropina ?? true);
          const subtotal = precio * cantidad;
          const propina = propinaOn ? Number((subtotal * 0.1).toFixed(2)) : 0;
          const total = Number((subtotal + propina).toFixed(2));

          return {
            lines: [
              { num: 1, text: `LEER precio = ${precio}   // Entrada`, active: true },
              { num: 2, text: `LEER cantidad = ${cantidad} // Entrada`, active: true },
              { num: 3, text: `subtotal = precio * cantidad`, active: true },
              { num: 4, text: `propina = ${propinaOn ? 'subtotal * 0.10' : '0'}`, active: true },
              { num: 5, text: `total = subtotal + propina // Proceso`, active: true },
              { num: 6, text: `MOSTRAR "Total a cobrar: $" + total // Salida`, active: true },
            ],
            memory: [
              { name: 'precio', type: 'Número', value: `$${precio}`, note: 'Entrada 1' },
              { name: 'cantidad', type: 'Número', value: `${cantidad}`, note: 'Entrada 2' },
              { name: 'subtotal', type: 'Número', value: `$${subtotal}`, note: 'Cálculo intermedio' },
              { name: 'propina', type: 'Número', value: `$${propina}`, note: propinaOn ? '10% aplicado' : 'Sin propina' },
              { name: 'total', type: 'Número', value: `$${total}`, note: 'Salida final' },
            ],
            output: `Total a cobrar: $${total}`,
            branchSummary: `Entradas ($${precio} × ${cantidad}) → Proceso (subtotal $${subtotal} + propina $${propina}) → Salida ($${total}).`,
          };
        },
      },
      realCode: {
        intro:
          'El orden secuencial Entrada → Proceso → Salida es idéntico en Python y JavaScript. Observa cómo cada línea se traduce casi palabra por palabra.',
        pseudocodeLines: [
          'LEER precio = 4',
          'LEER cantidad = 3',
          'subtotal = precio * cantidad',
          'propina = subtotal * 0.10',
          'total = subtotal + propina',
          'MOSTRAR total',
        ],
        snippets: {
          python: [
            'precio = 4',
            'cantidad = 3',
            'subtotal = precio * cantidad',
            'propina = subtotal * 0.10',
            'total = subtotal + propina',
            'print(f"Total a cobrar: ${total:.2f}")',
          ],
          javascript: [
            'const precio = 4;',
            'const cantidad = 3;',
            'const subtotal = precio * cantidad;',
            'const propina = subtotal * 0.10;',
            'const total = subtotal + propina;',
            'console.log(`Total a cobrar: $${total.toFixed(2)}`);',
          ],
          java: [
            'double precio = 4;',
            'int cantidad = 3;',
            'double subtotal = precio * cantidad;',
            'double propina = subtotal * 0.10;',
            'double total = subtotal + propina;',
            'System.out.println("Total a cobrar: $" + total);',
          ],
          csharp: [
            'double precio = 4;',
            'int cantidad = 3;',
            'double subtotal = precio * cantidad;',
            'double propina = subtotal * 0.10;',
            'double total = subtotal + propina;',
            'Console.WriteLine($"Total a cobrar: ${total:F2}");',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const precio = Number(values.precio ?? 4);
          const cantidad = Number(values.cantidad ?? 3);
          const propinaOn = Boolean(values.incluirPropina ?? true);
          const subtotal = precio * cantidad;
          const propina = propinaOn ? subtotal * 0.1 : 0;
          const total = (subtotal + propina).toFixed(2);

          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? "NameError: name 'subtotal' is not defined (línea 2)"
                  : 'ReferenceError: Cannot access "subtotal" before initialization (línea 2)',
              spanishErrorTitle: 'Usaste un resultado antes de calcularlo (orden invertido)',
              spanishErrorDetail:
                'La computadora ejecuta de arriba hacia abajo. Si intentas sumar `subtotal + propina` antes de definir `subtotal`, el dato todavía no existe en memoria.',
              spanishErrorFix:
                'Calcula siempre primero las entradas (`precio`, `cantidad`), luego `subtotal` y al final `total`.',
            };
          }

          return {
            ok: true,
            consoleOutput: `> Total a cobrar: $${total}\n> [Entrada: $${precio} x ${cantidad} | Proceso: subtotal=$${subtotal}, propina=$${propina.toFixed(2)}]`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Completa la operación para calcular el `subtotal` multiplicando `precio` por `cantidad`.',
          codeBefore: 'subtotal = precio ',
          blankPlaceholder: '?',
          codeAfter: ' cantidad\nprint(subtotal)',
          acceptedAnswers: ['*'],
          explanationSuccess:
            '¡Correcto! En casi todos los lenguajes de programación el asterisco `*` representa la multiplicación.',
          explanationHint:
            'En programación no usamos la letra "x" para multiplicar; usamos el símbolo del asterisco.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): El orden de los pasos está roto y el programa falla al ejecutarse. Haz clic en la línea que está fuera de lugar.',
          lines: [
            { num: 1, text: 'precio = 5' },
            { num: 2, text: 'cantidad = 2' },
            { num: 3, text: 'total = subtotal + 1', isBug: true },
            { num: 4, text: 'subtotal = precio * cantidad' },
            { num: 5, text: 'print(total)' },
          ],
          bugLine: 3,
          fixOptions: [
            {
              id: 'reorder',
              label: 'Mover `subtotal = precio * cantidad` antes de calcular `total`',
              isCorrect: true,
              feedback:
                '¡Exacto! El orden secuencial es vital: `subtotal` debe existir antes de ser leído en `total`.',
            },
            {
              id: 'zero',
              label: 'Cambiar `precio = 0` en la línea 1',
              isCorrect: false,
              feedback:
                'Cambiar el precio no resuelve que `subtotal` todavía no ha sido creado en la línea 3.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Crea un algoritmo que tome `base = 8` y `altura = 5`, calcule `area = base * altura` y muestre el resultado.',
          starterByLang: {
            python: 'base = 8\naltura = 5\n# Calcula area y muéstrala:\n',
            javascript: 'const base = 8;\nconst altura = 5;\n// Calcula area y muéstrala:\n',
            java: 'int base = 8;\nint altura = 5;\n// Calcula area y muéstrala:\n',
            csharp: 'int baseRect = 8;\nint altura = 5;\n// Calcula area y muéstrala:\n',
          },
          hints: [
            'Declara una variable llamada `area` multiplicando `base * altura`.',
            'Muestra la salida usando `print(area)` en Python o `console.log(area)` en JS.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Declara la variable `area`', ok: c.includes('area') },
              { label: 'Multiplica `base` por `altura` con `*`', ok: c.includes('*') && c.includes('altura') },
              {
                label: 'Imprime la salida (`print`, `console.log` o `println`)',
                ok: c.includes('print') || c.includes('console.log') || c.includes('writeline'),
              },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Algoritmo Entrada → Proceso → Salida completado!'
                : 'Revisa los pasos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Diseña primero el contrato Entrada → Salida',
          body: 'Antes de escribir una sola línea de código en proyectos reales, anota en dos líneas qué entra y qué debe salir. Si no puedes explicar la salida esperada con un ejemplo concreto, todavía no estás listo para programar.',
          example: '// Entrada: precio=4, cantidad=3 -> Salida esperada: 13.20',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 2
  // =========================================================================
  {
    id: 'm11-l2-variables-tipos',
    order: 2,
    title: 'Variables, constantes y tipos de datos',
    shortSummary:
      'Entiende cajas con etiqueta, constantes que no deben cambiar y por qué texto, número y booleano se comportan distinto.',
    durationMin: 12,
    embeddedSimulator: {
      id: 'rayosx',
      preset: 'envio-variables',
      caption:
        'Pulsa Play o avanza paso a paso para ver cómo se crean las cajas en memoria RAM y cómo cambia el valor de `subtotal` y `envio` al reasignarse.',
    },
    officialSources: [
      { label: 'Python Docs — Tutorial oficial (Variables y tipos)', url: 'https://docs.python.org/3/tutorial/' },
      { label: 'MDN Web Docs — Guía de JavaScript', url: 'https://developer.mozilla.org/es/docs/Web/JavaScript' },
    ],
    predictionGate: {
      question: '¿Qué valor tendrá `total` al terminar de ejecutarse este bloque?',
      codeLanguage: 'Python',
      codeLines: [
        'precio_unitario = 40',
        'cantidad = 3',
        'envio = 15',
        'subtotal = precio_unitario * cantidad',
        'total = subtotal + envio',
        'envio = 0',
        'print(total)',
      ],
      options: [
        {
          id: 'opt-135',
          label: '135',
          isCorrect: true,
        },
        {
          id: 'opt-120',
          label: '120 (porque al final envio cambia a 0)',
          isCorrect: false,
          whyTrap:
            'Es el error mental más común al empezar: pensar que `total` es una fórmula viva como en Excel. En programación imperativa, `total` guarda el número `135` en la línea 5 y no se recalcula solo cuando `envio` cambia después.',
        },
        {
          id: 'opt-55',
          label: '55 (suma 40 + 15)',
          isCorrect: false,
          whyTrap:
            'Ignora la multiplicación `precio_unitario * cantidad` de la línea 4 (`40 * 3 = 120`).',
        },
        {
          id: 'opt-err',
          label: 'Error de reasignación en la línea 6',
          isCorrect: false,
          whyTrap:
            '`envio` es una variable normal, no una constante inmutable; reasignarla a `0` en la línea 6 es totalmente válido en Python.',
        },
      ],
      stepByStepTrace: [
        'Línea 1–3: se guardan en memoria `precio_unitario = 40`, `cantidad = 3` y `envio = 15`.',
        'Línea 4: `subtotal` recibe `40 * 3` → `120`.',
        'Línea 5: `total` recibe `120 + 15` → `135` (valor fijo ya calculado).',
        'Línea 6: `envio` pasa de `15` a `0`, pero `total` NO se recalcula retroactivamente.',
        'Línea 7: `print(total)` imprime `135`.',
      ],
      explanation:
        'Las variables guardan el valor resultante en el instante exacto de la asignación; cambiar `envio` en la línea 6 solo afecta cálculos futuros, nunca valores ya guardados en `total`.',
    },
    commonMistake: {
      title: 'Sumar texto recibido del usuario con un número sin convertirlo primero',
      language: 'Python',
      brokenCode:
        '1 | precio_texto = "120"\n2 | impuesto = 19\n3 | total = precio_texto + impuesto   # <-- falla aquí\n4 | print(total)',
      symptomOutput:
        'Traceback (most recent call last):\n  File "checkout.py", line 3, in <module>\n    total = precio_texto + impuesto\nTypeError: can only concatenate str (not "int") to str',
      fixedCode:
        '1 | precio_texto = "120"\n2 | impuesto = 19\n3 | total = int(precio_texto) + impuesto\n4 | print(total)  # 139',
      whyItHappens:
        'Los formularios y entradas de teclado suelen llegar como texto (`str`). En Python sumar `str + int` lanza `TypeError`, y en JavaScript concatena `"12019"` silenciosamente en lugar de sumar.',
    },
    content: {
      analogy: {
        title: 'Una variable es una caja etiquetada; su tipo define qué puedes hacer con ella',
        everydayStory:
          'Imagina tres recipientes en tu escritorio: una caja marcada `nombre` con una tarjeta de papel ("Ana"), un frasco marcado `edad` con 28 monedas (número) y un interruptor marcado `esEstudiante` en encendido o apagado (booleano). Si escribes `"10" + "5"` como texto, solo pegas dos etiquetas juntas y obtienes `"105"`; en cambio, como números obtienes `15`. Y si un valor nunca cambia durante el programa —como `TASA_IVA = 0.16`—, lo sellas como constante para evitar accidentes.',
        takeaway:
          'Elegir el tipo de dato correcto (texto, número o booleano) evita cálculos silenciosamente rotos; las constantes protegen reglas fijas.',
        diagramType: 'typed_boxes',
        diagramCaption:
          'Alterna entre tratar el dato como Número o como Texto para ver cómo cambia el resultado de sumar dos valores.',
      },
      pseudocode: {
        intro:
          'Experimenta cambiando los valores y activando el modo "Como texto" para ver en el Inspector de Memoria por qué el tipo de dato importa tanto.',
        controls: [
          {
            key: 'valorA',
            label: 'Primer valor (a)',
            type: 'number',
            min: 1,
            max: 50,
            step: 1,
            unit: '',
            defaultValue: 10,
          },
          {
            key: 'valorB',
            label: 'Segundo valor (b)',
            type: 'number',
            min: 1,
            max: 50,
            step: 1,
            unit: '',
            defaultValue: 5,
          },
          {
            key: 'comoTexto',
            label: 'Guardar como Texto ("...")',
            type: 'boolean',
            defaultValue: false,
          },
        ],
        evaluate: (values) => {
          const a = Number(values.valorA ?? 10);
          const b = Number(values.valorB ?? 5);
          const comoTexto = Boolean(values.comoTexto ?? false);
          const resultado = comoTexto ? `"${a}${b}"` : String(a + b);

          return {
            lines: [
              { num: 1, text: `CONSTANTE MONEDA = "USD"`, active: true },
              {
                num: 2,
                text: comoTexto ? `DEFINIR a = "${a}"   // Texto` : `DEFINIR a = ${a}     // Número`,
                active: true,
              },
              {
                num: 3,
                text: comoTexto ? `DEFINIR b = "${b}"   // Texto` : `DEFINIR b = ${b}     // Número`,
                active: true,
              },
              { num: 4, text: `DEFINIR resultado = a + b`, active: true },
              { num: 5, text: `DEFINIR esValido = VERDADERO`, active: true },
              { num: 6, text: `MOSTRAR resultado`, active: true },
            ],
            memory: [
              { name: 'MONEDA', type: 'Constante (Texto)', value: '"USD"', note: 'No reasignable' },
              { name: 'a', type: comoTexto ? 'Texto (str)' : 'Número (int)', value: comoTexto ? `"${a}"` : String(a) },
              { name: 'b', type: comoTexto ? 'Texto (str)' : 'Número (int)', value: comoTexto ? `"${b}"` : String(b) },
              {
                name: 'resultado',
                type: comoTexto ? 'Texto (concatenado)' : 'Número (sumado)',
                value: resultado,
                note: comoTexto ? 'Pegó caracteres' : 'Sumó cantidades',
              },
              { name: 'esValido', type: 'Booleano', value: 'VERDADERO' },
            ],
            output: comoTexto
              ? `${resultado} (¡Cuidado! Se concatenó texto, no se sumó)`
              : `${resultado} USD (Suma aritmética correcta)`,
            branchSummary: comoTexto
              ? `Al guardar "${a}" y "${b}" con comillas, el operador + los pegó en "${a}${b}".`
              : `Al guardar ${a} y ${b} sin comillas, el operador + sumó ambos números dando ${a + b}.`,
          };
        },
      },
      realCode: {
        intro:
          'Compara cómo Python y JavaScript declaran variables, constantes y tipos básicos.',
        pseudocodeLines: [
          'CONSTANTE MONEDA = "USD"',
          'DEFINIR precio = 10',
          'DEFINIR envio = 5',
          'DEFINIR activo = VERDADERO',
          'DEFINIR total = precio + envio',
          'MOSTRAR total + " " + MONEDA',
        ],
        snippets: {
          python: [
            'MONEDA = "USD"       # Convención de constante',
            'precio = 10          # int (número entero)',
            'envio = 5            # int',
            'activo = True        # bool (booleano)',
            'total = precio + envio',
            'print(f"{total} {MONEDA}")',
          ],
          javascript: [
            'const MONEDA = "USD"; // Constante real',
            'let precio = 10;      // number',
            'let envio = 5;        // number',
            'const activo = true;  // boolean',
            'const total = precio + envio;',
            'console.log(`${total} ${MONEDA}`);',
          ],
          java: [
            'final String MONEDA = "USD";',
            'int precio = 10;',
            'int envio = 5;',
            'boolean activo = true;',
            'int total = precio + envio;',
            'System.out.println(total + " " + MONEDA);',
          ],
          csharp: [
            'const string MONEDA = "USD";',
            'int precio = 10;',
            'int envio = 5;',
            'bool activo = true;',
            'int total = precio + envio;',
            'Console.WriteLine($"{total} {MONEDA}");',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const a = Number(values.valorA ?? 10);
          const b = Number(values.valorB ?? 5);
          const comoTexto = Boolean(values.comoTexto ?? false);

          if (simulateError) {
            if (lang === 'python') {
              return {
                ok: false,
                consoleOutput: 'TypeError: unsupported operand type(s) for +: "int" and "str"',
                spanishErrorTitle: 'Python no te deja sumar un número con un texto sin convertirlo',
                spanishErrorDetail:
                  'Si intentas hacer `10 + "5"`, Python se detiene para protegerte de un bug silencioso: no adivina si quieres `15` o `"105"`.',
                spanishErrorFix: 'Convierte el texto a entero con `int("5")` antes de sumar.',
              };
            }
            return {
              ok: false,
              consoleOutput: 'TypeError: Assignment to constant variable (MONEDA)',
              spanishErrorTitle: 'Intentaste modificar una constante `const`',
              spanishErrorDetail:
                'Declaraste `MONEDA` con `const` para garantizar que nunca cambie. Al intentar reasignarla después, JavaScript detiene la ejecución.',
              spanishErrorFix:
                'Usa `const` para valores fijos y `let` únicamente cuando la variable deba cambiar.',
            };
          }

          const out = comoTexto ? `"${a}${b}" (concatenación de texto)` : `${a + b} USD`;
          return {
            ok: true,
            consoleOutput: `> ${out}\n> Tipos activos: a=${comoTexto ? 'Texto' : 'Número'}, b=${comoTexto ? 'Texto' : 'Número'}, activo=Booleano`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Convierte el texto `"25"` a número entero en Python para poder sumarle `5`.',
          codeBefore: 'entrada = "25"\ntotal = ',
          blankPlaceholder: '???',
          codeAfter: '(entrada) + 5\nprint(total)  # 30',
          acceptedAnswers: ['int', 'float'],
          explanationSuccess:
            '¡Exacto! `int(entrada)` transforma la cadena `"25"` en el número `25`.',
          explanationHint:
            'Es una palabra de 3 letras que abrevia "integer" (entero).',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Este código intenta sumar dos precios, pero imprime `"2015"` en lugar de `35`. Haz clic en la línea responsable.',
          lines: [
            { num: 1, text: 'precio_a = "20"', isBug: true },
            { num: 2, text: 'precio_b = "15"' },
            { num: 3, text: 'total = precio_a + precio_b' },
            { num: 4, text: 'print(total)' },
          ],
          bugLine: 1,
          fixOptions: [
            {
              id: 'remove-quotes',
              label: 'Quitar las comillas en `precio_a = 20` y `precio_b = 15`',
              isCorrect: true,
              feedback:
                '¡Correcto! Sin comillas ambos son números y `+` realiza la suma aritmética `35`.',
            },
            {
              id: 'change-print',
              label: 'Cambiar `print(total)` por `print("total")`',
              isCorrect: false,
              feedback:
                'Eso imprimiría literalmente la palabra "total" en lugar del resultado.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Declara una constante o variable `TASA_IVA = 0.16`, una variable `precio = 100` y una booleana `activo = True` (o `true`).',
          starterByLang: {
            python: '# Declara TASA_IVA, precio y activo:\n',
            javascript: '// Declara const TASA_IVA, let precio y const activo:\n',
            java: '// Declara final double TASA_IVA, double precio y boolean activo:\n',
            csharp: '// Declara const double TASA_IVA, double precio y bool activo:\n',
          },
          hints: [
            'Asigna `0.16` a `TASA_IVA` sin comillas.',
            'En Python los booleanos empiezan con mayúscula (`True`), en JavaScript van en minúscula (`true`).',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Define `TASA_IVA` con `0.16`', ok: c.includes('tasa_iva') && c.includes('0.16') },
              { label: 'Define `precio` con un número', ok: c.includes('precio') && /\d+/.test(c) },
              { label: 'Define `activo` como booleano (`true` / `false`)', ok: c.includes('activo') && (c.includes('true') || c.includes('false')) },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Variables, constantes y tipos declarados con precisión!'
                : 'Completa las declaraciones faltantes abajo.',
            };
          },
        },
        proTip: {
          title: 'Por qué los nombres descriptivos valen oro',
          body: 'Una variable llamada `x` te obliga a releer diez líneas para recordar qué guarda. Nombres claros como `diasRestantes` o `precioSinImpuesto` hacen que tu propio código se lea como documentación.',
          example: 'const diasParaVencimiento = 14; // Se entiende sin comentarios',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 3
  // =========================================================================
  {
    id: 'm11-l3-operadores-logicos',
    order: 3,
    title: 'Operadores aritméticos, relacionales y lógicos (Y, O, NO)',
    shortSummary:
      'Combina comparaciones con Y, O y NO para construir reglas de negocio exactas sin ambigüedades.',
    durationMin: 12,
    content: {
      analogy: {
        title: 'Las puertas lógicas funcionan como los requisitos de acceso a un evento',
        everydayStory:
          'Piensa en el control de entrada de un taller nocturno: para entrar necesitas tener entrada (`tieneBoleto`) Y ser mayor de 18 años (`edad >= 18`), O bien ser ponente invitado (`esPonente`). Además, nadie puede pasar si NO está libre de bloqueo (`NO bloqueado`). Cada comparación produce un simple Verdadero o Falso, y los operadores `Y`, `O`, `NO` combinan esas respuestas en una decisión final.',
        takeaway:
          'Los operadores relacionales (`>=`, `==`, `!=`) comparan valores; los lógicos (`Y`, `O`, `NO`) combinan condiciones en reglas precisas.',
        diagramType: 'logic_gates',
        diagramCaption:
          'Cambia la edad, el pase o el estado de bloqueo para ver cómo se evalúan las puertas lógicas `Y`, `O` y `NO`.',
      },
      pseudocode: {
        intro:
          'Juega con la edad, el pase de invitado y el bloqueo para observar qué parte de la expresión lógica resulta verdadera o falsa.',
        controls: [
          {
            key: 'edad',
            label: 'Edad del asistente',
            type: 'number',
            min: 14,
            max: 30,
            step: 1,
            unit: 'años',
            defaultValue: 20,
          },
          {
            key: 'tieneBoleto',
            label: 'Tiene boleto válido',
            type: 'boolean',
            defaultValue: true,
          },
          {
            key: 'bloqueado',
            label: 'Cuenta bloqueada',
            type: 'boolean',
            defaultValue: false,
          },
        ],
        evaluate: (values) => {
          const edad = Number(values.edad ?? 20);
          const tieneBoleto = Boolean(values.tieneBoleto ?? true);
          const bloqueado = Boolean(values.bloqueado ?? false);
          const esMayor = edad >= 18;
          const puedeEntrar = esMayor && tieneBoleto && !bloqueado;

          return {
            lines: [
              { num: 1, text: `esMayor = edad >= 18            // ${esMayor ? 'VERDADERO' : 'FALSO'}`, active: true },
              { num: 2, text: `libreDeBloqueo = NO bloqueado   // ${!bloqueado ? 'VERDADERO' : 'FALSO'}`, active: true },
              { num: 3, text: `puedeEntrar = esMayor Y tieneBoleto Y libreDeBloqueo`, active: true },
              { num: 4, text: `SI puedeEntrar ENTONCES`, active: true },
              { num: 5, text: `    MOSTRAR "Acceso permitido"`, active: puedeEntrar },
              { num: 6, text: `SINO`, active: !puedeEntrar },
              { num: 7, text: `    MOSTRAR "Acceso denegado"`, active: !puedeEntrar },
            ],
            memory: [
              { name: 'esMayor', type: 'Booleano', value: esMayor ? 'VERDADERO' : 'FALSO', note: `${edad} >= 18` },
              { name: 'tieneBoleto', type: 'Booleano', value: tieneBoleto ? 'VERDADERO' : 'FALSO' },
              { name: 'NO bloqueado', type: 'Booleano', value: !bloqueado ? 'VERDADERO' : 'FALSO' },
              { name: 'puedeEntrar', type: 'Booleano', value: puedeEntrar ? 'VERDADERO' : 'FALSO', note: 'Resultado Y' },
            ],
            output: puedeEntrar ? 'Acceso permitido' : 'Acceso denegado',
            branchSummary: puedeEntrar
              ? 'Las tres condiciones fueron verdaderas a la vez: el operador Y devuelve VERDADERO.'
              : 'Al menos una condición falló: basta un solo FALSO para que Y devuelva FALSO.',
          };
        },
      },
      realCode: {
        intro:
          'Python escribe los operadores lógicos como palabras en inglés (`and`, `or`, `not`), mientras JavaScript, Java y C# usan símbolos (`&&`, `||`, `!`).',
        pseudocodeLines: [
          'esMayor = edad >= 18',
          'puedeEntrar = esMayor Y tieneBoleto Y (NO bloqueado)',
          'SI puedeEntrar ENTONCES',
          '    MOSTRAR "Acceso permitido"',
        ],
        snippets: {
          python: [
            'edad = 20',
            'tiene_boleto = True',
            'bloqueado = False',
            'puede_entrar = (edad >= 18) and tiene_boleto and (not bloqueado)',
            'print("Acceso permitido" if puede_entrar else "Acceso denegado")',
          ],
          javascript: [
            'const edad = 20;',
            'const tieneBoleto = true;',
            'const bloqueado = false;',
            'const puedeEntrar = edad >= 18 && tieneBoleto && !bloqueado;',
            'console.log(puedeEntrar ? "Acceso permitido" : "Acceso denegado");',
          ],
          java: [
            'int edad = 20;',
            'boolean tieneBoleto = true;',
            'boolean bloqueado = false;',
            'boolean puedeEntrar = edad >= 18 && tieneBoleto && !bloqueado;',
            'System.out.println(puedeEntrar ? "Acceso permitido" : "Acceso denegado");',
          ],
          csharp: [
            'int edad = 20;',
            'bool tieneBoleto = true;',
            'bool bloqueado = false;',
            'bool puedeEntrar = edad >= 18 && tieneBoleto && !bloqueado;',
            'Console.WriteLine(puedeEntrar ? "Acceso permitido" : "Acceso denegado");',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const edad = Number(values.edad ?? 20);
          const tieneBoleto = Boolean(values.tieneBoleto ?? true);
          const bloqueado = Boolean(values.bloqueado ?? false);
          const ok = edad >= 18 && tieneBoleto && !bloqueado;

          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? 'SyntaxError: invalid syntax near "&&" (línea 4)'
                  : 'SyntaxError: Unexpected identifier "and" (línea 4)',
              spanishErrorTitle: 'Mezclaste sintaxis de operadores entre lenguajes',
              spanishErrorDetail:
                lang === 'python'
                  ? 'Python no usa `&&`, `||` ni `!` para lógica booleana; usa `and`, `or` y `not`.'
                  : 'JavaScript, Java y C# no usan la palabra `and`; usan `&&` para Y, `||` para O y `!` para NO.',
              spanishErrorFix:
                lang === 'python'
                  ? 'Reemplaza `&&` por `and` y `!` por `not`.'
                  : 'Reemplaza `and` por `&&` y `not` por `!`.',
            };
          }
          return {
            ok: true,
            consoleOutput: `> ${ok ? 'Acceso permitido' : 'Acceso denegado'}\n> Evaluado: (${edad}>=18)=${edad >= 18}, boleto=${tieneBoleto}, !bloqueado=${!bloqueado}`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Completa el operador lógico en JavaScript para verificar que el usuario tenga boleto Y sea mayor de edad.',
          codeBefore: 'const pasa = tieneBoleto ',
          blankPlaceholder: '??',
          codeAfter: ' edad >= 18;',
          acceptedAnswers: ['&&'],
          explanationSuccess: '¡Correcto! `&&` exige que ambas expresiones sean verdaderas.',
          explanationHint: 'En JavaScript, el operador Y se escribe repitiendo dos veces el símbolo `&`.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): El sistema permite entrar a cuentas bloqueadas porque olvidaron negar `bloqueado`. Haz clic en la línea con el fallo.',
          lines: [
            { num: 1, text: 'edad = 22' },
            { num: 2, text: 'bloqueado = True' },
            { num: 3, text: 'if edad >= 18 and bloqueado:', isBug: true },
            { num: 4, text: '    print("Acceso permitido")' },
          ],
          bugLine: 3,
          fixOptions: [
            {
              id: 'not',
              label: 'Cambiar a `if edad >= 18 and not bloqueado:`',
              isCorrect: true,
              feedback:
                '¡Exacto! `not bloqueado` solo es verdadero cuando `bloqueado` es `False`.',
            },
            {
              id: 'or',
              label: 'Cambiar `and` por `or`',
              isCorrect: false,
              feedback:
                'Con `or` entraría cualquiera que tenga 18+ años incluso si está bloqueado.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Crea una variable `envio_gratis` que sea verdadera si `compra >= 50` O `es_miembro` es verdadero.',
          starterByLang: {
            python: 'compra = 40\nes_miembro = True\n# Calcula envio_gratis:\n',
            javascript: 'const compra = 40;\nconst esMiembro = true;\n// Calcula envioGratis:\n',
            java: 'int compra = 40;\nboolean esMiembro = true;\n// Calcula envioGratis:\n',
            csharp: 'int compra = 40;\nbool esMiembro = true;\n// Calcula envioGratis:\n',
          },
          hints: [
            'Compara `compra >= 50`.',
            'Combina con `or` en Python o `||` en JavaScript/Java/C#.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Declara la variable de resultado (`envio_gratis` o `envioGratis`)', ok: c.includes('envio') },
              { label: 'Compara `compra >= 50`', ok: c.includes('>=') && c.includes('50') },
              { label: 'Usa el operador lógico O (`or` o `||`)', ok: /\bor\b/.test(c) || c.includes('||') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Regla booleana expresada con total claridad!'
                : 'Revisa los puntos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Paréntesis explícitos cuando mezclas Y con O',
          body: 'Igual que la multiplicación se evalúa antes que la suma, `Y` (`and`/`&&`) tiene precedencia sobre `O` (`or`/`||`). Usa paréntesis para dejar tu intención cristalina a cualquier humano que lea tu código.',
          example: 'if (total >= 50 or es_vip) and not cuenta_suspendida:',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 4
  // =========================================================================
  {
    id: 'm11-l4-condicionales-si-sino',
    order: 4,
    title: 'Condicionales simples (Si / Sino) y anidados',
    shortSummary:
      'Toma decisiones con caminos excluyentes (Si / Sino Si / Sino) sin dejar huecos ni casos solapados.',
    durationMin: 14,
    embeddedSimulator: {
      id: 'rayosx',
      preset: 'acceso-if-else',
      caption:
        'Observa en vivo cómo se evalúa cada rama `if / else if / else`, qué líneas se saltan y por qué solo se ejecuta un único camino.',
    },
    officialSources: [
      { label: 'Python Docs — Control de flujo (if / elif / else)', url: 'https://docs.python.org/3/tutorial/controlflow.html' },
      { label: 'MDN Web Docs — Control de flujo y manejo de errores', url: 'https://developer.mozilla.org/es/docs/Web/JavaScript/Guide/Control_flow_and_error_handling' },
    ],
    content: {
      analogy: {
        title: 'Una caseta de tarifas clasifica cada caso en un único carril',
        everydayStory:
          'En un museo, la tarifa depende de la edad: si eres menor de 12 años entras gratis; si no, pero tienes menos de 65 años pagas entrada general ($10); en cualquier otro caso (65 o más) pagas tarifa senior ($5). Gracias al encadenamiento `Si / Sino Si / Sino`, cada visitante cae exactamente en un único carril y nunca se le cobran dos tarifas a la vez.',
        takeaway:
          'Los condicionales `Si / Sino Si / Sino` evalúan ramas en orden y ejecutan únicamente la primera condición verdadera.',
        diagramType: 'shipping_gate',
        diagramCaption:
          'Prueba distintos montos y el pase anual para observar cómo solo un carril se ilumina cada vez.',
      },
      pseudocode: {
        intro:
          'Modifica el puntaje de examen o el monto de compra para seguir el camino exacto que toma la estructura `SI / SINO SI / SINO`.',
        controls: [
          {
            key: 'totalCompra',
            label: 'Total de compra',
            type: 'number',
            min: 10,
            max: 120,
            step: 5,
            unit: '$',
            defaultValue: 45,
          },
          {
            key: 'tienePase',
            label: 'Cliente con pase anual',
            type: 'boolean',
            defaultValue: false,
          },
        ],
        evaluate: (values) => {
          const totalCompra = Number(values.totalCompra ?? 45);
          const tienePase = Boolean(values.tienePase ?? false);
          const esVip = totalCompra >= 100;
          const envioGratis = !esVip && (totalCompra >= 50 || tienePase);
          const tarifaNormal = !esVip && !envioGratis;

          const costoEnvio = esVip || envioGratis ? 0 : 6;
          const etiqueta = esVip
            ? 'Envío gratis + empaque prioritario'
            : envioGratis
              ? 'Envío gratis estándar'
              : 'Envío regular ($6)';

          return {
            lines: [
              { num: 1, text: `SI totalCompra >= 100 ENTONCES`, active: true },
              { num: 2, text: `    etiqueta = "Envío gratis + prioritario"`, active: esVip },
              { num: 3, text: `SINO SI totalCompra >= 50 O tienePase ENTONCES`, active: !esVip },
              { num: 4, text: `    etiqueta = "Envío gratis estándar"`, active: envioGratis },
              { num: 5, text: `SINO`, active: tarifaNormal },
              { num: 6, text: `    etiqueta = "Envío regular ($6)"`, active: tarifaNormal },
              { num: 7, text: `MOSTRAR etiqueta`, active: true },
            ],
            memory: [
              { name: 'totalCompra', type: 'Número', value: `$${totalCompra}` },
              { name: 'tienePase', type: 'Booleano', value: tienePase ? 'VERDADERO' : 'FALSO' },
              { name: 'costoEnvio', type: 'Número', value: `$${costoEnvio}` },
              { name: 'etiqueta', type: 'Texto', value: `"${etiqueta}"` },
            ],
            output: `${etiqueta} · Total final: $${totalCompra + costoEnvio}`,
            branchSummary: esVip
              ? 'Se cumplió la primera rama (>= $100) y las demás ni siquiera se evaluaron.'
              : envioGratis
                ? 'Falló >= $100, pero se cumplió el SINO SI (>= $50 o pase).'
                : 'Fallaron las dos primeras ramas: se ejecutó el SINO por defecto.',
          };
        },
      },
      realCode: {
        intro:
          'Observa `if / elif / else` en Python frente a `if / else if / else` en JavaScript, Java y C#.',
        pseudocodeLines: [
          'SI totalCompra >= 100 ENTONCES',
          '    etiqueta = "Prioritario"',
          'SINO SI totalCompra >= 50 O tienePase ENTONCES',
          '    etiqueta = "Envío gratis"',
          'SINO',
          '    etiqueta = "Envío $6"',
        ],
        snippets: {
          python: [
            'if total_compra >= 100:',
            '    etiqueta = "Prioritario"',
            'elif total_compra >= 50 or tiene_pase:',
            '    etiqueta = "Envío gratis"',
            'else:',
            '    etiqueta = "Envío $6"',
            'print(etiqueta)',
          ],
          javascript: [
            'let etiqueta;',
            'if (totalCompra >= 100) {',
            '  etiqueta = "Prioritario";',
            '} else if (totalCompra >= 50 || tienePase) {',
            '  etiqueta = "Envío gratis";',
            '} else {',
            '  etiqueta = "Envío $6";',
            '}',
            'console.log(etiqueta);',
          ],
          java: [
            'String etiqueta;',
            'if (totalCompra >= 100) {',
            '    etiqueta = "Prioritario";',
            '} else if (totalCompra >= 50 || tienePase) {',
            '    etiqueta = "Envío gratis";',
            '} else {',
            '    etiqueta = "Envío $6";',
            '}',
          ],
          csharp: [
            'string etiqueta;',
            'if (totalCompra >= 100)',
            '    etiqueta = "Prioritario";',
            'else if (totalCompra >= 50 || tienePase)',
            '    etiqueta = "Envío gratis";',
            'else',
            '    etiqueta = "Envío $6";',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const totalCompra = Number(values.totalCompra ?? 45);
          const tienePase = Boolean(values.tienePase ?? false);
          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? 'SyntaxError: expected ":" after elif statement (línea 3)'
                  : 'Error lógico: usar dos `if` independientes sobrescribió la etiqueta prioritaria',
              spanishErrorTitle:
                lang === 'python'
                  ? 'Olvidaste los dos puntos `:` al cerrar `elif`'
                  : 'Dos `if` seguidos NO son excluyentes',
              spanishErrorDetail:
                lang === 'python'
                  ? 'Tanto `if`, `elif` como `else` requieren `:` al final para iniciar su bloque indentado.'
                  : 'Si escribes `if (total >= 100)` seguido de otro `if (total >= 50)` sin `else`, una compra de $120 entra en ambos y el segundo pisa al primero.',
              spanishErrorFix:
                lang === 'python'
                  ? 'Agrega `:` al final de la línea `elif`.'
                  : 'Conecta las ramas excluyentes usando `else if`.',
            };
          }
          const res =
            totalCompra >= 100
              ? 'Prioritario ($0 envío)'
              : totalCompra >= 50 || tienePase
                ? 'Envío gratis ($0 envío)'
                : `Envío $6 (Total $${totalCompra + 6})`;
          return {
            ok: true,
            consoleOutput: `> ${res}`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Escribe la palabra clave de Python para "Sino Si" (rama intermedia).',
          codeBefore: 'if nota >= 90:\n    nivel = "Excelente"\n',
          blankPlaceholder: '????',
          codeAfter: ' nota >= 70:\n    nivel = "Aprobado"',
          acceptedAnswers: ['elif'],
          explanationSuccess:
            '¡Exacto! `elif` (contracción de `else if`) solo se evalúa cuando el `if` anterior fue falso.',
          explanationHint: 'Es una abreviatura de 4 letras que combina "else" + "if".',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Un pedido de $120 termina marcado como "Envío gratis" en vez de "Prioritario". Haz clic en la línea defectuosa.',
          lines: [
            { num: 1, text: 'total = 120' },
            { num: 2, text: 'if total >= 50:', isBug: true },
            { num: 3, text: '    nivel = "Envío gratis"' },
            { num: 4, text: 'elif total >= 100:' },
            { num: 5, text: '    nivel = "Prioritario"' },
          ],
          bugLine: 2,
          fixOptions: [
            {
              id: 'order',
              label: 'Evaluar primero la condición más específica (`if total >= 100:`)',
              isCorrect: true,
              feedback:
                '¡Correcto! Como 120 también cumple `>= 50`, si pones la condición más amplia primero, el caso `>= 100` jamás se alcanza.',
            },
            {
              id: 'else',
              label: 'Quitar el `elif` y dejar solo `else`',
              isCorrect: false,
              feedback:
                'Eso impediría distinguir pedidos mayores a $100.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Clasifica `temperatura`: si es `>= 30` asigna `"Calor"`, si es `>= 18` asigna `"Templado"`, y en otro caso `"Frío"`.',
          starterByLang: {
            python: 'temperatura = 22\n# Clasifica en clima:\n',
            javascript: 'const temperatura = 22;\n// Clasifica en clima:\n',
            java: 'int temperatura = 22;\n// Clasifica en clima:\n',
            csharp: 'int temperatura = 22;\n// Clasifica en clima:\n',
          },
          hints: [
            'Empieza por el umbral más alto (`temperatura >= 30`).',
            'Usa `elif` / `else if` para `temperatura >= 18` y `else` para `"Frío"`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Evalúa `>= 30` primero', ok: c.includes('30') && /\bif\b/.test(c) },
              { label: 'Incluye rama intermedia (`elif` o `else if`) para `18`', ok: (c.includes('elif') || c.includes('else if')) && c.includes('18') },
              { label: 'Incluye rama `else` por defecto', ok: /\belse\b/.test(c) },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Árbol de decisiones limpio y bien ordenado!'
                : 'Revisa los puntos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Evita la pirámide de la muerte con retornos tempranos',
          body: 'En lugar de anidar cuatro `if` uno dentro de otro, valida primero los casos de salida temprana y sal de la función. El código plano es mucho más fácil de mantener.',
          example: 'if not usuario: return "Invitado"\nif usuario.bloqueado: return "Bloqueado"\nreturn "Activo"',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 5
  // =========================================================================
  {
    id: 'm11-l5-condicionales-multiples',
    order: 5,
    title: 'Condicionales múltiples (Según / Switch)',
    shortSummary:
      'Despacha menús y opciones fijas de forma limpia sin encadenar una torre infinita de `Si / Sino Si`.',
    durationMin: 11,
    content: {
      analogy: {
        title: 'Un conmutador telefónico te lleva directo a la extensión elegida',
        everydayStory:
          'Cuando llamas a soporte y escuchas "Marca 1 para Facturación, 2 para Soporte Técnico, 3 para Pedidos", la central no revisa veinte preguntas distintas: toma el número exacto que marcaste y salta directamente al caso correspondiente. Si marcas una tecla inválida como 9, cae en la opción por defecto ("Opción no reconocida").',
        takeaway:
          'Usa `Según / switch / match` cuando comparas una misma variable contra varios valores concretos y conocidos.',
        diagramType: 'switch_router',
        diagramCaption:
          'Pulsa cada opción del menú para ver cómo el selector salta directo a su caso sin evaluar el resto.',
      },
      pseudocode: {
        intro:
          'Selecciona una opción del menú (1 a 4, o 9 para probar el caso por defecto) y observa cómo salta directamente al bloque correcto.',
        controls: [
          {
            key: 'opcion',
            label: 'Opción marcada (1–4, 9=otra)',
            type: 'number',
            min: 1,
            max: 5,
            step: 1,
            unit: '',
            defaultValue: 2,
          },
        ],
        evaluate: (values) => {
          const opcion = Number(values.opcion ?? 2);
          const destino =
            opcion === 1
              ? 'Consultar saldo'
              : opcion === 2
                ? 'Transferir dinero'
                : opcion === 3
                  ? 'Bloquear tarjeta'
                  : 'Opción no válida';

          return {
            lines: [
              { num: 1, text: `SEGUN opcion (${opcion}) HACER`, active: true },
              { num: 2, text: `    CASO 1: accion = "Consultar saldo"`, active: opcion === 1 },
              { num: 3, text: `    CASO 2: accion = "Transferir dinero"`, active: opcion === 2 },
              { num: 4, text: `    CASO 3: accion = "Bloquear tarjeta"`, active: opcion === 3 },
              { num: 5, text: `    DE OTRO MODO: accion = "Opción no válida"`, active: opcion > 3 },
              { num: 6, text: `FIN SEGUN`, active: true },
              { num: 7, text: `MOSTRAR accion`, active: true },
            ],
            memory: [
              { name: 'opcion', type: 'Entero', value: String(opcion), note: 'Selector evaluado' },
              { name: 'accion', type: 'Texto', value: `"${destino}"`, note: opcion <= 3 ? `Caso ${opcion}` : 'Rama default' },
            ],
            output: `Acción ejecutada: ${destino}`,
            branchSummary:
              opcion <= 3
                ? `El selector saltó directamente al CASO ${opcion} (${destino}).`
                : `Ningún caso coincidió con ${opcion}: se ejecutó DE OTRO MODO (default).`,
          };
        },
      },
      realCode: {
        intro:
          'Python 3.10+ ofrece `match / case` y JavaScript/Java/C# usan `switch / case` (con `break` para evitar continuar al siguiente caso).',
        pseudocodeLines: [
          'SEGUN opcion HACER',
          '    CASO 1: accion = "Consultar saldo"',
          '    CASO 2: accion = "Transferir dinero"',
          '    CASO 3: accion = "Bloquear tarjeta"',
          '    DE OTRO MODO: accion = "Opción no válida"',
        ],
        snippets: {
          python: [
            'match opcion:',
            '    case 1:',
            '        accion = "Consultar saldo"',
            '    case 2:',
            '        accion = "Transferir dinero"',
            '    case 3:',
            '        accion = "Bloquear tarjeta"',
            '    case _:',
            '        accion = "Opción no válida"',
            'print(accion)',
          ],
          javascript: [
            'let accion;',
            'switch (opcion) {',
            '  case 1: accion = "Consultar saldo"; break;',
            '  case 2: accion = "Transferir dinero"; break;',
            '  case 3: accion = "Bloquear tarjeta"; break;',
            '  default: accion = "Opción no válida";',
            '}',
            'console.log(accion);',
          ],
          java: [
            'String accion = switch (opcion) {',
            '    case 1 -> "Consultar saldo";',
            '    case 2 -> "Transferir dinero";',
            '    case 3 -> "Bloquear tarjeta";',
            '    default -> "Opción no válida";',
            '};',
          ],
          csharp: [
            'string accion = opcion switch {',
            '    1 => "Consultar saldo",',
            '    2 => "Transferir dinero",',
            '    3 => "Bloquear tarjeta",',
            '    _ => "Opción no válida"',
            '};',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const opcion = Number(values.opcion ?? 2);
          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? 'Aviso: Sin `case _:` la variable `accion` queda sin definir para opción 4'
                  : 'Bug fall-through: faltó `break;` en case 1 y terminó ejecutando case 2 también',
              spanishErrorTitle:
                lang === 'python'
                  ? 'Faltó contemplar el caso por defecto (`case _:`)'
                  : 'Efecto cascada (fall-through) por olvidar `break`',
              spanishErrorDetail:
                lang === 'python'
                  ? 'Si llega un número distinto de 1, 2 o 3 sin `case _:`, `accion` nunca recibe valor y provoca `NameError` al imprimirse.'
                  : 'En un `switch` clásico de JavaScript, si omites `break;` al final de un `case`, la ejecución se desliza hacia el siguiente caso.',
              spanishErrorFix:
                lang === 'python'
                  ? 'Agrega siempre `case _:` al final de `match`.'
                  : 'Coloca `break;` al cerrar cada `case` (o usa `return` dentro de una función).',
            };
          }
          const labels: Record<number, string> = {
            1: 'Consultar saldo',
            2: 'Transferir dinero',
            3: 'Bloquear tarjeta',
          };
          return {
            ok: true,
            consoleOutput: `> ${labels[opcion] || 'Opción no válida'} (opcion=${opcion})`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Escribe la palabra clave que detiene un `case` en JavaScript para evitar que siga al siguiente.',
          codeBefore: 'switch (codigo) {\n  case "ES":\n    idioma = "Español";\n    ',
          blankPlaceholder: '?????',
          codeAfter: ';\n  default:\n    idioma = "Otro";\n}',
          acceptedAnswers: ['break'],
          explanationSuccess: '¡Correcto! `break` sale inmediatamente del bloque `switch`.',
          explanationHint: 'Palabra en inglés para "romper" o "detener".',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Aunque `opcion` vale `1`, al final `mensaje` siempre termina valiendo `"B"`. Haz clic en la línea donde falta detener el flujo.',
          lines: [
            { num: 1, text: 'switch (opcion) {' },
            { num: 2, text: '  case 1: mensaje = "A";', isBug: true },
            { num: 3, text: '  case 2: mensaje = "B"; break;' },
            { num: 4, text: '}' },
          ],
          bugLine: 2,
          fixOptions: [
            {
              id: 'add-break',
              label: 'Agregar `break;` al final de la línea 2',
              isCorrect: true,
              feedback:
                '¡Exacto! Sin `break;`, después de ejecutar el caso 1 continuó hacia el caso 2 y sobrescribió `mensaje`.',
            },
            {
              id: 'remove-case2',
              label: 'Borrar el caso 2 por completo',
              isCorrect: false,
              feedback: 'Eso rompe la funcionalidad del caso 2 en lugar de arreglar el caso 1.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Crea un `match` (Python) o `switch` (JS) sobre `dia` que devuelva `"Inicio"` para `"lunes"`, `"Cierre"` para `"viernes"` y `"Normal"` para cualquier otro día.',
          starterByLang: {
            python: 'dia = "lunes"\n# Usa match dia:\n',
            javascript: 'const dia = "lunes";\n// Usa switch (dia):\n',
            java: 'String dia = "lunes";\n// Usa switch (dia):\n',
            csharp: 'string dia = "lunes";\n// Usa switch:\n',
          },
          hints: [
            'Declara casos para `"lunes"` y `"viernes"`.',
            'Agrega un caso por defecto (`case _:` en Python o `default:` en JS).',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Usa `match` o `switch`', ok: c.includes('match') || c.includes('switch') },
              { label: 'Contempla `"lunes"` y `"viernes"`', ok: c.includes('lunes') && c.includes('viernes') },
              { label: 'Incluye caso por defecto (`default` o `case _`)', ok: c.includes('default') || c.includes('case _') || c.includes('_ =>') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Despacho múltiple impecable!'
                : 'Revisa las comprobaciones pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Diccionarios como alternativa ultracompacta a switch',
          body: 'Cuando cada caso solo devuelve un texto o número fijo, un mapa/diccionario suele ser todavía más legible y extensible que un bloque `switch` de 30 líneas.',
          example: 'const acciones = { 1: "Saldo", 2: "Transferir", 3: "Bloquear" };\nconst accion = acciones[opcion] ?? "Opción no válida";',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 6
  // =========================================================================
  {
    id: 'm11-l6-ciclos-mientras',
    order: 6,
    title: 'Ciclos por condición (Mientras / Repetir)',
    shortSummary:
      'Repite una acción mientras una condición siga siendo verdadera y aprende la regla de oro contra ciclos infinitos.',
    durationMin: 13,
    embeddedSimulator: {
      id: 'rayosx',
      preset: 'clave-while',
      caption:
        'Sigue cada intento de contraseña en el ciclo `while` y comprueba cómo la bandera `autorizado` y el contador `intento` detienen el bucle.',
    },
    officialSources: [
      { label: 'MDN Web Docs — Bucles e iteración (while y for)', url: 'https://developer.mozilla.org/es/docs/Web/JavaScript/Guide/Loops_and_iteration' },
      { label: 'Python Docs — Tutorial oficial de Python 3', url: 'https://docs.python.org/3/tutorial/' },
    ],
    predictionGate: {
      question: '¿Qué valor tendrá `intentos` al terminar este ciclo `while`?',
      codeLanguage: 'Python',
      codeLines: [
        'bateria = 70',
        'intentos = 0',
        'while bateria < 100:',
        '    bateria = bateria + 15',
        '    intentos = intentos + 1',
        'print(intentos, bateria)',
      ],
      options: [
        {
          id: 'opt-2-100',
          label: '2 intentos y bateria = 100',
          isCorrect: true,
        },
        {
          id: 'opt-3-115',
          label: '3 intentos y bateria = 115',
          isCorrect: false,
          whyTrap:
            'Confunde `bateria < 100` con `bateria <= 100`. Cuando `bateria` llega exactamente a `100`, la condición `100 < 100` ya es falsa y el ciclo se detiene.',
        },
        {
          id: 'opt-1-85',
          label: '1 intento y bateria = 85',
          isCorrect: false,
          whyTrap:
            'Después de la primera vuelta `bateria` vale `85`; como `85 < 100` sigue siendo verdadero, el ciclo ejecuta una segunda vuelta.',
        },
      ],
      stepByStepTrace: [
        'Inicio: `bateria = 70`, `intentos = 0`.',
        'Vuelta 1: `70 < 100` es verdadero → `bateria` pasa a `85`, `intentos` pasa a `1`.',
        'Vuelta 2: `85 < 100` es verdadero → `bateria` pasa a `100`, `intentos` pasa a `2`.',
        'Chequeo 3: `100 < 100` es falso → el ciclo termina sin dar una tercera vuelta.',
        'Salida: imprime `2 100`.',
      ],
      explanation:
        'La condición se vuelve a comprobar al inicio de cada iteración: al alcanzar `100`, `100 < 100` evalúa a `False` y el programa continúa a `print`.',
    },
    commonMistake: {
      title: 'Olvidar actualizar la variable de control dentro de un ciclo while (bucle infinito)',
      language: 'Python',
      brokenCode:
        '1 | intentos = 1\n2 | while intentos <= 3:\n3 |     print("Reintentando conexión...", intentos)\n4 |     # falta incrementar intentos += 1',
      symptomOutput:
        'Reintentando conexión... 1\nReintentando conexión... 1\nReintentando conexión... 1\n^C KeyboardInterrupt (proceso congelado en bucle infinito)',
      fixedCode:
        '1 | intentos = 1\n2 | while intentos <= 3:\n3 |     print("Reintentando conexión...", intentos)\n4 |     intentos += 1',
      whyItHappens:
        'Si nada dentro del bloque acerca la condición hacia `False`, `intentos` permanece siempre en `1` y el proceso consume CPU indefinidamente hasta que lo detienes manualmente.',
    },
    content: {
      analogy: {
        title: 'Cargar una batería es un ciclo Mientras con condición de parada',
        everydayStory:
          'Cuando enchufas tu teléfono, el cargador repite una regla muy simple: "MIENTRAS la batería sea menor a 100%, agrega carga". No sabe de antemano cuántos minutos exactos tardará porque depende de con cuánta carga empezaste. Pero tiene algo obligatorio: en cada vuelta el porcentaje SÍ sube; si no cambiara nunca, el ciclo se quedaría atrapado para siempre (ciclo infinito).',
        takeaway:
          'Un ciclo `Mientras` (`while`) se usa cuando no conoces cuántas vueltas darás, y SIEMPRE debe modificar dentro del bloque la variable que decide cuándo parar.',
        diagramType: 'while_cycle',
        diagramCaption:
          'Ajusta la carga inicial y el incremento por minuto para ver cuántas vueltas da el ciclo hasta alcanzar 100%.',
      },
      pseudocode: {
        intro:
          'Cambia la batería inicial o la velocidad de carga para ver cuántas iteraciones necesita el ciclo `MIENTRAS` para terminar.',
        controls: [
          {
            key: 'bateriaInicial',
            label: 'Batería inicial',
            type: 'number',
            min: 20,
            max: 90,
            step: 10,
            unit: '%',
            defaultValue: 60,
          },
          {
            key: 'pasoCarga',
            label: 'Carga por ciclo',
            type: 'number',
            min: 10,
            max: 30,
            step: 5,
            unit: '%',
            defaultValue: 20,
          },
        ],
        evaluate: (values) => {
          const inicial = Number(values.bateriaInicial ?? 60);
          const paso = Math.max(5, Number(values.pasoCarga ?? 20));
          let bateria = inicial;
          let ciclos = 0;
          const pasosTxt: string[] = [];
          while (bateria < 100 && ciclos < 20) {
            bateria = Math.min(100, bateria + paso);
            ciclos += 1;
            pasosTxt.push(`Vuelta ${ciclos}: ${bateria}%`);
          }

          return {
            lines: [
              { num: 1, text: `bateria = ${inicial}`, active: true },
              { num: 2, text: `ciclos = 0`, active: true },
              { num: 3, text: `MIENTRAS bateria < 100 HACER`, active: true },
              { num: 4, text: `    bateria = bateria + ${paso}  // Avanza hacia la salida`, active: ciclos > 0 },
              { num: 5, text: `    ciclos = ciclos + 1`, active: ciclos > 0 },
              { num: 6, text: `FIN MIENTRAS`, active: true },
              { num: 7, text: `MOSTRAR "Lista en " + ciclos + " ciclos"`, active: true },
            ],
            memory: [
              { name: 'bateria (inicio)', type: 'Número', value: `${inicial}%` },
              { name: 'bateria (final)', type: 'Número', value: `${bateria}%`, note: 'Condición < 100 ya es falsa' },
              { name: 'ciclos', type: 'Entero', value: String(ciclos), note: 'Vueltas ejecutadas' },
              { name: 'traza', type: 'Secuencia', value: pasosTxt.slice(0, 3).join(' → ') },
            ],
            output: `Batería al ${bateria}% tras ${ciclos} ciclo(s)`,
            branchSummary: `El ciclo verificó bateria < 100, dio ${ciclos} vuelta(s) sumando +${paso}% y se detuvo limpiamente al alcanzar ${bateria}%.`,
          };
        },
      },
      realCode: {
        intro:
          'Tanto Python como JavaScript comparten la misma palabra `while`. Fíjate en la línea que actualiza `bateria`: sin ella el programa se congela.',
        pseudocodeLines: [
          'bateria = 60',
          'ciclos = 0',
          'MIENTRAS bateria < 100 HACER',
          '    bateria = bateria + 20',
          '    ciclos = ciclos + 1',
          'MOSTRAR ciclos',
        ],
        snippets: {
          python: [
            'bateria = 60',
            'ciclos = 0',
            'while bateria < 100:',
            '    bateria += 20',
            '    ciclos += 1',
            'print(f"Lista en {ciclos} ciclos")',
          ],
          javascript: [
            'let bateria = 60;',
            'let ciclos = 0;',
            'while (bateria < 100) {',
            '  bateria += 20;',
            '  ciclos += 1;',
            '}',
            'console.log(`Lista en ${ciclos} ciclos`);',
          ],
          java: [
            'int bateria = 60;',
            'int ciclos = 0;',
            'while (bateria < 100) {',
            '    bateria += 20;',
            '    ciclos++;',
            '}',
          ],
          csharp: [
            'int bateria = 60;',
            'int ciclos = 0;',
            'while (bateria < 100) {',
            '    bateria += 20;',
            '    ciclos++;',
            '}',
          ],
        },
        runSimulation: (_lang, values, simulateError) => {
          const inicial = Number(values.bateriaInicial ?? 60);
          const paso = Math.max(5, Number(values.pasoCarga ?? 20));
          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                'TimeoutError: Ciclo infinito detectado (> 10,000 iteraciones sin cambiar `bateria`)',
              spanishErrorTitle: 'Ciclo infinito: la condición nunca se vuelve falsa',
              spanishErrorDetail:
                'Si olvidas incrementar `bateria += 20` dentro del `while`, `bateria` vale 60 eternamente y `60 < 100` nunca deja de ser verdadero.',
              spanishErrorFix:
                'Verifica siempre las 3 piezas de un `while`: estado inicial, condición de salida y paso de actualización dentro del bloque.',
            };
          }
          const ciclos = Math.ceil((100 - inicial) / paso);
          return {
            ok: true,
            consoleOutput: `> Lista en ${ciclos} ciclos (inicio=${inicial}%, paso=+${paso}%)`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Completa la palabra clave del ciclo por condición.',
          codeBefore: 'intentos = 3\n',
          blankPlaceholder: '?????',
          codeAfter: ' intentos > 0:\n    intentos -= 1',
          acceptedAnswers: ['while'],
          explanationSuccess: '¡Exacto! `while` repite el bloque mientras `intentos > 0`.',
          explanationHint: 'Palabra en inglés para "mientras".',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Este ciclo de cuenta regresiva nunca termina porque va en la dirección contraria. Haz clic en la línea errónea.',
          lines: [
            { num: 1, text: 'cuenta = 5' },
            { num: 2, text: 'while cuenta > 0:' },
            { num: 3, text: '    print(cuenta)' },
            { num: 4, text: '    cuenta = cuenta + 1', isBug: true },
          ],
          bugLine: 4,
          fixOptions: [
            {
              id: 'dec',
              label: 'Cambiar a `cuenta = cuenta - 1` para acercarse a 0',
              isCorrect: true,
              feedback:
                '¡Salvaste el programa del ciclo infinito! Restando 1 en cada vuelta, `cuenta` llega a 0 y termina.',
            },
            {
              id: 'cond',
              label: 'Cambiar `while cuenta > 0:` a `while cuenta > 100:`',
              isCorrect: false,
              feedback:
                'Eso haría que el ciclo ni siquiera se ejecute una sola vez porque 5 no es mayor que 100.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Escribe un ciclo `while` que reduzca `saldo = 100` de `25` en `25` mientras `saldo > 0`.',
          starterByLang: {
            python: 'saldo = 100\n# Escribe tu ciclo while:\n',
            javascript: 'let saldo = 100;\n// Escribe tu ciclo while:\n',
            java: 'int saldo = 100;\n// Escribe tu ciclo while:\n',
            csharp: 'int saldo = 100;\n// Escribe tu ciclo while:\n',
          },
          hints: [
            'Usa `while saldo > 0:` (Python) o `while (saldo > 0) {` (JS).',
            'Dentro del ciclo resta 25: `saldo -= 25` o `saldo = saldo - 25`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Usa un ciclo `while`', ok: /\bwhile\b/.test(c) },
              { label: 'Verifica condición `saldo > 0`', ok: c.includes('saldo') && c.includes('>') && c.includes('0') },
              { label: 'Reduce `saldo` dentro del ciclo (`-=` o `- 25`)', ok: c.includes('-=') || c.includes('- 25') || c.includes('-25') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Ciclo seguro y con condición de parada verificada!'
                : 'Completa las verificaciones pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Ciclo `do...while` (Repetir...Hasta) cuando siempre necesitas 1 intento',
          body: 'En menús o peticiones de contraseña, primero muestras el aviso al menos una vez y después verificas si debes repetir. En JavaScript se escribe `do { ... } while (condicion);`.',
          example: 'do {\n  clave = pedirClave();\n} while (clave !== "secreto");',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 7
  // =========================================================================
  {
    id: 'm11-l7-ciclos-para-acumuladores',
    order: 7,
    title: 'Ciclos con contador (Para) y acumuladores',
    shortSummary:
      'Recorre colecciones de datos elemento por elemento para sumar totales y contar coincidencias.',
    durationMin: 14,
    embeddedSimulator: {
      id: 'rayosx',
      preset: 'carrito-for',
      caption:
        'Mira cómo el contador `i` recorre cada índice de `precios` y cómo el acumulador `total` crece en RAM en cada vuelta del ciclo `for`.',
    },
    officialSources: [
      { label: 'Python Docs — Sentencias for y range()', url: 'https://docs.python.org/3/tutorial/controlflow.html' },
      { label: 'MDN Web Docs — Bucles e iteración', url: 'https://developer.mozilla.org/es/docs/Web/JavaScript/Guide/Loops_and_iteration' },
    ],
    content: {
      analogy: {
        title: 'Una caja registradora usa un acumulador y un contador en cada producto',
        everydayStory:
          'Cuando pasas una canasta de 5 productos por el escáner del supermercado, la pantalla empieza en `$0` (el acumulador `total = 0`). Cada producto que pasa suma su precio al total (`total = total + precio`). Y si además quieres saber cuántos productos costaron más de $20, llevas una libreta aparte que suma `+1` cada vez que uno supera ese precio (el contador).',
        takeaway:
          'Un acumulador suma valores variables (`total += precio`); un contador suma de uno en uno (`cantidad += 1`). Ambos deben inicializarse en `0` antes del ciclo `Para`.',
        diagramType: 'for_accumulator',
        diagramCaption:
          'Ajusta el umbral para ver cómo el ciclo `Para` recorre cada artículo, acumula el total y cuenta cuántos superan tu filtro.',
      },
      pseudocode: {
        intro:
          'Cambia el precio umbral o aplica un recargo por artículo para ver cómo evolucionan el acumulador `total` y el contador `caros` al recorrer la lista `[12, 28, 15, 35]`.',
        controls: [
          {
            key: 'umbral',
            label: 'Umbral "artículo caro"',
            type: 'number',
            min: 10,
            max: 40,
            step: 5,
            unit: '$',
            defaultValue: 20,
          },
          {
            key: 'extra',
            label: 'Recargo por artículo',
            type: 'number',
            min: 0,
            max: 10,
            step: 2,
            unit: '$',
            defaultValue: 0,
          },
        ],
        evaluate: (values) => {
          const umbral = Number(values.umbral ?? 20);
          const extra = Number(values.extra ?? 0);
          const precios = [12, 28, 15, 35].map((p) => p + extra);
          const total = precios.reduce((acc, p) => acc + p, 0);
          const caros = precios.filter((p) => p >= umbral).length;

          return {
            lines: [
              { num: 1, text: `precios = [${precios.join(', ')}]`, active: true },
              { num: 2, text: `total = 0   // Acumulador`, active: true },
              { num: 3, text: `caros = 0   // Contador`, active: true },
              { num: 4, text: `PARA CADA precio EN precios HACER`, active: true },
              { num: 5, text: `    total = total + precio`, active: true },
              { num: 6, text: `    SI precio >= ${umbral} ENTONCES`, active: true },
              { num: 7, text: `        caros = caros + 1`, active: caros > 0 },
              { num: 8, text: `MOSTRAR total, caros`, active: true },
            ],
            memory: [
              { name: 'precios', type: 'Lista (4 ítems)', value: `[${precios.join(', ')}]` },
              { name: 'total', type: 'Acumulador', value: `$${total}`, note: 'Suma de todos los ítems' },
              { name: 'caros', type: 'Contador', value: `${caros} ítem(s)`, note: `Con precio >= $${umbral}` },
              { name: 'promedio', type: 'Número', value: `$${(total / precios.length).toFixed(2)}` },
            ],
            output: `Total acumulado: $${total} · Artículos >= $${umbral}: ${caros}`,
            branchSummary: `El ciclo recorrió los 4 precios, acumuló $${total} y contó ${caros} artículo(s) que alcanzaron $${umbral}.`,
          };
        },
      },
      realCode: {
        intro:
          'Compara el bucle `for ... in` de Python y `for ... of` de JavaScript: ambos recorren directamente cada elemento sin complicarte con índices manuales.',
        pseudocodeLines: [
          'precios = [12, 28, 15, 35]',
          'total = 0',
          'caros = 0',
          'PARA CADA precio EN precios HACER',
          '    total = total + precio',
          '    SI precio >= 20 ENTONCES caros = caros + 1',
        ],
        snippets: {
          python: [
            'precios = [12, 28, 15, 35]',
            'total = 0',
            'caros = 0',
            'for precio in precios:',
            '    total += precio',
            '    if precio >= 20:',
            '        caros += 1',
            'print(f"Total: ${total} · Caros: {caros}")',
          ],
          javascript: [
            'const precios = [12, 28, 15, 35];',
            'let total = 0;',
            'let caros = 0;',
            'for (const precio of precios) {',
            '  total += precio;',
            '  if (precio >= 20) caros += 1;',
            '}',
            'console.log(`Total: $${total} · Caros: ${caros}`);',
          ],
          java: [
            'int[] precios = {12, 28, 15, 35};',
            'int total = 0, caros = 0;',
            'for (int precio : precios) {',
            '    total += precio;',
            '    if (precio >= 20) caros++;',
            '}',
          ],
          csharp: [
            'int[] precios = { 12, 28, 15, 35 };',
            'int total = 0, caros = 0;',
            'foreach (int precio in precios) {',
            '    total += precio;',
            '    if (precio >= 20) caros++;',
            '}',
          ],
        },
        runSimulation: (_lang, values, simulateError) => {
          const umbral = Number(values.umbral ?? 20);
          const extra = Number(values.extra ?? 0);
          const precios = [12, 28, 15, 35].map((p) => p + extra);
          const total = precios.reduce((a, b) => a + b, 0);
          const caros = precios.filter((p) => p >= umbral).length;

          if (simulateError) {
            return {
              ok: false,
              consoleOutput: 'Error lógico: `total` devolvió 35 en lugar de 90',
              spanishErrorTitle: 'Reiniciaste el acumulador `total = 0` dentro del ciclo',
              spanishErrorDetail:
                'Si colocas `total = 0` dentro del bucle `for`, borras la suma en cada vuelta y al final solo conservas el último elemento de la lista.',
              spanishErrorFix:
                'Declara siempre `total = 0` y `caros = 0` ANTES de empezar el `for`.',
            };
          }
          return {
            ok: true,
            consoleOutput: `> Total: $${total} · Caros (>= $${umbral}): ${caros}`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Completa el operador de acumulación para sumar `precio` al `total` actual.',
          codeBefore: 'total = 0\nfor precio in [10, 20, 30]:\n    total ',
          blankPlaceholder: '??',
          codeAfter: ' precio',
          acceptedAnswers: ['+='],
          explanationSuccess:
            '¡Perfecto! `total += precio` es la forma concisa de escribir `total = total + precio`.',
          explanationHint: 'Combina el signo de suma `+` con el signo igual `=`.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Esta función siempre devuelve únicamente el último precio en vez de la suma total. Haz clic en la línea mal ubicada.',
          lines: [
            { num: 1, text: 'precios = [10, 20, 30]' },
            { num: 2, text: 'for p in precios:' },
            { num: 3, text: '    total = 0', isBug: true },
            { num: 4, text: '    total += p' },
            { num: 5, text: 'print(total)' },
          ],
          bugLine: 3,
          fixOptions: [
            {
              id: 'move-out',
              label: 'Mover `total = 0` antes de la línea `for`',
              isCorrect: true,
              feedback:
                '¡Exacto! Inicializar el acumulador fuera del ciclo permite conservar la suma entre vueltas.',
            },
            {
              id: 'one',
              label: 'Cambiar `total = 0` por `total = 1`',
              isCorrect: false,
              feedback:
                'Seguiría reiniciándose en cada vuelta y además añadiría 1 de más.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Recorre `numeros = [4, 7, 10, 3]` con un `for` y acumula la suma en `suma`.',
          starterByLang: {
            python: 'numeros = [4, 7, 10, 3]\nsuma = 0\n# Escribe tu ciclo for:\n',
            javascript: 'const numeros = [4, 7, 10, 3];\nlet suma = 0;\n// Escribe tu ciclo for:\n',
            java: 'int[] numeros = {4, 7, 10, 3};\nint suma = 0;\n// Escribe tu ciclo for:\n',
            csharp: 'int[] numeros = {4, 7, 10, 3};\nint suma = 0;\n// Escribe tu ciclo foreach:\n',
          },
          hints: [
            'Usa `for n in numeros:` (Python) o `for (const n of numeros)` (JS).',
            'Dentro del ciclo escribe `suma += n` o `suma = suma + n`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Usa un ciclo `for` / `foreach`', ok: /\bfor(each)?\b/.test(c) },
              { label: 'Recorre la colección `numeros`', ok: c.includes('numeros') },
              { label: 'Acumula en `suma` (`+=` o `suma +`)', ok: c.includes('suma +=') || c.includes('suma+=') || c.includes('suma +') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Bucle con acumulador resuelto correctamente!'
                : 'Revisa los puntos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Cuando entiendes el `for`, entiendes `sum()` y `reduce()`',
          body: 'En producción verás utilidades como `sum(precios)` en Python o `precios.reduce(...)` en JavaScript. Por debajo hacen exactamente el mismo patrón de acumulador que acabas de dominar.',
          example: 'const total = precios.reduce((acc, p) => acc + p, 0);',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 8
  // =========================================================================
  {
    id: 'm11-l8-funciones-prueba-escritorio',
    order: 8,
    title: 'Subprocesos (funciones) y depuración paso a paso',
    shortSummary:
      'Divide un problema grande en piezas con nombre claro y rastrea cada variable usando una prueba de escritorio.',
    durationMin: 15,
    content: {
      analogy: {
        title: 'Dividir en funciones es como tener estaciones en una cocina; la prueba de escritorio es tu lupa',
        everydayStory:
          'Si un restaurante hace todo en una sola mesa gigante, cualquier fallo arruina la noche. Por eso divide el trabajo en estaciones independientes: una calcula el subtotal, otra aplica el descuento y otra arma la factura (funciones). Y cuando una cuenta sale mal, tomas papel y lápiz y anotas fila por fila cuánto valía cada variable en cada paso: eso es una **prueba de escritorio** (*trace table*), una técnica directa para depurar paso a paso sin adivinar.',
        takeaway:
          'Una función resuelve una tarea puntual con entradas y salida claras; la prueba de escritorio te deja ver el estado exacto de cada variable paso a paso.',
        diagramType: 'desk_trace',
        diagramCaption:
          'Modifica el precio base y el descuento para recorrer la prueba de escritorio fila por fila.',
      },
      pseudocode: {
        intro:
          'Cambia el precio base y el cupón de descuento para ver cómo el programa delega el cálculo al subproceso `aplicarDescuento` y actualiza la tabla de prueba paso a paso.',
        controls: [
          {
            key: 'precioBase',
            label: 'Precio base',
            type: 'number',
            min: 40,
            max: 200,
            step: 20,
            unit: '$',
            defaultValue: 100,
          },
          {
            key: 'porcentaje',
            label: 'Descuento',
            type: 'number',
            min: 0,
            max: 40,
            step: 5,
            unit: '%',
            defaultValue: 15,
          },
        ],
        evaluate: (values) => {
          const base = Number(values.precioBase ?? 100);
          const pct = Number(values.porcentaje ?? 15);
          const rebaja = Number(((base * pct) / 100).toFixed(2));
          const neto = Number((base - rebaja).toFixed(2));
          const finalConIva = Number((neto * 1.1).toFixed(2));

          return {
            lines: [
              { num: 1, text: `FUNCION aplicarDescuento(monto, pct)`, active: true },
              { num: 2, text: `    rebaja = monto * (pct / 100)`, active: true },
              { num: 3, text: `    DEVOLVER monto - rebaja`, active: true },
              { num: 4, text: `// Programa principal:`, active: true },
              { num: 5, text: `neto = aplicarDescuento(${base}, ${pct})`, active: true },
              { num: 6, text: `final = neto * 1.10`, active: true },
              { num: 7, text: `MOSTRAR final`, active: true },
            ],
            memory: [
              { name: 'monto (parámetro)', type: 'Número', value: `$${base}`, note: 'Local a la función' },
              { name: 'rebaja', type: 'Número', value: `$${rebaja}`, note: `${pct}% de $${base}` },
              { name: 'neto', type: 'Número', value: `$${neto}`, note: 'Valor devuelto' },
              { name: 'final', type: 'Número', value: `$${finalConIva}`, note: 'Con 10% impuesto' },
            ],
            output: `Precio final tras subproceso: $${finalConIva}`,
            branchSummary: `Prueba de escritorio: entra $${base} → rebaja $${rebaja} → devuelve neto $${neto} → final con impuesto $${finalConIva}.`,
            traceTable: [
              { step: 'Paso 1 · Llamada', vars: { monto: `$${base}`, pct: `${pct}%`, neto: '—', final: '—' }, note: 'Entra a aplicarDescuento()' },
              { step: 'Paso 2 · Cálculo', vars: { monto: `$${base}`, pct: `${pct}%`, neto: `$${neto}`, final: '—' }, note: `Resta rebaja ($${rebaja}) y devuelve` },
              { step: 'Paso 3 · Impuesto', vars: { monto: `$${base}`, pct: `${pct}%`, neto: `$${neto}`, final: `$${finalConIva}` }, note: 'Multiplica neto × 1.10' },
            ],
          };
        },
      },
      realCode: {
        intro:
          'Compara cómo se define y llama una función que devuelve un valor en Python, JavaScript, Java y C#.',
        pseudocodeLines: [
          'FUNCION aplicarDescuento(monto, pct)',
          '    rebaja = monto * (pct / 100)',
          '    DEVOLVER monto - rebaja',
          'neto = aplicarDescuento(100, 15)',
          'final = neto * 1.10',
          'MOSTRAR final',
        ],
        snippets: {
          python: [
            'def aplicar_descuento(monto, pct):',
            '    rebaja = monto * (pct / 100)',
            '    return monto - rebaja',
            '',
            'neto = aplicar_descuento(100, 15)',
            'final = round(neto * 1.10, 2)',
            'print(f"Total final: ${final}")',
          ],
          javascript: [
            'function aplicarDescuento(monto, pct) {',
            '  const rebaja = monto * (pct / 100);',
            '  return monto - rebaja;',
            '}',
            'const neto = aplicarDescuento(100, 15);',
            'const final = +(neto * 1.10).toFixed(2);',
            'console.log(`Total final: $${final}`);',
          ],
          java: [
            'static double aplicarDescuento(double monto, double pct) {',
            '    double rebaja = monto * (pct / 100.0);',
            '    return monto - rebaja;',
            '}',
            '// Uso: double neto = aplicarDescuento(100, 15);',
          ],
          csharp: [
            'double AplicarDescuento(double monto, double pct) {',
            '    double rebaja = monto * (pct / 100.0);',
            '    return monto - rebaja;',
            '}',
            '// Uso: var neto = AplicarDescuento(100, 15);',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const base = Number(values.precioBase ?? 100);
          const pct = Number(values.porcentaje ?? 15);
          const neto = base - (base * pct) / 100;
          const finalVal = (neto * 1.1).toFixed(2);

          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? 'TypeError: unsupported operand type(s) for *: "NoneType" and "float"'
                  : 'NaN (neto resultó `undefined` porque la función no tuvo `return`)',
              spanishErrorTitle: 'Olvidaste `return` dentro de la función',
              spanishErrorDetail:
                'Si una función calcula `monto - rebaja` pero solo lo guarda o lo imprime sin escribir `return`, al programa principal le llega vacío (`None` / `undefined`) y falla la operación siguiente.',
              spanishErrorFix:
                'Agrega `return monto - rebaja` al final de la función.',
            };
          }
          return {
            ok: true,
            consoleOutput: `> Total final: $${finalVal}\n> Prueba de escritorio: monto=$${base} -> neto=$${neto.toFixed(2)} -> final=$${finalVal}`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Completa la palabra clave que devuelve el precio con descuento desde la función.',
          codeBefore: 'def aplicar_descuento(monto, pct):\n    rebaja = monto * (pct / 100)\n    ',
          blankPlaceholder: '??????',
          codeAfter: ' monto - rebaja',
          acceptedAnswers: ['return'],
          explanationSuccess:
            '¡Correcto! `return` entrega el resultado calculado a quien invocó la función.',
          explanationHint: 'Palabra en inglés para "devolver".',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Al hacer la prueba de escritorio con `monto = 100` y `pct = 20`, el resultado sale `-1900` en vez de `80`. Haz clic en la línea con el error de fórmula.',
          lines: [
            { num: 1, text: 'def aplicar_descuento(monto, pct):' },
            { num: 2, text: '    rebaja = monto * pct', isBug: true },
            { num: 3, text: '    return monto - rebaja' },
            { num: 4, text: 'print(aplicar_descuento(100, 20))' },
          ],
          bugLine: 2,
          fixOptions: [
            {
              id: 'div100',
              label: 'Dividir `pct` entre 100: `rebaja = monto * (pct / 100)`',
              isCorrect: true,
              feedback:
                '¡Prueba de escritorio exitosa! Multiplicar por `20` en lugar de `20 / 100` calculaba un 2000% de descuento.',
            },
            {
              id: 'plus',
              label: 'Cambiar `monto - rebaja` por `monto + rebaja`',
              isCorrect: false,
              feedback:
                'Eso sumaría el descuento al precio en lugar de restarlo.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Crea una función `calcular_iva(monto)` (o `calcularIva`) que devuelva `monto * 0.16`.',
          starterByLang: {
            python: '# Define calcular_iva(monto):\n',
            javascript: '// Define calcularIva(monto):\n',
            java: '// Define static double calcularIva(double monto):\n',
            csharp: '// Define double CalcularIva(double monto):\n',
          },
          hints: [
            'Usa `def calcular_iva(monto):` en Python o `function calcularIva(monto) {` en JS.',
            'Devuelve el cálculo con `return monto * 0.16`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Declara la función (`calcular_iva` o `calculariva`)', ok: c.includes('calcular_iva') || c.includes('calculariva') },
              { label: 'Usa `return`', ok: c.includes('return') },
              { label: 'Multiplica por `0.16` (o `16 / 100`)', ok: c.includes('0.16') || c.includes('16 / 100') || c.includes('16/100') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Felicidades! Completaste las 8 lecciones de 1.1 Lógica y Pseudocódigo.'
                : 'Revisa los puntos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Depurar como un ingeniero: reproduce, aísla, inspecciona',
          body: 'Cuando algo falla, evita cambiar código al azar. Primero reproduce el error con datos fijos pequeños, luego haz una prueba de escritorio (o usa el depurador / breakpoints) para descubrir en qué línea exacta una variable dejó de tener el valor que esperabas.',
          example: '// Prueba mínima con caso conocido:\nconsole.assert(aplicarDescuento(100, 20) === 80, "Debe devolver 80");',
        },
      },
    },
  },
];
