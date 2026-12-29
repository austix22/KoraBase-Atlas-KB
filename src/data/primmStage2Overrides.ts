import { LessonCommonMistakeBlock, PredictionGateSpec } from '../types/atlas';

export interface Stage2PrimmOverride {
  predictionGate: PredictionGateSpec;
  commonMistake: LessonCommonMistakeBlock;
}

/**
 * Bespoke predictionGate + commonMistake blocks for all 22 Stage 2 lessons
 * (2.1 POO, 2.2 NoSQL, 2.3 DBA, 2.4 Git y Terminal).
 */
export const STAGE2_PRIMM_OVERRIDES: Record<string, Stage2PrimmOverride> = {
  // === 2.1 Lenguajes y POO (6/6) ===
  'm21-l1-tipos-memoria': {
    predictionGate: {
      question: '¿Qué imprime `print(original)` después de ejecutar `copia.append(3)`?',
      codeLanguage: 'Python',
      codeLines: [
        'original = [1, 2]',
        'copia = original',
        'copia.append(3)',
        'print(original)',
      ],
      options: [
        { id: 'a', label: '[1, 2, 3] (ambas variables apuntan a la misma lista en memoria)', isCorrect: true },
        { id: 'b', label: '[1, 2] (original no cambió)', isCorrect: false, whyTrap: '`copia = original` NO crea una nueva lista; solo copia la referencia al mismo espacio en heap.' },
        { id: 'c', label: 'TypeError', isCorrect: false, whyTrap: 'El código es válido; simplemente muta la misma lista referenciada por ambos nombres.' },
      ],
      stepByStepTrace: [
        '1. `original` apunta al arreglo `[1, 2]` en memoria.',
        '2. `copia = original` copia la dirección de memoria (mismo arreglo).',
        '3. `copia.append(3)` modifica ese único arreglo → `original` ahora ve `[1, 2, 3]`.',
      ],
      explanation: 'Las listas se asignan por referencia; usa `copia = original.copy()` o `[...original]` para clonar.',
    },
    commonMistake: {
      title: 'Mutar una lista compartida creyendo que `b = a` hizo una copia',
      language: 'Python',
      brokenCode: 'def agregar(lista, item):\n    nueva = lista\n    nueva.append(item)\n    return nueva',
      symptomOutput: 'La lista original del caller también quedó modificada inesperadamente',
      fixedCode: 'def agregar(lista, item):\n    return [*lista, item]',
      whyItHappens: 'Asignar una lista copia su referencia en el heap; clonar antes de modificar evita efectos secundarios.',
    },
  },

  'm21-l2-clases-objetos': {
    predictionGate: {
      question: 'Si creas dos instancias `p1` y `p2` de `Producto`, ¿qué imprime la última línea?',
      codeLanguage: 'Python',
      codeLines: [
        'class Producto:',
        '    def __init__(self, nombre, precio):',
        '        self.nombre = nombre',
        '        self.precio = precio',
        'p1 = Producto("Teclado", 100)',
        'p2 = Producto("Mouse", 40)',
        'p1.precio = 120',
        'print(p1.precio, p2.precio)',
      ],
      options: [
        { id: 'a', label: '120 40 (cada instancia tiene su propio estado en memoria)', isCorrect: true },
        { id: 'b', label: '120 120 (cambiar p1 cambia a p2)', isCorrect: false, whyTrap: 'Cada objeto creado con `Producto(...)` tiene sus propios atributos en `self`.' },
        { id: 'c', label: '100 40', isCorrect: false, whyTrap: '`p1.precio = 120` actualizó el atributo de la instancia `p1`.' },
      ],
      stepByStepTrace: [
        '1. `p1` y `p2` son dos objetos independientes en el heap.',
        '2. Cambiar `p1.precio` a `120` no afecta a `p2.precio` (`40`).',
      ],
      explanation: 'La clase es el plano compartido, pero cada instancia mantiene sus propios valores independientes.',
    },
    commonMistake: {
      title: 'Usar una lista mutable como atributo de clase compartido por todas las instancias',
      language: 'Python',
      brokenCode: 'class Carrito:\n    items = []  # ¡Compartido entre TODOS los usuarios!',
      symptomOutput: 'Lo que agrega el Usuario A aparece mágicamente en el carrito del Usuario B',
      fixedCode: 'class Carrito:\n    def __init__(self):\n        self.items = []',
      whyItHappens: 'Los atributos definidos a nivel de clase se comparten entre todas las instancias; inicializa el estado propio siempre dentro de `__init__`.',
    },
  },

  'm21-l3-encapsulacion-constructores': {
    predictionGate: {
      question: 'Si `saldo = 50` y llamas `retirar(80)`, ¿qué devuelve el método encapsulado y en cuánto queda el saldo?',
      codeLanguage: 'Python',
      codeLines: [
        'def retirar(self, monto):',
        '    if monto <= 0 or monto > self._saldo:',
        '        return False',
        '    self._saldo -= monto',
        '    return True',
      ],
      options: [
        { id: 'a', label: 'Devuelve False y el saldo sigue intacto en 50', isCorrect: true },
        { id: 'b', label: 'Devuelve True y el saldo queda en -30', isCorrect: false, whyTrap: 'La guarda `monto > self._saldo` bloquea el retiro antes de restar.' },
        { id: 'c', label: 'Devuelve False y pone el saldo en 0', isCorrect: false, whyTrap: 'Al retornar temprano, `_saldo` no se modifica en absoluto.' },
      ],
      stepByStepTrace: [
        '1. Evalúa `80 > 50` → `True`.',
        '2. Ejecuta `return False` sin tocar `self._saldo`.',
      ],
      explanation: 'La encapsulación protege invariantes de dominio (nunca permitir saldo negativo) centralizando la validación.',
    },
    commonMistake: {
      title: 'Permitir mutación directa del saldo saltándose las validaciones',
      language: 'Python',
      brokenCode: 'cuenta.saldo -= 80  # Deja saldo en -30 sin ninguna validación',
      symptomOutput: 'Saldo negativo (-30) registrado en memoria/BD',
      fixedCode: 'ok = cuenta.retirar(80)  # Rechaza sobregiro devolviendo False',
      whyItHappens: 'Exponer estado interno sin métodos validados permite que cualquier punto del código viole reglas del negocio.',
    },
  },

  'm21-l4-herencia-polimorfismo': {
    predictionGate: {
      question: 'Al llamar `calcular_envio("digital", 5)` con estrategias polimórficas, ¿qué devuelve?',
      codeLanguage: 'Python',
      codeLines: [
        'ESTRATEGIAS = {',
        '    "estandar": lambda kg: 5 + max(0, kg),',
        '    "express": lambda kg: 12 + max(0, kg) * 2,',
        '    "digital": lambda kg: 0,',
        '}',
        'print(ESTRATEGIAS["digital"](5))',
      ],
      options: [
        { id: 'a', label: '0', isCorrect: true },
        { id: 'b', label: '10', isCorrect: false, whyTrap: 'La estrategia `"digital"` siempre retorna `0` sin importar el peso.' },
        { id: 'c', label: '22', isCorrect: false, whyTrap: '`22` sería el resultado de `"express"`, no de `"digital"`.' },
      ],
      stepByStepTrace: [
        '1. Busca la clave `"digital"` en `ESTRATEGIAS`.',
        '2. Invoca la función asociada con `5` → devuelve `0`.',
      ],
      explanation: 'El polimorfismo / patrón Estrategia permite agregar nuevos comportamientos sin llenar tu código de `if/elif` repetidos.',
    },
    commonMistake: {
      title: 'Duplicar cascadas largas de `if/elif` por tipo en 6 archivos distintos',
      language: 'Python',
      brokenCode: 'if tipo == "estandar": ...\nelif tipo == "express": ...\n# Repetido en carrito, factura y correo',
      symptomOutput: 'Al agregar un nuevo tipo de envío, olvidas actualizar 2 archivos y falla en producción',
      fixedCode: 'estrategia = ESTRATEGIAS.get(tipo)\nif not estrategia: raise ValueError("Tipo inválido")',
      whyItHappens: 'Centralizar la selección por tipo en polimorfismo o un mapa de estrategias evita divergencias.',
    },
  },

  'm21-l5-errores-archivos': {
    predictionGate: {
      question: '¿Qué devuelve `parsear("{roto", {"ok": False})` con este bloque `try / except`?',
      codeLanguage: 'Python',
      codeLines: [
        'import json',
        'def parsear(texto, respaldo):',
        '    try:',
        '        return json.loads(texto)',
        '    except (json.JSONDecodeError, TypeError):',
        '        return respaldo',
      ],
      options: [
        { id: 'a', label: '{"ok": False} (captura el error y devuelve el respaldo sin crashear)', isCorrect: true },
        { id: 'b', label: 'Detiene todo el programa con JSONDecodeError', isCorrect: false, whyTrap: 'El bloque `except` atrapa precisamente `JSONDecodeError` y retorna `respaldo`.' },
        { id: 'c', label: 'Devuelve None', isCorrect: false, whyTrap: 'El `except` devuelve explícitamente el parámetro `respaldo`.' },
      ],
      stepByStepTrace: [
        '1. `json.loads("{roto")` lanza `JSONDecodeError`.',
        '2. Entra al bloque `except` y devuelve `{"ok": False}`.',
      ],
      explanation: 'Capturar excepciones específicas en fronteras externas (JSON, archivos, red) evita caídas inesperadas.',
    },
    commonMistake: {
      title: 'Tragar cualquier error con `except: pass` sin registro ni respaldo',
      language: 'Python',
      brokenCode: 'try:\n    config = json.loads(raw)\nexcept:\n    pass  # config queda sin definir o roto en silencio',
      symptomOutput: 'NameError posterior lejos del origen real del problema',
      fixedCode: 'try:\n    config = json.loads(raw)\nexcept json.JSONDecodeError:\n    config = DEFAULT_CONFIG',
      whyItHappens: 'Un `except` vacío esconde el fallo real y convierte un error claro en un bug misterioso más adelante.',
    },
  },

  'm21-l6-organizacion-proyecto': {
    predictionGate: {
      question: 'Si `a.py` importa a `b.py` y `b.py` importa a `a.py`, ¿qué problema de organización ocurre?',
      codeLanguage: 'Python',
      codeLines: [
        '# a.py: from b import calcular_iva',
        '# b.py: from a import validar_pedido',
        '# Al ejecutar a.py:',
      ],
      options: [
        { id: 'a', label: 'Importación circular (ImportError / referencia indefinida al cargar)', isCorrect: true },
        { id: 'b', label: 'Python fusiona ambos archivos automáticamente sin problema', isCorrect: false, whyTrap: 'Los ciclos de importación suelen fallar porque el módulo aún está a medio inicializar.' },
        { id: 'c', label: 'El programa corre el doble de rápido', isCorrect: false, whyTrap: 'El acoplamiento circular rompe la carga de módulos y dificulta pruebas.' },
      ],
      stepByStepTrace: [
        '1. `a.py` comienza a cargar y pide `b.py`.',
        '2. `b.py` pide `validar_pedido` de `a.py`, que aún no terminó de definirse → `ImportError`.',
      ],
      explanation: 'Mantén un grafo de dependencias en un solo sentido extrayendo utilidades compartidas a un módulo común.',
    },
    commonMistake: {
      title: 'Acoplar rutas, validación y base de datos en un solo archivo gigante',
      language: 'Python',
      brokenCode: '# app.py (1,800 líneas mezclando HTTP, SQL y reglas de negocio)',
      symptomOutput: 'Conflictos constantes en Git e imposibilidad de testear funciones puras',
      fixedCode: '# validators.py -> services.py -> repositories.py -> routes.py',
      whyItHappens: 'Sin separación por responsabilidades cada cambio afecta todo el archivo.',
    },
  },

  // === 2.2 NoSQL (5/5) ===
  'm22-l1-nosql-vs-sql': {
    predictionGate: {
      question: '¿En cuál de estos dos casos elegir SQL relacional (PostgreSQL) te ahorra bugs críticos desde el día 1?',
      codeLanguage: 'Arquitectura',
      codeLines: [
        'Caso 1: Transferencias entre cuentas bancarias con saldos e historial contable.',
        'Caso 2: Caché temporal de sesiones de usuario que expiran en 30 minutos.',
      ],
      options: [
        { id: 'a', label: 'SQL (PostgreSQL) para el Caso 1 (ACID); Redis/NoSQL para el Caso 2', isCorrect: true },
        { id: 'b', label: 'Redis para saldos bancarios y PostgreSQL solo para sesiones efímeras', isCorrect: false, whyTrap: 'Saldos bancarios requieren atomicidad ACID y durabilidad en disco, no caché volátil.' },
        { id: 'c', label: 'Guardar ambos en archivos `.txt` locales', isCorrect: false, whyTrap: 'Archivos planos no soportan concurrencia ni transacciones.' },
      ],
      stepByStepTrace: [
        '1. Caso 1 requiere transacciones ACID + integridad referencial → SQL.',
        '2. Caso 2 requiere lecturas <1 ms + expiración TTL → Redis.',
      ],
      explanation: 'Cada motor resuelve un problema distinto: elige por requisitos de consistencia y patrones de acceso, no por moda.',
    },
    commonMistake: {
      title: 'Elegir una base NoSQL sin transacciones para operaciones financieras multi-registro',
      language: 'JavaScript',
      brokenCode: 'await cuentas.updateOne({id: A}, {$inc: {saldo: -100}});\n// Si cae la red aquí, B nunca recibe los +100',
      symptomOutput: 'Dinero desaparecido sin rollback automático',
      fixedCode: '-- En PostgreSQL:\nBEGIN; UPDATE cuentas ...; UPDATE cuentas ...; COMMIT;',
      whyItHappens: 'Dos escrituras independientes sin transacción atómica pueden quedar a medias ante cualquier fallo de red.',
    },
  },

  'm22-l2-documentos-colecciones': {
    predictionGate: {
      question: 'En MongoDB, si un documento antiguo no tiene el campo `items`, ¿qué pasa al ejecutar `doc.items.length` en JS?',
      codeLanguage: 'JavaScript',
      codeLines: [
        'const doc = { _id: "p2", cliente: "Ana" }; // Sin campo items',
        'console.log(doc.items.length);',
      ],
      options: [
        { id: 'a', label: 'Lanza TypeError: Cannot read properties of undefined (reading "length")', isCorrect: true },
        { id: 'b', label: 'Imprime 0 automáticamente', isCorrect: false, whyTrap: 'En un esquema flexible `doc.items` puede ser `undefined`; leer `.length` lanza `TypeError`.' },
        { id: 'c', label: 'Crea el arreglo vacío dentro de MongoDB', isCorrect: false, whyTrap: 'Leer una propiedad nunca crea campos en la base de datos.' },
      ],
      stepByStepTrace: [
        '1. `doc.items` evalúa a `undefined`.',
        '2. Acceder a `undefined.length` lanza `TypeError`.',
      ],
      explanation: 'Como los documentos NoSQL pueden evolucionar entre versiones, protege siempre lecturas con `doc?.items ?? []`.',
    },
    commonMistake: {
      title: 'Asumir que todos los documentos de una colección tienen exactamente los mismos campos',
      language: 'JavaScript',
      brokenCode: 'const total = doc.items.reduce((s, i) => s + i.precio, 0);',
      symptomOutput: 'TypeError cuando llega un documento antiguo sin `items`',
      fixedCode: 'const items = Array.isArray(doc?.items) ? doc.items : [];',
      whyItHappens: 'La flexibilidad de esquema obliga a validar o usar valores por defecto al leer documentos.',
    },
  },

  'm22-l3-clave-valor-redis': {
    predictionGate: {
      question: 'Si guardas `SET cache:prod:1 "{...}" EX 60`, ¿qué devuelve `GET cache:prod:1` a los 65 segundos?',
      codeLanguage: 'Redis CLI',
      codeLines: [
        'SET cache:prod:1 \'{"precio": 45}\' EX 60',
        '# Pasan 65 segundos...',
        'GET cache:prod:1',
      ],
      options: [
        { id: 'a', label: '(nil) — la clave expiró automáticamente tras 60s (Cache Miss)', isCorrect: true },
        { id: 'b', label: '{"precio": 45} para siempre', isCorrect: false, whyTrap: '`EX 60` fijó un TTL de 60 segundos; al segundo 65 ya expiró.' },
        { id: 'c', label: 'Error de conexión a PostgreSQL', isCorrect: false, whyTrap: 'Redis simplemente devuelve `(nil)` indicando que debes recargar el dato desde la BD.' },
      ],
      stepByStepTrace: [
        '1. `EX 60` programa la expiración a los 60 s.',
        '2. Al segundo 65, `GET` devuelve `(nil)` y tu app recarga el dato fresco.',
      ],
      explanation: 'El patrón Cache-Aside usa TTL para que los datos en RAM nunca se queden desactualizados ni llenen la memoria.',
    },
    commonMistake: {
      title: 'Guardar entradas en Redis sin TTL (`EX`)',
      language: 'Redis CLI',
      brokenCode: 'SET cache:catalogo:todo "{...}"   # Sin expiración',
      symptomOutput: 'RAM al 100% (OOM) y datos viejos mostrados durante meses',
      fixedCode: 'SET cache:catalogo:todo "{...}" EX 300',
      whyItHappens: 'Sin TTL las claves se acumulan indefinidamente en memoria hasta saturar Redis.',
    },
  },

  'm22-l4-modelado-sin-tablas': {
    predictionGate: {
      question: '¿Por qué embeber un arreglo `logs_clics: [...]` que crece indefinidamente dentro del documento `usuario` falla en producción?',
      codeLanguage: 'MongoDB',
      codeLines: [
        '{',
        '  "_id": "u_42",',
        '  "nombre": "Ana",',
        '  "logs_clics": [ /* 250,000 eventos y creciendo... */ ]',
        '}',
      ],
      options: [
        { id: 'a', label: 'Supera el límite BSON de 16 MB y vuelve lentísima cada lectura del perfil de usuario', isCorrect: true },
        { id: 'b', label: 'MongoDB prohíbe usar arreglos dentro de documentos', isCorrect: false, whyTrap: 'Arreglos pequeños y acotados (ej. 3 direcciones) sí son ideales para embeber.' },
        { id: 'c', label: 'Borra el campo `nombre` automáticamente', isCorrect: false, whyTrap: 'Rechaza las escrituras nuevas al exceder 16 MB.' },
      ],
      stepByStepTrace: [
        '1. Cada clic añade ~100 bytes al mismo documento.',
        '2. Al pasar 16 MB, toda escritura sobre `u_42` falla con error del servidor.',
      ],
      explanation: 'Embebe listas acotadas; referencia una colección aparte (`eventos`) para colecciones que crecen sin límite.',
    },
    commonMistake: {
      title: 'Embeber relaciones 1-a-millones dentro de un solo documento',
      language: 'JavaScript',
      brokenCode: 'db.usuarios.updateOne({_id}, {$push: {eventos: nuevoEvento}});',
      symptomOutput: 'MongoServerError: Document size exceeds maximum BSON size of 16MB',
      fixedCode: 'db.eventos.insertOne({ usuarioId: _id, ...nuevoEvento });',
      whyItHappens: 'Los arreglos sin límite (*unbounded arrays*) rompen el límite físico de documento y degradan el rendimiento.',
    },
  },

  'm22-l5-consistencia-casos': {
    predictionGate: {
      question: 'Un usuario actualiza su nombre en el nodo Primario y 80 ms después su navegador lee de una Réplica con 400 ms de lag. ¿Qué ve?',
      codeLanguage: 'Arquitectura',
      codeLines: [
        't=0ms:   POST /perfil -> PRIMARY (nombre = "Ana Gómez")',
        't=80ms:  GET  /perfil -> REPLICA (lag = 400ms)',
      ],
      options: [
        { id: 'a', label: 'Ve el nombre anterior (lectura obsoleta / stale read por consistencia eventual)', isCorrect: true },
        { id: 'b', label: 'Ve siempre "Ana Gómez" al instante', isCorrect: false, whyTrap: 'A los 80 ms la replicación asíncrona (400 ms) todavía no llegó a la réplica.' },
        { id: 'c', label: 'La réplica borra la cuenta del usuario', isCorrect: false, whyTrap: 'Solo devuelve la versión anterior hasta que llegue el cambio 320 ms después.' },
      ],
      stepByStepTrace: [
        '1. El Primario confirma la escritura en t=0 ms.',
        '2. La Réplica aún tiene el estado previo hasta t=400 ms.',
        '3. La lectura en t=80 ms devuelve el dato anterior.',
      ],
      explanation: 'Garantiza *read-your-own-writes* devolviendo el objeto actualizado en el POST o leyendo del primario tras escribir.',
    },
    commonMistake: {
      title: 'Asumir consistencia inmediata al leer de réplicas justo después de escribir',
      language: 'JavaScript',
      brokenCode: 'await primaryDb.updateProfile(id, data);\nreturn replicaDb.getProfile(id); // Puede devolver datos viejos',
      symptomOutput: 'El usuario cree que su cambio no se guardó y vuelve a enviar el formulario',
      fixedCode: 'const updated = await primaryDb.updateProfile(id, data);\nreturn updated;',
      whyItHappens: 'La replicación asíncrona siempre tiene un retardo de milisegundos.',
    },
  },

  // === 2.3 DBA (5/5) ===
  'm23-l1-usuarios-roles': {
    predictionGate: {
      question: 'Si el servicio de reportes se conecta con `bi_ro` (solo `GRANT SELECT`), ¿qué ocurre si un bug intenta ejecutar `DELETE FROM clientes;`?',
      codeLanguage: 'SQL',
      codeLines: [
        'CREATE ROLE bi_ro LOGIN PASSWORD \'...\';',
        'GRANT SELECT ON ALL TABLES IN SCHEMA public TO bi_ro;',
        '-- Como bi_ro:',
        'DELETE FROM clientes;',
      ],
      options: [
        { id: 'a', label: 'PostgreSQL bloquea la operación con `permission denied for table clientes`', isCorrect: true },
        { id: 'b', label: 'Borra todas las filas porque `bi_ro` tiene acceso de lectura', isCorrect: false, whyTrap: '`GRANT SELECT` permite únicamente leer, jamás modificar ni borrar.' },
        { id: 'c', label: 'Borra solo la primera fila', isCorrect: false, whyTrap: 'Rechaza toda la sentencia antes de tocar una sola fila.' },
      ],
      stepByStepTrace: [
        '1. El motor verifica permisos del rol `bi_ro` sobre `clientes`.',
        '2. No tiene privilegio `DELETE` → rechaza la sentencia.',
      ],
      explanation: 'El principio de mínimo privilegio limita el daño de bugs o credenciales comprometidas.',
    },
    commonMistake: {
      title: 'Conectar todos los microservicios y scripts con el superusuario `postgres`',
      language: 'Env',
      brokenCode: 'DATABASE_URL=postgres://postgres:secret@db:5432/prod',
      symptomOutput: 'Un script de analítica accidentalmente ejecuta DROP TABLE en producción',
      fixedCode: 'BI_DATABASE_URL=postgres://bi_readonly:secret@db:5432/prod',
      whyItHappens: 'Usar superusuario para todo elimina la red de contención de permisos de la base de datos.',
    },
  },

  'm23-l2-backups-restauracion': {
    predictionGate: {
      question: 'Tienes backups diarios a las 02:00 AM y el disco falla a las 02:00 PM (12 horas después). ¿Cuál es tu pérdida real (RPO)?',
      codeLanguage: 'Operaciones DBA',
      codeLines: [
        'Último backup exitoso: 02:00 AM',
        'Fallo total de disco: 02:00 PM (sin WAL / PITR)',
      ],
      options: [
        { id: 'a', label: 'Pierdes 12 horas de pedidos/datos (desde las 02:00 AM hasta las 02:00 PM)', isCorrect: true },
        { id: 'b', label: '0 minutos perdidos', isCorrect: false, whyTrap: 'Sin archivado continuo de WAL (PITR), todo lo escrito tras las 02:00 AM se perdió.' },
        { id: 'c', label: 'Pierdes toda la historia desde el inicio del proyecto', isCorrect: false, whyTrap: 'El backup de las 02:00 AM recupera todo lo anterior a esa hora.' },
      ],
      stepByStepTrace: [
        '1. Restauras el estado exacto de las 02:00 AM.',
        '2. Las transacciones entre 02:00 AM y 02:00 PM no estaban respaldadas.',
      ],
      explanation: 'Para lograr RPO de segundos/minutos en producción se combina backup completo + WAL archiving (PITR).',
    },
    commonMistake: {
      title: 'Tener un cron de backup sin verificar tamaño ni probar restauración',
      language: 'Bash',
      brokenCode: '0 2 * * * pg_dump prod > /backups/prod.sql  # Si falla, sobrescribe con 0 bytes',
      symptomOutput: 'El día del desastre el respaldo pesa 0 bytes',
      fixedCode: 'pg_dump prod > /tmp/prod.sql && test -s /tmp/prod.sql && aws s3 cp /tmp/prod.sql s3://backups/',
      whyItHappens: 'Un respaldo no verificado ni probado con restore real equivale a no tener respaldo.',
    },
  },

  'm23-l3-indices-rendimiento': {
    predictionGate: {
      question: 'Al crear un índice sobre `pedidos(customer_email)` en una tabla de 1.4M filas, ¿cómo cambia el plan de ejecución de `WHERE customer_email = ...`?',
      codeLanguage: 'SQL',
      codeLines: [
        'CREATE INDEX idx_pedidos_email ON pedidos(customer_email);',
        'EXPLAIN QUERY PLAN',
        'SELECT * FROM pedidos WHERE customer_email = \'ana@demo.com\';',
      ],
      options: [
        { id: 'a', label: 'Pasa de SCAN completo (O(n)) a SEARCH usando índice B-Tree (O(log n))', isCorrect: true },
        { id: 'b', label: 'Sigue leyendo las 1.4 millones de filas igual', isCorrect: false, whyTrap: 'Con el índice B-Tree, el motor salta directo a las filas de `ana@demo.com` en pocos saltos.' },
        { id: 'c', label: 'Elimina las filas que no coinciden con `ana@demo.com`', isCorrect: false, whyTrap: 'Un índice es una estructura auxiliar de búsqueda; nunca borra datos.' },
      ],
      stepByStepTrace: [
        '1. Sin índice: lectura secuencial de 1.4M filas (~4,800 ms).',
        '2. Con índice B-Tree: ~20 comparaciones logarítmicas (~6 ms).',
      ],
      explanation: 'Un índice bien elegido sobre columnas de filtro (`WHERE` / `JOIN`) acelera lecturas órdenes de magnitud.',
    },
    commonMistake: {
      title: 'Ejecutar `CREATE INDEX` sin `CONCURRENTLY` en PostgreSQL en producción',
      language: 'SQL',
      brokenCode: 'CREATE INDEX idx_pedidos_email ON pedidos(customer_email); -- Bloquea escrituras en Postgres',
      symptomOutput: 'Timeouts 504 masivos en checkout mientras se construye el índice',
      fixedCode: 'CREATE INDEX CONCURRENTLY idx_pedidos_email ON pedidos(customer_email);',
      whyItHappens: 'El índice estándar bloquea `INSERT`/`UPDATE` en tablas grandes; `CONCURRENTLY` construye el índice sin detener escrituras.',
    },
  },

  'm23-l4-transacciones-bloqueos': {
    predictionGate: {
      question: 'Si ejecutas `BEGIN`, descuentas `$100` de la cuenta 1 y luego ejecutas `ROLLBACK;`, ¿en cuánto queda la cuenta 1 (inicial `$500`)?',
      codeLanguage: 'SQL',
      codeLines: [
        'BEGIN TRANSACTION;',
        'UPDATE cuentas SET saldo = saldo - 100 WHERE id = 1;',
        'ROLLBACK;',
        'SELECT saldo FROM cuentas WHERE id = 1;',
      ],
      options: [
        { id: 'a', label: '500 (ROLLBACK revierte todos los cambios no confirmados)', isCorrect: true },
        { id: 'b', label: '400', isCorrect: false, whyTrap: '`ROLLBACK` deshace todas las escrituras desde `BEGIN TRANSACTION`.' },
        { id: 'c', label: '0', isCorrect: false, whyTrap: 'La tabla vuelve exactamente al estado previo al `BEGIN`.' },
      ],
      stepByStepTrace: [
        '1. `BEGIN` abre la transacción.',
        '2. `UPDATE` modifica tentativamente a 400.',
        '3. `ROLLBACK` revierte → vuelve a `500`.',
      ],
      explanation: 'La atomicidad (`BEGIN ... COMMIT / ROLLBACK`) garantiza que nunca queden transferencias a medias.',
    },
    commonMistake: {
      title: 'Hacer llamadas HTTP lentas a terceros manteniendo una transacción SQL abierta',
      language: 'JavaScript',
      brokenCode: 'await db.query("BEGIN");\nawait db.query("UPDATE ...");\nawait fetch("https://pasarela-lenta.com"); // Bloquea filas 5 segundos!\nawait db.query("COMMIT");',
      symptomOutput: 'Pool de conexiones agotado y deadlocks bajo carga concurrente',
      fixedCode: '// Haz la llamada externa fuera de la transacción y abre BEGIN solo para las escrituras SQL rápidas',
      whyItHappens: 'Mientras una transacción está abierta, retiene una conexión del pool y bloqueos sobre filas.',
    },
  },

  'm23-l5-mantenimiento-dba': {
    predictionGate: {
      question: 'Al agregar `activo INTEGER NOT NULL DEFAULT 1` a una tabla `usuarios` que ya tiene 2 filas, ¿qué valor reciben las filas existentes?',
      codeLanguage: 'SQL',
      codeLines: [
        'ALTER TABLE usuarios',
        'ADD COLUMN activo INTEGER NOT NULL DEFAULT 1;',
        'SELECT id, activo FROM usuarios;',
      ],
      options: [
        { id: 'a', label: 'Ambas filas existentes reciben `1` automáticamente sin perder datos', isCorrect: true },
        { id: 'b', label: 'Se borran las 2 filas existentes para poder agregar la columna', isCorrect: false, whyTrap: '`ALTER TABLE ADD COLUMN ... DEFAULT` conserva todos los registros existentes.' },
        { id: 'c', label: 'Quedan con `NULL`', isCorrect: false, whyTrap: 'La cláusula `DEFAULT 1` rellena automáticamente las filas existentes.' },
      ],
      stepByStepTrace: [
        '1. El esquema añade `activo` con valor por defecto `1`.',
        '2. Todas las filas previas reflejan `activo = 1` sin pérdida de datos.',
      ],
      explanation: 'Añadir columnas con `DEFAULT` es una migración aditiva segura para producción.',
    },
    commonMistake: {
      title: 'Renombrar o borrar una columna en producción antes de actualizar el código',
      language: 'SQL',
      brokenCode: 'ALTER TABLE usuarios DROP COLUMN telefono; -- Mientras el código v1 aún lee `telefono`',
      symptomOutput: 'Errores 500 inmediatos: column "telefono" does not exist',
      fixedCode: '-- Patrón Expand-Contract: 1) agrega columna nueva, 2) despliega código nuevo, 3) retira la vieja después',
      whyItHappens: 'Durante un despliegue conviven brevemente código viejo y esquema nuevo; haz migraciones compatibles hacia atrás.',
    },
  },

  // === 2.4 Git y Terminal (6/6) ===
  'm24-l1-comandos-terminal': {
    predictionGate: {
      question: 'Estás en `/home/dev/app/src` y ejecutas `cd .. && pwd`. ¿Qué directorio imprime?',
      codeLanguage: 'Bash',
      codeLines: [
        '# Directorio actual: /home/dev/app/src',
        'cd ..',
        'pwd',
      ],
      options: [
        { id: 'a', label: '/home/dev/app', isCorrect: true },
        { id: 'b', label: '/home/dev/app/src', isCorrect: false, whyTrap: '`..` sube un nivel hacia la carpeta padre (`/home/dev/app`).' },
        { id: 'c', label: '/', isCorrect: false, whyTrap: 'Subir 1 nivel con `..` no salta hasta la raíz `/`; eso sería `cd /`.' },
      ],
      stepByStepTrace: [
        '1. Empiezas en `/home/dev/app/src`.',
        '2. `cd ..` sube al directorio padre `/home/dev/app`.',
        '3. `pwd` imprime `/home/dev/app`.',
      ],
      explanation: '`.` es el directorio actual, `..` es el directorio padre y `pwd` siempre confirma tu ubicación exacta.',
    },
    commonMistake: {
      title: 'Ejecutar scripts o borrados sin confirmar la carpeta actual con `pwd`',
      language: 'Bash',
      brokenCode: 'rm -rf build/  # Corriendo desde una carpeta distinta a la que creías',
      symptomOutput: 'Borrado accidental o fallo "No such file or directory"',
      fixedCode: 'pwd && ls && rm -rf ./dist',
      whyItHappens: 'Perder la noción del directorio de trabajo es el error más común en terminal.',
    },
  },

  'm24-l2-git-primer-commit': {
    predictionGate: {
      question: 'Editaste `a.js` y `b.js`, pero solo ejecutaste `git add a.js` y luego `git commit -m "feat: a"`. ¿Qué entra al commit?',
      codeLanguage: 'Git CLI',
      codeLines: [
        'git add a.js',
        'git commit -m "feat: agregar a"',
        'git status',
      ],
      options: [
        { id: 'a', label: 'Solo `a.js` entra al commit; `b.js` sigue modificado en tu carpeta sin commitear', isCorrect: true },
        { id: 'b', label: 'Ambos `a.js` y `b.js` entran al commit', isCorrect: false, whyTrap: '`git commit` solo guarda lo que preparaste explícitamente en el staging area con `git add`.' },
        { id: 'c', label: 'Git borra `b.js` de tu computadora', isCorrect: false, whyTrap: 'Git nunca borra archivos modificados al commitear otro archivo.' },
      ],
      stepByStepTrace: [
        '1. `git add a.js` coloca solo `a.js` en el staging area.',
        '2. `git commit` fotografía únicamente el staging area (`a.js`).',
        '3. `b.js` permanece intacto como cambio pendiente.',
      ],
      explanation: 'El staging area te permite dividir cambios en commits limpios y enfocados.',
    },
    commonMistake: {
      title: 'Hacer `git add .` sin `.gitignore` y subir `.env` al historial',
      language: 'Git CLI',
      brokenCode: 'git add . && git commit -m "primer commit"  # Incluyó .env con contraseñas',
      symptomOutput: 'Credenciales expuestas en el historial del repositorio',
      fixedCode: 'echo ".env\nnode_modules/" >> .gitignore && git status && git add src/ .gitignore',
      whyItHappens: 'Configurar `.gitignore` y revisar `git status` antes de `git commit` evita fugas irreversibles.',
    },
  },

  'm24-l3-ramas-merge': {
    predictionGate: {
      question: 'Creas la rama `feat/pago`, haces 1 commit ahí y vuelves a `main` (`git switch main`). ¿Dónde está tu commit nuevo?',
      codeLanguage: 'Git CLI',
      codeLines: [
        'git switch -c feat/pago',
        'git commit -am "feat: flujo pago"',
        'git switch main',
      ],
      options: [
        { id: 'a', label: 'A salvo en `feat/pago`; `main` sigue limpio exactamente como antes del cambio', isCorrect: true },
        { id: 'b', label: 'Se perdió al cambiar a `main`', isCorrect: false, whyTrap: 'Los commits en `feat/pago` quedan guardados en su rama hasta que decidas hacer merge.' },
        { id: 'c', label: 'Se fusionó automáticamente en `main`', isCorrect: false, whyTrap: 'Cambiar de rama con `git switch` nunca hace merge automático.' },
      ],
      stepByStepTrace: [
        '1. El commit avanza el puntero de `feat/pago`.',
        '2. `git switch main` mueve HEAD de regreso al último commit limpio de `main`.',
      ],
      explanation: 'Las ramas aíslan trabajo en progreso para que `main` permanezca siempre estable.',
    },
    commonMistake: {
      title: 'Programar features incompletas directamente en `main`',
      language: 'Git CLI',
      brokenCode: '# En main: 12 archivos editados a medias cuando llega un bug urgente',
      symptomOutput: 'No puedes desplegar el arreglo urgente sin subir código roto a producción',
      fixedCode: 'git switch -c feat/mi-tarea',
      whyItHappens: 'Mantener `main` limpio te permite crear ramas `fix/...` limpias en cualquier segundo.',
    },
  },

  'm24-l4-conflictos-resolucion': {
    predictionGate: {
      question: 'Tras un conflicto de merge en `pricing.ts`, ¿qué debes hacer DESPUÉS de editar el archivo y borrar `<<<<<<<`, `=======`, `>>>>>>>`?',
      codeLanguage: 'Git CLI',
      codeLines: [
        '# 1. Editaste pricing.ts combinando ambas lógicas y quitando marcadores',
        '# 2. Corriste los tests y pasaron en verde',
        '# 3. ¿Cuál comando finaliza el merge?',
      ],
      options: [
        { id: 'a', label: '`git add pricing.ts` y luego `git commit`', isCorrect: true },
        { id: 'b', label: '`git init` para reiniciar el repositorio', isCorrect: false, whyTrap: '`git init` no resuelve un merge; debes marcar el archivo resuelto con `git add` y confirmar con `git commit`.' },
        { id: 'c', label: 'Nada: guardar el archivo cierra el merge solo', isCorrect: false, whyTrap: 'Git espera `git add` + `git commit` para confirmar que resolviste el conflicto.' },
      ],
      stepByStepTrace: [
        '1. `git add pricing.ts` marca el conflicto como resuelto.',
        '2. `git commit` crea el commit de merge uniendo ambas ramas.',
      ],
      explanation: 'Un conflicto solo termina cuando limpias marcadores, pruebas el código, haces `git add` y `git commit`.',
    },
    commonMistake: {
      title: 'Dejar marcadores `<<<<<<<` dentro del código al resolver rápido',
      language: 'JavaScript',
      brokenCode: '<<<<<<< HEAD\nconst total = a + b;\n=======',
      symptomOutput: 'SyntaxError: Unexpected token "<<" al compilar',
      fixedCode: 'const total = (subtotal - descuento) * (1 + iva);',
      whyItHappens: 'Correr `npm run build` / tests antes de `git commit` atrapa cualquier marcador olvidado.',
    },
  },

  'm24-l5-remotos-pull-requests': {
    predictionGate: {
      question: '¿Qué diferencia práctica hay entre `git fetch` y `git pull`?',
      codeLanguage: 'Git CLI',
      codeLines: [
        'git fetch origin',
        '# vs',
        'git pull origin main',
      ],
      options: [
        { id: 'a', label: '`fetch` solo descarga los commits remotos para inspeccionarlos; `pull` descarga e integra automáticamente en tu rama actual', isCorrect: true },
        { id: 'b', label: '`fetch` sube tus cambios a GitHub y `pull` los borra', isCorrect: false, whyTrap: 'Para subir se usa `git push`; tanto `fetch` como `pull` traen datos del remoto.' },
        { id: 'c', label: 'Son exactamente idénticos', isCorrect: false, whyTrap: '`pull` equivale a `fetch` + `merge` (o `rebase`), modificando tu rama actual.' },
      ],
      stepByStepTrace: [
        '1. `git fetch` actualiza `origin/main` sin tocar tus archivos locales.',
        '2. `git pull` trae e intenta fusionar directamente en tu rama actual.',
      ],
      explanation: 'Usar `git fetch` te deja inspeccionar cambios remotos antes de mezclarlos en tu rama.',
    },
    commonMistake: {
      title: 'Ejecutar `git push --force` cuando Git rechaza por `non-fast-forward`',
      language: 'Git CLI',
      brokenCode: 'git push --force origin feat/compartida',
      symptomOutput: 'Borraste los commits que tu compañero acababa de subir al remoto',
      fixedCode: 'git pull --rebase origin feat/compartida && git push origin feat/compartida',
      whyItHappens: 'Integrar primero con `pull` preserva el trabajo de todo el equipo.',
    },
  },

  'm24-l6-flujo-equipo': {
    predictionGate: {
      question: 'Tienes 3 tareas independientes (migración SQL, refactor CSS y nueva vista). ¿Cómo se revisa y despliega con menos riesgo?',
      codeLanguage: 'Flujo Git',
      codeLines: [
        'Opción A: 1 PR gigante de 2,200 líneas con las 3 tareas juntas.',
        'Opción B: 3 PRs pequeños (<300 líneas), cada uno con sus tests y descripción clara.',
      ],
      options: [
        { id: 'a', label: 'Opción B: 3 PRs atómicos se revisan rápido, tienen menos conflictos y permiten revertir 1 cambio sin tumbar los demás', isCorrect: true },
        { id: 'b', label: 'Opción A: un PR de 2,200 líneas es más fácil de revisar a fondo', isCorrect: false, whyTrap: 'Los diffs gigantes saturan al revisor y esconden bugs críticos.' },
        { id: 'c', label: 'Subir las 3 directo a `main` sin PR', isCorrect: false, whyTrap: 'Saltarse PR y CI rompe la protección de `main`.' },
      ],
      stepByStepTrace: [
        '1. PRs pequeños reciben feedback real en minutos/horas.',
        '2. Si algo falla en producción, `git revert` aísla exactamente el cambio culpable.',
      ],
      explanation: 'PRs pequeños con un solo propósito aceleran el Code Review y reducen el riesgo en producción.',
    },
    commonMistake: {
      title: 'Abrir un PR sin descripción, sin evidencia y sin haber revisado tu propio diff',
      language: 'Markdown',
      brokenCode: 'Título PR: "cambios"\nDescripción: (vacía)',
      symptomOutput: 'El revisor pierde tiempo adivinando qué problema resuelve y cómo probarlo',
      fixedCode: 'Título: fix(checkout): evitar descuento > 100%\nContexto + Cambios + Evidencia + Cómo probar',
      whyItHappens: 'Revisar tu propio diff y escribir 4 líneas de contexto ahorra horas al equipo.',
    },
  },
};
