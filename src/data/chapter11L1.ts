import { DeepChapterContent } from '../types/atlas';

export const CHAPTER_1_1_LESSON_1: DeepChapterContent = {
  chapterTag: 'Capítulo 1.1 · Lección 1 de 8',
  estimatedMinutes: '25–30 min de estudio real',
  learningObjectives: [
    'Distinguir con rigor técnico cuándo una secuencia de pasos es un algoritmo válido (precisión, finitud y determinismo).',
    'Modelar problemas reales de ingeniería de software (facturación, validación de formularios y logística) usando el contrato Entrada → Proceso → Salida.',
    'Anticipar por qué la computadora es estrictamente literal y aplicar descomposición (divide y vencerás) para domar sistemas complejos.',
    'Validar lógica antes de programar mediante pruebas de escritorio paso a paso y manejo explícito de casos borde.',
  ],
  reading: {
    intro:
      'Antes de memorizar la sintaxis de Python, JavaScript o SQL, un ingeniero de software aprende a diseñar procedimientos sin grietas. El código es solo la traducción final de una idea; si tu lógica es ambigua o incompleta, el programa fallará exactamente con la misma ambigüedad, pero millones de veces por segundo.',
    subsections: [
      {
        id: 'que-es-un-algoritmo',
        heading: '1.1 Qué es realmente un algoritmo (más allá de "una receta")',
        paragraphs: [
          'Es habitual escuchar que un algoritmo es "como una receta de cocina". La metáfora ayuda durante los primeros treinta segundos, pero pronto se queda corta. Una receta suele decir cosas como "agrega sal al gusto", "hornea hasta que esté dorado" o "mezcla bien". Un ser humano rellena esos vacíos con intuición y experiencia. Una computadora no tiene intuición ni contexto: si una instrucción admite dos interpretaciones, el sistema es incapaz de decidir por su cuenta.',
          'En ciencias de la computación, un algoritmo es un procedimiento formal y verificable que transforma datos de entrada en resultados útiles. Para merecer ese nombre en ingeniería de software, debe cumplir tres propiedades irrenunciables:',
        ],
        bulletPoints: [
          {
            title: 'Precisión (cero ambigüedad)',
            detail:
              'Cada paso debe especificar exactamente qué operación se ejecuta, sobre qué datos y en qué orden. En lugar de "aplica un buen descuento", un algoritmo define: "si subtotal >= 100, calcula descuento = REDONDEAR(subtotal * 0.15, 2); de lo contrario, descuento = 0".',
          },
          {
            title: 'Finitud (siempre termina)',
            detail:
              'Sin importar las entradas válidas que reciba, el procedimiento debe concluir tras un número finito de pasos. Un algoritmo de cobro que reintenta conectarse al banco "mientras haya error" sin un límite máximo de intentos viola la finitud y puede colgar un servidor indefinidamente.',
          },
          {
            title: 'Determinismo (reproducibilidad exacta)',
            detail:
              'Ante exactamente las mismas entradas y el mismo estado inicial, cada ejecución recorre los mismos pasos y produce exactamente la misma salida. El determinismo es lo que permite escribir pruebas automatizadas y reproducir errores en producción.',
          },
        ],
        callout: {
          label: 'Criterio de ingeniería',
          tone: 'info',
          body: 'Si dos programadores leen tu pseudocódigo y pueden implementarlo con resultados distintos para los mismos datos, todavía no tienes un algoritmo: tienes un borrador ambiguo.',
        },
      },
      {
        id: 'modelo-eps-software-real',
        heading: '1.2 El modelo Entrada → Proceso → Salida en software real',
        paragraphs: [
          'Todo sistema de software —desde una pequeña utilidad de consola hasta el backend de un banco— obedece a la misma anatomía fundamental: recibe datos del exterior (Entrada), los valida y transforma aplicando reglas de negocio (Proceso) y entrega un resultado verificable o produce un efecto controlado (Salida).',
          'A este contrato lo llamamos modelo E→P→S (Entrada → Proceso → Salida). Pensar primero en este contrato te impide lanzarte a escribir código a ciegas: antes de decidir cómo calcular algo, dejas por escrito qué datos entran, qué restricciones deben cumplir y qué forma exacta tendrá la respuesta.',
        ],
        comparisonTable: {
          caption: 'Cómo se traduce Entrada → Proceso → Salida en tres módulos reales de producción',
          headers: ['Sistema real', 'Entradas (datos + tipos)', 'Proceso (reglas y cálculos)', 'Salida (resultado exacto)'],
          rows: [
            [
              'Facturación electrónica',
              'Lista de ítems (precio, cantidad), tasa IVA (decimal), código de cupón opcional.',
              'Validar precios > 0; calcular subtotal; aplicar descuento antes o después de impuestos según ley fiscal; redondear a 2 decimales.',
              'Objeto factura con subtotal, descuento, impuesto, total neto y estado "EMITIDA" o lista de errores.',
            ],
            [
              'Validación de registro',
              'Correo electrónico (texto), contraseña (texto), edad declarada (entero).',
              'Quitar espacios sobrantes; comprobar formato con "@" y dominio; verificar longitud >= 10 y presencia de número; confirmar edad >= 18.',
              'Decisión booleana (valido = VERDADERO/FALSO) acompañada de mensajes específicos por cada campo inválido.',
            ],
            [
              'Cálculo logístico de envíos',
              'Peso en kg (decimal), código postal / zona (texto), subtotal del pedido, membresía activa (booleano).',
              'Verificar peso > 0; comprobar si aplica envío gratuito por membresía o monto; seleccionar tarifa base por zona y sumar recargo por kilo extra.',
              'Tarifa de envío en moneda local, rango estimado de entrega en días hábiles y desglose de recargos.',
            ],
          ],
        },
      },
      {
        id: 'computadora-literal-descomposicion',
        heading: '1.3 Por qué la computadora es literal y cómo dividir problemas (Divide y Vencerás)',
        paragraphs: [
          'Uno de los errores más frecuentes al comenzar a programar es asumir que la máquina "entiende lo que quisimos decir". Una CPU no comprende el concepto humano de "precio", "cliente" ni "envío gratis". Solo manipula valores en memoria siguiendo el orden estricto en que fueron escritos.',
          'Esta literalidad explica errores clásicos en producción: si intentas calcular `total = subtotal + impuesto` una línea antes de calcular `subtotal`, el programa falla inmediatamente porque `subtotal` aún no existe. Si recibes un precio como texto `"25"` y le sumas `5` sin convertir tipos en JavaScript, obtendrás `"255"` en lugar de `30`. Y si no especificas qué ocurre cuando una cantidad es `0` o negativa, la máquina obedecerá obedientemente tu fórmula y emitirá una factura por `-$150.00`.',
          'Cuando un problema crece —por ejemplo, procesar una compra completa en una tienda en línea—, intentar resolverlo como una única secuencia gigante de 150 instrucciones vuelve casi imposible detectar errores. La estrategia fundamental de la ingeniería de software para combatir la complejidad es la descomposición (Divide y Vencerás): partir un problema grande en subproblemas independientes, cada uno con su propio contrato pequeño de Entrada → Proceso → Salida.',
        ],
        diagramSnippet: {
          title: 'Descomposición de un Checkout en 4 subproblemas E→P→S independientes',
          code: `Problema grande: "Procesar una compra en línea"
│
├── Subproblema 1: Validar carrito
│     Entrada: lista de ítems, precios, cantidades
│     Salida:  valido (Sí/No) o lista de errores concretos
│
├── Subproblema 2: Calcular subtotal y descuentos
│     Entrada: ítems validados, cupón opcional
│     Salida:  subtotal, descuento_aplicado, base_imponible
│
├── Subproblema 3: Calcular tarifa de envío
│     Entrada: peso_total_kg, zona_destino, base_imponible
│     Salida:  costo_envio, dias_estimados
│
└── Subproblema 4: Consolidar factura final
      Entrada: base_imponible, tasa_iva, costo_envio
      Salida:  impuesto, total_a_pagar, resumen_recibo`,
        },
        callout: {
          label: 'Por qué Divide y Vencerás cambia tu forma de programar',
          tone: 'architecture',
          body: 'Cuando cada subproblema tiene entradas y salidas claras, puedes probar el cálculo de envíos de forma aislada, cambiar la regla del IVA sin romper la validación del carrito y reutilizar cada pieza en distintas pantallas del sistema.',
        },
      },
    ],
  },
  workedExamples: [
    {
      id: 'ex-1-facturacion-simple',
      badge: 'Ejemplo 1',
      level: 'Simple',
      title: 'Facturación de una orden con IVA y cargo de servicio',
      statement:
        'Un sistema de punto de venta necesita calcular el total final de una orden a partir del precio unitario de un producto y la cantidad comprada. Sobre el subtotal se debe calcular un 16% de IVA y un 5% adicional por cargo de servicio (ambos calculados sobre el subtotal, nunca impuesto sobre impuesto), redondeando cada monto monetario a 2 decimales.',
      analysis: {
        inputs: [
          'precio_unitario (número decimal, en dólares)',
          'cantidad (número entero de unidades)',
        ],
        outputs: [
          'subtotal (decimal con 2 decimales)',
          'impuesto_iva (decimal con 2 decimales)',
          'cargo_servicio (decimal con 2 decimales)',
          'total (decimal con 2 decimales)',
        ],
        constraints: [
          'Tanto el IVA (16%) como el cargo de servicio (5%) toman el subtotal como base.',
          'Cada componente monetario se redondea a 2 decimales antes de sumarse para que el desglose impreso coincida exactamente con el total cobrado.',
        ],
      },
      pseudocode: `ALGORITMO CalcularOrdenTienda
  CONSTANTE TASA_IVA = 0.16
  CONSTANTE TASA_SERVICIO = 0.05

  // 1. Entrada
  LEER precio_unitario
  LEER cantidad

  // 2. Proceso (orden secuencial estricto)
  subtotal = REDONDEAR(precio_unitario * cantidad, 2)
  impuesto_iva = REDONDEAR(subtotal * TASA_IVA, 2)
  cargo_servicio = REDONDEAR(subtotal * TASA_SERVICIO, 2)
  total = REDONDEAR(subtotal + impuesto_iva + cargo_servicio, 2)

  // 3. Salida
  MOSTRAR "Subtotal: $" + subtotal
  MOSTRAR "IVA (16%): $" + impuesto_iva
  MOSTRAR "Servicio (5%): $" + cargo_servicio
  MOSTRAR "Total a pagar: $" + total
FIN ALGORITMO`,
      traceTitle: 'Prueba de escritorio con precio_unitario = 24.50 y cantidad = 4',
      traceColumns: ['precio_unitario', 'cantidad', 'subtotal', 'impuesto_iva', 'cargo_servicio', 'total'],
      traceRows: [
        {
          step: 'Paso 1',
          instruction: 'LEER precio_unitario, cantidad',
          values: {
            precio_unitario: '24.50',
            cantidad: '4',
            subtotal: '—',
            impuesto_iva: '—',
            cargo_servicio: '—',
            total: '—',
          },
          note: 'Entradas cargadas en memoria.',
        },
        {
          step: 'Paso 2',
          instruction: 'subtotal = REDONDEAR(24.50 * 4, 2)',
          values: {
            precio_unitario: '24.50',
            cantidad: '4',
            subtotal: '98.00',
            impuesto_iva: '—',
            cargo_servicio: '—',
            total: '—',
          },
          note: '24.50 × 4 = 98.00 exacto.',
        },
        {
          step: 'Paso 3',
          instruction: 'impuesto_iva = REDONDEAR(98.00 * 0.16, 2)',
          values: {
            precio_unitario: '24.50',
            cantidad: '4',
            subtotal: '98.00',
            impuesto_iva: '15.68',
            cargo_servicio: '—',
            total: '—',
          },
          note: '98.00 × 0.16 = 15.68.',
        },
        {
          step: 'Paso 4',
          instruction: 'cargo_servicio = REDONDEAR(98.00 * 0.05, 2)',
          values: {
            precio_unitario: '24.50',
            cantidad: '4',
            subtotal: '98.00',
            impuesto_iva: '15.68',
            cargo_servicio: '4.90',
            total: '—',
          },
          note: 'Calculado sobre subtotal (98.00), no sobre subtotal + IVA.',
        },
        {
          step: 'Paso 5',
          instruction: 'total = 98.00 + 15.68 + 4.90',
          values: {
            precio_unitario: '24.50',
            cantidad: '4',
            subtotal: '98.00',
            impuesto_iva: '15.68',
            cargo_servicio: '4.90',
            total: '118.58',
          },
          note: 'Salida final consistente con la suma visible del ticket.',
        },
      ],
      pythonCode: `TASA_IVA = 0.16
TASA_SERVICIO = 0.05

# 1. Entrada
precio_unitario = 24.50
cantidad = 4

# 2. Proceso
subtotal = round(precio_unitario * cantidad, 2)
impuesto_iva = round(subtotal * TASA_IVA, 2)
cargo_servicio = round(subtotal * TASA_SERVICIO, 2)
total = round(subtotal + impuesto_iva + cargo_servicio, 2)

# 3. Salida
print(f"Subtotal: \${subtotal:.2f}")
print(f"IVA (16%): \${impuesto_iva:.2f}")
print(f"Servicio (5%): \${cargo_servicio:.2f}")
print(f"Total a pagar: \${total:.2f}")`,
      javascriptCode: `const TASA_IVA = 0.16;
const TASA_SERVICIO = 0.05;
const redondear = (valor) => Math.round(valor * 100) / 100;

// 1. Entrada
const precioUnitario = 24.50;
const cantidad = 4;

// 2. Proceso
const subtotal = redondear(precioUnitario * cantidad);
const impuestoIva = redondear(subtotal * TASA_IVA);
const cargoServicio = redondear(subtotal * TASA_SERVICIO);
const total = redondear(subtotal + impuestoIva + cargoServicio);

// 3. Salida
console.log(\`Subtotal: \$\${subtotal.toFixed(2)}\`);
console.log(\`IVA (16%): \$\${impuestoIva.toFixed(2)}\`);
console.log(\`Servicio (5%): \$\${cargoServicio.toFixed(2)}\`);
console.log(\`Total a pagar: \$\${total.toFixed(2)}\`);`,
      engineeringNote:
        'Observa el uso de constantes con nombre (`TASA_IVA`, `TASA_SERVICIO`). Evitar "números mágicos" sueltos dentro de fórmulas hace que el algoritmo sea autoexplicativo y evita errores si la tasa fiscal cambia en el futuro.',
    },
    {
      id: 'ex-2-tarifas-envio',
      badge: 'Ejemplo 2',
      level: 'Intermedio',
      title: 'Motor de tarifas de envío con peso, zona y regla de envío gratis',
      statement:
        'Una tienda en línea cobra el envío según estas reglas de negocio: (1) Si el subtotal del pedido es mayor o igual a $80 y la zona es "LOCAL", el envío es gratis ($0.00). (2) En cualquier otro caso, la tarifa base es $4.50 para zona "LOCAL" o $9.00 para zona "NACIONAL". (3) Si el paquete supera los 2 kg, se cobra un recargo adicional de $1.75 por cada kilo extra por encima de los 2 kg. Calcula el costo de envío y el total final del pedido.',
      analysis: {
        inputs: [
          'subtotal_pedido (decimal en dólares)',
          'peso_kg (decimal en kilogramos)',
          'zona (texto: "LOCAL" o "NACIONAL")',
        ],
        outputs: [
          'costo_envio (decimal con 2 decimales)',
          'total_final (decimal con 2 decimales)',
          'detalle_tarifa (texto explicativo para el cliente)',
        ],
        constraints: [
          'El envío gratis exige AMBAS condiciones a la vez: monto >= 80 Y zona "LOCAL".',
          'Si peso_kg <= 2, el exceso de peso es 0 (nunca un recargo negativo).',
          'El recargo por sobrepeso se aplica únicamente a la fracción que excede los 2 kg.',
        ],
      },
      pseudocode: `ALGORITMO CalcularEnvioLogistico
  CONSTANTE UMBRAL_GRATIS = 80.00
  CONSTANTE BASE_LOCAL = 4.50
  CONSTANTE BASE_NACIONAL = 9.00
  CONSTANTE LIMITE_PESO_KG = 2.0
  CONSTANTE RECARGO_POR_KG = 1.75

  // 1. Entrada
  LEER subtotal_pedido
  LEER peso_kg
  LEER zona

  // 2. Proceso
  SI subtotal_pedido >= UMBRAL_GRATIS Y zona == "LOCAL" ENTONCES
    costo_envio = 0.00
    detalle_tarifa = "Envío gratis por monto en zona local"
  SINO
    SI zona == "LOCAL" ENTONCES
      tarifa_base = BASE_LOCAL
    SINO
      tarifa_base = BASE_NACIONAL
    FIN SI

    SI peso_kg > LIMITE_PESO_KG ENTONCES
      exceso_kg = peso_kg - LIMITE_PESO_KG
      recargo_peso = REDONDEAR(exceso_kg * RECARGO_POR_KG, 2)
    SINO
      exceso_kg = 0
      recargo_peso = 0.00
    FIN SI

    costo_envio = REDONDEAR(tarifa_base + recargo_peso, 2)
    detalle_tarifa = "Base $" + tarifa_base + " + sobrepeso $" + recargo_peso
  FIN SI

  total_final = REDONDEAR(subtotal_pedido + costo_envio, 2)

  // 3. Salida
  MOSTRAR "Envío: $" + costo_envio + " (" + detalle_tarifa + ")"
  MOSTRAR "Total del pedido: $" + total_final
FIN ALGORITMO`,
      traceTitle: 'Prueba de escritorio con subtotal_pedido = 65.00, peso_kg = 4.5, zona = "NACIONAL"',
      traceColumns: ['subtotal', 'zona', 'tarifa_base', 'exceso_kg', 'recargo_peso', 'costo_envio', 'total_final'],
      traceRows: [
        {
          step: 'Paso 1',
          instruction: 'Evaluar condición envío gratis',
          values: {
            subtotal: '65.00',
            zona: '"NACIONAL"',
            tarifa_base: '—',
            exceso_kg: '—',
            recargo_peso: '—',
            costo_envio: '—',
            total_final: '—',
          },
          note: '65 >= 80 es FALSO → entra a la rama SINO.',
        },
        {
          step: 'Paso 2',
          instruction: 'Seleccionar tarifa_base por zona',
          values: {
            subtotal: '65.00',
            zona: '"NACIONAL"',
            tarifa_base: '9.00',
            exceso_kg: '—',
            recargo_peso: '—',
            costo_envio: '—',
            total_final: '—',
          },
          note: 'zona != "LOCAL" → aplica BASE_NACIONAL ($9.00).',
        },
        {
          step: 'Paso 3',
          instruction: 'Evaluar peso_kg > 2.0 y calcular exceso',
          values: {
            subtotal: '65.00',
            zona: '"NACIONAL"',
            tarifa_base: '9.00',
            exceso_kg: '2.5',
            recargo_peso: '4.38',
            costo_envio: '—',
            total_final: '—',
          },
          note: '4.5 - 2.0 = 2.5 kg; 2.5 × 1.75 = 4.375 → redondea a 4.38.',
        },
        {
          step: 'Paso 4',
          instruction: 'costo_envio = 9.00 + 4.38',
          values: {
            subtotal: '65.00',
            zona: '"NACIONAL"',
            tarifa_base: '9.00',
            exceso_kg: '2.5',
            recargo_peso: '4.38',
            costo_envio: '13.38',
            total_final: '—',
          },
          note: 'Se consolida la tarifa de envío.',
        },
        {
          step: 'Paso 5',
          instruction: 'total_final = 65.00 + 13.38',
          values: {
            subtotal: '65.00',
            zona: '"NACIONAL"',
            tarifa_base: '9.00',
            exceso_kg: '2.5',
            recargo_peso: '4.38',
            costo_envio: '13.38',
            total_final: '78.38',
          },
          note: 'Salida final: Envío $13.38 | Total del pedido $78.38.',
        },
      ],
      pythonCode: `UMBRAL_GRATIS = 80.00
BASE_LOCAL = 4.50
BASE_NACIONAL = 9.00
LIMITE_PESO_KG = 2.0
RECARGO_POR_KG = 1.75

# 1. Entrada
subtotal_pedido = 65.00
peso_kg = 4.5
zona = "NACIONAL"

# 2. Proceso
if subtotal_pedido >= UMBRAL_GRATIS and zona == "LOCAL":
    costo_envio = 0.00
    detalle_tarifa = "Envío gratis por monto en zona local"
else:
    tarifa_base = BASE_LOCAL if zona == "LOCAL" else BASE_NACIONAL

    if peso_kg > LIMITE_PESO_KG:
        exceso_kg = peso_kg - LIMITE_PESO_KG
        recargo_peso = round(exceso_kg * RECARGO_POR_KG, 2)
    else:
        recargo_peso = 0.00

    costo_envio = round(tarifa_base + recargo_peso, 2)
    detalle_tarifa = f"Base \${tarifa_base:.2f} + sobrepeso \${recargo_peso:.2f}"

total_final = round(subtotal_pedido + costo_envio, 2)

# 3. Salida
print(f"Envío: \${costo_envio:.2f} ({detalle_tarifa})")
print(f"Total del pedido: \${total_final:.2f}")`,
      javascriptCode: `const UMBRAL_GRATIS = 80.00;
const BASE_LOCAL = 4.50;
const BASE_NACIONAL = 9.00;
const LIMITE_PESO_KG = 2.0;
const RECARGO_POR_KG = 1.75;
const redondear = (v) => Math.round(v * 100) / 100;

// 1. Entrada
const subtotalPedido = 65.00;
const pesoKg = 4.5;
const zona = "NACIONAL";

// 2. Proceso
let costoEnvio = 0;
let detalleTarifa = "";

if (subtotalPedido >= UMBRAL_GRATIS && zona === "LOCAL") {
  costoEnvio = 0.00;
  detalleTarifa = "Envío gratis por monto en zona local";
} else {
  const tarifaBase = zona === "LOCAL" ? BASE_LOCAL : BASE_NACIONAL;
  const excesoKg = pesoKg > LIMITE_PESO_KG ? pesoKg - LIMITE_PESO_KG : 0;
  const recargoPeso = redondear(excesoKg * RECARGO_POR_KG);

  costoEnvio = redondear(tarifaBase + recargoPeso);
  detalleTarifa = \`Base \$\${tarifaBase.toFixed(2)} + sobrepeso \$\${recargoPeso.toFixed(2)}\`;
}

const totalFinal = redondear(subtotalPedido + costoEnvio);

// 3. Salida
console.log(\`Envío: \$\${costoEnvio.toFixed(2)} (\${detalleTarifa})\`);
console.log(\`Total del pedido: \$\${totalFinal.toFixed(2)}\`);`,
      engineeringNote:
        'Fíjate en la estructura mental: primero se descarta el caso especial de más alta prioridad (envío gratis) y solo en la rama alternativa se calcula la tarifa compuesta. Esto mantiene la lógica plana y fácil de leer.',
    },
    {
      id: 'ex-3-caso-borde-caja',
      badge: 'Ejemplo 3 · Caso borde',
      level: 'Intermedio · Caso borde',
      title: 'Descuento en caja con validación defensiva (negativos, cero y cupón ausente)',
      statement:
        'En el mundo real, los usuarios y los sistemas externos envían datos sucios: precios negativos por un error de catálogo, cantidades en 0 o formularios donde el campo de cupón llega vacío o nulo (`None` / `null`). Diseña un algoritmo que cobre una compra aplicando el cupón "BIENVENIDA10" (10%) o "MAYOREO20" (20% solo si cantidad >= 5), pero que rechace precios <= 0 o cantidades <= 0 y tolere sin fallar la ausencia de cupón.',
      analysis: {
        inputs: [
          'precio_unitario (número decimal; puede llegar negativo o 0 por error)',
          'cantidad (número entero; puede llegar en 0 o negativo)',
          'codigo_cupon (texto opcional; puede llegar vacío "", con espacios o nulo)',
        ],
        outputs: [
          'Si hay error de entrada: estado "ERROR" y mensaje de diagnóstico exacto (sin emitir cobro).',
          'Si las entradas son válidas: estado "OK", subtotal, descuento aplicado y total final.',
        ],
        constraints: [
          'Cláusula de guarda 1: precio_unitario debe ser estrictamente mayor que 0.',
          'Cláusula de guarda 2: cantidad debe ser un entero mayor o igual a 1.',
          'Si codigo_cupon es nulo o vacío, NO es un error: simplemente se normaliza a "" y se aplica 0% de descuento.',
        ],
      },
      pseudocode: `ALGORITMO CobrarConCuponSeguro
  // 1. Entrada
  LEER precio_unitario
  LEER cantidad
  LEER codigo_cupon

  // 2. Validación de casos borde (cláusulas de guarda)
  SI precio_unitario <= 0 ENTONCES
    DEVOLVER { estado: "ERROR", mensaje: "El precio unitario debe ser mayor que 0." }
  FIN SI

  SI cantidad <= 0 ENTONCES
    DEVOLVER { estado: "ERROR", mensaje: "La cantidad debe ser al menos 1 unidad." }
  FIN SI

  // Normalización defensiva ante dato ausente (nulo o vacío)
  SI codigo_cupon ES NULO ENTONCES
    cupon_limpio = ""
  SINO
    cupon_limpio = MAYUSCULAS(RECORTAR_ESPACIOS(codigo_cupon))
  FIN SI

  // 3. Proceso de negocio
  subtotal = REDONDEAR(precio_unitario * cantidad, 2)

  SI cupon_limpio == "BIENVENIDA10" ENTONCES
    porcentaje_desc = 0.10
  SINO SI cupon_limpio == "MAYOREO20" Y cantidad >= 5 ENTONCES
    porcentaje_desc = 0.20
  SINO
    porcentaje_desc = 0.00
  FIN SI

  descuento = REDONDEAR(subtotal * porcentaje_desc, 2)
  total = REDONDEAR(subtotal - descuento, 2)

  // 4. Salida válida
  DEVOLVER { estado: "OK", subtotal, descuento, total }
FIN ALGORITMO`,
      traceTitle: 'Prueba de escritorio comparando 3 casos borde reales',
      traceColumns: ['precio', 'cantidad', 'cupon_entrada', 'guardas', 'descuento', 'salida_final'],
      traceRows: [
        {
          step: 'Caso A',
          instruction: 'Precio negativo por fallo de catálogo',
          values: {
            precio: '-15.00',
            cantidad: '2',
            cupon_entrada: '"BIENVENIDA10"',
            guardas: 'FALLA Guarda 1',
            descuento: 'No ejecutado',
            salida_final: 'ERROR: precio <= 0',
          },
          note: 'Se detiene de inmediato: evita emitir un cobro negativo de -$27.00.',
        },
        {
          step: 'Caso B',
          instruction: 'Cantidad igual a cero',
          values: {
            precio: '30.00',
            cantidad: '0',
            cupon_entrada: '""',
            guardas: 'FALLA Guarda 2',
            descuento: 'No ejecutado',
            salida_final: 'ERROR: cantidad <= 0',
          },
          note: 'Impide generar órdenes vacías en la base de datos.',
        },
        {
          step: 'Caso C',
          instruction: 'Cupón ausente (nulo) en compra válida',
          values: {
            precio: '25.00',
            cantidad: '3',
            cupon_entrada: 'NULO',
            guardas: 'PASA (cupon → "")',
            descuento: '0.00 (0%)',
            salida_final: 'OK: subtotal $75.00, total $75.00',
          },
          note: 'El programa no se cae al normalizar un nulo; cobra el subtotal completo.',
        },
        {
          step: 'Caso D',
          instruction: 'Cupón con espacios y minúsculas + mayoreo válido',
          values: {
            precio: '12.00',
            cantidad: '5',
            cupon_entrada: '" mayoreo20 "',
            guardas: 'PASA ("MAYOREO20")',
            descuento: '12.00 (20%)',
            salida_final: 'OK: subtotal $60.00, total $48.00',
          },
          note: 'La normalización evita rechazar un cupón válido por un espacio accidental.',
        },
      ],
      pythonCode: `def cobrar_con_cupon_seguro(precio_unitario, cantidad, codigo_cupon=None):
    # 1. Cláusulas de guarda para casos borde
    if precio_unitario is None or precio_unitario <= 0:
        return {"estado": "ERROR", "mensaje": "El precio unitario debe ser mayor que 0."}

    if cantidad is None or cantidad <= 0:
        return {"estado": "ERROR", "mensaje": "La cantidad debe ser al menos 1 unidad."}

    # 2. Normalización defensiva si falta el cupón
    cupon_limpio = "" if codigo_cupon is None else codigo_cupon.strip().upper()

    # 3. Proceso
    subtotal = round(precio_unitario * cantidad, 2)

    if cupon_limpio == "BIENVENIDA10":
        porcentaje_desc = 0.10
    elif cupon_limpio == "MAYOREO20" and cantidad >= 5:
        porcentaje_desc = 0.20
    else:
        porcentaje_desc = 0.00

    descuento = round(subtotal * porcentaje_desc, 2)
    total = round(subtotal - descuento, 2)

    # 4. Salida
    return {"estado": "OK", "subtotal": subtotal, "descuento": descuento, "total": total}


print(cobrar_con_cupon_seguro(-15, 2, "BIENVENIDA10"))
print(cobrar_con_cupon_seguro(30, 0, ""))
print(cobrar_con_cupon_seguro(25, 3, None))
print(cobrar_con_cupon_seguro(12, 5, " mayoreo20 "))`,
      javascriptCode: `function cobrarConCuponSeguro(precioUnitario, cantidad, codigoCupon = null) {
  const redondear = (v) => Math.round(v * 100) / 100;

  // 1. Cláusulas de guarda para casos borde
  if (precioUnitario == null || precioUnitario <= 0) {
    return { estado: "ERROR", mensaje: "El precio unitario debe ser mayor que 0." };
  }

  if (cantidad == null || cantidad <= 0) {
    return { estado: "ERROR", mensaje: "La cantidad debe ser al menos 1 unidad." };
  }

  // 2. Normalización defensiva si falta el cupón
  const cuponLimpio = codigoCupon == null ? "" : String(codigoCupon).trim().toUpperCase();

  // 3. Proceso
  const subtotal = redondear(precioUnitario * cantidad);
  let porcentajeDesc = 0.0;

  if (cuponLimpio === "BIENVENIDA10") {
    porcentajeDesc = 0.10;
  } else if (cuponLimpio === "MAYOREO20" && cantidad >= 5) {
    porcentajeDesc = 0.20;
  }

  const descuento = redondear(subtotal * porcentajeDesc);
  const total = redondear(subtotal - descuento);

  // 4. Salida
  return { estado: "OK", subtotal, descuento, total };
}

console.log(cobrarConCuponSeguro(-15, 2, "BIENVENIDA10"));
console.log(cobrarConCuponSeguro(30, 0, ""));
console.log(cobrarConCuponSeguro(25, 3, null));
console.log(cobrarConCuponSeguro(12, 5, " mayoreo20 "));`,
      engineeringNote:
        'A este patrón se le conoce como "cláusulas de guarda" (guard clauses): validar lo inválido al inicio y salir temprano evita anidar cinco niveles de `SI ... ENTONCES` y blinda el algoritmo frente a datos corruptos.',
    },
  ],
  guidedPractice: {
    title: 'Calculadora de Presupuesto Mensual con Regla 50/30/20',
    scenario:
      'Construirás desde cero la lógica de una herramienta de finanzas personales. El usuario introduce su ingreso mensual neto, sus gastos fijos (alquiler, servicios, transporte) y sus gastos variables (ocio, salidas, suscripciones). El sistema debe validar los datos, calcular cuánto dinero queda libre al final del mes, determinar qué porcentaje del ingreso representa ese ahorro y emitir un diagnóstico respecto a la meta recomendada del 20% de ahorro.',
    contextDetails: [
      'Meta de ahorro saludable: al menos el 20% del ingreso mensual.',
      'Casos borde obligatorios: ingreso mensual menor o igual a 0, o cualquier gasto negativo.',
      'Tres diagnósticos posibles: "DÉFICIT" (saldo < 0), "SALUDABLE" (saldo >= 20% del ingreso) o "AJUSTADO" (saldo >= 0 pero por debajo del 20%).',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Definir el contrato Entrada → Proceso → Salida y las restricciones',
        goal: 'Antes de escribir una sola fórmula, deja explícitas las variables de entrada, los cálculos intermedios, las salidas y las condiciones de error.',
        instructions: [
          'Lista las 3 variables de entrada con su tipo de dato exacto.',
          'Identifica qué valores intermedios necesitas calcular antes de emitir el diagnóstico (gasto total, saldo disponible, meta del 20% y porcentaje real de ahorro).',
          'Escribe al menos 2 cláusulas de guarda que impidan resultados absurdos (por ejemplo, dividir entre cero al calcular el porcentaje de ahorro).',
        ],
        promptPlaceholder:
          'Escribe aquí tu borrador del contrato E→P→S:\nEntradas:\n- ...\nRestricciones / Guardas:\n- ...\nSalidas:\n- ...',
        solutionSummary:
          'Un buen contrato separa con claridad las 3 entradas numéricas, bloquea ingresos <= 0 (lo que además protege contra división por cero al calcular el porcentaje) y define salidas estructuradas: gasto_total, saldo_disponible, porcentaje_ahorro y diagnostico.',
        solutionPseudocode: `CONTRATO E → P → S: PresupuestoMensual

ENTRADAS:
  - ingreso_mensual  (decimal, obligatorio, > 0)
  - gastos_fijos     (decimal, obligatorio, >= 0)
  - gastos_variables (decimal, obligatorio, >= 0)

RESTRICCIONES (GUARDAS):
  - Si ingreso_mensual <= 0 → devolver error (evita división por cero).
  - Si gastos_fijos < 0 O gastos_variables < 0 → devolver error.

VARIABLES DE PROCESO:
  - gasto_total       = gastos_fijos + gastos_variables
  - saldo_disponible  = ingreso_mensual - gasto_total
  - meta_ahorro_20    = ingreso_mensual * 0.20
  - porcentaje_ahorro = (saldo_disponible / ingreso_mensual) * 100

SALIDAS:
  - gasto_total, saldo_disponible, porcentaje_ahorro
  - diagnostico ("DÉFICIT", "SALUDABLE" o "AJUSTADO") + monto faltante si aplica`,
      },
      {
        stepNumber: 2,
        title: 'Redactar las reglas de negocio y el pseudocódigo completo',
        goal: 'Traduce tu contrato a un algoritmo en español sin ambigüedades, verificando el orden secuencial y cubriendo los tres estados financieros.',
        instructions: [
          'Coloca las cláusulas de guarda al inicio del algoritmo.',
          'Calcula `gasto_total`, `saldo_disponible`, `meta_ahorro_20` y `porcentaje_ahorro` respetando las dependencias entre variables.',
          'Redacta la estructura condicional para emitir `"DÉFICIT"`, `"SALUDABLE"` o `"AJUSTADO"` (en `"AJUSTADO"`, indica exactamente cuánto dinero falta para alcanzar el 20%).',
        ],
        promptPlaceholder:
          'ALGORITMO EvaluarPresupuestoMensual\n  // Escribe tus guardas, cálculos y condiciones aquí...\nFIN ALGORITMO',
        solutionSummary:
          'Fíjate en el orden de las condiciones: primero comprobamos si el saldo es negativo (`DÉFICIT`), luego si cumple la meta (`SALUDABLE`), y por descarte cae en `AJUSTADO` donde `faltante = meta_ahorro_20 - saldo_disponible` es siempre positivo.',
        solutionPseudocode: `ALGORITMO EvaluarPresupuestoMensual
  CONSTANTE META_PORCENTAJE = 0.20

  // 1. Entrada
  LEER ingreso_mensual
  LEER gastos_fijos
  LEER gastos_variables

  // 2. Guardas de validación
  SI ingreso_mensual <= 0 ENTONCES
    DEVOLVER "ERROR: El ingreso mensual debe ser mayor que 0."
  FIN SI

  SI gastos_fijos < 0 O gastos_variables < 0 ENTONCES
    DEVOLVER "ERROR: Los gastos no pueden ser negativos."
  FIN SI

  // 3. Proceso
  gasto_total = REDONDEAR(gastos_fijos + gastos_variables, 2)
  saldo_disponible = REDONDEAR(ingreso_mensual - gasto_total, 2)
  meta_ahorro_20 = REDONDEAR(ingreso_mensual * META_PORCENTAJE, 2)
  porcentaje_ahorro = REDONDEAR((saldo_disponible / ingreso_mensual) * 100, 1)

  SI saldo_disponible < 0 ENTONCES
    deficit = ABS(saldo_disponible)
    diagnostico = "DÉFICIT: Gastas $" + deficit + " más de lo que ingresas."
  SINO SI saldo_disponible >= meta_ahorro_20 ENTONCES
    diagnostico = "SALUDABLE: Ahorras " + porcentaje_ahorro + "% (superas o igualas el 20%)."
  SINO
    faltante = REDONDEAR(meta_ahorro_20 - saldo_disponible, 2)
    diagnostico = "AJUSTADO: Ahorras " + porcentaje_ahorro + "%. Te faltan $" + faltante + " para el 20%."
  FIN SI

  // 4. Salida
  MOSTRAR "Gasto total: $" + gasto_total
  MOSTRAR "Saldo disponible: $" + saldo_disponible
  MOSTRAR diagnostico
FIN ALGORITMO`,
      },
      {
        stepNumber: 3,
        title: 'Probar con prueba de escritorio y traducir a Python o JavaScript',
        goal: 'Ejecuta manualmente tu algoritmo con `ingreso_mensual = 2000`, `gastos_fijos = 1150` y `gastos_variables = 550`, y traduce la lógica a código real.',
        instructions: [
          'Calcula a mano el valor esperado de `gasto_total`, `saldo_disponible`, `meta_ahorro_20` y `porcentaje_ahorro`.',
          'Verifica qué rama del condicional se activa y cuál es el monto exacto que falta para llegar a la meta del 20%.',
          'Traduce tu algoritmo a Python o JavaScript en el espacio inferior y compáralo con la solución de referencia.',
        ],
        promptPlaceholder:
          '# Prueba con ingreso = 2000, fijos = 1150, variables = 550\n# Escribe tu implementación en Python o JavaScript...\n',
        solutionSummary:
          'Con ingreso $2000 y gastos totales $1700, el saldo es $300 (15.0% del ingreso). Como la meta del 20% son $400, el diagnóstico exacto es "AJUSTADO" con un faltante de $100.00.',
        solutionTrace: {
          columns: ['ingreso', 'gasto_total', 'saldo_disponible', 'meta_ahorro_20', 'porcentaje', 'diagnostico'],
          rows: [
            {
              step: 'Paso 1',
              instruction: 'Validar guardas (2000 > 0, fijos y var >= 0)',
              values: {
                ingreso: '2000.00',
                gasto_total: '—',
                saldo_disponible: '—',
                meta_ahorro_20: '—',
                porcentaje: '—',
                diagnostico: 'Guardas OK',
              },
              note: 'Ninguna entrada es inválida.',
            },
            {
              step: 'Paso 2',
              instruction: 'gasto_total = 1150 + 550',
              values: {
                ingreso: '2000.00',
                gasto_total: '1700.00',
                saldo_disponible: '—',
                meta_ahorro_20: '—',
                porcentaje: '—',
                diagnostico: '—',
              },
              note: 'Suma de fijos + variables.',
            },
            {
              step: 'Paso 3',
              instruction: 'saldo = 2000 - 1700; meta = 2000 * 0.20',
              values: {
                ingreso: '2000.00',
                gasto_total: '1700.00',
                saldo_disponible: '300.00',
                meta_ahorro_20: '400.00',
                porcentaje: '15.0%',
                diagnostico: '—',
              },
              note: '(300 / 2000) * 100 = 15.0%.',
            },
            {
              step: 'Paso 4',
              instruction: 'Evaluar ramas (300 < 0 FALSO; 300 >= 400 FALSO)',
              values: {
                ingreso: '2000.00',
                gasto_total: '1700.00',
                saldo_disponible: '300.00',
                meta_ahorro_20: '400.00',
                porcentaje: '15.0%',
                diagnostico: 'AJUSTADO (faltan $100.00)',
              },
              note: '400.00 - 300.00 = $100.00 faltantes para alcanzar la meta.',
            },
          ],
        },
        solutionPython: `def evaluar_presupuesto(ingreso_mensual, gastos_fijos, gastos_variables):
    if ingreso_mensual <= 0:
        return {"error": "El ingreso mensual debe ser mayor que 0."}
    if gastos_fijos < 0 or gastos_variables < 0:
        return {"error": "Los gastos no pueden ser negativos."}

    gasto_total = round(gastos_fijos + gastos_variables, 2)
    saldo_disponible = round(ingreso_mensual - gasto_total, 2)
    meta_ahorro_20 = round(ingreso_mensual * 0.20, 2)
    porcentaje_ahorro = round((saldo_disponible / ingreso_mensual) * 100, 1)

    if saldo_disponible < 0:
        diagnostico = f"DÉFICIT: Gastas \${abs(saldo_disponible):.2f} más de lo que ingresas."
    elif saldo_disponible >= meta_ahorro_20:
        diagnostico = f"SALUDABLE: Ahorras {porcentaje_ahorro}% (cumples el 20%)."
    else:
        faltante = round(meta_ahorro_20 - saldo_disponible, 2)
        diagnostico = f"AJUSTADO: Ahorras {porcentaje_ahorro}%. Te faltan \${faltante:.2f} para el 20%."

    return {
        "gasto_total": gasto_total,
        "saldo_disponible": saldo_disponible,
        "porcentaje_ahorro": porcentaje_ahorro,
        "diagnostico": diagnostico,
    }


print(evaluar_presupuesto(2000, 1150, 550))`,
        solutionJavascript: `function evaluarPresupuesto(ingresoMensual, gastosFijos, gastosVariables) {
  const redondear = (v, dec = 2) => Number(v.toFixed(dec));

  if (ingresoMensual <= 0) {
    return { error: "El ingreso mensual debe ser mayor que 0." };
  }
  if (gastosFijos < 0 || gastosVariables < 0) {
    return { error: "Los gastos no pueden ser negativos." };
  }

  const gastoTotal = redondear(gastosFijos + gastosVariables);
  const saldoDisponible = redondear(ingresoMensual - gastoTotal);
  const metaAhorro20 = redondear(ingresoMensual * 0.20);
  const porcentajeAhorro = redondear((saldoDisponible / ingresoMensual) * 100, 1);

  let diagnostico = "";
  if (saldoDisponible < 0) {
    diagnostico = \`DÉFICIT: Gastas \$\${Math.abs(saldoDisponible).toFixed(2)} más de lo que ingresas.\`;
  } else if (saldoDisponible >= metaAhorro20) {
    diagnostico = \`SALUDABLE: Ahorras \${porcentajeAhorro}% (cumples el 20%).\`;
  } else {
    const faltante = redondear(metaAhorro20 - saldoDisponible);
    diagnostico = \`AJUSTADO: Ahorras \${porcentajeAhorro}%. Te faltan \$\${faltante.toFixed(2)} para el 20%.\`;
  }

  return { gastoTotal, saldoDisponible, porcentajeAhorro, diagnostico };
}

console.log(evaluarPresupuesto(2000, 1150, 550));`,
      },
    ],
  },
  independentPractice: {
    intro:
      'Aquí no hay huecos para rellenar ni pistas automáticas. Resuelve ambos problemas completos diseñando primero tu contrato E→P→S y tu prueba de escritorio, y luego impleméntalos en tu editor local o en el cuaderno de trabajo inferior. Al terminar, verifica tu solución contra los casos de entrada/salida y la rúbrica de evaluación.',
    problems: [
      {
        id: 'indep-1-nomina',
        number: 1,
        title: 'Calculador de Nómina Semanal con Tramos de Horas Extra y Retención',
        difficulty: 'Proyecto corto · Nivel inicial-intermedio',
        statement:
          'Diseña e implementa un algoritmo que calcule el pago semanal de un empleado recibiendo `horas_trabajadas` (decimal) y `tarifa_hora` (decimal). El salario bruto se calcula por tramos acumulativos: las primeras 40 horas se pagan a tarifa normal (1.0×), las horas trabajadas entre 40 y 50 se pagan al 1.5×, y cualquier hora por encima de 50 se paga al 2.0×. Luego, sobre el salario bruto total se aplica una retención fiscal: 0% si el bruto es hasta $500, 10% si supera $500 hasta $1200, y 18% si supera $1200.',
        requirements: [
          'Rechazar con mensaje claro cualquier entrada inválida: `horas_trabajadas < 0`, `horas_trabajadas > 168` (una semana solo tiene 168 horas) o `tarifa_hora <= 0`.',
          'Calcular de forma separada las horas normales, horas al 1.5× y horas al 2.0× (no multiplicar todas las horas por 2.0× cuando pasa de 50).',
          'Entregar el desglose completo con 2 decimales: `salario_bruto`, `retencion` y `salario_neto`.',
        ],
        ioExamples: [
          {
            label: 'Caso 1 · Jornada estándar sin retención',
            input: 'horas_trabajadas = 38, tarifa_hora = 12',
            expectedOutput: 'bruto = $456.00 | retención = $0.00 | neto = $456.00',
          },
          {
            label: 'Caso 2 · Horas extra al 1.5× + retención 10%',
            input: 'horas_trabajadas = 46, tarifa_hora = 20',
            expectedOutput: 'bruto = $980.00 (40×20 + 6×30) | retención = $98.00 | neto = $882.00',
          },
          {
            label: 'Caso 3 · Triple tramo (normal + 1.5× + 2.0×) + retención 18%',
            input: 'horas_trabajadas = 54, tarifa_hora = 25',
            expectedOutput: 'bruto = $1575.00 (1000 + 375 + 200) | retención = $283.50 | neto = $1291.50',
          },
          {
            label: 'Caso 4 · Caso borde (horas imposibles o negativas)',
            input: 'horas_trabajadas = -4, tarifa_hora = 20  (o horas = 180)',
            expectedOutput: 'ERROR de validación (no se calcula ni emite salario)',
          },
        ],
        evaluationCriteria: [
          'Definí las cláusulas de guarda para horas < 0, horas > 168 y tarifa <= 0 antes de hacer cálculos.',
          'Separé correctamente los tres tramos de horas sin pagar horas normales a tasa extra.',
          'Mi salida coincide al centavo con los 4 casos de prueba (incluyendo $1291.50 para 54h a $25).',
          'Usé nombres claros de variables y constantes en lugar de números sin explicación.',
        ],
        starterScratchpad: {
          pseudocode: `ALGORITMO CalcularNominaSemanal
  // 1. Entradas: horas_trabajadas, tarifa_hora
  // 2. Cláusulas de guarda
  // 3. Cálculo por tramos (0-40, 40-50, >50)
  // 4. Retención fiscal y salario neto
  // 5. Salida detallada
FIN ALGORITMO`,
          python: `def calcular_nomina_semanal(horas_trabajadas, tarifa_hora):
    # Escribe tu solución completa sin pistas
    pass

# Prueba tus 4 casos aquí:
# print(calcular_nomina_semanal(38, 12))
# print(calcular_nomina_semanal(46, 20))
# print(calcular_nomina_semanal(54, 25))
# print(calcular_nomina_semanal(-4, 20))`,
          javascript: `function calcularNominaSemanal(horasTrabajadas, tarifaHora) {
  // Escribe tu solución completa sin pistas
}

// Prueba tus 4 casos aquí:
// console.log(calcularNominaSemanal(38, 12));
// console.log(calcularNominaSemanal(46, 20));
// console.log(calcularNominaSemanal(54, 25));
// console.log(calcularNominaSemanal(-4, 20));`,
        },
      },
      {
        id: 'indep-2-estacionamiento',
        number: 2,
        title: 'Motor de Tarifa de Estacionamiento con Fracciones, Tope Diario y Validación',
        difficulty: 'Proyecto corto · Nivel intermedio',
        statement:
          'Una cadena de estacionamientos automatizados necesita un algoritmo que reciba `minutos_estacionado` (entero) y `tiene_ticket_validado` (booleano, indica si el conductor selló el ticket en una tienda asociada). Reglas: (1) Los primeros 15 minutos son de tolerancia gratuita ($0.00). (2) A partir del minuto 16 se cobra por hora o fracción iniciada: la primera hora cuesta $3.00 y cada hora o fracción adicional cuesta $2.00. (3) Existe un tope diario máximo de $15.00 antes de descuentos. (4) Si `tiene_ticket_validado` es verdadero, se descuenta un 20% sobre la tarifa final (ya topeada).',
        requirements: [
          'Rechazar `minutos_estacionado < 0` con un mensaje de error explícito.',
          'Resolver correctamente el redondeo hacia arriba por fracción de hora (ej. 61 minutos cuentan como 2 horas cobradas, no como 1).',
          'Aplicar el tope de $15.00 ANTES del descuento del 20% por ticket validado (orden exacto de negocio).',
        ],
        ioExamples: [
          {
            label: 'Caso 1 · Dentro de la tolerancia gratuita',
            input: 'minutos_estacionado = 12, tiene_ticket_validado = FALSO',
            expectedOutput: 'horas_cobradas = 0 | tarifa_final = $0.00',
          },
          {
            label: 'Caso 2 · Fracción iniciada (1 hora y 15 minutos)',
            input: 'minutos_estacionado = 75, tiene_ticket_validado = FALSO',
            expectedOutput: 'horas_cobradas = 2 | tarifa_base = $5.00 ($3 + $2) | tarifa_final = $5.00',
          },
          {
            label: 'Caso 3 · Estadía larga con tope diario + ticket validado',
            input: 'minutos_estacionado = 600 (10h), tiene_ticket_validado = VERDADERO',
            expectedOutput: 'cálculo bruto $21.00 → tope $15.00 → descuento 20% (-$3.00) → tarifa_final = $12.00',
            note: 'Si aplicaras el descuento antes del tope, daría $16.80 → tope $15.00 (incorrecto).',
          },
          {
            label: 'Caso 4 · Caso borde (minutos negativos)',
            input: 'minutos_estacionado = -10, tiene_ticket_validado = VERDADERO',
            expectedOutput: 'ERROR: Los minutos estacionados no pueden ser negativos.',
          },
        ],
        evaluationCriteria: [
          'Validé el caso borde `minutos_estacionado < 0` y el límite exacto de 15 minutos (`<= 15` es gratis, `16` ya cobra 1 hora).',
          'Implementé el cálculo de fracción de hora hacia arriba (`math.ceil` en Python / `Math.ceil` en JS o aritmética entera).',
          'Apliqué el tope diario de $15.00 antes del descuento del 20%, obteniendo exactamente $12.00 en el Caso 3.',
          'Probé mi algoritmo en una prueba de escritorio con al menos 61 minutos, 15 minutos y 600 minutos.',
        ],
        starterScratchpad: {
          pseudocode: `ALGORITMO CalcularEstacionamiento
  // 1. Entradas: minutos_estacionado, tiene_ticket_validado
  // 2. Guarda para minutos < 0
  // 3. Tolerancia <= 15 min
  // 4. Horas por fracción iniciada + tope diario $15
  // 5. Descuento del 20% si tiene ticket validado
FIN ALGORITMO`,
          python: `import math

def calcular_estacionamiento(minutos_estacionado, tiene_ticket_validado):
    # Escribe tu solución completa sin pistas
    pass

# Prueba tus 4 casos aquí:
# print(calcular_estacionamiento(12, False))
# print(calcular_estacionamiento(75, False))
# print(calcular_estacionamiento(600, True))
# print(calcular_estacionamiento(-10, True))`,
          javascript: `function calcularEstacionamiento(minutosEstacionado, tieneTicketValidado) {
  // Escribe tu solución completa sin pistas
}

// Prueba tus 4 casos aquí:
// console.log(calcularEstacionamiento(12, false));
// console.log(calcularEstacionamiento(75, false));
// console.log(calcularEstacionamiento(600, true));
// console.log(calcularEstacionamiento(-10, true));`,
        },
      },
    ],
  },
  reasoningQuestions: {
    intro:
      'Saber programar no consiste solo en escribir código que "no dé error de sintaxis", sino en detectar defectos de lógica antes de que lleguen a producción. Analiza cada caso real, selecciona tu diagnóstico y compara con la explicación técnica completa.',
    questions: [
      {
        id: 'rq-1-orden-impuesto-cupon',
        number: 1,
        title: 'El bug silencioso del orden entre descuento e impuesto',
        scenario:
          'Un comercio promociona un cupón comercial de $10 de descuento sobre compras de $100 antes de impuestos (IVA 16%). Un desarrollador junior escribió el siguiente pseudocódigo para la caja y pasó las pruebas porque el programa no arrojó ningún error en pantalla:',
        codeSnippet: `LEER subtotal = 100.00
LEER cupon_fijo = 10.00
CONSTANTE TASA_IVA = 0.16

impuesto = REDONDEAR(subtotal * TASA_IVA, 2)
total = subtotal + impuesto - cupon_fijo
MOSTRAR total`,
        question:
          '¿Qué falla en este algoritmo desde el punto de vista de precisión e ingeniería de negocio, y qué cambiarías?',
        options: [
          {
            id: 'a',
            label: 'No falla nada: la suma y la resta son conmutativas, así que el cliente paga exactamente lo mismo.',
            isCorrect: false,
          },
          {
            id: 'b',
            label: 'El orden es incorrecto: calcula el IVA sobre $100 antes de restar el cupón, cobrando $1.60 de impuesto de más ($106.00 en vez de $104.40).',
            isCorrect: true,
          },
          {
            id: 'c',
            label: 'Falta convertir `TASA_IVA` a texto antes de multiplicarlo por `subtotal`.',
            isCorrect: false,
          },
        ],
        detailedFeedback: {
          diagnosis:
            'Es un defecto lógico de orden de operaciones (error semántico): el código corre sin explotar, pero cobra un monto fiscalmente incorrecto.',
          whyItFails:
            'El IVA se calcula como un porcentaje de la base imponible. Si restas $10 antes del IVA, la base es $90 y el 16% son $14.40 (total: $104.40). Al calcular primero el IVA sobre $100 ($16.00) y restar $10 al final, el cliente paga $106.00: le cobraste $1.60 de impuestos sobre un dinero que en realidad fue descontado. En auditorías reales esto genera devoluciones masivas y sanciones contables.',
          howToFix:
            'Reordena el proceso para calcular primero `base_imponible = MAX(0, subtotal - cupon_fijo)` (protegiendo además el caso borde de un cupón mayor al subtotal) y calcula el `impuesto` sobre esa base.',
          fixedSnippet: `base_imponible = MAX(0, subtotal - cupon_fijo)
impuesto = REDONDEAR(base_imponible * TASA_IVA, 2)
total = REDONDEAR(base_imponible + impuesto, 2) // $90.00 + $14.40 = $104.40`,
        },
      },
      {
        id: 'rq-2-finitud-caso-borde',
        number: 2,
        title: 'El módulo de calificaciones que derriba el servidor los lunes por la mañana',
        scenario:
          'Una plataforma escolar muestra en el panel del estudiante el promedio de sus exámenes entregados. Al comenzar un nuevo semestre, los estudiantes todavía tienen 0 exámenes registrados, pero el panel ejecuta este bloque en cada inicio de sesión:',
        codeSnippet: `LEER suma_notas
LEER cantidad_examenes

promedio = suma_notas / cantidad_examenes
MOSTRAR "Tu promedio actual es: " + promedio`,
        question:
          '¿Cuál es la falla crítica de este diseño y cómo debe manejarse correctamente el contrato Entrada → Proceso → Salida?',
        options: [
          {
            id: 'a',
            label: 'Viola el manejo de casos borde: cuando `cantidad_examenes == 0` provoca una división por cero (`ZeroDivisionError` en Python o `NaN`/`Infinity` en JS).',
            isCorrect: true,
          },
          {
            id: 'b',
            label: 'El problema es que `promedio` debería multiplicarse en lugar de dividirse.',
            isCorrect: false,
          },
          {
            id: 'c',
            label: 'Solo hace falta redondear `promedio` a 2 decimales para que funcione con 0 exámenes.',
            isCorrect: false,
          },
        ],
        detailedFeedback: {
          diagnosis:
            'Falta una cláusula de guarda para el caso borde `cantidad_examenes == 0` (y también para valores negativos).',
          whyItFails:
            'Matemáticamente, dividir `0 / 0` es indeterminado. En Python lanza inmediatamente una excepción `ZeroDivisionError` que rompe la vista entera; en JavaScript produce `NaN`, mostrando literalmente "Tu promedio actual es: NaN" en pantalla al alumno. Además, asignar arbitrariamente `promedio = 0` sería engañoso: no tener evaluaciones aún no significa haber reprobado con cero.',
          howToFix:
            'Agrega una guarda explícita al inicio: si `cantidad_examenes == 0`, devuelve un estado claro como `"Sin evaluaciones registradas todavía"` sin intentar la división.',
          fixedSnippet: `SI cantidad_examenes < 0 ENTONCES
  DEVOLVER "ERROR: La cantidad de exámenes no puede ser negativa."
FIN SI

SI cantidad_examenes == 0 ENTONCES
  DEVOLVER "Aún no tienes evaluaciones calificadas este semestre."
FIN SI

promedio = REDONDEAR(suma_notas / cantidad_examenes, 2)`,
        },
      },
      {
        id: 'rq-3-descomposicion-monolitica',
        number: 3,
        title: 'Algoritmo monolítico vs. descomposición Divide y Vencerás',
        scenario:
          'Tu equipo heredó una sola función de 110 líneas llamada `procesarPedido()` que, todo mezclado en la misma secuencia, limpia los textos del formulario, calcula descuentos, determina el costo de envío por peso, cobra a la pasarela de pago y construye el correo HTML de confirmación. Hoy te piden mostrar únicamente una vista previa del costo de envío en el carrito, antes de pagar.',
        question:
          '¿Por qué el diseño actual bloquea este cambio y qué principio del capítulo resuelve el problema de raíz?',
        options: [
          {
            id: 'a',
            label: 'Porque el código debería escribirse en un lenguaje más rápido para ejecutar las 110 líneas en menos tiempo.',
            isCorrect: false,
          },
          {
            id: 'b',
            label: 'Porque el algoritmo no aplicó descomposición (Divide y Vencerás): al estar todo acoplado, no puedes reutilizar ni probar el cálculo de envío sin arrastrar el cobro y el correo.',
            isCorrect: true,
          },
          {
            id: 'c',
            label: 'La mejor solución es copiar y pegar las 25 líneas del cálculo de envío en el carrito para tenerlo listo hoy mismo.',
            isCorrect: false,
          },
        ],
        detailedFeedback: {
          diagnosis:
            'Falta de descomposición modular: múltiples responsabilidades distintas conviven sin contratos E→P→S separados.',
          whyItFails:
            'Si duplicas las 25 líneas del envío en el carrito (copiar y pegar), la próxima vez que cambie la tarifa por kilo tendrás que actualizar dos lugares distintos; si olvidas uno, el carrito mostrará un precio y el pago cobrará otro. Y si intentas llamar a `procesarPedido()` desde el carrito, terminarías disparando cobros o correos antes de tiempo.',
          howToFix:
            'Extrae cada subproblema en una unidad independiente con su contrato E→P→S: `validarFormulario()`, `calcularDescuento()`, `calcularEnvio(peso, zona, subtotal)` y `emitirConfirmacion()`. Así tanto el carrito como el checkout llaman al mismo algoritmo `calcularEnvio` —una única fuente de verdad fácil de probar.',
        },
      },
    ],
  },
};
