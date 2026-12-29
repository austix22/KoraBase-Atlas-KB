import { LessonCommonMistakeBlock, PredictionGateSpec } from '../types/atlas';

export interface Stage1PrimmOverride {
  predictionGate: PredictionGateSpec;
  commonMistake: LessonCommonMistakeBlock;
}

/**
 * Bespoke predictionGate + commonMistake blocks for all 22 Stage 1 lessons
 * that did not define explicit overrides inline (m11-l2 and m13-l6 already have inline blocks).
 * Result: 24/24 Stage 1 lessons have topic-specific PRIMM blocks (zero generic fallback).
 */
export const STAGE1_PRIMM_OVERRIDES: Record<string, Stage1PrimmOverride> = {
  // === 1.1 (l1, l3..l8) ===
  'm11-l1-algoritmo-eps': {
    predictionGate: {
      question: 'En este algoritmo de cobro de café, ¿qué ocurre si pones `total = subtotal + propina` ANTES de calcular `subtotal = precio * cantidad`?',
      codeLanguage: 'Pseudocódigo',
      codeLines: [
        'LEER precio = 4',
        'LEER cantidad = 3',
        'total = subtotal + propina   // <-- movido arriba',
        'subtotal = precio * cantidad',
        'propina = subtotal * 0.10',
      ],
      options: [
        { id: 'a', label: 'Falla (NameError / ReferenceError) porque el programa ejecuta de arriba hacia abajo y `subtotal` aún no existe', isCorrect: true },
        { id: 'b', label: 'Calcula 13.20 igual porque la computadora ordena las ecuaciones sola', isCorrect: false, whyTrap: 'Un programa secuencial ejecuta instrucción por instrucción en orden estricto, no resuelve sistemas algebraicos.' },
        { id: 'c', label: 'Devuelve 0 sin ningún error', isCorrect: false, whyTrap: 'Leer una variable antes de declararla detiene el programa con error.' },
      ],
      stepByStepTrace: [
        '1. Línea 1–2: guarda `precio = 4` y `cantidad = 3`.',
        '2. Línea 3: intenta leer `subtotal` y `propina` que aún no existen → falla.',
      ],
      explanation: 'En el modelo Entrada → Proceso → Salida el orden de pasos es estricto: cada variable debe calcularse antes de usarse.',
    },
    commonMistake: {
      title: 'Usar una variable en el cálculo antes de leer su entrada o inicializarla',
      language: 'Python',
      brokenCode: 'total = subtotal * 1.10\nsubtotal = precio * cantidad',
      symptomOutput: 'NameError: name \'subtotal\' is not defined',
      fixedCode: 'subtotal = precio * cantidad\ntotal = subtotal * 1.10',
      whyItHappens: 'La CPU ejecuta línea por línea en secuencia; no mira hacia abajo para adivinar fórmulas.',
    },
  },

  'm11-l3-operadores-logicos': {
    predictionGate: {
      question: 'Con `tiene_cuenta = True`, `correo_ok = False` y `bloqueado = False`, ¿qué imprime este código?',
      codeLanguage: 'Python',
      codeLines: [
        'tiene_cuenta = True',
        'correo_ok = False',
        'bloqueado = False',
        'acceso = tiene_cuenta and correo_ok and not bloqueado',
        'print(acceso)',
      ],
      options: [
        { id: 'a', label: 'False', isCorrect: true },
        { id: 'b', label: 'True', isCorrect: false, whyTrap: 'Aunque `tiene_cuenta` y `not bloqueado` son True, `and` exige que TODAS las condiciones sean True.' },
        { id: 'c', label: 'Error de sintaxis por usar `not`', isCorrect: false, whyTrap: '`not` es el operador lógico estándar de negación en Python.' },
      ],
      stepByStepTrace: [
        '1. `tiene_cuenta` es `True`.',
        '2. `correo_ok` es `False` → `True and False` da `False` en cortocircuito.',
        '3. Resultado final: `False`.',
      ],
      explanation: 'El operador `and` exige que todas las subcondiciones sean verdaderas; basta un solo `False` para negar el acceso.',
    },
    commonMistake: {
      title: 'Usar `or` en lugar de `and` en reglas de seguridad',
      language: 'Python',
      brokenCode: 'acceso = tiene_cuenta or not bloqueado  # Permite entrar si está bloqueado pero tiene cuenta',
      symptomOutput: 'acceso -> True (¡un usuario bloqueado logró entrar!)',
      fixedCode: 'acceso = tiene_cuenta and correo_ok and not bloqueado',
      whyItHappens: 'Con `or` basta que una sola condición sea verdadera. Las reglas de acceso restrictivas requieren `and` y paréntesis claros.',
    },
  },

  'm11-l4-condicionales-si-sino': {
    predictionGate: {
      question: 'Si `monto = 50` y `es_vip = False`, ¿qué costo de envío devuelve esta función?',
      codeLanguage: 'Python',
      codeLines: [
        'def costo_envio(monto, es_vip):',
        '    if monto >= 50 or es_vip:',
        '        return 0',
        '    return 6',
        'print(costo_envio(50, False))',
      ],
      options: [
        { id: 'a', label: '0', isCorrect: true },
        { id: 'b', label: '6', isCorrect: false, whyTrap: 'La condición usa `>=` (mayor o igual), por lo que 50 exactos sí cumple envío gratis.' },
        { id: 'c', label: '50', isCorrect: false, whyTrap: 'La función devuelve el costo de envío (`0` o `6`), no el monto del pedido.' },
      ],
      stepByStepTrace: [
        '1. Evalúa `50 >= 50` → `True`.',
        '2. Por cortocircuito del `or`, entra al bloque del `if`.',
        '3. Ejecuta `return 0` y termina la función.',
      ],
      explanation: 'Con `>= 50`, el valor límite exacto (`50`) activa el envío gratuito.',
    },
    commonMistake: {
      title: 'Confundir `>` con `>=` en valores límite (off-by-one)',
      language: 'Python',
      brokenCode: 'if monto > 50:\n    return 0  # Cobra $6 a quien compró exactamente $50',
      symptomOutput: 'costo_envio(50, False) -> 6 (esperado: 0)',
      fixedCode: 'if monto >= 50:\n    return 0',
      whyItHappens: 'Olvidar el signo `=` deja fuera el valor exacto de la frontera. Prueba siempre 49, 50 y 51.',
    },
  },

  'm11-l5-condicionales-multiples': {
    predictionGate: {
      question: 'Si `nivel = 5`, ¿qué imprime este bloque mal ordenado?',
      codeLanguage: 'Python',
      codeLines: [
        'nivel = 5',
        'if nivel >= 2:',
        '    print("media")',
        'elif nivel >= 4:',
        '    print("critica")',
      ],
      options: [
        { id: 'a', label: '"media" (la rama critica nunca se ejecuta)', isCorrect: true },
        { id: 'b', label: '"critica"', isCorrect: false, whyTrap: 'Como `5 >= 2` es cierto primero, el `elif` nunca llega a evaluarse.' },
        { id: 'c', label: 'Imprime "media" y luego "critica"', isCorrect: false, whyTrap: 'En `if / elif` solo se ejecuta la primera rama verdadera.' },
      ],
      stepByStepTrace: [
        '1. Evalúa `5 >= 2` → `True`.',
        '2. Imprime `"media"` y salta todo el `elif`.',
        '3. El caso `>= 4` quedó inalcanzable por el mal orden.',
      ],
      explanation: 'En cadenas `if / elif`, siempre debes evaluar primero el rango más restrictivo (`>= 4`) antes del más amplio (`>= 2`).',
    },
    commonMistake: {
      title: 'Ordenar rangos de menor a mayor dejando ramas inalcanzables',
      language: 'Python',
      brokenCode: 'if nivel >= 2:\n    return "media"\nelif nivel >= 4:\n    return "critica"',
      symptomOutput: 'clasificar(5) -> "media" (alerta P1 ignorada)',
      fixedCode: 'if nivel >= 4:\n    return "critica"\nelif nivel >= 2:\n    return "media"\nelse:\n    return "baja"',
      whyItHappens: 'El intérprete toma la primera rama verdadera de arriba hacia abajo; pon siempre los umbrales más altos primero.',
    },
  },

  'm11-l6-ciclos-mientras': {
    predictionGate: {
      question: '¿Cuántas veces se ejecuta el cuerpo de este `while` antes de terminar?',
      codeLanguage: 'Python',
      codeLines: [
        'ahorro = 0',
        'meses = 0',
        'while ahorro < 250:',
        '    ahorro += 100',
        '    meses += 1',
        'print(meses, ahorro)',
      ],
      options: [
        { id: 'a', label: '3 veces (imprime 3 y 300)', isCorrect: true },
        { id: 'b', label: '2 veces (imprime 2 y 200)', isCorrect: false, whyTrap: 'Al llegar a 200, `200 < 250` sigue siendo True, así que da una tercera vuelta.' },
        { id: 'c', label: 'Bucle infinito', isCorrect: false, whyTrap: '`ahorro` crece +100 en cada vuelta hasta superar 250.' },
      ],
      stepByStepTrace: [
        'Vuelta 1: ahorro=100, meses=1 (100 < 250 True)',
        'Vuelta 2: ahorro=200, meses=2 (200 < 250 True)',
        'Vuelta 3: ahorro=300, meses=3 (300 < 250 False → termina)',
      ],
      explanation: 'El ciclo continúa mientras `ahorro < 250`; al tercer mes alcanza 300 y se detiene.',
    },
    commonMistake: {
      title: 'Bucle infinito por no validar `ahorro_mensual <= 0`',
      language: 'Python',
      brokenCode: 'while ahorro < meta:\n    ahorro += ahorro_mensual  # Si ahorro_mensual == 0, nunca termina',
      symptomOutput: 'Timeout: el navegador/servidor se congela al 100% de CPU',
      fixedCode: 'if meta <= 0 or ahorro_mensual <= 0:\n    return 0\nwhile ahorro < meta:\n    ahorro += ahorro_mensual',
      whyItHappens: 'Si la variable de control no avanza hacia la condición de salida, el `while` se repite infinitamente.',
    },
  },

  'm11-l7-ciclos-para-acumuladores': {
    predictionGate: {
      question: '¿Qué imprime este `for` si `total = 0` se puso por error DENTRO del ciclo?',
      codeLanguage: 'Python',
      codeLines: [
        'ventas = [100, 50, 25]',
        'for v in ventas:',
        '    total = 0',
        '    total += v',
        'print(total)',
      ],
      options: [
        { id: 'a', label: '25 (se reinició a 0 en cada vuelta)', isCorrect: true },
        { id: 'b', label: '175', isCorrect: false, whyTrap: 'Para obtener 175, `total = 0` debe declararse ANTES del `for`.' },
        { id: 'c', label: '0', isCorrect: false, whyTrap: 'En la última vuelta hizo `total = 0` y luego `total += 25`.' },
      ],
      stepByStepTrace: [
        'Vuelta 1: total=0 → total=100',
        'Vuelta 2: total=0 → total=50',
        'Vuelta 3: total=0 → total=25 (imprime 25)',
      ],
      explanation: 'Todo acumulador debe inicializarse UNA sola vez antes del ciclo; dentro del ciclo se borra en cada iteración.',
    },
    commonMistake: {
      title: 'Reiniciar el acumulador dentro del bucle `for`',
      language: 'Python',
      brokenCode: 'for venta in ventas:\n    total = 0\n    total += venta',
      symptomOutput: 'sumar_ventas([100, 50, 25]) -> 25 (perdió 100 y 50)',
      fixedCode: 'total = 0\nfor venta in ventas:\n    if venta > 0:\n        total += venta',
      whyItHappens: 'Cada iteración sobrescribía `total` con `0`. Inicializa el acumulador fuera del `for`.',
    },
  },

  'm11-l8-funciones-prueba-escritorio': {
    predictionGate: {
      question: 'En una prueba de escritorio con `notas = []`, ¿qué ocurre en la línea 2?',
      codeLanguage: 'Python',
      codeLines: [
        'def promedio(notas):',
        '    return sum(notas) / len(notas)',
        'print(promedio([]))',
      ],
      options: [
        { id: 'a', label: 'Lanza ZeroDivisionError porque len([]) es 0', isCorrect: true },
        { id: 'b', label: 'Devuelve 0 automáticamente', isCorrect: false, whyTrap: 'Python no devuelve 0 al dividir `0 / 0`; lanza `ZeroDivisionError`.' },
        { id: 'c', label: 'Devuelve None', isCorrect: false, whyTrap: 'La excepción detiene la función antes de retornar.' },
      ],
      stepByStepTrace: [
        '1. `sum([])` evalúa a `0`.',
        '2. `len([])` evalúa a `0`.',
        '3. `0 / 0` dispara `ZeroDivisionError`.',
      ],
      explanation: 'Probar con listas vacías en tu prueba de escritorio descubre divisiones por cero antes de ir a producción.',
    },
    commonMistake: {
      title: 'Dividir entre `len(lista)` sin comprobar si la lista está vacía',
      language: 'Python',
      brokenCode: 'def promedio(notas):\n    return sum(notas) / len(notas)',
      symptomOutput: 'ZeroDivisionError: division by zero',
      fixedCode: 'def promedio(notas):\n    if not notas:\n        return 0\n    return round(sum(notas) / len(notas), 2)',
      whyItHappens: 'El caso feliz con 3 notas oculta el fallo de lista vacía; añade siempre una guardia temprana `if not notas: return 0`.',
    },
  },

  // === 1.2 (l1..l8) ===
  'm12-l1-pseudocodigo-a-codigo': {
    predictionGate: {
      question: '¿Qué imprime este código en Python al llamar `nombre.strip()` sin reasignar?',
      codeLanguage: 'Python',
      codeLines: [
        'nombre = "  Ana  "',
        'nombre.strip()',
        'print(f"[{nombre}]")',
      ],
      options: [
        { id: 'a', label: '[  Ana  ] (con los espacios intactos)', isCorrect: true },
        { id: 'b', label: '[Ana]', isCorrect: false, whyTrap: 'Los strings son inmutables: `.strip()` devuelve una copia nueva que aquí se descartó.' },
        { id: 'c', label: 'Error de tipo', isCorrect: false, whyTrap: 'El código es válido, solo no guardó el valor devuelto por `.strip()`.' },
      ],
      stepByStepTrace: [
        '1. `nombre` apunta a `"  Ana  "`.',
        '2. `nombre.strip()` crea `"Ana"` y lo descarta al no asignarlo.',
        '3. `print` imprime la variable original sin cambios.',
      ],
      explanation: 'En Python y JS los textos son inmutables; debes guardar el resultado: `nombre = nombre.strip()`.',
    },
    commonMistake: {
      title: 'Llamar `.strip()` / `.trim()` sin guardar el texto devuelto',
      language: 'Python',
      brokenCode: 'nombre.strip()\nreturn f"Hola, {nombre}!"',
      symptomOutput: '"Hola,   Ana  !" (los espacios siguen ahí)',
      fixedCode: 'limpio = nombre.strip()\nreturn f"Hola, {limpio or \'visitante\'}!"',
      whyItHappens: 'Los métodos de string nunca modifican el texto original en su lugar; devuelven un nuevo string.',
    },
  },

  'm12-l2-tipos-y-casting': {
    predictionGate: {
      question: 'En JavaScript, ¿qué devuelve `"4" + 2` frente a `Number("4") + 2`?',
      codeLanguage: 'JavaScript',
      codeLines: [
        'const a = "4" + 2;',
        'const b = Number("4") + 2;',
        'console.log(a, b);',
      ],
      options: [
        { id: 'a', label: '"42" y 6', isCorrect: true },
        { id: 'b', label: '6 y 6', isCorrect: false, whyTrap: 'Con el operador `+`, si un lado es string, JS concatena texto en vez de sumar.' },
        { id: 'c', label: 'NaN y 6', isCorrect: false, whyTrap: '`"4" + 2` no produce `NaN`, produce la cadena `"42"`.' },
      ],
      stepByStepTrace: [
        '1. `"4" + 2` convierte `2` a `"2"` y concatena → `"42"`.',
        '2. `Number("4")` produce `4` numérico → `4 + 2 = 6`.',
      ],
      explanation: 'Convierte explícitamente todo texto de formulario a número antes de operar.',
    },
    commonMistake: {
      title: 'No validar `NaN` o `ValueError` al convertir entradas de usuario',
      language: 'Python',
      brokenCode: 'def parsear_cantidad(texto):\n    return int(texto)  # Crashea con "" o "abc"',
      symptomOutput: 'ValueError: invalid literal for int() with base 10: ""',
      fixedCode: 'def parsear_cantidad(texto):\n    try:\n        n = int(texto)\n        return n if n >= 1 else 1\n    except (ValueError, TypeError):\n        return 1',
      whyItHappens: 'Las entradas de usuario siempre pueden llegar vacías o corruptas; envuelve el casting y aplica un fallback seguro.',
    },
  },

  'm12-l3-funciones-recetas': {
    predictionGate: {
      question: 'Si defines `def convertir(c):` pero nunca la llamas, ¿qué aparece en consola?',
      codeLanguage: 'Python',
      codeLines: [
        'def convertir(c):',
        '    print((c * 9 / 5) + 32)',
        'print("Listo")',
      ],
      options: [
        { id: 'a', label: 'Solo imprime "Listo" (la función nunca fue invocada)', isCorrect: true },
        { id: 'b', label: 'Imprime 32 y luego "Listo"', isCorrect: false, whyTrap: '`def` solo registra la receta en memoria; no la ejecuta hasta llamarla con `convertir(0)`.' },
        { id: 'c', label: 'SyntaxError', isCorrect: false, whyTrap: 'Definir una función sin llamarla es sintácticamente válido.' },
      ],
      stepByStepTrace: [
        '1. `def convertir(c):` guarda la función en memoria sin ejecutar su cuerpo.',
        '2. Ejecuta `print("Listo")`.',
      ],
      explanation: 'Definir una función crea la herramienta; invocarla con `convertir(100)` es lo que la pone en marcha.',
    },
    commonMistake: {
      title: 'Olvidar los paréntesis al invocar una función',
      language: 'Python',
      brokenCode: 'resultado = convertir  # Guarda la referencia a la función, no su resultado',
      symptomOutput: '<function convertir at 0x...>',
      fixedCode: 'resultado = convertir(100)',
      whyItHappens: 'Sin paréntesis `()` obtienes el objeto función en sí mismo en lugar de ejecutarla.',
    },
  },

  'm12-l4-parametros-y-return': {
    predictionGate: {
      question: '¿Qué valor recibe `total` cuando la función usa `print()` en lugar de `return`?',
      codeLanguage: 'Python',
      codeLines: [
        'def descuento(precio):',
        '    print(precio * 0.8)',
        'total = descuento(100)',
        'print("Total:", total)',
      ],
      options: [
        { id: 'a', label: 'Imprime 80.0 y luego "Total: None"', isCorrect: true },
        { id: 'b', label: 'Imprime "Total: 80.0"', isCorrect: false, whyTrap: 'Sin `return`, Python devuelve implícitamente `None`.' },
        { id: 'c', label: 'Imprime "Total: 100"', isCorrect: false, whyTrap: 'La función nunca retornó `precio`.' },
      ],
      stepByStepTrace: [
        '1. `descuento(100)` imprime `80.0` en consola.',
        '2. Al no tener `return`, devuelve `None` a `total`.',
        '3. La última línea imprime `Total: None`.',
      ],
      explanation: '`print` muestra texto en pantalla; `return` entrega el valor al código que llamó la función.',
    },
    commonMistake: {
      title: 'Usar `print()` en vez de `return` en funciones de negocio',
      language: 'Python',
      brokenCode: 'def aplicar_descuento(precio, pct):\n    print(precio * (1 - pct / 100))',
      symptomOutput: 'Esperado 80, obtuvo None',
      fixedCode: 'def aplicar_descuento(precio, pct):\n    if pct < 0 or pct > 100:\n        return precio\n    return precio * (1 - pct / 100)',
      whyItHappens: 'Ver el número en consola hace creer que la función devolvió el dato, pero quien la llama recibe `None`.',
    },
  },

  'm12-l5-listas-arreglos': {
    predictionGate: {
      question: 'Con `frutas = ["uva", "pera", "kiwi"]`, ¿qué ocurre al evaluar `frutas[3]`?',
      codeLanguage: 'Python',
      codeLines: [
        'frutas = ["uva", "pera", "kiwi"]',
        'print(frutas[0])',
        'print(frutas[3])',
      ],
      options: [
        { id: 'a', label: 'Imprime "uva" y luego lanza IndexError', isCorrect: true },
        { id: 'b', label: 'Imprime "uva" y "kiwi"', isCorrect: false, whyTrap: 'Los índices empiezan en 0: "kiwi" está en la posición `2`, no `3`.' },
        { id: 'c', label: 'Imprime "pera" y "kiwi"', isCorrect: false, whyTrap: '`frutas[0]` es el primer elemento ("uva").' },
      ],
      stepByStepTrace: [
        '1. `frutas[0]` es `"uva"`.',
        '2. Índices válidos: `0, 1, 2`.',
        '3. `frutas[3]` excede el rango → `IndexError`.',
      ],
      explanation: 'En una lista de N elementos, el último índice válido siempre es `N - 1` (o `-1` en Python).',
    },
    commonMistake: {
      title: 'Iterar una lista que puede llegar como `None` sin validarla',
      language: 'Python',
      brokenCode: 'def filtrar_en_stock(productos):\n    return [p["nombre"] for p in productos if p["stock"] > 0]',
      symptomOutput: 'TypeError: "NoneType" object is not iterable',
      fixedCode: 'def filtrar_en_stock(productos):\n    if not productos:\n        return []\n    return [p["nombre"] for p in productos if p["stock"] > 0]',
      whyItHappens: 'Las APIs y consultas pueden devolver `None` o `null`; protege siempre con `if not productos: return []`.',
    },
  },

  'm12-l6-diccionarios-objetos': {
    predictionGate: {
      question: '¿Qué pasa al ejecutar `conteo["pagado"] += 1` sobre un diccionario vacío `{}`?',
      codeLanguage: 'Python',
      codeLines: [
        'conteo = {}',
        'conteo["pagado"] += 1',
        'print(conteo)',
      ],
      options: [
        { id: 'a', label: 'Lanza KeyError porque la clave "pagado" aún no existe', isCorrect: true },
        { id: 'b', label: 'Imprime {"pagado": 1}', isCorrect: false, whyTrap: '`+= 1` primero intenta leer `conteo["pagado"]`, y al no existir falla con `KeyError`.' },
        { id: 'c', label: 'Imprime {}', isCorrect: false, whyTrap: 'El error interrumpe la ejecución antes del `print`.' },
      ],
      stepByStepTrace: [
        '1. `conteo` está vacío `{}`.',
        '2. `conteo["pagado"] += 1` intenta leer `conteo["pagado"]`.',
        '3. Lanza `KeyError: "pagado"`.',
      ],
      explanation: 'Usa `conteo[estado] = conteo.get(estado, 0) + 1` para inicializar automáticamente en `0` si la clave no existe.',
    },
    commonMistake: {
      title: 'Sumar a una clave inexistente en un diccionario de frecuencias',
      language: 'Python',
      brokenCode: 'for estado in pedidos:\n    conteo[estado] += 1',
      symptomOutput: 'KeyError: "pagado"',
      fixedCode: 'for estado in pedidos:\n    conteo[estado] = conteo.get(estado, 0) + 1',
      whyItHappens: '`.get(clave, 0)` devuelve `0` cuando la clave aparece por primera vez y evita `KeyError`.',
    },
  },

  'm12-l7-scope-y-errores': {
    predictionGate: {
      question: '¿Qué ocurre al imprimir `impuesto` fuera de la función donde fue creada?',
      codeLanguage: 'Python',
      codeLines: [
        'def calcular(subtotal):',
        '    impuesto = subtotal * 0.16',
        '    return subtotal + impuesto',
        'calcular(100)',
        'print(impuesto)',
      ],
      options: [
        { id: 'a', label: 'Lanza NameError porque `impuesto` es local a `calcular`', isCorrect: true },
        { id: 'b', label: 'Imprime 16.0', isCorrect: false, whyTrap: '`impuesto` solo existe dentro de `calcular` y se destruye al terminar la llamada.' },
        { id: 'c', label: 'Imprime 116.0', isCorrect: false, whyTrap: 'El valor devuelto `116.0` no se guardó en ninguna variable.' },
      ],
      stepByStepTrace: [
        '1. `calcular(100)` crea `impuesto = 16.0` en su scope local.',
        '2. Al retornar, el scope local desaparece.',
        '3. `print(impuesto)` fuera de la función lanza `NameError`.',
      ],
      explanation: 'Las variables locales viven solo dentro de su función; para usar un resultado afuera, devuélvelo con `return` y guárdalo en una variable.',
    },
    commonMistake: {
      title: 'No distinguir `bool` de `int` al validar números en Python',
      language: 'Python',
      brokenCode: 'if not isinstance(a, (int, float)): return None  # En Python isinstance(True, int) es True!',
      symptomOutput: 'dividir_seguro(True, 2) -> 0.5 (¡aceptó un booleano!)',
      fixedCode: 'if isinstance(a, bool) or isinstance(b, bool) or not isinstance(a, (int, float)) or not isinstance(b, (int, float)) or b == 0:\n    return None',
      whyItHappens: 'En Python `bool` hereda de `int`; descarta siempre `isinstance(x, bool)` antes de aceptar un número.',
    },
  },

  'm12-l8-miniproyecto-presupuesto': {
    predictionGate: {
      question: 'Con `ingreso = 400` y `gastos = [300, 250]`, ¿qué valores devuelve `resumen_presupuesto`?',
      codeLanguage: 'Python',
      codeLines: [
        'ingreso = 400',
        'gastos = [300, 250]',
        'total_gastos = sum(gastos)',
        'saldo = ingreso - total_gastos',
        'en_deficit = saldo < 0',
      ],
      options: [
        { id: 'a', label: 'total_gastos=550, saldo=-150, en_deficit=True', isCorrect: true },
        { id: 'b', label: 'total_gastos=550, saldo=150, en_deficit=False', isCorrect: false, whyTrap: '`400 - 550` es `-150`, por lo que `saldo < 0` es `True`.' },
        { id: 'c', label: 'total_gastos=400, saldo=0, en_deficit=False', isCorrect: false, whyTrap: 'La suma de gastos es `300 + 250 = 550`.' },
      ],
      stepByStepTrace: [
        '1. `total_gastos = 550`.',
        '2. `saldo = 400 - 550 = -150`.',
        '3. `en_deficit = (-150 < 0)` → `True`.',
      ],
      explanation: 'Separar el cálculo en variables claras y devolver un diccionario estructurado hace la función fácil de probar y reutilizar.',
    },
    commonMistake: {
      title: 'Devolver un string formateado en vez de un diccionario de datos',
      language: 'Python',
      brokenCode: 'return f"Gastos: {total_gastos}, Saldo: {saldo}"',
      symptomOutput: 'Imposible leer `res["en_deficit"]` o graficar el saldo en el frontend',
      fixedCode: 'return {"total_gastos": total_gastos, "saldo": saldo, "en_deficit": saldo < 0}',
      whyItHappens: 'Mezclar lógica con formato de texto ata la función a la consola; devuelve siempre estructuras de datos limpias.',
    },
  },

  // === 1.3 SQL (l1..l5, l7..l8; l6 ya tiene inline) ===
  'm13-l1-por-que-bd-no-excel': {
    predictionGate: {
      question: 'Si `productos` tiene Teclado (stock 8), Mouse (stock 0) y Monitor (stock 3), ¿cuántas filas devuelve esta consulta?',
      codeLanguage: 'SQL',
      codeLines: [
        'SELECT nombre, precio',
        'FROM productos',
        'WHERE stock > 0',
        'ORDER BY id ASC;',
      ],
      options: [
        { id: 'a', label: '2 filas (Teclado y Monitor)', isCorrect: true },
        { id: 'b', label: '3 filas (incluye Mouse con stock 0)', isCorrect: false, whyTrap: '`stock > 0` excluye estrictamente los productos con stock igual a 0.' },
        { id: 'c', label: '0 filas', isCorrect: false, whyTrap: 'Teclado (8) y Monitor (3) cumplen `stock > 0`.' },
      ],
      stepByStepTrace: [
        '1. `FROM productos` lee las 3 filas.',
        '2. `WHERE stock > 0` descarta Mouse (`0 > 0` es falso).',
        '3. Devuelve Teclado y Monitor ordenados por `id`.',
      ],
      explanation: 'SQL filtra los datos directamente en el motor y devuelve solo las columnas y filas que cumplen tu criterio.',
    },
    commonMistake: {
      title: 'Usar `SELECT *` sin `WHERE` en tablas grandes de producción',
      language: 'SQL',
      brokenCode: 'SELECT * FROM productos;  -- Trae millones de filas y columnas innecesarias',
      symptomOutput: 'Alto consumo de red y RAM en el servidor API',
      fixedCode: 'SELECT nombre, precio FROM productos WHERE stock > 0 ORDER BY id ASC LIMIT 50;',
      whyItHappens: 'Traer toda la tabla para filtrar luego en Python/JS desperdicia memoria y ancho de banda.',
    },
  },

  'm13-l2-tablas-filas-columnas-tipos': {
    predictionGate: {
      question: '¿Qué ocurre si intentas insertar `(3, NULL, 22)` en esta tabla?',
      codeLanguage: 'SQL',
      codeLines: [
        'CREATE TABLE estudiantes (',
        '  id INTEGER PRIMARY KEY,',
        '  nombre TEXT NOT NULL,',
        '  edad INTEGER NOT NULL',
        ');',
        'INSERT INTO estudiantes VALUES (3, NULL, 22);',
      ],
      options: [
        { id: 'a', label: 'SQLite rechaza el INSERT por violar la restricción NOT NULL', isCorrect: true },
        { id: 'b', label: 'Lo inserta guardando el texto "NULL"', isCorrect: false, whyTrap: '`NULL` sin comillas es ausencia de valor, y `NOT NULL` lo prohíbe.' },
        { id: 'c', label: 'Reemplaza automáticamente NULL por "Anónimo"', isCorrect: false, whyTrap: 'Sin una cláusula `DEFAULT`, SQL rechaza el registro.' },
      ],
      stepByStepTrace: [
        '1. La columna `nombre` exige `NOT NULL`.',
        '2. El `INSERT` envía `NULL` en la segunda posición.',
        '3. El motor aborta la inserción protegiendo la integridad de la tabla.',
      ],
      explanation: 'Las restricciones del esquema (`NOT NULL`, `PRIMARY KEY`) protegen tus datos incluso si el frontend tiene un bug.',
    },
    commonMistake: {
      title: 'Guardar fechas como texto libre ("5 mayo") en lugar de ISO 8601',
      language: 'SQL',
      brokenCode: "INSERT INTO ventas (fecha) VALUES ('5/2/2026'), ('12/1/2026');",
      symptomOutput: "ORDER BY fecha ordena '12/1/2026' antes que '5/2/2026' por orden alfabético",
      fixedCode: "INSERT INTO ventas (fecha) VALUES ('2026-02-05'), ('2026-01-12');",
      whyItHappens: 'El formato ISO `YYYY-MM-DD` garantiza que el orden alfabético coincida exactamente con el orden cronológico.',
    },
  },

  'm13-l3-llaves-primarias-foraneas': {
    predictionGate: {
      question: 'Si solo existe el cliente `id = 1` y activas `PRAGMA foreign_keys = ON;`, ¿qué pasa con este `INSERT`?',
      codeLanguage: 'SQL',
      codeLines: [
        'PRAGMA foreign_keys = ON;',
        'INSERT INTO pedidos (id, cliente_id, total)',
        'VALUES (10, 999, 50.0);',
      ],
      options: [
        { id: 'a', label: 'Falla con FOREIGN KEY constraint failed porque no existe cliente 999', isCorrect: true },
        { id: 'b', label: 'Crea automáticamente al cliente 999 y guarda el pedido', isCorrect: false, whyTrap: 'SQL nunca inventa registros padre; rechaza el pedido huérfano.' },
        { id: 'c', label: 'Guarda el pedido con cliente_id = 1', isCorrect: false, whyTrap: 'El motor no cambia tus datos en silencio; aborta con error.' },
      ],
      stepByStepTrace: [
        '1. Verifica si `999` existe en `clientes(id)`.',
        '2. No existe → rechaza el `INSERT` protegiendo integridad referencial.',
      ],
      explanation: 'Las llaves foráneas impiden crear registros huérfanos apuntando a IDs inexistentes.',
    },
    commonMistake: {
      title: 'Omitir `FOREIGN KEY` confiando solo en el código del backend',
      language: 'SQL',
      brokenCode: 'CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER, total REAL);',
      symptomOutput: 'Pedidos huérfanos sin dueño tras scripts manuales o bugs de concurrencia',
      fixedCode: 'CREATE TABLE pedidos (\n  id INTEGER PRIMARY KEY,\n  cliente_id INTEGER NOT NULL,\n  total REAL NOT NULL,\n  FOREIGN KEY (cliente_id) REFERENCES clientes(id)\n);',
      whyItHappens: 'La integridad referencial debe vivir en la base de datos para proteger contra cualquier script o servicio.',
    },
  },

  'm13-l4-select-from-where': {
    predictionGate: {
      question: 'Si una fila tiene `email = NULL`, ¿qué devuelve `SELECT nombre FROM usuarios WHERE email = NULL;`?',
      codeLanguage: 'SQL',
      codeLines: [
        'SELECT nombre',
        'FROM usuarios',
        'WHERE email = NULL;',
      ],
      options: [
        { id: 'a', label: '0 filas (en SQL `= NULL` nunca es verdadero)', isCorrect: true },
        { id: 'b', label: 'Todas las filas cuyo email esté vacío', isCorrect: false, whyTrap: 'Para buscar nulos en SQL debes usar `IS NULL`, nunca `= NULL`.' },
        { id: 'c', label: 'Todas las filas de la tabla', isCorrect: false, whyTrap: 'La condición evalúa a UNKNOWN y descarta todas las filas.' },
      ],
      stepByStepTrace: [
        '1. En lógica de 3 valores SQL, `NULL = NULL` evalúa a `UNKNOWN` (no `TRUE`).',
        '2. `WHERE` solo conserva filas donde la condición es `TRUE`.',
        '3. Devuelve 0 filas.',
      ],
      explanation: 'Usa siempre `IS NULL` o `IS NOT NULL` al filtrar valores nulos en SQL.',
    },
    commonMistake: {
      title: 'Comparar nulos con `= NULL` o `!= NULL`',
      language: 'SQL',
      brokenCode: "SELECT nombre FROM usuarios WHERE pais = 'MX' AND email != NULL;",
      symptomOutput: '0 filas devueltas (aunque sí había usuarios con correo en MX)',
      fixedCode: "SELECT nombre FROM usuarios WHERE pais = 'MX' AND email IS NOT NULL;",
      whyItHappens: 'Cualquier comparación con `=` o `!=` frente a `NULL` produce `UNKNOWN` y filtra toda la tabla.',
    },
  },

  'm13-l5-order-limit-distinct': {
    predictionGate: {
      question: '¿Qué devuelve `SELECT titulo FROM cursos ORDER BY rating DESC LIMIT 1;` sobre ratings 4.9, 4.5 y 4.8?',
      codeLanguage: 'SQL',
      codeLines: [
        'SELECT titulo, rating',
        'FROM cursos',
        'ORDER BY rating DESC',
        'LIMIT 1;',
      ],
      options: [
        { id: 'a', label: 'Solo el curso de rating 4.9', isCorrect: true },
        { id: 'b', label: 'Solo el curso de rating 4.5 (el más bajo)', isCorrect: false, whyTrap: '`DESC` ordena de mayor a menor; el más bajo saldría con `ASC`.' },
        { id: 'c', label: 'Error porque falta WHERE', isCorrect: false, whyTrap: '`WHERE` es opcional cuando quieres ordenar toda la tabla.' },
      ],
      stepByStepTrace: [
        '1. Ordena las filas de mayor a menor rating: 4.9, 4.8, 4.5.',
        '2. `LIMIT 1` recorta y devuelve únicamente la primera fila (`4.9`).',
      ],
      explanation: '`ORDER BY ... DESC` seguido de `LIMIT N` es el patrón estándar para rankings Top-N.',
    },
    commonMistake: {
      title: 'Escribir `LIMIT` antes de `ORDER BY` o usar `LIMIT` sin `ORDER BY`',
      language: 'SQL',
      brokenCode: 'SELECT titulo, rating FROM cursos LIMIT 2 ORDER BY rating DESC;',
      symptomOutput: 'SyntaxError: near "ORDER": syntax error',
      fixedCode: 'SELECT titulo, rating FROM cursos ORDER BY rating DESC LIMIT 2;',
      whyItHappens: '`LIMIT` siempre va al final de la consulta, después de `ORDER BY`.',
    },
  },

  'm13-l7-count-sum-avg-group-by': {
    predictionGate: {
      question: '¿Por qué falla esta consulta al filtrar la suma de ventas por categoría?',
      codeLanguage: 'SQL',
      codeLines: [
        'SELECT categoria, SUM(monto) AS total',
        'FROM ventas',
        'WHERE SUM(monto) > 100',
        'GROUP BY categoria;',
      ],
      options: [
        { id: 'a', label: 'Lanza error: `WHERE` no puede usar funciones agregadas como `SUM()`; debe ir en `HAVING`', isCorrect: true },
        { id: 'b', label: 'Devuelve todas las categorías con suma > 100', isCorrect: false, whyTrap: '`WHERE` corre ANTES de `GROUP BY`, cuando `SUM(monto)` todavía no existe.' },
        { id: 'c', label: 'Devuelve 0 filas sin error', isCorrect: false, whyTrap: 'SQLite y PostgreSQL rechazan agregaciones en `WHERE` con error explícito.' },
      ],
      stepByStepTrace: [
        '1. `WHERE` intenta evaluar `SUM(monto)` antes de agrupar filas.',
        '2. El motor detiene la consulta con `misuse of aggregate: SUM()`.',
      ],
      explanation: '`WHERE` filtra filas antes de agrupar; `HAVING` filtra grupos después de calcular `SUM`/`COUNT`/`AVG`.',
    },
    commonMistake: {
      title: 'Filtrar resultados de `SUM()` o `COUNT()` dentro de `WHERE`',
      language: 'SQL',
      brokenCode: 'SELECT categoria, SUM(monto) FROM ventas WHERE SUM(monto) > 100 GROUP BY categoria;',
      symptomOutput: 'SQL error: misuse of aggregate: SUM()',
      fixedCode: 'SELECT categoria, SUM(monto) AS total\nFROM ventas\nGROUP BY categoria\nHAVING SUM(monto) > 100;',
      whyItHappens: 'Confundir el orden de ejecución (`WHERE → GROUP BY → HAVING`); pon siempre las condiciones sobre totales en `HAVING`.',
    },
  },

  'm13-l8-inner-left-join': {
    predictionGate: {
      question: 'Si hay 3 clientes (Ana, Bruno, Celia) y solo Ana y Celia tienen pedidos, ¿cuántas filas devuelve un `INNER JOIN` frente a un `LEFT JOIN`?',
      codeLanguage: 'SQL',
      codeLines: [
        'SELECT c.nombre, p.total',
        'FROM clientes c',
        'INNER JOIN pedidos p ON c.id = p.cliente_id;',
      ],
      options: [
        { id: 'a', label: 'INNER JOIN devuelve 2 filas (sin Bruno); LEFT JOIN devolvería 3 (Bruno con total NULL)', isCorrect: true },
        { id: 'b', label: 'Ambos devuelven exactamente 3 filas', isCorrect: false, whyTrap: '`INNER JOIN` descarta filas sin coincidencia en ambas tablas (Bruno queda fuera).' },
        { id: 'c', label: 'INNER JOIN devuelve 6 filas (3 × 2)', isCorrect: false, whyTrap: 'Eso solo pasaría si olvidaras la cláusula `ON` (producto cartesiano).' },
      ],
      stepByStepTrace: [
        '1. Ana (id 1) coincide con su pedido → entra.',
        '2. Bruno (id 2) no tiene pedidos → descartado por `INNER JOIN`.',
        '3. Celia (id 3) coincide con su pedido → entra (total: 2 filas).',
      ],
      explanation: 'Usa `INNER JOIN` cuando solo quieres registros con pareja en ambas tablas, y `LEFT JOIN` cuando quieres conservar todos los de la izquierda aunque no tengan pareja.',
    },
    commonMistake: {
      title: 'Olvidar la cláusula `ON` en un `JOIN` (producto cartesiano)',
      language: 'SQL',
      brokenCode: 'SELECT c.nombre, p.total FROM clientes c JOIN pedidos p;',
      symptomOutput: 'Combina cada cliente con TODOS los pedidos de otros clientes (datos falsos multiplicados)',
      fixedCode: 'SELECT c.nombre, p.total\nFROM clientes c\nINNER JOIN pedidos p ON c.id = p.cliente_id;',
      whyItHappens: 'Sin `ON`, SQL cruza todas las filas de la tabla A contra todas las de la tabla B.',
    },
  },
};
