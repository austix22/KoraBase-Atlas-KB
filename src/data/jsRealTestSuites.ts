import { JsTestCaseSpec } from '../lib/jsSandboxRunner';
import { JS_REAL_TEST_SUITES_EXTRA } from './jsRealTestSuitesExtra';

export interface LessonRealJsSuite {
  functionName: string;
  starterCode: string;
  description: string;
  tests: JsTestCaseSpec[];
}

/**
 * 38 real executable JavaScript test suites (normal + edge cases) across Stages 1, 2, 3, and 5.
 * Evaluated inside the isolated Web Worker sandbox instead of naive substring matching.
 */
const JS_REAL_TEST_SUITES_BASE: Record<string, LessonRealJsSuite> = {
  'm11-l1-algoritmo-eps': {
    functionName: 'calcularTotalPedido',
    description:
      'Implementa `calcularTotalPedido(precio, cantidad)` que devuelva el subtotal más 10% de propina. Si `precio <= 0` o `cantidad <= 0`, devuelve `0`.',
    starterCode: `function calcularTotalPedido(precio, cantidad) {
  // Valida casos borde (0 o negativos) y aplica +10% de propina
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Caso normal: 3 tazas a $4 (+10% propina = 13.2)',
        callExpr: 'calcularTotalPedido(4, 3)',
        expected: 13.2,
        tolerance: 0.01,
      },
      {
        id: 't2',
        label: 'Caso normal: 2 tazas a $5 (+10% propina = 11)',
        callExpr: 'calcularTotalPedido(5, 2)',
        expected: 11,
        tolerance: 0.01,
      },
      {
        id: 't3',
        label: 'Caso borde: cantidad = 0 -> 0',
        isEdgeCase: true,
        callExpr: 'calcularTotalPedido(4, 0)',
        expected: 0,
      },
      {
        id: 't4',
        label: 'Caso borde: precio negativo -> 0',
        isEdgeCase: true,
        callExpr: 'calcularTotalPedido(-5, 2)',
        expected: 0,
      },
    ],
  },
  'm11-l2-variables-tipos': {
    functionName: 'sumarPrecios',
    description:
      'Implementa `sumarPrecios(a, b)` que convierta ambos parámetros a número (`Number(...)`) y devuelva la suma. Si alguno produce `NaN`, devuelve `0`.',
    starterCode: `function sumarPrecios(a, b) {
  // Convierte textos numéricos como "10" a número y protege contra NaN
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Números puros: sumarPrecios(10, 5) === 15',
        callExpr: 'sumarPrecios(10, 5)',
        expected: 15,
      },
      {
        id: 't2',
        label: 'Textos numéricos: sumarPrecios("10", "5") === 15',
        isEdgeCase: true,
        callExpr: 'sumarPrecios("10", "5")',
        expected: 15,
      },
      {
        id: 't3',
        label: 'Caso borde: texto inválido sumarPrecios("abc", 5) === 0',
        isEdgeCase: true,
        callExpr: 'sumarPrecios("abc", 5)',
        expected: 0,
      },
    ],
  },
  'm11-l3-operadores-logicos': {
    functionName: 'puedeAcceder',
    description:
      'Implementa `puedeAcceder(tieneCuenta, correoVerificado, estaBloqueado)` que devuelva `true` solo si tiene cuenta, su correo está verificado y NO está bloqueado.',
    starterCode: `function puedeAcceder(tieneCuenta, correoVerificado, estaBloqueado) {
  // Combina operadores && y ! en una expresión booleana clara
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Cuenta activa y verificada -> true',
        callExpr: 'puedeAcceder(true, true, false)',
        expected: true,
      },
      {
        id: 't2',
        label: 'Cuenta bloqueada -> false',
        isEdgeCase: true,
        callExpr: 'puedeAcceder(true, true, true)',
        expected: false,
      },
      {
        id: 't3',
        label: 'Correo sin verificar -> false',
        callExpr: 'puedeAcceder(true, false, false)',
        expected: false,
      },
    ],
  },
  'm11-l4-condicionales-si-sino': {
    functionName: 'costoEnvio',
    description:
      'Implementa `costoEnvio(monto, esVip)` que devuelva `0` si `monto >= 50` o `esVip === true`, y `6` en otro caso. Si `monto <= 0`, devuelve `0`.',
    starterCode: `function costoEnvio(monto, esVip) {
  // Envío gratis desde $50 o clientes VIP; costo estándar $6
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Pedido bajo ($20, no VIP) -> $6',
        callExpr: 'costoEnvio(20, false)',
        expected: 6,
      },
      {
        id: 't2',
        label: 'Caso borde exacto: $50 (no VIP) -> $0',
        isEdgeCase: true,
        callExpr: 'costoEnvio(50, false)',
        expected: 0,
      },
      {
        id: 't3',
        label: 'Cliente VIP con $15 -> $0',
        callExpr: 'costoEnvio(15, true)',
        expected: 0,
      },
      {
        id: 't4',
        label: 'Caso borde: monto 0 -> $0',
        isEdgeCase: true,
        callExpr: 'costoEnvio(0, false)',
        expected: 0,
      },
    ],
  },
  'm11-l7-ciclos-para-acumuladores': {
    functionName: 'sumarVentas',
    description:
      'Implementa `sumarVentas(ventas)` usando un acumulador que sume todos los montos positivos de un arreglo. Si la lista está vacía, devuelve `0`.',
    starterCode: `function sumarVentas(ventas) {
  // Recorre el arreglo con un ciclo y acumula solo montos > 0
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Ventas normales: [100, 50, 25] -> 175',
        callExpr: 'sumarVentas([100, 50, 25])',
        expected: 175,
      },
      {
        id: 't2',
        label: 'Caso borde: arreglo vacío [] -> 0',
        isEdgeCase: true,
        callExpr: 'sumarVentas([])',
        expected: 0,
      },
      {
        id: 't3',
        label: 'Caso borde: ignora reembolsos negativos [80, -20, 40] -> 120',
        isEdgeCase: true,
        callExpr: 'sumarVentas([80, -20, 40])',
        expected: 120,
      },
    ],
  },
  'm12-l2-tipos-y-casting': {
    functionName: 'parsearCantidad',
    description:
      'Implementa `parsearCantidad(texto)` que convierta un texto a número entero positivo (`parseInt`). Si no es un entero válido `>= 1`, devuelve `1` por defecto.',
    starterCode: `function parsearCantidad(texto) {
  // Convierte texto de formulario a entero >= 1 con fallback seguro
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Texto válido "4" -> 4',
        callExpr: 'parsearCantidad("4")',
        expected: 4,
      },
      {
        id: 't2',
        label: 'Caso borde: texto vacío "" -> 1',
        isEdgeCase: true,
        callExpr: 'parsearCantidad("")',
        expected: 1,
      },
      {
        id: 't3',
        label: 'Caso borde: cero o negativo "-3" -> 1',
        isEdgeCase: true,
        callExpr: 'parsearCantidad("-3")',
        expected: 1,
      },
    ],
  },
  'm12-l4-parametros-y-return': {
    functionName: 'aplicarDescuento',
    description:
      'Implementa `aplicarDescuento(precio, porcentaje)` que devuelva el precio final con descuento. Si `porcentaje < 0` o `porcentaje > 100`, devuelve el `precio` original.',
    starterCode: `function aplicarDescuento(precio, porcentaje) {
  // Devuelve precio con descuento; protege porcentajes fuera de 0..100
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Descuento normal: $100 con 20% -> 80',
        callExpr: 'aplicarDescuento(100, 20)',
        expected: 80,
      },
      {
        id: 't2',
        label: 'Caso borde: 0% -> 100',
        isEdgeCase: true,
        callExpr: 'aplicarDescuento(100, 0)',
        expected: 100,
      },
      {
        id: 't3',
        label: 'Caso borde: 150% inválido -> 100',
        isEdgeCase: true,
        callExpr: 'aplicarDescuento(100, 150)',
        expected: 100,
      },
    ],
  },
  'm12-l5-listas-arreglos': {
    functionName: 'filtrarEnStock',
    description:
      'Implementa `filtrarEnStock(productos)` que reciba objetos `{ nombre, stock }` y devuelva un arreglo con los nombres de los que tienen `stock > 0`. Si recibe `null` o vacío, devuelve `[]`.',
    starterCode: `function filtrarEnStock(productos) {
  // Devuelve solo los nombres de productos con stock > 0
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Filtra correctamente productos disponibles',
        callExpr: 'filtrarEnStock([{nombre:"Teclado",stock:4},{nombre:"Mouse",stock:0},{nombre:"Monitor",stock:2}])',
        expected: ['Teclado', 'Monitor'],
      },
      {
        id: 't2',
        label: 'Caso borde: lista vacía [] -> []',
        isEdgeCase: true,
        callExpr: 'filtrarEnStock([])',
        expected: [],
      },
      {
        id: 't3',
        label: 'Caso borde: entrada null -> []',
        isEdgeCase: true,
        callExpr: 'filtrarEnStock(null)',
        expected: [],
      },
    ],
  },
  'm12-l6-diccionarios-objetos': {
    functionName: 'contarPorEstado',
    description:
      'Implementa `contarPorEstado(pedidos)` que reciba un arreglo de estados (ej. `["pagado","pendiente","pagado"]`) y devuelva un objeto con el conteo por estado.',
    starterCode: `function contarPorEstado(pedidos) {
  // Construye un diccionario de frecuencias { estado: cantidad }
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Agrupa estados repetidos correctamente',
        callExpr: 'contarPorEstado(["pagado", "pendiente", "pagado"])',
        expected: { pagado: 2, pendiente: 1 },
      },
      {
        id: 't2',
        label: 'Caso borde: arreglo vacío [] -> {}',
        isEdgeCase: true,
        callExpr: 'contarPorEstado([])',
        expected: {},
      },
    ],
  },
  'm21-l3-encapsulacion-constructores': {
    functionName: 'crearCuenta',
    description:
      'Implementa `crearCuenta(saldoInicial)` que devuelva un objeto con `depositar(m)`, `retirar(m)` (no permite retirar más que el saldo ni montos `<= 0`) y `verSaldo()`.',
    starterCode: `function crearCuenta(saldoInicial) {
  let saldo = saldoInicial > 0 ? saldoInicial : 0;
  return {
    depositar(monto) {
      // Suma solo si monto > 0
    },
    retirar(monto) {
      // Resta solo si monto > 0 y monto <= saldo; devuelve true/false
    },
    verSaldo() {
      return saldo;
    }
  };
}`,
    tests: [
      {
        id: 't1',
        label: 'Depósito y retiro válido actualizan saldo',
        callExpr: '(() => { const c = crearCuenta(100); c.depositar(50); c.retirar(30); return c.verSaldo(); })()',
        expected: 120,
      },
      {
        id: 't2',
        label: 'Caso borde: rechaza sobregiro y protege saldo',
        isEdgeCase: true,
        callExpr: '(() => { const c = crearCuenta(50); const ok = c.retirar(80); return [ok, c.verSaldo()]; })()',
        expected: [false, 50],
      },
      {
        id: 't3',
        label: 'Caso borde: ignora depósito negativo',
        isEdgeCase: true,
        callExpr: '(() => { const c = crearCuenta(50); c.depositar(-20); return c.verSaldo(); })()',
        expected: 50,
      },
    ],
  },
  'm31-l1-pilas-lifo': {
    functionName: 'parentesisBalanceados',
    description:
      'Implementa `parentesisBalanceados(texto)` usando una pila (LIFO) para validar si todos los `(` tienen su `)` correspondiente en orden correcto.',
    starterCode: `function parentesisBalanceados(texto) {
  // Usa un arreglo como pila: push en '(' y pop en ')'
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Expresión balanceada "(a + (b * c))" -> true',
        callExpr: 'parentesisBalanceados("(a + (b * c))")',
        expected: true,
      },
      {
        id: 't2',
        label: 'Caso borde: cierre antes de apertura ")(" -> false',
        isEdgeCase: true,
        callExpr: 'parentesisBalanceados(")(")',
        expected: false,
      },
      {
        id: 't3',
        label: 'Caso borde: falta cerrar "((a+b)" -> false',
        isEdgeCase: true,
        callExpr: 'parentesisBalanceados("((a+b)")',
        expected: false,
      },
    ],
  },
  'm31-l4-tablas-hash': {
    functionName: 'tieneDuplicados',
    description:
      'Implementa `tieneDuplicados(ids)` usando un `Set` (tabla hash O(1)) que devuelva `true` si algún elemento se repite y `false` si todos son únicos.',
    starterCode: `function tieneDuplicados(ids) {
  // Usa Set para detectar duplicados en tiempo O(n)
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Detecta ID repetido ["a","b","a"] -> true',
        callExpr: 'tieneDuplicados(["a", "b", "a"])',
        expected: true,
      },
      {
        id: 't2',
        label: 'Todos únicos [1, 2, 3] -> false',
        callExpr: 'tieneDuplicados([1, 2, 3])',
        expected: false,
      },
      {
        id: 't3',
        label: 'Caso borde: lista vacía [] -> false',
        isEdgeCase: true,
        callExpr: 'tieneDuplicados([])',
        expected: false,
      },
    ],
  },
  'm51-l1-casos-prueba': {
    functionName: 'esMayorDeEdad',
    description:
      'Implementa `esMayorDeEdad(edad)` que devuelva `true` solo si `edad` es un número finito `>= 18` y `<= 120`.',
    starterCode: `function esMayorDeEdad(edad) {
  // Valida tipo numérico y valores límite (17, 18, negativos, texto)
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Caso borde inferior: 17 -> false',
        isEdgeCase: true,
        callExpr: 'esMayorDeEdad(17)',
        expected: false,
      },
      {
        id: 't2',
        label: 'Caso borde exacto: 18 -> true',
        isEdgeCase: true,
        callExpr: 'esMayorDeEdad(18)',
        expected: true,
      },
      {
        id: 't3',
        label: 'Caso borde inválido: -5 -> false',
        isEdgeCase: true,
        callExpr: 'esMayorDeEdad(-5)',
        expected: false,
      },
      {
        id: 't4',
        label: 'Caso borde texto: "18" -> false (estricto)',
        isEdgeCase: true,
        callExpr: 'esMayorDeEdad("18")',
        expected: false,
      },
    ],
  },
  'm51-l3-pruebas-unitarias': {
    functionName: 'calcularIva',
    description:
      'Implementa `calcularIva(subtotal, tasa)` (por defecto `tasa = 0.16`) redondeado a 2 decimales (`Math.round(x * 100) / 100`). Si `subtotal <= 0`, devuelve `0`.',
    starterCode: `function calcularIva(subtotal, tasa = 0.16) {
  // Función pura y determinista lista para pruebas unitarias AAA
  
}`,
    tests: [
      {
        id: 't1',
        label: 'Cálculo estándar: $100 al 16% -> 16',
        callExpr: 'calcularIva(100)',
        expected: 16,
      },
      {
        id: 't2',
        label: 'Decimales exactos: $19.99 al 16% -> 3.2',
        isEdgeCase: true,
        callExpr: 'calcularIva(19.99, 0.16)',
        expected: 3.2,
      },
      {
        id: 't3',
        label: 'Caso borde: subtotal negativo -> 0',
        isEdgeCase: true,
        callExpr: 'calcularIva(-50)',
        expected: 0,
      },
    ],
  },
};

export const JS_REAL_TEST_SUITES: Record<string, LessonRealJsSuite> = {
  ...JS_REAL_TEST_SUITES_BASE,
  ...JS_REAL_TEST_SUITES_EXTRA,
};
