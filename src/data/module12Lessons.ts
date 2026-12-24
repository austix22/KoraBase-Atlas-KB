import { LessonUnit, OpenReadingReference } from '../types/atlas';

export const MODULE_1_2_OPEN_READINGS: {
  disclaimer: string;
  references: OpenReadingReference[];
} = {
  disclaimer:
    'Todas las analogías, simulaciones y retos de este módulo han sido escritos originalmente para KoraBase Atlas a partir de fundamentos universales de programación. Si quieres ampliar tu práctica con material abierto y gratuito, te recomendamos:',
  references: [
    {
      title: 'Think Python: How to Think Like a Computer Scientist',
      author: 'Allen B. Downey',
      note: 'Guía abierta excelente para afianzar funciones, listas, diccionarios y lectura sistemática de errores.',
    },
    {
      title: 'Automate the Boring Stuff with Python',
      author: 'Al Sweigart',
      note: 'Proyectos prácticos y cotidianos con Python disponibles gratuitamente en línea para consolidar fundamentos.',
    },
    {
      title: 'MDN Web Docs — Guía de JavaScript',
      author: 'Mozilla Contributors',
      note: 'Documentación abierta y actualizada sobre tipos, funciones, arreglos, objetos y ámbito (scope) en JavaScript.',
    },
  ],
};

