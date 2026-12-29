import { LessonDeepGuide } from './deepGuidesTypes';

/**
 * 24 unique, hand-crafted deep guides covering 100% of Stage 1:
 * - Module 1.1 Lógica y Pseudocódigo (8/8)
 * - Module 1.2 Fundamentos de Programación (8/8)
 * - Module 1.3 Bases de Datos SQL básico (8/8)
 */
export const DEEP_GUIDES_STAGE_1: Record<string, LessonDeepGuide> = {
  // =========================================================================
  // MÓDULO 1.1 · LÓGICA Y PSEUDOCÓDIGO (8/8)
  // =========================================================================
  'm11-l1-algoritmo-eps': {
    lessonId: 'm11-l1-algoritmo-eps',
    moduleCode: '1.1',
    plainLanguage:
      'Un algoritmo es como una receta paso a paso que cualquier persona puede seguir sin adivinar nada: recibe ingredientes (Entrada), los transforma en orden (Proceso) y entrega un plato listo (Salida). Antes de escribir código, pensar en Entrada → Proceso → Salida te evita enredarte.',
    underTheHood:
      'La computadora ejecuta exactamente una instrucción tras otra siguiendo el orden de las líneas, sin sentido común ni intuición. Primero guarda los datos de entrada en memoria RAM, luego la CPU aplica operaciones aritméticas o lógicas sobre esos valores y finalmente escribe el resultado en pantalla, disco o red. Si cambias el orden de dos pasos dependientes, la CPU calcula sobre un valor desactualizado o inexistente.',
    productionCase:
      'En una tienda online, al calcular un pedido (`precio = $4`, `cantidad = 3`, propina 10%), el orden importa: primero validas que `precio > 0` y `cantidad > 0`, luego multiplicas `subtotal = 12` y al final sumas 10% (`$13.20`). Si recibes `cantidad = -2` sin validar la entrada, terminarías "regalando" saldo a favor.',
    whyItBreaks:
      'El error típico de principiante es empezar a escribir código sin definir primero qué datos entran, qué debe salir y qué pasa con valores borde como `0` o negativos. Regla práctica: anota en 3 líneas Entrada, Proceso y Salida (y 1 caso borde) antes de abrir el editor.',
  },

  'm11-l2-variables-tipos': {
    lessonId: 'm11-l2-variables-tipos',
    moduleCode: '1.1',
    plainLanguage:
      'Una variable es como una caja etiquetada donde guardas un dato para usarlo o cambiarlo después, y el tipo de dato es la forma de esa caja: no es lo mismo guardar el número `10` (para sumar) que el texto `"10"` (una palabra con dos caracteres).',
    underTheHood:
      'Cuando declaras `precio = 25`, el programa reserva un espacio en memoria RAM y asocia el nombre `precio` a ese valor binario. El tipo (`int`, `float`, `str`, `bool`) le dice a la CPU cuánta memoria ocupar y qué operaciones son válidas: sumar dos enteros suma sus cantidades, mientras que el operador `+` sobre dos textos los pega uno detrás del otro (`"10" + "5" -> "105"`).',
    productionCase:
      'En un formulario web, TODO lo que escribe el usuario llega como texto (`"10"` y `"5"`). Si tu carrito hace `total = cantidad1 + cantidad2` sin convertir a número, en JavaScript cobrarás `"105"` unidades en vez de `15` y en Python el servidor crasheará con `TypeError`.',
    whyItBreaks:
      'Los principiantes suelen confiar en que un campo "numérico" ya viene como número y nombran variables `x`, `a`, `d1`. Regla práctica: usa nombres descriptivos (`precio_unitario`) y verifica o convierte explícitamente los tipos en la frontera donde entran datos externos.',
  },

  'm11-l3-operadores-logicos': {
    lessonId: 'm11-l3-operadores-logicos',
    moduleCode: '1.1',
    plainLanguage:
      'Los operadores lógicos (`AND`, `OR`, `NOT`) funcionan como filtros de seguridad en la entrada de un concierto: `AND` exige cumplir TODAS las reglas a la vez (boleto Y ser mayor de edad), `OR` permite entrar si cumples AL MENOS UNA (VIP O invitado) y `NOT` invierte el resultado (NO estar bloqueado).',
    underTheHood:
      'Cada comparación (`edad >= 18`) produce un booleano (`True` o `False`). Los lenguajes evalúan `AND` antes que `OR` (precedencia) y aplican evaluación en cortocircuito: en `A and B`, si `A` es falso ni siquiera evalúa `B`; en `A or B`, si `A` es verdadero tampoco evalúa `B`. Eso permite escribir guardias seguras como `usuario is not None and usuario.activo`.',
    productionCase:
      'En un sistema de autenticación, la regla `tiene_cuenta and correo_verificado and not esta_bloqueado` decide en microsegundos si se emite una sesión. Si usas `or` por error en lugar de `and`, cualquier usuario bloqueado con correo verificado lograría entrar al sistema.',
    whyItBreaks:
      'Mezclar `AND` y `OR` sin paréntesis produce bugs silenciosos porque `AND` se evalúa primero. Regla práctica: siempre agrupa condiciones compuestas con paréntesis explícitos `(es_vip or monto >= 50) and not bloqueado` y prueba la tabla de verdad con los 2 casos más peligrosos.',
  },

  'm11-l4-condicionales-si-sino': {
    lessonId: 'm11-l4-condicionales-si-sino',
    moduleCode: '1.1',
    plainLanguage:
      'Un condicional `if / else` es como una bifurcación en una carretera con una señal clara: si la condición es verdadera tomas el camino A, y si es falsa tomas el camino B; nunca recorres ambos a la vez.',
    underTheHood:
      'Al llegar al `if`, la CPU evalúa la expresión booleana y realiza un salto condicional en el contador de instrucciones: o entra al bloque indentado/entre llaves del `if`, o salta directamente al bloque `else`. Cuando usas retorno temprano (`if monto <= 0: return 0`), cortas la función en cuanto detectas un caso inválido evitando anidar 4 niveles de `if`.',
    productionCase:
      'En logística de e-commerce, el envío cuesta `$0` si `monto >= 50` o `es_vip`, y `$6` en otro caso. El punto crítico es el límite exacto (`$50`): escribir `monto > 50` en vez de `monto >= 50` cobra `$6` injustamente a todo cliente que compra exactamente `$50`.',
    whyItBreaks:
      'Los dos fallos más frecuentes son confundir `>` con `>=` (error por uno o *off-by-one*) y escribir `=` (asignación) en lugar de `==` (comparación). Regla práctica: prueba siempre el valor exacto de la frontera (`49`, `50`, `51`) y usa guardias tempranas para casos inválidos.',
  },

  'm11-l5-condicionales-multiples': {
    lessonId: 'm11-l5-condicionales-multiples',
    moduleCode: '1.1',
    plainLanguage:
      'Una cadena `if / elif / else` (o `switch`) es como un clasificador de paquetes por peso en una oficina postal: el paquete pasa por la primera ranura donde cabe y ya no se vuelve a revisar en las siguientes.',
    underTheHood:
      'El intérprete evalúa las condiciones estrictamente de arriba hacia abajo y ejecuta ÚNICAMENTE la primera rama que resulte verdadera, saltándose todas las demás. Si pones una condición amplia arriba (como `nivel >= 1`) y una específica abajo (`nivel >= 4`), la de abajo queda inalcanzable (*dead code*) porque `5 >= 1` ya fue cierto.',
    productionCase:
      'En una mesa de soporte técnico, clasificar tickets en `"critica"` (`>= 4`), `"media"` (`2..3`) y `"baja"` (`<= 1`) dispara alertas distintas (llamada 24/7 vs correo). Si inviertes el orden poniendo `>= 2` primero, una caída crítica nivel 5 queda etiquetada como `"media"` y nadie atiende la emergencia.',
    whyItBreaks:
      'Usar múltiples `if` independientes en vez de `if / elif / else` hace que varias ramas se sobrescriban entre sí, y olvidar el `else` final deja valores inesperados sin respuesta. Regla práctica: ordena rangos de mayor a menor (o menor a mayor) de forma excluyente y cierra siempre con un `else` por defecto.',
  },

  'm11-l6-ciclos-mientras': {
    lessonId: 'm11-l6-ciclos-mientras',
    moduleCode: '1.1',
    plainLanguage:
      'Un ciclo `while` es como llenar una cubeta vaso por vaso "mientras todavía no llegue a la marca": no sabes de antemano cuántos vasos serán, pero sabes exactamente cuándo detenerte.',
    underTheHood:
      'En cada vuelta, la CPU evalúa la condición del `while` ANTES de entrar al cuerpo. Si es verdadera, ejecuta el bloque y vuelve arriba a re-evaluar; si la variable de la condición nunca avanza hacia volverla falsa, el proceso queda atrapado en un bucle infinito consumiendo 100% de CPU hasta que el navegador o el sistema operativo lo mata.',
    productionCase:
      'Calcular cuántos meses tarda un usuario en ahorrar `$300` aportando `$100/mes` usa un `while ahorrado < meta`. Si un usuario ingresa `ahorro_mensual = 0` y no lo validas antes del `while`, el servidor se congela en un bucle infinito tumbando el endpoint.',
    whyItBreaks:
      'Olvidar actualizar la variable de control dentro del `while` o no proteger entradas `<= 0` son las dos causas del 95% de los bucles infinitos. Regla práctica: verifica siempre 3 cosas antes de correr un `while`: (1) estado inicial, (2) condición de parada y (3) progreso garantizado hacia esa parada en cada vuelta.',
  },

  'm11-l7-ciclos-para-acumuladores': {
    lessonId: 'm11-l7-ciclos-para-acumuladores',
    moduleCode: '1.1',
    plainLanguage:
      'Un ciclo `for` con acumulador es como pasar una cesta por una fila de productos en el supermercado: empiezas con la cesta vacía (`total = 0`) y, por cada producto que pasa, sumas su precio a lo que ya llevabas.',
    underTheHood:
      'El acumulador se inicializa UNA SOLA VEZ antes del bucle (en `0` para sumas, `1` para multiplicaciones, `[]` para listas). En cada iteración, el `for` toma el siguiente elemento y actualiza la misma posición de memoria (`total = total + venta`). Si la lista viene vacía, el cuerpo del `for` se ejecuta 0 veces y el acumulador devuelve limpiamente su valor inicial `0`.',
    productionCase:
      'En el cierre diario de caja de un POS, recorres `[100, -20, 50]` donde los números negativos son reembolsos ya descontados. Un `for` con `if venta > 0: total += venta` calcula las ventas brutas exactas (`150`) sin fallar si un día hubo `[]` ventas.',
    whyItBreaks:
      'El error clásico es poner `total = 0` DENTRO del `for`, reiniciando la suma en cada vuelta y devolviendo solo el último elemento. Regla práctica: inicializa todo acumulador o contador ANTES del bucle y haz `return` DESPUÉS de que el bucle termine.',
  },

  'm11-l8-funciones-prueba-escritorio': {
    lessonId: 'm11-l8-funciones-prueba-escritorio',
    moduleCode: '1.1',
    plainLanguage:
      'Hacer una prueba de escritorio es simular ser la computadora con lápiz y papel: anotas una tabla con cada variable y actualizas sus valores línea por línea para ver qué ocurre realmente, en lugar de adivinar en tu cabeza.',
    underTheHood:
      'Cuando una función corre, el programa crea un marco en la pila de llamadas (*call stack*) con sus parámetros y variables locales. Al seguir manualmente línea por línea qué valor tiene cada variable en cada iteración, detectas errores lógicos (como dividir entre `len(notas)` cuando la lista está vacía) que el compilador no puede atrapar porque la sintaxis es válida.',
    productionCase:
      'Al calcular el promedio de calificaciones de un curso recién abierto (`notas = []`), la fórmula `suma / len(notas)` provoca `ZeroDivisionError` en Python o `NaN` en JavaScript. Una prueba de escritorio con `[]` y `[80, 90]` revela el fallo en 20 segundos antes de subir código.',
    whyItBreaks:
      'Muchos principiantes solo prueban mentalmente con un caso ideal y pasan horas cambiando líneas al azar cuando algo falla. Regla práctica: cuando una función devuelva algo inesperado, traza 3–5 líneas en una tabla de variables con una entrada pequeña; el bug salta a la vista al instante.',
  },

  // =========================================================================
  // MÓDULO 1.2 · FUNDAMENTOS DE PROGRAMACIÓN (8/8)
  // =========================================================================
  'm12-l1-pseudocodigo-a-codigo': {
    lessonId: 'm12-l1-pseudocodigo-a-codigo',
    moduleCode: '1.2',
    plainLanguage:
      'Pasar de pseudocódigo a un lenguaje real es como traducir una misma receta de español a inglés o japonés: los pasos lógicos son idénticos, solo cambian las palabras reservadas y la puntuación (`:` e indentación en Python vs `{}` en JavaScript).',
    underTheHood:
      'El compilador o intérprete traduce tu texto fuente a instrucciones ejecutables tras verificar la sintaxis estricta (paréntesis cerrados, comillas emparejadas, bloques bien delimitados). Las cadenas de texto son inmutables en Python y JavaScript: métodos como `.strip()` o `.trim()` no modifican el texto original, sino que devuelven una copia limpia nueva.',
    productionCase:
      'Al registrar el nombre de un usuario (`"  Ana  "`), si no aplicas `.strip()` / `.trim()` y validas si quedó vacío (`"   "`), tu correo de bienvenida dirá `"Hola,   !"` y las búsquedas por nombre exacto fallarán.',
    whyItBreaks:
      'Un error común es llamar `nombre.strip()` sin guardar el resultado en una variable (`nombre = nombre.strip()`), pensando que modificó el texto original. Regla práctica: recuerda que los métodos de texto devuelven un nuevo string; asigna siempre el resultado.',
  },

  'm12-l2-tipos-y-casting': {
    lessonId: 'm12-l2-tipos-y-casting',
    moduleCode: '1.2',
    plainLanguage:
      'El *casting* (conversión de tipos) es como cambiar monedas en una casa de cambio antes de pagar: transformas explícitamente un texto `"4"` al entero `4` para poder hacer matemáticas reales sin sorpresas.',
    underTheHood:
      'En Python, `int("abc")` lanza inmediatamente `ValueError`, por lo que debes protegerlo con `try/except`. En JavaScript, `parseInt("abc", 10)` no lanza error sino que devuelve `NaN` (*Not a Number*), y cualquier operación con `NaN` contamina todo el cálculo produciendo más `NaN` (además `NaN === NaN` es `false`, por eso existe `Number.isNaN()`).',
    productionCase:
      'En un carrito de compras, el selector de cantidad envía `"4"`, `""` o un usuario manipula el valor a `"-3"`. Convertir a entero y aplicar un fallback seguro (`>= 1`, si no `1`) evita pedidos de `-3` artículos o errores 500 en el servidor.',
    whyItBreaks:
      'Confiar en la conversión implícita de JavaScript (`"5" + 1 -> "51"`, `"5" - 1 -> 4`) o no atrapar `ValueError` en Python genera fallos impredecibles. Regla práctica: haz conversiones explícitas (`int()`, `Number()`, `parseInt(x, 10)`) y valida el rango numérico justo después.',
  },

  'm12-l3-funciones-recetas': {
    lessonId: 'm12-l3-funciones-recetas',
    moduleCode: '1.2',
    plainLanguage:
      'Una función es como una licuadora o electrodoméstico dedicado: le metes ingredientes (parámetros), hace una sola tarea bien definida adentro y te devuelve el resultado listo para reusarlo en 20 lugares distintos sin copiar y pegar código.',
    underTheHood:
      'Cuando defines una función (`def` / `function`), el código interior NO se ejecuta todavía; solo queda registrado en memoria bajo ese nombre. Cada vez que la invocas (`convertir(100)`), se crea un entorno local temporal con los argumentos pasados, se ejecutan sus instrucciones y, al terminar, ese entorno temporal se limpia automáticamente.',
    productionCase:
      'Si tu app muestra temperaturas o convierte divisas en 8 pantallas y copiaste la fórmula `(c * 9/5) + 32` en cada una, cuando debas redondear a 1 decimal tendrás que editar 8 archivos (y olvidarás uno). Con una sola función pura, cambias 1 línea y actualizas toda la app.',
    whyItBreaks:
      'Escribir funciones gigantes de 150 líneas que mezclan lectura de datos, cálculos y formato hace imposible probarlas o reutilizarlas. Regla práctica: cada función debe tener un verbo claro en su nombre y hacer una sola responsabilidad verificable.',
  },

  'm12-l4-parametros-y-return': {
    lessonId: 'm12-l4-parametros-y-return',
    moduleCode: '1.2',
    plainLanguage:
      'La diferencia entre `print()` / `console.log()` y `return` es la diferencia entre gritar un precio en voz alta y entregar un billete en la mano: `print` solo muestra texto a un humano, mientras que `return` entrega el dato real al resto del programa para seguir calculando.',
    underTheHood:
      'Cuando una función llega a `return valor`, termina su ejecución en ese instante y coloca `valor` en el lugar exacto donde fue llamada. Si olvidas el `return`, Python devuelve implícitamente `None` y JavaScript devuelve `undefined`, rompiendo cualquier operación posterior (`None + 10` o `undefined * 2 -> NaN`).',
    productionCase:
      'En una función `aplicar_descuento(precio, porcentaje)`, el resultado debe alimentarse luego a `calcular_impuesto(precio_descontado)` y guardarse en la base de datos. Si solo haces `print(final)` en vez de `return final`, la factura termina guardando `NULL` o `0`.',
    whyItBreaks:
      'Ver el número correcto en la consola con `print()` engaña al principiante haciéndole creer que la función "ya funciona", pero los tests automatizados reciben `None`/`undefined`. Regla práctica: las funciones de cálculo SIEMPRE usan `return` y jamás dependen de `print()` para entregar resultados.',
  },

  'm12-l5-listas-arreglos': {
    lessonId: 'm12-l5-listas-arreglos',
    moduleCode: '1.2',
    plainLanguage:
      'Una lista (o arreglo) es como una fila numerada de casilleros del mismo pasillo: cada casillero guarda un elemento en orden y el primer casillero siempre lleva el número `0`, no el `1`.',
    underTheHood:
      'En memoria, los elementos de un arreglo se indexan por desplazamiento desde el inicio (`índice 0` = desplazamiento 0, por eso leer `lista[i]` es instantáneo O(1)). En una lista de longitud `N`, los índices válidos van de `0` hasta `N - 1`; pedir `lista[N]` produce `IndexError` en Python o `undefined` en JavaScript.',
    productionCase:
      'En un catálogo de e-commerce recibes una lista de objetos `{ nombre, stock }` y filtras los disponibles (`stock > 0`). Si la búsqueda no encuentra nada (`[]`) o la API devolvió `null`, tu función debe devolver `[]` sin crashear al intentar iterar.',
    whyItBreaks:
      'Los dos fallos clásicos son acceder a `lista[len(lista)]` (fuera de rango) y eliminar elementos de una lista mientras la estás recorriendo con un `for` (saltándose elementos). Regla práctica: para filtrar o transformar, construye una lista nueva (o usa comprensiones / `.filter().map()`) sin mutar la original.',
  },

  'm12-l6-diccionarios-objetos': {
    lessonId: 'm12-l6-diccionarios-objetos',
    moduleCode: '1.2',
    plainLanguage:
      'Un diccionario (u objeto) es como una agenda telefónica o una ficha de contactos: en lugar de buscar por número de posición (`0, 1, 2`), buscas directamente por el nombre de la etiqueta (`"pagado"`, `"email"`, `"stock"`).',
    underTheHood:
      'Internamente usa una tabla hash que convierte cada clave en una dirección de memoria casi instantánea O(1), sin importar si tiene 10 o 100,000 claves. En Python acceder a `d["inexistente"]` lanza `KeyError` (usa `d.get(clave, 0)` para fallback seguro); en JS devuelve `undefined` (usa `obj[clave] ?? 0`).',
    productionCase:
      'En un panel de operaciones necesitas contar cuántos pedidos hay en cada estado (`["pagado", "pendiente", "pagado"] -> {"pagado": 2, "pendiente": 1}`). Un diccionario de frecuencias resuelve esto en una sola pasada lineal O(n), y es exactamente la estructura de todo objeto JSON que viaja por APIs.',
    whyItBreaks:
      'Intentar incrementar una clave que todavía no existe (`conteo[estado] += 1`) produce `KeyError` en Python o `NaN` en JS (`undefined + 1`). Regla práctica: inicializa siempre con valor por defecto (`conteo[k] = conteo.get(k, 0) + 1` o `(conteo[k] || 0) + 1`).',
  },

  'm12-l7-scope-y-errores': {
    lessonId: 'm12-l7-scope-y-errores',
    moduleCode: '1.2',
    plainLanguage:
      'El *scope* (alcance) es como las habitaciones de una casa: las variables creadas dentro de una función solo viven en esa habitación y desaparecen al salir, evitando que dos funciones pisen sus datos por accidente.',
    underTheHood:
      'Cada llamada a función crea su propio espacio de nombres local en la pila (*call stack*). Depender de variables globales mutables crea efectos secundarios invisibles donde cambiar algo en una parte del sistema rompe otra lejana. Además, errores en tiempo de ejecución (como división entre cero o tipo inválido) detienen el hilo entero si no se validan o capturan con `try/except` / `try/catch`.',
    productionCase:
      'En un servicio de analítica que calcula promedios o tasas (`dividir_seguro(a, b)`), si llega `b = 0` o `a = "10"` desde un CSV sucio, una división sin guardia tumba todo el proceso batch. Validar tipo y `b == 0` devolviendo `None`/`null` mantiene el sistema estable.',
    whyItBreaks:
      'Un error común es intentar leer fuera de una función una variable creada dentro de ella (`NameError`/`ReferenceError`) o usar `except: pass` silenciando errores sin saber qué falló. Regla práctica: pasa datos por parámetros, devuelve resultados con `return` y valida casos borde antes de operar.',
  },

  'm12-l8-miniproyecto-presupuesto': {
    lessonId: 'm12-l8-miniproyecto-presupuesto',
    moduleCode: '1.2',
    plainLanguage:
      'Un mini-proyecto integrador es como armar un mueble completo usando todas las herramientas de tu caja: combinas listas (gastos), acumuladores (suma total), condicionales (¿hay déficit?) y diccionarios (resumen estructurado) en una sola pieza coherente.',
    underTheHood:
      'En software real rara vez usas un concepto aislado: las funciones pequeñas se componen pasando el `return` de una como entrada de otra y devolviendo un objeto/diccionario estructurado (`{ totalGastos, saldo, enDeficit }`) que cualquier interfaz web, CLI o test automatizado puede consumir directamente.',
    productionCase:
      'Un motor de finanzas personales recibe `ingreso = 1000` y `gastos = [300, 200]` y devuelve `{ total_gastos: 500, saldo: 500, en_deficit: false }`. Gracias a devolver una estructura limpia en vez de imprimir texto suelto, puedes graficarla en React, guardarla en SQL o alertar por correo cuando `en_deficit` sea verdadero.',
    whyItBreaks:
      'Intentar resolver todo en una sola línea enredada o devolver un string formateado (`"Saldo: 500"`) impide reutilizar los datos en pruebas u otros módulos. Regla práctica: separa el cálculo puro (que devuelve datos estructurados) de la presentación (que muestra texto al usuario).',
  },

  // =========================================================================
  // MÓDULO 1.3 · BASES DE DATOS SQL BÁSICO (8/8)
  // =========================================================================
  'm13-l1-por-que-bd-no-excel': {
    lessonId: 'm13-l1-por-que-bd-no-excel',
    moduleCode: '1.3',
    plainLanguage:
      'Una hoja de Excel compartida es como un cuaderno en la mesa donde cualquiera puede escribir "veinte" en una columna de precios o borrar una fila por error; una base de datos relacional es un archivero con bibliotecario estricto que valida reglas, atiende a miles de personas a la vez y nunca mezcla tipos.',
    underTheHood:
      'Un motor SQL (SQLite, PostgreSQL) almacena registros en páginas binarias estructuradas con esquemas rígidos, control de concurrencia (bloqueos/MVCC) y registro transaccional (WAL) para sobrevivir a cortes de luz sin corromper archivos. Cuando ejecutas un `SELECT ... WHERE`, el motor filtra los datos en el servidor y te envía solo las filas que pediste.',
    productionCase:
      'Si dos cajeros venden el último televisor en stock al mismo segundo, Excel sobrescribe el archivo y vende 2 unidades inexistentes. Una base de datos relacional coordina ambas operaciones de forma atómica y consulta en milisegundos solo los productos con `stock > 0`.',
    whyItBreaks:
      'Muchos proyectos arrancan "guardando todo en un JSON o Excel" y colapsan apenas entran 10 usuarios simultáneos o crecen a 50,000 filas. Regla práctica: usa una base de datos relacional desde el día 1 para cualquier dato que se modifique concurrentemente o deba consultarse con filtros.',
  },

  'm13-l2-tablas-filas-columnas-tipos': {
    lessonId: 'm13-l2-tablas-filas-columnas-tipos',
    moduleCode: '1.3',
    plainLanguage:
      'Una tabla es como un formulario impreso con casillas estrictas: cada columna define qué dato va ahí y de qué tipo (`INTEGER`, `TEXT`, `REAL`), y cada fila es una ficha individual (un estudiante, un producto, un pedido).',
    underTheHood:
      'Al ejecutar `CREATE TABLE`, el motor guarda la definición del esquema en su catálogo interno. Restricciones como `NOT NULL`, `UNIQUE` o `CHECK` se evalúan en cada `INSERT` y `UPDATE` a nivel del motor de base de datos, garantizando que ningún bug del frontend ni del backend pueda meter datos incompletos o inválidos.',
    productionCase:
      'Si guardas fechas como texto libre (`"5 de mayo"`, `"05/04/26"`) en lugar de formato estándar ISO `YYYY-MM-DD`, SQL no puede ordenarlas cronológicamente ni filtrar por mes. Definir tipos estrictos y `NOT NULL` desde `CREATE TABLE` evita meses de limpieza de datos sucios.',
    whyItBreaks:
      'Omitir `NOT NULL` en campos esenciales (como `nombre` o `precio`) llena la tabla de `NULL` inesperados que rompen sumas y pantallas. Regla práctica: marca `NOT NULL` por defecto en todas las columnas que siempre deben existir, y usa `TEXT` solo para texto real (nunca para dinero o cantidades).',
  },

  'm13-l3-llaves-primarias-foraneas': {
    lessonId: 'm13-l3-llaves-primarias-foraneas',
    moduleCode: '1.3',
    plainLanguage:
      'La llave primaria (`PRIMARY KEY`) es como el número de pasaporte irrepetible de cada fila, y la llave foránea (`FOREIGN KEY`) es una referencia verificada que asegura que un pedido solo pueda apuntar a un cliente que realmente existe.',
    underTheHood:
      'Al declarar `PRIMARY KEY`, el motor crea automáticamente un índice único que impide duplicados y acelera búsquedas por `id` a tiempo logarítmico O(log n). Con `FOREIGN KEY (cliente_id) REFERENCES clientes(id)` (y `PRAGMA foreign_keys = ON` en SQLite), el motor rechaza cualquier `INSERT` de un pedido con un `cliente_id` inexistente y evita registros huérfanos.',
    productionCase:
      'Sin llave foránea, si un script borra al cliente `#7` pero deja sus 15 pedidos intactos, el reporte de facturación crashea al buscar el nombre del dueño del pedido. Con `FOREIGN KEY`, la base de datos bloquea el borrado inconsistente o lo gestiona con reglas explícitas.',
    whyItBreaks:
      'Usar el nombre de la persona o su correo como llave primaria falla cuando dos personas se llaman igual o alguien cambia su correo. Regla práctica: usa una llave primaria subrogada inmutable (`id INTEGER PRIMARY KEY`) y declara siempre `FOREIGN KEY` en toda relación entre tablas.',
  },

  'm13-l4-select-from-where': {
    lessonId: 'm13-l4-select-from-where',
    moduleCode: '1.3',
    plainLanguage:
      '`SELECT`, `FROM` y `WHERE` responden tres preguntas simples: qué columnas quieres ver (`SELECT`), de qué tabla (`FROM`) y qué filas cumplen tu filtro (`WHERE`).',
    underTheHood:
      'Aunque escribes `SELECT` primero, el motor SQL ejecuta en otro orden lógico: primero abre la tabla (`FROM`), luego descarta las filas que no cumplen `WHERE` y al final proyecta solo las columnas pedidas en `SELECT`. En SQL, `NULL` significa "valor desconocido", no es igual ni diferente a nada: `email = NULL` siempre evalúa a desconocido (falso), por eso existe `IS NULL` / `IS NOT NULL`.',
    productionCase:
      'En un servicio de notificaciones por correo necesitas `SELECT nombre, pais FROM usuarios WHERE pais = \'MX\' AND email IS NOT NULL`. Pedir `SELECT *` sin `WHERE` en una tabla de 2 millones de usuarios satura la red y la memoria de tu servidor API.',
    whyItBreaks:
      'Los dos errores más frecuentes son abusar de `SELECT *` en producción y escribir `WHERE email != NULL` (que devuelve 0 filas silenciosamente). Regla práctica: nombra siempre las columnas exactas que necesitas y usa `IS NULL` / `IS NOT NULL` para nulos.',
  },

  'm13-l5-order-limit-distinct': {
    lessonId: 'm13-l5-order-limit-distinct',
    moduleCode: '1.3',
    plainLanguage:
      '`ORDER BY` acomoda las fichas de mayor a menor o alfabéticamente, `LIMIT` te entrega solo las primeras N fichas (como un Top 5) y `DISTINCT` quita los repetidos de tu resultado.',
    underTheHood:
      'El motor evalúa `ORDER BY` DESPUÉS de `WHERE` y ANTES de `LIMIT`. Si no especificas `ORDER BY`, SQL NO garantiza ningún orden fijo entre ejecuciones (puede cambiar cuando se actualizan páginas en disco). Para paginar listas grandes se combina `ORDER BY` determinista con `LIMIT` y `OFFSET` (o paginación por cursor en tablas gigantes).',
    productionCase:
      'En una tienda quieres mostrar el Top 2 de cursos mejor calificados (`ORDER BY rating DESC LIMIT 2`). Si olvidas `ORDER BY` y solo pones `LIMIT 2`, SQLite o PostgreSQL devolverán 2 cursos arbitrarios según cómo estén guardados en disco.',
    whyItBreaks:
      'Escribir `LIMIT` antes de `ORDER BY` da error de sintaxis, y usar `LIMIT` sin `ORDER BY` devuelve resultados impredecibles en producción. Regla práctica: recuerda el orden estricto de SQL (`SELECT → FROM → WHERE → ORDER BY → LIMIT`) y acompaña siempre `LIMIT` con un `ORDER BY` explícito.',
  },

  'm13-l6-insert-update-delete': {
    lessonId: 'm13-l6-insert-update-delete',
    moduleCode: '1.3',
    plainLanguage:
      '`INSERT` agrega una ficha nueva al archivero, `UPDATE` corrige datos de fichas existentes y `DELETE` saca fichas permanentemente; el `WHERE` es el filtro láser que decide qué fila exacta tocas.',
    underTheHood:
      'Las operaciones de escritura modifican páginas reales en disco (y escriben en el log transaccional). Si ejecutas `UPDATE cuentas SET saldo = 0;` o `DELETE FROM cuentas;` sin cláusula `WHERE`, el motor asume que la condición aplica al 100% de las filas de la tabla y sobrescribe o borra toda la tabla en milisegundos sin pedir confirmación.',
    productionCase:
      'Al abonar `$50` a la cuenta `id = 2`, haces `UPDATE cuentas SET saldo = saldo + 50 WHERE id = 2;` (calculando sobre el saldo actual en BD para evitar condiciones de carrera) y `DELETE FROM cuentas WHERE id = 3;` para eliminar una cuenta de prueba sin tocar las demás.',
    whyItBreaks:
      'Olvidar el `WHERE` en un `UPDATE` o `DELETE` en producción es uno de los incidentes más temidos de la industria. Regla práctica: antes de correr un `UPDATE` o `DELETE` delicado, ejecuta primero un `SELECT *` con exactamente el mismo `WHERE` para comprobar cuántas y cuáles filas afectará.',
  },

  'm13-l7-count-sum-avg-group-by': {
    lessonId: 'm13-l7-count-sum-avg-group-by',
    moduleCode: '1.3',
    plainLanguage:
      '`GROUP BY` funciona como repartir recibos en sobres etiquetados por categoría ("Libros", "Hardware", "Café") para después contar (`COUNT`), sumar (`SUM`) o promediar (`AVG`) lo que hay dentro de cada sobre.',
    underTheHood:
      'El orden lógico del motor es clave: `WHERE` filtra filas individuales ANTES de armar los grupos; luego `GROUP BY` agrupa las filas restantes y calcula las funciones agregadas; y finalmente `HAVING` filtra grupos ya calculados (por ejemplo `HAVING SUM(monto) > 100`). Por eso poner `SUM(monto)` dentro de `WHERE` siempre da error.',
    productionCase:
      'Un reporte comercial necesita ver solo las categorías que vendieron más de `$100` ordenadas de mayor a menor (`GROUP BY categoria HAVING SUM(monto) > 100 ORDER BY total DESC`). Además, `COUNT(*)` cuenta todas las filas mientras `COUNT(columna)` ignora los `NULL`.',
    whyItBreaks:
      'El fallo clásico es intentar filtrar un total agregado dentro de `WHERE` (`WHERE SUM(monto) > 100`) o seleccionar columnas no agrupadas. Regla práctica: usa `WHERE` para filas individuales, `HAVING` para resultados de `SUM`/`COUNT`/`AVG`, y recuerda que toda columna en `SELECT` debe estar en `GROUP BY` o dentro de una función agregada.',
  },

  'm13-l8-inner-left-join': {
    lessonId: 'm13-l8-inner-left-join',
    moduleCode: '1.3',
    plainLanguage:
      'Un `JOIN` cruza dos tablas conectadas como si emparejaras la lista de clientes con la lista de pedidos usando su número de credencial: `INNER JOIN` muestra solo quienes tienen pareja en ambas listas, mientras `LEFT JOIN` conserva a todos los clientes de la izquierda aunque todavía no tengan ningún pedido.',
    underTheHood:
      'El motor empareja filas de ambas tablas donde la condición `ON c.id = p.cliente_id` sea verdadera (usando algoritmos de *Nested Loop*, *Hash Join* o *Merge Join* acelerados por índices). En un `LEFT JOIN`, si una fila de la izquierda no tiene coincidencias a la derecha, el motor igualmente la devuelve rellenando las columnas de la derecha con `NULL`.',
    productionCase:
      'Para listar facturación real (`clientes` con sus `pedidos`), usas `INNER JOIN` porque solo interesan ventas existentes. Para campañas de reactivación ("clientes que nunca han comprado"), usas `LEFT JOIN ... WHERE p.id IS NULL` para encontrar exactamente a los clientes sin pedidos.',
    whyItBreaks:
      'Omitir la cláusula `ON` produce un producto cartesiano (`1,000 clientes × 10,000 pedidos = 10,000,000 filas` absurdas) y no calificar columnas ambiguas (`id` en vez de `c.id`) provoca error de ambigüedad. Regla práctica: usa alias claros (`clientes c`, `pedidos p`), escribe siempre `ON c.id = p.cliente_id` y elige `INNER` vs `LEFT` según si quieres conservar filas sin coincidencia.',
  },
};