export const MODULE_1_2_LESSONS: LessonUnit[] = [
  // =========================================================================
  // LECCIÓN 1
  // =========================================================================
  {
    id: 'm12-l1-pseudocodigo-a-codigo',
    order: 1,
    title: 'De pseudocódigo a código real',
    shortSummary:
      'Entiende sintaxis, sangría frente a llaves, punto y coma y por qué una computadora interpreta cada carácter al pie de la letra.',
    durationMin: 11,
    embeddedSimulator: {
      id: 'rayosx',
      preset: 'acceso-if-else',
      caption:
        'Alterna entre Pseudocódigo, Python y JavaScript mientras ejecutas paso a paso: notarás que la lógica y la línea activa coinciden exactamente.',
    },
    officialSources: [
      { label: 'Python Docs — Tutorial oficial de Python 3', url: 'https://docs.python.org/3/tutorial/' },
      { label: 'MDN Web Docs — Guía de JavaScript', url: 'https://developer.mozilla.org/es/docs/Web/JavaScript' },
    ],
    content: {
      analogy: {
        title: 'La computadora no adivina intenciones: sigue signos de puntuación exactos',
        everydayStory:
          'Si le dices a un amigo "tráeme pan si está fresco si no trae galletas", tu amigo entiende la pausa por el tono de voz. Una computadora no tiene tono de voz: necesita marcas visibles para saber dónde empieza y termina cada bloque. Python usa sangría (4 espacios tras dos puntos `:`), mientras JavaScript, Java y C# usan llaves `{ }` y suelen cerrar instrucciones con punto y coma `;`. La lógica es idéntica; solo cambia la ortografía del lenguaje.',
        takeaway:
          'La sintaxis es el conjunto de signos que elimina toda ambigüedad para que el intérprete o compilador entienda tus bloques sin adivinar.',
        diagramType: 'syntax_bridge',
        diagramCaption:
          'Alterna entre el estilo con sangría (Python) y con llaves (JavaScript) para comparar cómo delimitan el mismo bloque.',
      },
      pseudocode: {
        intro:
          'Cambia la temperatura o el modo de aviso para observar qué líneas pertenecen al bloque condicional y cómo las ve la máquina.',
        controls: [
          {
            key: 'temperatura',
            label: 'Temperatura actual',
            type: 'number',
            min: 5,
            max: 40,
            step: 5,
            unit: '°C',
            defaultValue: 30,
          },
          {
            key: 'mostrarConsejo',
            label: 'Incluir consejo extra',
            type: 'boolean',
            defaultValue: true,
          },
        ],
        evaluate: (values) => {
          const temp = Number(values.temperatura ?? 30);
          const consejo = Boolean(values.mostrarConsejo ?? true);
          const haceCalor = temp >= 28;
          const mensaje = haceCalor ? 'Alerta de calor' : 'Clima moderado';
          const extra = haceCalor && consejo ? 'Lleva agua' : 'Sin aviso adicional';

          return {
            lines: [
              { num: 1, text: `DEFINIR temperatura = ${temp}`, active: true },
              { num: 2, text: `SI temperatura >= 28 ENTONCES`, active: true },
              { num: 3, text: `    aviso = "Alerta de calor"`, active: haceCalor },
              { num: 4, text: `    consejo = "${consejo ? 'Lleva agua' : 'Sin aviso adicional'}"`, active: haceCalor },
              { num: 5, text: `SINO`, active: !haceCalor },
              { num: 6, text: `    aviso = "Clima moderado"`, active: !haceCalor },
              { num: 7, text: `MOSTRAR aviso`, active: true },
            ],
            memory: [
              { name: 'temperatura', type: 'Entero', value: `${temp}°C` },
              { name: 'aviso', type: 'Texto', value: `"${mensaje}"` },
              { name: 'consejo', type: 'Texto', value: `"${extra}"`, note: haceCalor ? 'Dentro del bloque SI' : 'No se ejecutó SI' },
            ],
            output: `${mensaje} · ${extra}`,
            branchSummary: haceCalor
              ? `Como ${temp}°C >= 28°C, se ejecutaron las dos líneas agrupadas dentro del bloque SI.`
              : `Como ${temp}°C < 28°C, la máquina saltó el bloque SI completo y ejecutó SINO.`,
          };
        },
      },
      realCode: {
        intro:
          'Observa la correspondencia directa: donde el pseudocódigo indenta bajo `ENTONCES`, Python usa `:` + 4 espacios y JavaScript abre `{ ... }`.',
        pseudocodeLines: [
          'DEFINIR temperatura = 30',
          'SI temperatura >= 28 ENTONCES',
          '    aviso = "Alerta de calor"',
          '    consejo = "Lleva agua"',
          'SINO',
          '    aviso = "Clima moderado"',
          'MOSTRAR aviso',
        ],
        snippets: {
          python: [
            'temperatura = 30',
            'if temperatura >= 28:',
            '    aviso = "Alerta de calor"',
            '    consejo = "Lleva agua"',
            'else:',
            '    aviso = "Clima moderado"',
            'print(aviso)',
          ],
          javascript: [
            'const temperatura = 30;',
            'let aviso;',
            'if (temperatura >= 28) {',
            '  aviso = "Alerta de calor";',
            '  const consejo = "Lleva agua";',
            '} else {',
            '  aviso = "Clima moderado";',
            '}',
            'console.log(aviso);',
          ],
          java: [
            'int temperatura = 30;',
            'String aviso;',
            'if (temperatura >= 28) {',
            '    aviso = "Alerta de calor";',
            '} else {',
            '    aviso = "Clima moderado";',
            '}',
            'System.out.println(aviso);',
          ],
          csharp: [
            'int temperatura = 30;',
            'string aviso;',
            'if (temperatura >= 28) {',
            '    aviso = "Alerta de calor";',
            '} else {',
            '    aviso = "Clima moderado";',
            '}',
            'Console.WriteLine(aviso);',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const temp = Number(values.temperatura ?? 30);
          const aviso = temp >= 28 ? 'Alerta de calor' : 'Clima moderado';
          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? 'IndentationError: expected an indented block after "if" statement (línea 3)'
                  : 'SyntaxError: Unexpected end of input — falta llave de cierre "}"',
              spanishErrorTitle:
                lang === 'python'
                  ? 'Bloque sin sangría después del `if`'
                  : 'Llave `{` abierta sin su pareja de cierre `}`',
              spanishErrorDetail:
                lang === 'python'
                  ? 'Como Python no utiliza llaves, exige que todas las líneas dentro del `if` tengan la misma sangría (4 espacios). Sin esos espacios, no sabe qué pertenece a la condición.'
                  : 'En JavaScript, Java y C#, cada `{` que abre un bloque debe tener su `}` correspondiente. Si falta una, el analizador llega al final del archivo esperando cerrarlo.',
              spanishErrorFix:
                lang === 'python'
                  ? 'Indenta `aviso = "Alerta de calor"` con 4 espacios.'
                  : 'Cierra el bloque del `if` o `else` con `}`.',
            };
          }
          return {
            ok: true,
            consoleOutput: `> ${aviso}\n> Sintaxis válida en ${lang} (temperatura=${temp}°C)`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Escribe el carácter que debe ir al final de la línea `if` en Python para abrir el bloque indentado.',
          codeBefore: 'if temperatura >= 28',
          blankPlaceholder: '?',
          codeAfter: '\n    print("Alerta de calor")',
          acceptedAnswers: [':'],
          explanationSuccess:
            '¡Exacto! Los dos puntos `:` anuncian que a continuación viene un bloque indentado.',
          explanationHint: 'Es un solo signo de puntuación: dos puntos.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): JavaScript distingue mayúsculas y minúsculas de forma estricta. Haz clic en la línea que provocará `ReferenceError`.',
          lines: [
            { num: 1, text: 'const nombre = "Lucía";' },
            { num: 2, text: 'if (nombre === "Lucía") {' },
            { num: 3, text: '  console.log(Nombre);', isBug: true },
            { num: 4, text: '}' },
          ],
          bugLine: 3,
          fixOptions: [
            {
              id: 'lowercase',
              label: 'Escribir `console.log(nombre);` con `n` minúscula',
              isCorrect: true,
              feedback:
                '¡Correcto! Para la computadora, `nombre` y `Nombre` son identificadores completamente distintos.',
            },
            {
              id: 'semicolon',
              label: 'Quitar el punto y coma de la línea 1',
              isCorrect: false,
              feedback:
                'El error no está en el punto y coma sino en la mayúscula de `Nombre`.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Escribe un `if` con sintaxis correcta que imprima `"OK"` cuando `estado == "activo"` (o `===`).',
          starterByLang: {
            python: 'estado = "activo"\n# Escribe tu if respetando : y sangría:\n',
            javascript: 'const estado = "activo";\n// Escribe tu if respetando () y {}:\n',
            java: 'String estado = "activo";\n// Escribe tu if:\n',
            csharp: 'string estado = "activo";\n// Escribe tu if:\n',
          },
          hints: [
            'En Python: `if estado == "activo":` seguido de `    print("OK")`.',
            'En JS: `if (estado === "activo") { console.log("OK"); }`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Usa la palabra `if`', ok: /\bif\b/.test(c) },
              { label: 'Compara `estado` contra `"activo"` (`==` o `===`)', ok: c.includes('estado') && (c.includes('==') || c.includes('.equals')) && c.includes('activo') },
              { label: 'Imprime `"OK"` dentro del bloque', ok: c.includes('ok') && (c.includes('print') || c.includes('console.log') || c.includes('writeline')) },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Sintaxis limpia y literal!'
                : 'Revisa los puntos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Usa un formateador automático desde el primer día',
          body: 'En equipos reales nadie pierde tiempo alineando espacios a mano: herramientas como Prettier (JS/TS) o Ruff/Black (Python) formatean tu código automáticamente al guardar y te hacen saltar a la vista llaves o sangrías rotas.',
          example: '// Al guardar, el formateador mantiene 2 o 4 espacios consistentes',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 2
  // =========================================================================
  {
    id: 'm12-l2-tipos-y-casting',
    order: 2,
    title: 'Tipos de datos en la práctica y conversión (casting)',
    shortSummary:
      'Comprende por qué `"5" + "5"` produce `"55"`, cuándo ocurre coerción implícita y cómo convertir tipos explícitamente.',
    durationMin: 12,
    embeddedSimulator: {
      id: 'rayosx',
      preset: 'envio-variables',
      caption:
        'Inspecciona los tipos de dato (`número`, `booleano`) y la reasignación de variables en RAM mientras el programa calcula el total del envío.',
    },
    officialSources: [
      { label: 'MDN Web Docs — Estructuras y tipos de datos en JS', url: 'https://developer.mozilla.org/es/docs/Web/JavaScript/Data_structures' },
      { label: 'Python Docs — Tipos integrados (Built-in Types)', url: 'https://docs.python.org/3/library/stdtypes.html' },
    ],
    content: {
      analogy: {
        title: 'Convertir tipos (casting) es como sacar monedas de un sobre etiquetado',
        everydayStory:
          'Cuando un usuario escribe `5` en una caja de texto de un formulario web o en `input()` de la terminal, el programa NO recibe el número `5`: recibe el texto `"5"` (un sobre de papel con el dibujo del cinco). Si juntas dos sobres (`"5" + "5"`), solo los pegas lado a lado y ves `"55"`. Para poder hacer matemáticas reales necesitas abrir el sobre y extraer el valor numérico: eso es el **casting** (`int("5")` o `Number("5")`).',
        takeaway:
          'Toda entrada de usuario llega como texto; conviértela explícitamente (`int`, `float`, `Number`, `String`) antes de calcular.',
        diagramType: 'casting_converter',
        diagramCaption:
          'Alterna el interruptor de casting para ver la diferencia entre `"5" + "5"` y `Number("5") + Number("5")`.',
      },
      pseudocode: {
        intro:
          'Simula una entrada escrita por un usuario en un formulario y activa o desactiva la conversión explícita `A_NUMERO(...)`.',
        controls: [
          {
            key: 'entrada1',
            label: 'Texto escrito #1',
            type: 'number',
            min: 1,
            max: 25,
            step: 1,
            unit: '',
            defaultValue: 5,
          },
          {
            key: 'entrada2',
            label: 'Texto escrito #2',
            type: 'number',
            min: 1,
            max: 25,
            step: 1,
            unit: '',
            defaultValue: 5,
          },
          {
            key: 'aplicarCasting',
            label: 'Aplicar conversión A_NUMERO()',
            type: 'boolean',
            defaultValue: true,
          },
        ],
        evaluate: (values) => {
          const e1 = Number(values.entrada1 ?? 5);
          const e2 = Number(values.entrada2 ?? 5);
          const cast = Boolean(values.aplicarCasting ?? true);
          const resultado = cast ? String(e1 + e2) : `"${e1}${e2}"`;

          return {
            lines: [
              { num: 1, text: `textoA = "${e1}"   // Llega como Texto`, active: true },
              { num: 2, text: `textoB = "${e2}"   // Llega como Texto`, active: true },
              { num: 3, text: `numA = A_NUMERO(textoA)`, active: cast },
              { num: 4, text: `numB = A_NUMERO(textoB)`, active: cast },
              { num: 5, text: cast ? `resultado = numA + numB` : `resultado = textoA + textoB`, active: true },
              { num: 6, text: `MOSTRAR resultado`, active: true },
            ],
            memory: [
              { name: 'textoA', type: 'Texto', value: `"${e1}"` },
              { name: 'textoB', type: 'Texto', value: `"${e2}"` },
              { name: 'casting', type: 'Booleano', value: cast ? 'ACTIVO' : 'INACTIVO' },
              {
                name: 'resultado',
                type: cast ? 'Número' : 'Texto (pegado)',
                value: resultado,
                note: cast ? 'Suma real' : 'Concatenación',
              },
            ],
            output: cast
              ? `Suma numérica: ${e1 + e2}`
              : `Texto concatenado: "${e1}${e2}" (sin casting)`,
            branchSummary: cast
              ? `Se convirtieron "${e1}" y "${e2}" a números reales antes de sumar: ${e1} + ${e2} = ${e1 + e2}.`
              : `Sin casting, "${e1}" + "${e2}" unió ambos textos en "${e1}${e2}".`,
          };
        },
      },
      realCode: {
        intro:
          'Compara `int()` / `float()` / `str()` en Python con `Number()` / `String()` en JavaScript.',
        pseudocodeLines: [
          'textoA = "5"',
          'textoB = "5"',
          'numA = A_NUMERO(textoA)',
          'numB = A_NUMERO(textoB)',
          'MOSTRAR numA + numB',
        ],
        snippets: {
          python: [
            'texto_a = "5"',
            'texto_b = "5"',
            'print(texto_a + texto_b)            # "55"',
            'suma = int(texto_a) + int(texto_b)  # 10',
            'print(f"Total numérico: {suma}")',
          ],
          javascript: [
            'const textoA = "5";',
            'const textoB = "5";',
            'console.log(textoA + textoB);             // "55"',
            'const suma = Number(textoA) + Number(textoB); // 10',
            'console.log(`Total numérico: ${suma}`);',
          ],
          java: [
            'String textoA = "5";',
            'String textoB = "5";',
            'int suma = Integer.parseInt(textoA) + Integer.parseInt(textoB);',
            'System.out.println("Total numérico: " + suma);',
          ],
          csharp: [
            'string textoA = "5";',
            'string textoB = "5";',
            'int suma = int.Parse(textoA) + int.Parse(textoB);',
            'Console.WriteLine($"Total numérico: {suma}");',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const e1 = Number(values.entrada1 ?? 5);
          const e2 = Number(values.entrada2 ?? 5);
          const cast = Boolean(values.aplicarCasting ?? true);
          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? 'ValueError: invalid literal for int() with base 10: "hola"'
                  : 'Resultado inesperado: NaN (Not a Number) al hacer Number("hola")',
              spanishErrorTitle: 'Intentaste convertir texto no numérico en número',
              spanishErrorDetail:
                'El casting solo funciona si el texto contiene dígitos válidos (como `"42"` o `"9.5"`). Si el usuario escribió `"hola"`, Python lanza `ValueError` y JavaScript produce `NaN`.',
              spanishErrorFix:
                lang === 'python'
                  ? 'Valida con `texto.isdigit()` o maneja `try / except ValueError`.'
                  : 'Comprueba con `Number.isNaN(valor)` antes de usar el resultado.',
            };
          }
          return {
            ok: true,
            consoleOutput: cast
              ? `> "${e1}" + "${e2}" => "${e1}${e2}"\n> Con casting => ${e1 + e2}`
              : `> "${e1}" + "${e2}" => "${e1}${e2}" (Activa A_NUMERO para sumar ${e1 + e2})`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Convierte `precioTexto` a número en JavaScript para sumarle `10`.',
          codeBefore: 'const precioTexto = "25";\nconst total = ',
          blankPlaceholder: '??????',
          codeAfter: '(precioTexto) + 10;',
          acceptedAnswers: ['Number', 'parseInt', 'parseFloat'],
          explanationSuccess:
            '¡Perfecto! `Number("25")` devuelve el número `25` y evita que `+` concatene `"2510"`.',
          explanationHint:
            'Función nativa de JavaScript con N mayúscula: `Number(...)`.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): El formulario lee `cantidad = "3"` y el cálculo `cantidad + 1` termina devolviendo `"31"` en JavaScript. Haz clic en la línea que debe convertir el dato.',
          lines: [
            { num: 1, text: 'const entrada = "3";' },
            { num: 2, text: 'const siguiente = entrada + 1;', isBug: true },
            { num: 3, text: 'console.log(siguiente);' },
          ],
          bugLine: 2,
          fixOptions: [
            {
              id: 'cast-num',
              label: 'Cambiar a `const siguiente = Number(entrada) + 1;`',
              isCorrect: true,
              feedback:
                '¡Exacto! En JavaScript, `string + number` convierte el número en texto y concatena `"31"`. Con `Number(entrada)` obtienes `4`.',
            },
            {
              id: 'quote-1',
              label: 'Cambiar `1` por `"1"`',
              isCorrect: false,
              feedback:
                'Eso garantiza aún más que el resultado siga siendo el texto `"31"`.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Convierte `texto = "12.5"` a número decimal (`float` en Python o `Number` en JS) y multiplícalo por `2` guardándolo en `doble`.',
          starterByLang: {
            python: 'texto = "12.5"\n# Convierte a decimal y calcula doble:\n',
            javascript: 'const texto = "12.5";\n// Convierte a número y calcula doble:\n',
            java: 'String texto = "12.5";\n// Convierte a double y calcula doble:\n',
            csharp: 'string texto = "12.5";\n// Convierte a double y calcula doble:\n',
          },
          hints: [
            'En Python usa `float(texto)` (no `int`, porque tiene decimales).',
            'En JavaScript usa `Number(texto) * 2` o `parseFloat(texto) * 2`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Declara `doble`', ok: c.includes('doble') },
              {
                label: 'Convierte `texto` explícitamente (`float`, `number`, `parse`)',
                ok: c.includes('float(') || c.includes('number(') || c.includes('parse'),
              },
              { label: 'Multiplica por `2`', ok: c.includes('* 2') || c.includes('*2') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Conversión decimal dominada!'
                : 'Completa las comprobaciones pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Por qué `===` es más seguro que `==` en JavaScript',
          body: 'En JavaScript, `5 == "5"` devuelve `true` porque convierte tipos a escondidas, lo que provoca sorpresas difíciles de rastrear. Usa siempre igualdad estricta `===` para comparar valor Y tipo a la vez.',
          example: '"5" === 5 // false (tipos distintos)\nNumber("5") === 5 // true',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 3
  // =========================================================================
  {
    id: 'm12-l3-funciones-recetas',
    order: 3,
    title: 'Funciones: recetas reutilizables',
    shortSummary:
      'Empaqueta pasos repetitivos en bloques con nombre claro para escribir una vez y reutilizar en todo el programa.',
    durationMin: 11,
    content: {
      analogy: {
        title: 'Una función es una receta guardada en tu recetario con nombre propio',
        everydayStory:
          'Si cada vez que haces café tuvieras que volver a leer un manual de 8 pasos desde cero, perderías tiempo y cometerías errores. Mejor le pones un nombre ("prepararCafe") y simplemente llamas a esa receta cuando la necesitas. Si mañana mejoras un paso de la receta, todas las tazas que prepares después mejoran automáticamente sin corregir diez lugares distintos.',
        takeaway:
          'Definir una función NO la ejecuta todavía: solo la guarda en memoria; se ejecuta únicamente cuando la llamas por su nombre con paréntesis `()`.',
        diagramType: 'recipe_box',
        diagramCaption:
          'Cambia cuántas veces llamas a la función para ver cómo reutiliza el mismo bloque sin copiar y pegar código.',
      },
      pseudocode: {
        intro:
          'Ajusta el número de invitaciones para observar cómo el programa llama varias veces a la misma función `saludarCliente()` sin duplicar instrucciones.',
        controls: [
          {
            key: 'llamadas',
            label: 'Veces que llamamos la función',
            type: 'number',
            min: 1,
            max: 5,
            step: 1,
            unit: 'x',
            defaultValue: 3,
          },
        ],
        evaluate: (values) => {
          const n = Number(values.llamadas ?? 3);
          return {
            lines: [
              { num: 1, text: `FUNCION mostrarBienvenida()`, active: true },
              { num: 2, text: `    MOSTRAR "--- KoraBase Atlas ---"`, active: true },
              { num: 3, text: `    MOSTRAR "Sesión lista"`, active: true },
              { num: 4, text: `// Programa principal:`, active: true },
              { num: 5, text: `REPETIR ${n} VECES -> llamar mostrarBienvenida()`, active: true },
            ],
            memory: [
              { name: 'mostrarBienvenida', type: 'Función', value: 'Definida (2 líneas)', note: 'Guardada 1 sola vez' },
              { name: 'llamadas', type: 'Entero', value: `${n} invocaciones` },
              { name: 'lineasAhorradas', type: 'Métrica', value: `${Math.max(0, (n - 1) * 2)} líneas`, note: 'Sin copiar y pegar' },
            ],
            output: `mostrarBienvenida() ejecutada ${n} vez/veces`,
            branchSummary: `La función se escribió una única vez y se invocó ${n} veces desde el flujo principal.`,
          };
        },
      },
      realCode: {
        intro:
          'En Python defines funciones con `def nombre():` y en JavaScript con `function nombre() { ... }`.',
        pseudocodeLines: [
          'FUNCION mostrarBienvenida()',
          '    MOSTRAR "Bienvenido al curso"',
          'mostrarBienvenida()',
          'mostrarBienvenida()',
        ],
        snippets: {
          python: [
            'def mostrar_bienvenida():',
            '    print("Bienvenido al curso")',
            '',
            '# Llamadas:',
            'mostrar_bienvenida()',
            'mostrar_bienvenida()',
          ],
          javascript: [
            'function mostrarBienvenida() {',
            '  console.log("Bienvenido al curso");',
            '}',
            '// Llamadas:',
            'mostrarBienvenida();',
            'mostrarBienvenida();',
          ],
          java: [
            'static void mostrarBienvenida() {',
            '    System.out.println("Bienvenido al curso");',
            '}',
            '// Llamada: mostrarBienvenida();',
          ],
          csharp: [
            'void MostrarBienvenida() {',
            '    Console.WriteLine("Bienvenido al curso");',
            '}',
            '// Llamada: MostrarBienvenida();',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const n = Number(values.llamadas ?? 3);
          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? '<function mostrar_bienvenida at 0x104a> (no se ejecutó nada)'
                  : '[Function: mostrarBienvenida] (no se imprimió el mensaje)',
              spanishErrorTitle: 'Escribiste el nombre de la función sin paréntesis `()`',
              spanishErrorDetail:
                'Referenciar `mostrarBienvenida` sin paréntesis solo apunta a la receta cerrada en la estantería. Los paréntesis `()` son el botón que realmente la pone en marcha.',
              spanishErrorFix:
                lang === 'python'
                  ? 'Llama a la función con paréntesis: `mostrar_bienvenida()`.'
                  : 'Llama a la función con paréntesis: `mostrarBienvenida();`.',
            };
          }
          const lines = Array.from({ length: n }, (_, i) => `> [${i + 1}] Bienvenido al curso`);
          return {
            ok: true,
            consoleOutput: lines.join('\n'),
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Escribe la palabra clave de Python para definir una función.',
          codeBefore: '',
          blankPlaceholder: '???',
          codeAfter: ' saludar():\n    print("Hola")\n\nsaludar()',
          acceptedAnswers: ['def'],
          explanationSuccess: '¡Correcto! `def` (de "define") crea una nueva función en Python.',
          explanationHint: 'Abreviatura de 3 letras de la palabra "define".',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): El código no da error, pero jamás muestra el saludo en pantalla. Haz clic en la línea donde está el descuido.',
          lines: [
            { num: 1, text: 'def saludar():' },
            { num: 2, text: '    print("Hola equipo")' },
            { num: 3, text: '' },
            { num: 4, text: 'saludar', isBug: true },
          ],
          bugLine: 4,
          fixOptions: [
            {
              id: 'parens',
              label: 'Agregar paréntesis: `saludar()`',
              isCorrect: true,
              feedback:
                '¡Exacto! Sin los paréntesis `()`, Python solo lee el nombre de la función pero no la ejecuta.',
            },
            {
              id: 'rename',
              label: 'Cambiar el nombre a `decir_hola`',
              isCorrect: false,
              feedback:
                'Cambiar el nombre no la ejecuta si siguen faltando los paréntesis.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Define una función `mostrar_linea` (o `mostrarLinea`) que imprima `"---"` y luego llámala al menos una vez.',
          starterByLang: {
            python: '# Define mostrar_linea() y llámala:\n',
            javascript: '// Define mostrarLinea() y llámala:\n',
            java: '// Define static void mostrarLinea() y llámala:\n',
            csharp: '// Define void MostrarLinea() y llámala:\n',
          },
          hints: [
            'Usa `def mostrar_linea():` en Python o `function mostrarLinea() {` en JS.',
            'Acuérdate de invocarla al final con `mostrar_linea()` o `mostrarLinea();`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const hasDef = c.includes('def ') || c.includes('function ') || c.includes('void ');
            const callMatches = c.match(/mostrar_?linea\s*\(\s*\)/g) || [];
            const checks = [
              { label: 'Define la función (`def` / `function` / `void`)', ok: hasDef },
              { label: 'Imprime `"---"` dentro del cuerpo', ok: c.includes('---') },
              { label: 'Invoca la función con paréntesis `()`', ok: callMatches.length >= 2 },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Función definida e invocada limpiamente!'
                : 'Asegúrate de definirla Y llamarla con `()`.',
            };
          },
        },
        proTip: {
          title: 'Nombra funciones como verbos de acción',
          body: 'Las variables son sustantivos (`precio`, `usuario`), mientras las funciones ejecutan acciones (`calcularDescuento`, `validarCorreo`). Así cualquier persona lee tu código como frases naturales.',
          example: 'validarCorreo(email)  // Mejor que correoCheck(email)',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 4
  // =========================================================================
  {
    id: 'm12-l4-parametros-y-return',
    order: 4,
    title: 'Parámetros y valor de retorno (return)',
    shortSummary:
      'Distingue entre solo mostrar un texto en pantalla (`print`) y devolver un dato real (`return`) para seguir operando con él.',
    durationMin: 13,
    content: {
      analogy: {
        title: 'Mostrar (`print`) es gritar un número; devolver (`return`) es entregarlo en mano',
        everydayStory:
          'Imagina pedirle a un compañero que sume una factura. Si solo grita "$80" al aire (`print`), tú lo escuchas, pero tus manos siguen vacías para aplicarle un descuento después. En cambio, si escribe "$80" en un comprobante y te lo entrega en mano (`return`), puedes tomar ese resultado, guardarlo en una variable y pasárselo a otra función.',
        takeaway:
          'Los parámetros son las entradas personalizadas de una función; `return` entrega el resultado hacia afuera y termina inmediatamente la función.',
        diagramType: 'return_vs_print',
        diagramCaption:
          'Alterna entre usar `print` y usar `return` para ver qué recibe la variable `resultado` en el siguiente paso.',
      },
      pseudocode: {
        intro:
          'Cambia el monto y alterna `usarReturn` para ver en el Inspector de Memoria qué ocurre cuando olvidas devolver el valor.',
        controls: [
          {
            key: 'monto',
            label: 'Monto base',
            type: 'number',
            min: 20,
            max: 200,
            step: 20,
            unit: '$',
            defaultValue: 80,
          },
          {
            key: 'usarReturn',
            label: 'Usar DEVOLVER (return)',
            type: 'boolean',
            defaultValue: true,
          },
        ],
        evaluate: (values) => {
          const monto = Number(values.monto ?? 80);
          const usarReturn = Boolean(values.usarReturn ?? true);
          const conIva = Number((monto * 1.16).toFixed(2));
          const finalConEnvio = Number((conIva + 5).toFixed(2));

          return {
            lines: [
              { num: 1, text: `FUNCION sumarIva(precio)`, active: true },
              { num: 2, text: `    total = precio * 1.16`, active: true },
              {
                num: 3,
                text: usarReturn ? `    DEVOLVER total` : `    MOSTRAR total   // Solo imprime, no devuelve`,
                active: true,
              },
              { num: 4, text: `subtotal = sumarIva(${monto})`, active: true },
              { num: 5, text: `totalFinal = subtotal + 5`, active: usarReturn },
            ],
            memory: [
              { name: 'precio (parámetro)', type: 'Número', value: `$${monto}` },
              {
                name: 'subtotal',
                type: usarReturn ? 'Número' : 'Vacío (None / undefined)',
                value: usarReturn ? `$${conIva}` : 'VACÍO',
                note: usarReturn ? 'Recibido desde return' : 'Faltó DEVOLVER',
              },
              {
                name: 'totalFinal',
                type: usarReturn ? 'Número' : 'Error al sumar',
                value: usarReturn ? `$${finalConEnvio}` : 'ERROR',
              },
            ],
            output: usarReturn
              ? `subtotal = $${conIva} -> totalFinal (+$5 envío) = $${finalConEnvio}`
              : `Pantalla mostró $${conIva}, pero subtotal quedó VACÍO y no se pudo sumar $5`,
            branchSummary: usarReturn
              ? `Con DEVOLVER, \`subtotal\` recibió $${conIva} y pudo sumarle $5 sin problema.`
              : `Sin DEVOLVER, la función solo imprimió en pantalla y devolvió vacío.`,
          };
        },
      },
      realCode: {
        intro:
          'Compara cómo los parámetros entran por los paréntesis y el valor sale por `return`.',
        pseudocodeLines: [
          'FUNCION sumarIva(precio)',
          '    DEVOLVER precio * 1.16',
          'subtotal = sumarIva(80)',
          'totalFinal = subtotal + 5',
          'MOSTRAR totalFinal',
        ],
        snippets: {
          python: [
            'def sumar_iva(precio):',
            '    return round(precio * 1.16, 2)',
            '',
            'subtotal = sumar_iva(80)',
            'total_final = subtotal + 5',
            'print(f"Total final: ${total_final}")',
          ],
          javascript: [
            'function sumarIva(precio) {',
            '  return +(precio * 1.16).toFixed(2);',
            '}',
            'const subtotal = sumarIva(80);',
            'const totalFinal = subtotal + 5;',
            'console.log(`Total final: $${totalFinal}`);',
          ],
          java: [
            'static double sumarIva(double precio) {',
            '    return precio * 1.16;',
            '}',
            '// double totalFinal = sumarIva(80) + 5;',
          ],
          csharp: [
            'double SumarIva(double precio) => precio * 1.16;',
            '// double totalFinal = SumarIva(80) + 5;',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const monto = Number(values.monto ?? 80);
          const conIva = +(monto * 1.16).toFixed(2);
          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? 'TypeError: unsupported operand type(s) for +: "NoneType" and "int"'
                  : 'NaN (sumaste undefined + 5)',
              spanishErrorTitle: 'Usaste `print`/`console.log` en vez de `return`',
              spanishErrorDetail:
                'Si la función no tiene `return`, devuelve `None` (Python) o `undefined` (JavaScript). Intentar sumar `5` a "nada" rompe el cálculo siguiente.',
              spanishErrorFix: 'Sustituye la impresión interna por `return precio * 1.16`.',
            };
          }
          return {
            ok: true,
            consoleOutput: `> subtotal = $${conIva}\n> totalFinal (+$5) = $${(conIva + 5).toFixed(2)}`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Devuelve la multiplicación de `ancho * alto` desde la función.',
          codeBefore: 'function calcularArea(ancho, alto) {\n  ',
          blankPlaceholder: '??????',
          codeAfter: ' ancho * alto;\n}',
          acceptedAnswers: ['return'],
          explanationSuccess:
            '¡Exacto! `return` envía `ancho * alto` de regreso a quien llamó a `calcularArea`.',
          explanationHint: 'Palabra clave en inglés para devolver un valor.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Esta función nunca ejecuta la línea del impuesto porque `return` la interrumpe antes. Haz clic en la línea mal colocada.',
          lines: [
            { num: 1, text: 'def precio_final(base):' },
            { num: 2, text: '    return base', isBug: true },
            { num: 3, text: '    con_iva = base * 1.16' },
            { num: 4, text: '    return con_iva' },
          ],
          bugLine: 2,
          fixOptions: [
            {
              id: 'remove-early',
              label: 'Eliminar el `return base` prematuro de la línea 2',
              isCorrect: true,
              feedback:
                '¡Correcto! En cuanto se ejecuta un `return`, la función termina inmediatamente y todo lo que queda debajo es código inalcanzable.',
            },
            {
              id: 'print',
              label: 'Cambiar la línea 4 por `print(con_iva)`',
              isCorrect: false,
              feedback:
                'La línea 2 seguiría deteniendo la función antes de llegar a la línea 3.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Crea una función `sumar(a, b)` que reciba dos parámetros y devuelva `a + b` usando `return`.',
          starterByLang: {
            python: '# Define sumar(a, b) con return:\n',
            javascript: '// Define sumar(a, b) con return:\n',
            java: '// Define static int sumar(int a, int b):\n',
            csharp: '// Define int Sumar(int a, int b):\n',
          },
          hints: [
            'Declara los dos parámetros separados por coma: `(a, b)`.',
            'Devuelve su suma con `return a + b`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Define la función `sumar` con 2 parámetros', ok: c.includes('sumar') && c.includes(',') },
              { label: 'Usa `return`', ok: c.includes('return') },
              { label: 'Suma ambos parámetros (`+`)', ok: c.includes('+') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Parámetros y `return` dominados!'
                : 'Completa las comprobaciones pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Separa el cálculo de la presentación',
          body: 'Haz que tus funciones de negocio solo calculen y devuelvan datos con `return`. Así podrás reutilizar la misma función en consola, en una página web, en una API o en pruebas automatizadas.',
          example: 'const total = sumarIva(100); // Reutilizable en cualquier pantalla',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 5
  // =========================================================================
  {
    id: 'm12-l5-listas-arreglos',
    order: 5,
    title: 'Listas / Arreglos: una fila de cajas numeradas',
    shortSummary:
      'Agrupa varios elementos en orden, accede mediante índices que arrancan en 0, agrega o quita ítems y recórrelos.',
    durationMin: 13,
    embeddedSimulator: {
      id: 'rayosx',
      preset: 'carrito-for',
      caption:
        'Observa cómo el índice `i` empieza en 0 y recorre cada posición de la lista `precios` hasta sumar todo el carrito.',
    },
    officialSources: [
      { label: 'Python Docs — Estructuras de datos (Listas)', url: 'https://docs.python.org/3/tutorial/datastructures.html' },
      { label: 'MDN Web Docs — Referencia de Array', url: 'https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Array' },
    ],
    content: {
      analogy: {
        title: 'Un arreglo es una fila de casilleros cuya numeración empieza en el 0',
        everydayStory:
          'Imagina cuatro casilleros pegados en la pared con las tareas del día. En programación, el primer casillero lleva la etiqueta `[0]` (porque está a 0 pasos de distancia del inicio), el segundo es `[1]`, el tercero `[2]` y el último de una lista de 4 elementos es `[3]`. Si intentas abrir el casillero `[4]`, estás tocando la pared vacía fuera de la fila.',
        takeaway:
          'En una lista de longitud `N`, los índices válidos siempre van desde `0` hasta `N - 1`.',
        diagramType: 'array_boxes',
        diagramCaption:
          'Haz clic en cualquier casillero `[0]..[3]` para leer su contenido y ver su posición real frente a la longitud total.',
      },
      pseudocode: {
        intro:
          'Selecciona qué índice consultar en la lista `tareas` o agrega una tarea nueva para ver cómo cambia su longitud y el último índice válido.',
        controls: [
          {
            key: 'indice',
            label: 'Índice a leer [i]',
            type: 'number',
            min: 0,
            max: 3,
            step: 1,
            unit: '',
            defaultValue: 0,
          },
          {
            key: 'agregarExtra',
            label: 'Agregar "Publicar" al final',
            type: 'boolean',
            defaultValue: false,
          },
        ],
        evaluate: (values) => {
          const idx = Number(values.indice ?? 0);
          const extra = Boolean(values.agregarExtra ?? false);
          const base = ['Diseñar', 'Programar', 'Probar', 'Documentar'];
          const lista = extra ? [...base, 'Publicar'] : base;
          const elegido = lista[idx] ?? 'Fuera de rango';

          return {
            lines: [
              { num: 1, text: `tareas = ["Diseñar", "Programar", "Probar", "Documentar"]`, active: true },
              { num: 2, text: `AGREGAR "Publicar" AL FINAL DE tareas`, active: extra },
              { num: 3, text: `elemento = tareas[${idx}]`, active: true },
              { num: 4, text: `total = LONGITUD(tareas)  // ${lista.length}`, active: true },
              { num: 5, text: `MOSTRAR elemento`, active: true },
            ],
            memory: [
              { name: 'tareas', type: `Lista (${lista.length} ítems)`, value: `[${lista.length} cajas]` },
              { name: `tareas[${idx}]`, type: 'Texto', value: `"${elegido}"`, note: `Posición visual #${idx + 1}` },
              { name: 'ultimoIndice', type: 'Entero', value: String(lista.length - 1), note: 'longitud - 1' },
            ],
            output: `tareas[${idx}] => "${elegido}" · Longitud total: ${lista.length}`,
            branchSummary: `El índice [${idx}] apunta al elemento #${idx + 1} ("${elegido}"). El último índice válido es [${lista.length - 1}].`,
          };
        },
      },
      realCode: {
        intro:
          'Observa cómo Python usa `.append()` y `len(lista)`, mientras JavaScript usa `.push()` y `lista.length`.',
        pseudocodeLines: [
          'tareas = ["Diseñar", "Programar", "Probar"]',
          'AGREGAR "Publicar" AL FINAL',
          'primera = tareas[0]',
          'MOSTRAR primera, LONGITUD(tareas)',
        ],
        snippets: {
          python: [
            'tareas = ["Diseñar", "Programar", "Probar"]',
            'tareas.append("Publicar")',
            'primera = tareas[0]',
            'print(primera, len(tareas))  # Diseñar 4',
          ],
          javascript: [
            'const tareas = ["Diseñar", "Programar", "Probar"];',
            'tareas.push("Publicar");',
            'const primera = tareas[0];',
            'console.log(primera, tareas.length); // Diseñar 4',
          ],
          java: [
            'List<String> tareas = new ArrayList<>(List.of("Diseñar", "Programar", "Probar"));',
            'tareas.add("Publicar");',
            'String primera = tareas.get(0);',
            'System.out.println(primera + " " + tareas.size());',
          ],
          csharp: [
            'var tareas = new List<string> { "Diseñar", "Programar", "Probar" };',
            'tareas.Add("Publicar");',
            'string primera = tareas[0];',
            'Console.WriteLine($"{primera} {tareas.Count}");',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const idx = Number(values.indice ?? 0);
          const extra = Boolean(values.agregarExtra ?? false);
          const lista = extra
            ? ['Diseñar', 'Programar', 'Probar', 'Documentar', 'Publicar']
            : ['Diseñar', 'Programar', 'Probar', 'Documentar'];

          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? `IndexError: list index out of range (intentaste leer tareas[${lista.length}])`
                  : `Resultado: undefined (tareas[${lista.length}] no existe)`,
              spanishErrorTitle: 'Índice fuera de rango (olvidaste que empieza en 0)',
              spanishErrorDetail: `Si una lista tiene ${lista.length} elementos, el último índice es ${lista.length - 1}, no ${lista.length}. Pedir la posición ${lista.length} lee más allá del final.`,
              spanishErrorFix:
                lang === 'python'
                  ? 'Usa `tareas[-1]` o `tareas[len(tareas) - 1]` para leer el último elemento.'
                  : 'Usa `tareas[tareas.length - 1]` o `tareas.at(-1)`.',
            };
          }
          return {
            ok: true,
            consoleOutput: `> tareas[${idx}] = "${lista[idx]}"\n> Longitud = ${lista.length} (último índice válido: ${lista.length - 1})`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Escribe el índice del PRIMER elemento de la lista `colores`.',
          codeBefore: 'colores = ["celeste", "lila", "verde"]\nprimero = colores[',
          blankPlaceholder: '?',
          codeAfter: ']\nprint(primero)  # celeste',
          acceptedAnswers: ['0'],
          explanationSuccess:
            '¡Correcto! Las listas y arreglos siempre comienzan en el índice `0`.',
          explanationHint: 'No es 1: en programación contamos desde cero.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): Esta función intenta leer el último elemento de `frutas` (3 ítems), pero lanza `IndexError`. Haz clic en la línea defectuosa.',
          lines: [
            { num: 1, text: 'frutas = ["manzana", "pera", "uva"]' },
            { num: 2, text: 'ultima = frutas[3]', isBug: true },
            { num: 3, text: 'print(ultima)' },
          ],
          bugLine: 2,
          fixOptions: [
            {
              id: 'idx-2',
              label: 'Cambiar `frutas[3]` por `frutas[2]` (o `frutas[-1]`)',
              isCorrect: true,
              feedback:
                '¡Exacto! Con 3 frutas, los índices son `0`, `1` y `2`. El índice `3` queda fuera.',
            },
            {
              id: 'idx-1',
              label: 'Cambiar `frutas[3]` por `frutas[1]`',
              isCorrect: false,
              feedback: '`frutas[1]` devolvería `"pera"`, que es la del medio.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Crea una lista `notas = [8, 9, 10]`, agrega el número `7` al final (`.append` o `.push`) y guarda la longitud en `cantidad`.',
          starterByLang: {
            python: 'notas = [8, 9, 10]\n# Agrega 7 y guarda la longitud en cantidad:\n',
            javascript: 'const notas = [8, 9, 10];\n// Agrega 7 y guarda la longitud en cantidad:\n',
            java: 'List<Integer> notas = new ArrayList<>(List.of(8, 9, 10));\n// Agrega 7 y guarda size en cantidad:\n',
            csharp: 'var notas = new List<int> { 8, 9, 10 };\n// Agrega 7 y guarda Count en cantidad:\n',
          },
          hints: [
            'En Python usa `notas.append(7)` y `cantidad = len(notas)`.',
            'En JS usa `notas.push(7);` y `const cantidad = notas.length;`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Agrega `7` a `notas` (`.append`, `.push` o `.add`)', ok: (c.includes('append(') || c.includes('push(') || c.includes('add(')) && c.includes('7') },
              { label: 'Declara `cantidad`', ok: c.includes('cantidad') },
              { label: 'Obtiene la longitud (`len`, `.length`, `.size`, `.count`)', ok: c.includes('len(') || c.includes('.length') || c.includes('.size') || c.includes('.count') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Operaciones con listas resueltas!'
                : 'Revisa los puntos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'No modifiques una lista mientras la recorres con índices',
          body: 'Borrar elementos de una lista mientras avanzas con un `for` sobre la misma lista desplaza los índices y suele saltarse elementos. En su lugar, construye una lista nueva filtrada.',
          example: 'pendientes = [t for t in tareas if not t.completada]',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 6
  // =========================================================================
  {
    id: 'm12-l6-diccionarios-objetos',
    order: 6,
    title: 'Diccionarios / Objetos: fichas con etiqueta',
    shortSummary:
      'Guarda información estructurada mediante pares clave-valor para leer datos por nombre en lugar de recordar números de posición.',
    durationMin: 12,
    content: {
      analogy: {
        title: 'Un diccionario es una ficha médica con campos con nombre, no una lista numerada',
        everydayStory:
          'Si guardas un producto en una lista `["Teclado", 55, 12]`, dentro de dos semanas dudarás si el `12` era el stock, el descuento o los meses de garantía. Con un diccionario/objeto guardas cada dato bajo su etiqueta explícita: `{ nombre: "Teclado", precio: 55, stock: 12 }`. Ahora pides `producto["precio"]` o `producto.precio` y se entiende de inmediato sin adivinar posiciones.',
        takeaway:
          'Usa listas cuando importa el orden de elementos similares; usa diccionarios/objetos cuando describes propiedades con nombre de una entidad.',
        diagramType: 'dict_card',
        diagramCaption:
          'Selecciona cualquier clave de la ficha para leer su valor al instante por etiqueta.',
      },
      pseudocode: {
        intro:
          'Modifica el precio o el stock dentro de la ficha `producto` y observa cómo se actualizan sus pares clave-valor en memoria.',
        controls: [
          {
            key: 'precio',
            label: 'producto["precio"]',
            type: 'number',
            min: 20,
            max: 120,
            step: 5,
            unit: '$',
            defaultValue: 55,
          },
          {
            key: 'stock',
            label: 'producto["stock"]',
            type: 'number',
            min: 0,
            max: 20,
            step: 1,
            unit: 'u.',
            defaultValue: 8,
          },
        ],
        evaluate: (values) => {
          const precio = Number(values.precio ?? 55);
          const stock = Number(values.stock ?? 8);
          const disponible = stock > 0;

          return {
            lines: [
              { num: 1, text: `producto = {`, active: true },
              { num: 2, text: `    "nombre": "Teclado Compacto",`, active: true },
              { num: 3, text: `    "precio": ${precio},`, active: true },
              { num: 4, text: `    "stock": ${stock}`, active: true },
              { num: 5, text: `}`, active: true },
              { num: 6, text: `producto["disponible"] = producto["stock"] > 0`, active: true },
              { num: 7, text: `MOSTRAR producto["nombre"] + " ($" + producto["precio"] + ")"`, active: true },
            ],
            memory: [
              { name: 'producto["nombre"]', type: 'Clave → Texto', value: '"Teclado Compacto"' },
              { name: 'producto["precio"]', type: 'Clave → Número', value: `$${precio}` },
              { name: 'producto["stock"]', type: 'Clave → Entero', value: `${stock} u.` },
              { name: 'producto["disponible"]', type: 'Clave → Booleano', value: disponible ? 'VERDADERO' : 'FALSO' },
            ],
            output: `Teclado Compacto ($${precio}) · ${disponible ? 'Disponible' : 'Agotado'}`,
            branchSummary: `Cada propiedad se lee y actualiza por su clave exacta sin depender de posiciones numéricas.`,
          };
        },
      },
      realCode: {
        intro:
          'En Python se llaman diccionarios (`dict`) y se leen con `producto["precio"]`; en JavaScript son objetos y puedes usar `producto.precio`.',
        pseudocodeLines: [
          'producto = { "nombre": "Teclado", "precio": 55, "stock": 8 }',
          'producto["stock"] = producto["stock"] - 1',
          'MOSTRAR producto["nombre"], producto["precio"]',
        ],
        snippets: {
          python: [
            'producto = {"nombre": "Teclado", "precio": 55, "stock": 8}',
            'producto["stock"] -= 1',
            'print(f\'{producto["nombre"]}: ${producto["precio"]}\')',
          ],
          javascript: [
            'const producto = { nombre: "Teclado", precio: 55, stock: 8 };',
            'producto.stock -= 1;',
            'console.log(`${producto.nombre}: $${producto.precio}`);',
          ],
          java: [
            'Map<String, Object> producto = new HashMap<>();',
            'producto.put("nombre", "Teclado");',
            'producto.put("precio", 55);',
            'System.out.println(producto.get("nombre"));',
          ],
          csharp: [
            'var producto = new Dictionary<string, object> {',
            '    ["nombre"] = "Teclado", ["precio"] = 55',
            '};',
            'Console.WriteLine(producto["nombre"]);',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const precio = Number(values.precio ?? 55);
          const stock = Number(values.stock ?? 8);
          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? "KeyError: 'descuento' (la clave no existe en producto)"
                  : 'Resultado: undefined (producto.descuento no existe)',
              spanishErrorTitle: 'Consultaste una clave que no existe en la ficha',
              spanishErrorDetail:
                lang === 'python'
                  ? 'Acceder con corchetes `producto["descuento"]` detiene el programa con `KeyError` si esa clave nunca fue agregada.'
                  : 'Leer `producto.descuento` devuelve `undefined`; si intentas hacer cuentas con ello obtendrás `NaN`.',
              spanishErrorFix:
                lang === 'python'
                  ? 'Usa `producto.get("descuento", 0)` para dar un valor por defecto seguro.'
                  : 'Usa `producto.descuento ?? 0` para dar un valor por defecto seguro.',
            };
          }
          return {
            ok: true,
            consoleOutput: `> Teclado: $${precio} (stock restante: ${Math.max(0, stock - 1)})`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Accede a la clave `"email"` del diccionario `usuario` en Python.',
          codeBefore: 'usuario = {"nombre": "Ana", "email": "ana@ejemplo.com"}\nprint(usuario[',
          blankPlaceholder: '???????',
          codeAfter: '])',
          acceptedAnswers: ['"email"', "'email'"],
          explanationSuccess:
            '¡Correcto! Las claves de texto en Python se escriben entre comillas dentro de los corchetes.',
          explanationHint: 'Escribe `"email"` incluyendo las comillas.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): El código falla con `KeyError` porque busca una clave escrita diferente a la definida. Haz clic en la línea errónea.',
          lines: [
            { num: 1, text: 'curso = {"titulo": "Lógica", "lecciones": 8}' },
            { num: 2, text: 'print(curso["leccion"])', isBug: true },
          ],
          bugLine: 2,
          fixOptions: [
            {
              id: 'plural',
              label: 'Corregir a `curso["lecciones"]` (o usar `.get("lecciones", 0)`)',
              isCorrect: true,
              feedback:
                '¡Exacto! Las claves deben coincidir carácter por carácter (`"lecciones"` en plural).',
            },
            {
              id: 'index',
              label: 'Cambiar a `curso[1]`',
              isCorrect: false,
              feedback:
                'Los diccionarios se consultan por clave, no por índice numérico.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Crea un diccionario/objeto `libro` con las claves `titulo` (`"Atlas"`) y `paginas` (`120`).',
          starterByLang: {
            python: '# Crea el diccionario libro:\n',
            javascript: '// Crea el objeto libro:\n',
            java: '// Crea un Map libro con titulo y paginas:\n',
            csharp: '// Crea un Dictionary libro con titulo y paginas:\n',
          },
          hints: [
            'En Python: `libro = {"titulo": "Atlas", "paginas": 120}`.',
            'En JavaScript: `const libro = { titulo: "Atlas", paginas: 120 };`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Declara `libro`', ok: c.includes('libro') },
              { label: 'Incluye clave `titulo` con `"Atlas"`', ok: c.includes('titulo') && c.includes('atlas') },
              { label: 'Incluye clave `paginas` con `120`', ok: c.includes('paginas') && c.includes('120') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Ficha clave-valor creada con éxito!'
                : 'Revisa los puntos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'JSON es prácticamente el formato de objetos y listas que ya conoces',
          body: 'Cuando llegues a APIs web en la Etapa 3 verás archivos JSON por todas partes. Un JSON no es más que diccionarios/objetos y listas combinados para intercambiar datos entre programas.',
          example: '{ "modulo": "1.2", "lecciones": ["Sintaxis", "Tipos", "Funciones"] }',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 7
  // =========================================================================
  {
    id: 'm12-l7-scope-y-errores',
    order: 7,
    title: 'Ámbito (scope) y errores comunes en español',
    shortSummary:
      'Domina qué variables son locales vs globales y aprende a leer sin miedo `SyntaxError`, `TypeError` e `IndexError`.',
    durationMin: 13,
    content: {
      analogy: {
        title: 'El ámbito (scope) funciona como habitaciones con puertas cerradas',
        everydayStory:
          'Una variable creada fuera de cualquier función vive en el **pasillo principal** (ámbito global) y todos pueden verla. Pero una variable creada dentro de una función vive dentro de una **habitación privada** (ámbito local): solo existe mientras la función corre y desaparece al salir. Si desde afuera intentas leer una nota pegada dentro de esa habitación, el programa te dice que no existe (`NameError` / `ReferenceError`).',
        takeaway:
          'Los mensajes de error no son un castigo: te dicen el tipo de problema (`SyntaxError`, `TypeError`, `IndexError`) y el número exacto de línea para arreglarlo rápido.',
        diagramType: 'scope_rooms',
        diagramCaption:
          'Explora qué variables son visibles desde el pasillo global y cuáles viven únicamente dentro de la función.',
      },
      pseudocode: {
        intro:
          'Alterna si intentas leer la variable local `bono` desde fuera de la función para ver en el Inspector de Memoria cuándo existe y cuándo no.',
        controls: [
          {
            key: 'tasaGlobal',
            label: 'Tasa global (pasillo)',
            type: 'number',
            min: 5,
            max: 25,
            step: 5,
            unit: '%',
            defaultValue: 10,
          },
          {
            key: 'leerLocalFuera',
            label: 'Intentar leer variable local afuera',
            type: 'boolean',
            defaultValue: false,
          },
        ],
        evaluate: (values) => {
          const tasa = Number(values.tasaGlobal ?? 10);
          const errorScope = Boolean(values.leerLocalFuera ?? false);
          const bono = tasa * 2;

          return {
            lines: [
              { num: 1, text: `tasaGlobal = ${tasa}   // Ámbito GLOBAL`, active: true },
              { num: 2, text: `FUNCION calcularBono()`, active: true },
              { num: 3, text: `    bonoLocal = tasaGlobal * 2  // Ámbito LOCAL (${bono})`, active: true },
              { num: 4, text: `    DEVOLVER bonoLocal`, active: true },
              { num: 5, text: `resultado = calcularBono()`, active: true },
              {
                num: 6,
                text: errorScope
                  ? `MOSTRAR bonoLocal   // ¡ERROR! No existe fuera de la función`
                  : `MOSTRAR resultado   // Seguro: recibido por return`,
                active: true,
              },
            ],
            memory: [
              { name: 'tasaGlobal', type: 'Global (visible)', value: `${tasa}%` },
              {
                name: 'bonoLocal',
                type: 'Local a calcularBono()',
                value: errorScope ? 'INACCESIBLE afuera' : `${bono} (destruida al salir)`,
              },
              { name: 'resultado', type: 'Global (visible)', value: `${bono}`, note: 'Devuelto por return' },
            ],
            output: errorScope
              ? 'Error de ámbito: `bonoLocal` solo existe dentro de `calcularBono()`'
              : `Resultado seguro en ámbito global: ${bono}`,
            branchSummary: errorScope
              ? 'Intentaste leer una variable local desde fuera de su función: la solución es recibirla con `return`.'
              : 'La función usó `bonoLocal` internamente y entregó su valor de forma limpia mediante `return`.',
          };
        },
      },
      realCode: {
        intro:
          'Compara el ámbito local vs global y activa "Probar error común" para ver cómo interpretar un error real en español.',
        pseudocodeLines: [
          'tasaGlobal = 10',
          'FUNCION calcularBono()',
          '    bonoLocal = tasaGlobal * 2',
          '    DEVOLVER bonoLocal',
          'resultado = calcularBono()',
          'MOSTRAR resultado',
        ],
        snippets: {
          python: [
            'tasa_global = 10',
            'def calcular_bono():',
            '    bono_local = tasa_global * 2',
            '    return bono_local',
            '',
            'resultado = calcular_bono()',
            'print(resultado)  # 20 (bono_local no existe aquí)',
          ],
          javascript: [
            'const tasaGlobal = 10;',
            'function calcularBono() {',
            '  const bonoLocal = tasaGlobal * 2;',
            '  return bonoLocal;',
            '}',
            'const resultado = calcularBono();',
            'console.log(resultado); // 20',
          ],
          java: [
            'static int tasaGlobal = 10;',
            'static int calcularBono() {',
            '    int bonoLocal = tasaGlobal * 2;',
            '    return bonoLocal;',
            '}',
          ],
          csharp: [
            'int tasaGlobal = 10;',
            'int CalcularBono() {',
            '    int bonoLocal = tasaGlobal * 2;',
            '    return bonoLocal;',
            '}',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const tasa = Number(values.tasaGlobal ?? 10);
          const forceScopeErr = Boolean(values.leerLocalFuera ?? false);
          if (simulateError || forceScopeErr) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? "NameError: name 'bono_local' is not defined (línea 7)"
                  : 'ReferenceError: bonoLocal is not defined (línea 7)',
              spanishErrorTitle: 'Variable fuera de ámbito (NameError / ReferenceError)',
              spanishErrorDetail:
                'Declaraste `bonoLocal` dentro de `calcularBono()`, así que muere cuando la función termina. Afuera solo existe `resultado`, donde guardaste lo que devolvió `return`.',
              spanishErrorFix:
                'Imprime `resultado` en vez de `bonoLocal`, o pasa el dato hacia afuera con `return`.',
            };
          }
          return {
            ok: true,
            consoleOutput: `> ${tasa * 2}\n> Guía rápida de errores: SyntaxError (escritura) · TypeError (tipo incompatible) · IndexError (posición fuera de lista)`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): ¿Qué tipo de error ocurre en Python cuando intentas leer `lista[10]` en una lista de 3 elementos? (escribe `IndexError` o `TypeError`).',
          codeBefore: '# lista = [1, 2, 3]\n# print(lista[10])  -> lanza: ',
          blankPlaceholder: '??????????',
          codeAfter: '',
          acceptedAnswers: ['IndexError', 'indexerror'],
          explanationSuccess:
            '¡Exacto! `IndexError` siempre indica que el índice pedido se salió de los límites de la lista.',
          explanationHint: 'Comienza con "Index" porque el problema es el índice.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): `mensaje` fue creado dentro de la función, pero el programa intenta leerlo afuera. Haz clic en la línea que falla.',
          lines: [
            { num: 1, text: 'def crear_saludo():' },
            { num: 2, text: '    mensaje = "Hola"' },
            { num: 3, text: '    return mensaje' },
            { num: 4, text: 'crear_saludo()' },
            { num: 5, text: 'print(mensaje)', isBug: true },
          ],
          bugLine: 5,
          fixOptions: [
            {
              id: 'capture',
              label: 'Guardar el retorno en `texto = crear_saludo()` e imprimir `texto`',
              isCorrect: true,
              feedback:
                '¡Correcto! Aunque la función devolvió `mensaje`, necesitas capturarlo en una variable del ámbito externo.',
            },
            {
              id: 'del-return',
              label: 'Borrar la línea `return mensaje`',
              isCorrect: false,
              feedback:
                'Borrar `return` impide aún más sacar el valor fuera de la función.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Crea una función `obtener_clave()` (o `obtenerClave()`) con una variable local `clave = "KORA"` y devuélvela correctamente en `resultado`.',
          starterByLang: {
            python: '# Define obtener_clave() y guarda su retorno en resultado:\n',
            javascript: '// Define obtenerClave() y guarda su retorno en resultado:\n',
            java: '// Define obtenerClave() y guarda su retorno en resultado:\n',
            csharp: '// Define ObtenerClave() y guarda su retorno en resultado:\n',
          },
          hints: [
            'Dentro de la función define `clave = "KORA"` y escribe `return clave`.',
            'Fuera de la función escribe `resultado = obtener_clave()` (o `obtenerClave()`).',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Define la variable local `clave` con `"KORA"`', ok: c.includes('clave') && c.includes('kora') },
              { label: 'Devuelve la variable con `return`', ok: c.includes('return') },
              { label: 'Captura el valor en `resultado` afuera', ok: c.includes('resultado') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Ámbito local y captura de retorno impecables!'
                : 'Revisa los puntos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'Minimiza variables globales modificables',
          body: 'Cuando diez funciones modifican la misma variable global, encontrar quién la rompió se vuelve una pesadilla. Pasa datos como parámetros y devuelve resultados con `return`.',
          example: '// Mejor: total = aplicarDescuento(total, 10)  (sin tocar globales ocultas)',
        },
      },
    },
  },

  // =========================================================================
  // LECCIÓN 8
  // =========================================================================
  {
    id: 'm12-l8-miniproyecto-presupuesto',
    order: 8,
    title: 'Mini-proyecto guiado: Calculadora de presupuesto',
    shortSummary:
      'Integra variables, tipos, funciones con `return`, listas y diccionarios en una calculadora de gastos reales.',
    durationMin: 16,
    content: {
      analogy: {
        title: 'Un programa real es simplemente piezas pequeñas bien conectadas',
        everydayStory:
          'Para llevar un presupuesto mensual no necesitas magia: guardas tu ingreso en una variable (`presupuesto`), cada gasto como un diccionario (`{ concepto, monto }`), todos los gastos juntos dentro de una lista (`gastos`) y una función `resumenPresupuesto(presupuesto, gastos)` que recorre la lista, acumula el total y te devuelve cuánto saldo te queda libre.',
        takeaway:
          'Has juntado los cinco pilares de la programación estructurada: variables, condicionales, ciclos, funciones y colecciones (listas + diccionarios).',
        diagramType: 'budget_project',
        diagramCaption:
          'Ajusta tu presupuesto mensual o agrega un gasto extra para ver cómo la función recalcula el saldo al instante.',
      },
      pseudocode: {
        intro:
          'Prueba distintos presupuestos y añade un gasto imprevisto para seguir cómo la función recorre la lista de diccionarios y devuelve el saldo.',
        controls: [
          {
            key: 'presupuesto',
            label: 'Presupuesto mensual',
            type: 'number',
            min: 200,
            max: 1000,
            step: 50,
            unit: '$',
            defaultValue: 500,
          },
          {
            key: 'gastoExtra',
            label: 'Agregar gasto extra ($120)',
            type: 'boolean',
            defaultValue: false,
          },
        ],
        evaluate: (values) => {
          const presupuesto = Number(values.presupuesto ?? 500);
          const extra = Boolean(values.gastoExtra ?? false);
          const gastos = [
            { concepto: 'Comida', monto: 210 },
            { concepto: 'Transporte', monto: 85 },
            { concepto: 'Internet', monto: 45 },
            ...(extra ? [{ concepto: 'Reparación', monto: 120 }] : []),
          ];
          const gastado = gastos.reduce((acc, g) => acc + g.monto, 0);
          const saldo = presupuesto - gastado;
          const enVerde = saldo >= 0;

          return {
            lines: [
              { num: 1, text: `presupuesto = ${presupuesto}`, active: true },
              { num: 2, text: `gastos = [{Comida:210}, {Transporte:85}, {Internet:45}${extra ? ', {Reparación:120}' : ''}]`, active: true },
              { num: 3, text: `FUNCION calcularSaldo(limite, listaGastos)`, active: true },
              { num: 4, text: `    totalGastado = 0`, active: true },
              { num: 5, text: `    PARA CADA item EN listaGastos -> totalGastado += item["monto"]`, active: true },
              { num: 6, text: `    DEVOLVER limite - totalGastado`, active: true },
              { num: 7, text: `saldo = calcularSaldo(presupuesto, gastos)  // ${saldo}`, active: true },
            ],
            memory: [
              { name: 'presupuesto', type: 'Número', value: `$${presupuesto}` },
              { name: 'gastos', type: `Lista (${gastos.length} fichas)`, value: `$${gastado} total` },
              { name: 'saldo', type: 'Número (return)', value: `$${saldo}`, note: enVerde ? 'Dentro del límite' : 'Déficit' },
              { name: 'estado', type: 'Texto', value: enVerde ? '"Saludable"' : '"Excedido"' },
            ],
            output: enVerde
              ? `Saldo libre: $${saldo} (Gastado $${gastado} de $${presupuesto})`
              : `Presupuesto excedido por $${Math.abs(saldo)} (Gastado $${gastado} de $${presupuesto})`,
            branchSummary: `La función sumó ${gastos.length} diccionarios ($${gastado}) y devolvió un saldo de $${saldo}.`,
          };
        },
      },
      realCode: {
        intro:
          'Este es un programa completo y limpio que podrías ejecutar hoy mismo en tu equipo en Python o JavaScript.',
        pseudocodeLines: [
          'gastos = [{concepto:"Comida", monto:210}, {concepto:"Internet", monto:45}]',
          'FUNCION calcularSaldo(presupuesto, gastos)',
          '    total = 0',
          '    PARA CADA g EN gastos: total += g["monto"]',
          '    DEVOLVER presupuesto - total',
        ],
        snippets: {
          python: [
            'gastos = [',
            '    {"concepto": "Comida", "monto": 210},',
            '    {"concepto": "Transporte", "monto": 85},',
            '    {"concepto": "Internet", "monto": 45},',
            ']',
            'def calcular_saldo(presupuesto, lista_gastos):',
            '    total = sum(g["monto"] for g in lista_gastos)',
            '    return presupuesto - total',
            '',
            'print(f"Saldo libre: ${calcular_saldo(500, gastos)}")',
          ],
          javascript: [
            'const gastos = [',
            '  { concepto: "Comida", monto: 210 },',
            '  { concepto: "Transporte", monto: 85 },',
            '  { concepto: "Internet", monto: 45 },',
            '];',
            'function calcularSaldo(presupuesto, listaGastos) {',
            '  let total = 0;',
            '  for (const g of listaGastos) total += g.monto;',
            '  return presupuesto - total;',
            '}',
            'console.log(`Saldo libre: $${calcularSaldo(500, gastos)}`);',
          ],
          java: [
            'record Gasto(String concepto, int monto) {}',
            'static int calcularSaldo(int presupuesto, List<Gasto> gastos) {',
            '    int total = 0;',
            '    for (Gasto g : gastos) total += g.monto();',
            '    return presupuesto - total;',
            '}',
          ],
          csharp: [
            'record Gasto(string Concepto, int Monto);',
            'int CalcularSaldo(int presupuesto, List<Gasto> gastos) =>',
            '    presupuesto - gastos.Sum(g => g.Monto);',
          ],
        },
        runSimulation: (lang, values, simulateError) => {
          const presupuesto = Number(values.presupuesto ?? 500);
          const extra = Boolean(values.gastoExtra ?? false);
          const gastado = 210 + 85 + 45 + (extra ? 120 : 0);
          const saldo = presupuesto - gastado;
          if (simulateError) {
            return {
              ok: false,
              consoleOutput:
                lang === 'python'
                  ? 'TypeError: unsupported operand type(s) for +=: "int" and "str" (monto llegó como "85")'
                  : 'Saldo corrupto: total devolvió "02108545" porque un monto era texto',
              spanishErrorTitle: 'Un gasto de la lista traía el monto como texto',
              spanishErrorDetail:
                'Si uno de los diccionarios tiene `"monto": "85"` con comillas, al acumular en el bucle fallará la suma (Python) o concatenará texto (JS).',
              spanishErrorFix:
                lang === 'python'
                  ? 'Asegura conversión explícita con `float(g["monto"])`.'
                  : 'Asegura conversión explícita con `Number(g.monto)`.',
            };
          }
          return {
            ok: true,
            consoleOutput: `> Gastado: $${gastado} | Presupuesto: $${presupuesto}\n> Saldo libre: $${saldo} (${saldo >= 0 ? 'OK' : 'EXCEDIDO'})`,
          };
        },
      },
      challenge: {
        level1: {
          prompt:
            'Nivel 1 (Completar): Completa la expresión que lee el valor numérico `"monto"` de cada gasto `g` en Python.',
          codeBefore: 'total = 0\nfor g in gastos:\n    total += g[',
          blankPlaceholder: '???????',
          codeAfter: ']',
          acceptedAnswers: ['"monto"', "'monto'"],
          explanationSuccess:
            '¡Correcto! Cada elemento `g` de la lista es un diccionario y accedes a su valor con `g["monto"]`.',
          explanationHint: 'Escribe `"monto"` con comillas.',
        },
        level2: {
          prompt:
            'Nivel 2 (Encontrar el bug): La calculadora devuelve un número negativo cuando debería quedar saldo a favor porque restó al revés. Haz clic en la línea errónea.',
          lines: [
            { num: 1, text: 'def calcular_saldo(presupuesto, gastos):' },
            { num: 2, text: '    total = 0' },
            { num: 3, text: '    for g in gastos:' },
            { num: 4, text: '        total += g["monto"]' },
            { num: 5, text: '    return total - presupuesto', isBug: true },
          ],
          bugLine: 5,
          fixOptions: [
            {
              id: 'flip-sub',
              label: 'Cambiar a `return presupuesto - total`',
              isCorrect: true,
              feedback:
                '¡Exacto! El saldo restante es tu presupuesto menos lo gastado, no al revés.',
            },
            {
              id: 'add',
              label: 'Cambiar a `return total + presupuesto`',
              isCorrect: false,
              feedback: 'Sumar el gasto al presupuesto inflaría el saldo disponible.',
            },
          ],
        },
        level3: {
          prompt:
            'Nivel 3 (Desde cero): Completa la función `total_gastos(lista)` (o `totalGastos(lista)`) para que recorra una lista de diccionarios/objetos con clave `monto` y devuelva la suma con `return`.',
          starterByLang: {
            python: 'def total_gastos(lista):\n    # Acumula cada item["monto"] y devuelve total:\n    ',
            javascript: 'function totalGastos(lista) {\n  // Acumula cada item.monto y devuelve total:\n  \n}',
            java: 'static int totalGastos(List<Map<String, Integer>> lista) {\n    // Acumula monto y devuelve total:\n}',
            csharp: 'int TotalGastos(List<Dictionary<string, int>> lista) {\n    // Acumula monto y devuelve total:\n}',
          },
          hints: [
            'Inicializa `total = 0` antes del ciclo `for`.',
            'Recorre `lista`, suma `monto` al acumulador y cierra con `return total`.',
          ],
          validate: (code) => {
            const c = code.toLowerCase();
            const checks = [
              { label: 'Inicializa un acumulador en `0`', ok: c.includes('= 0') || c.includes('=0') || c.includes('sum(') || c.includes('.reduce(') },
              { label: 'Recorre la lista o usa suma directa (`for`, `sum`, `reduce`)', ok: /\bfor(each)?\b/.test(c) || c.includes('sum(') || c.includes('.reduce(') },
              { label: 'Lee la clave `monto`', ok: c.includes('monto') },
              { label: 'Devuelve el resultado con `return`', ok: c.includes('return') },
            ];
            return {
              passed: checks.every((x) => x.ok),
              checks,
              message: checks.every((x) => x.ok)
                ? '¡Mini-proyecto completado! Has terminado las 8 lecciones de 1.2 Fundamentos de Programación.'
                : 'Revisa los pasos pendientes abajo.',
            };
          },
        },
        proTip: {
          title: 'El siguiente paso natural: persistir tus gastos en SQL',
          body: 'Cuando apagas este programa, la lista `gastos` en memoria RAM se borra. En el módulo **1.3 Fundamentos de Bases de Datos (SQL básico)** aprenderás a guardar cada gasto en una tabla permanente que sobrevive a reinicios.',
          example: 'INSERT INTO gastos (concepto, monto) VALUES ("Comida", 210);',
        },
      },
    },
  },
];
