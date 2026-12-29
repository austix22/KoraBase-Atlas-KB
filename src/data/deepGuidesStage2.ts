import { LessonDeepGuide } from './deepGuidesTypes';

/**
 * 22 unique, hand-crafted deep guides covering 100% of Stage 2:
 * - Module 2.1 Lenguajes y POO (6/6)
 * - Module 2.2 Bases de Datos NoSQL (5/5)
 * - Module 2.3 Administración de Bases de Datos / DBA (5/5)
 * - Module 2.4 Git y Terminal básica (6/6)
 */
export const DEEP_GUIDES_STAGE_2: Record<string, LessonDeepGuide> = {
  // =========================================================================
  // MÓDULO 2.1 · LENGUAJES Y POO (6/6)
  // =========================================================================
  'm21-l1-tipos-memoria': {
    lessonId: 'm21-l1-tipos-memoria',
    moduleCode: '2.1',
    plainLanguage:
      'Copiar un número es como fotocopiar una hoja: si rayas la copia, el original sigue limpio. Copiar una lista u objeto sin clonar es como compartir un enlace de Google Docs: si editas desde el enlace, modificas el documento original que otros estaban usando.',
    underTheHood:
      'Los valores primitivos pequeños (`int`, `boolean`, `number`) suelen copiarse por valor en la pila (*stack*), mientras que las estructuras compuestas (listas, arreglos, objetos) viven en el *heap* y tus variables solo guardan la dirección de memoria (referencia). Si haces `b = a` sobre una lista, `a` y `b` apuntan exactamente al mismo bloque de memoria.',
    productionCase:
      'En React o un servicio de carrito, si haces `carritoCopia = carritoActual` y llamas `.push(item)`, mutas el estado original en silencio: React no detecta el cambio y la interfaz deja de actualizarse, o un filtro temporal borra productos del catálogo global.',
    whyItBreaks:
      'El fallo clásico es asumir que `nueva = original` crea una lista independiente. Regla práctica: cuando necesites modificar una lista u objeto sin afectar a quien lo pasó, clona explícitamente (`[...lista, nuevo]` en JS o `[*lista, nuevo]` / `lista.copy()` en Python).',
  },

  'm21-l2-clases-objetos': {
    lessonId: 'm21-l2-clases-objetos',
    moduleCode: '2.1',
    plainLanguage:
      'Una clase es como el plano arquitectónico de una casa: describe qué habitaciones (atributos) y qué acciones (métodos) tendrá, mientras que cada objeto instanciado es una casa real construida con ese plano y sus propios datos.',
    underTheHood:
      'Al instanciar (`Producto("Teclado", 100)` en Python o `new Producto("Teclado", 100)` en JS/Java/C#), el runtime reserva un bloque propio en el *heap* para ese objeto, ejecuta el constructor (`__init__` / `constructor`) y enlaza `self` / `this` a esa instancia específica. Los métodos se comparten desde la clase sin duplicar código por cada objeto.',
    productionCase:
      'En un sistema de facturación, modelar `Producto(nombre, precio)` con su método `precioConIva(tasa)` garantiza que el dato (`precio`) y la regla que lo transforma viajen juntos, evitando tener 10 variables sueltas (`precio1`, `nombre1`, `iva1`) desincronizadas.',
    whyItBreaks:
      'Los principiantes olvidan pasar `self` en Python, olvidan `new` en JS/Java/C# o meten 15 responsabilidades distintas en una "clase Dios". Regla práctica: cada clase debe representar un concepto claro del dominio con alta cohesión y un constructor que siempre deje al objeto en un estado válido.',
  },

  'm21-l3-encapsulacion-constructores': {
    lessonId: 'm21-l3-encapsulacion-constructores',
    moduleCode: '2.1',
    plainLanguage:
      'La encapsulación funciona como un cajero automático: no puedes meter la mano directo a la bóveda para cambiar tu saldo a `999999` o `-500`; solo interactúas a través de ventanillas controladas (`depositar`, `retirar`) que verifican las reglas.',
    underTheHood:
      'Al proteger el estado interno (con atributos privados `#saldo` / `private` o convención `_saldo` + closures) y exponer únicamente métodos validados, el objeto mantiene sus *invariantes de dominio* (por ejemplo, "el saldo nunca puede ser negativo") sin importar qué parte del sistema lo llame.',
    productionCase:
      'En una billetera digital, si cualquier archivo puede escribir `cuenta.saldo -= 80` directo sobre un saldo de `50`, terminas con sobregiros silenciosos y pérdidas financieras. Con `retirar(monto)` validando `0 < monto <= saldo`, el sobregiro se vuelve estructuralmente imposible.',
    whyItBreaks:
      'Exponer todos los atributos como públicos y validar reglas solo en el formulario del frontend permite que otro servicio o script corrompa el estado. Regla práctica: valida las invariantes dentro del constructor y de los métodos mutadores del propio objeto.',
  },

  'm21-l4-herencia-polimorfismo': {
    lessonId: 'm21-l4-herencia-polimorfismo',
    moduleCode: '2.1',
    plainLanguage:
      'El polimorfismo es como el botón universal de "Reproducir": funciona igual en un reproductor de música, de video o de podcast, aunque por dentro cada uno haga algo distinto. Así tu código principal llama una sola interfaz sin llenarse de `if/else` por cada tipo.',
    underTheHood:
      'Mediante despacho dinámico (*dynamic dispatch*) o estrategias intercambiables (funciones/clases que cumplen el mismo contrato), el invocador solo conoce el método común (`calcularCosto(peso)`). Cuando agregas un nuevo tipo de envío (ej. `"dron"`), creas una nueva implementación sin tocar ni romper las existentes (Principio Abierto/Cerrado).',
    productionCase:
      'En un checkout con envíos `"estandar"`, `"express"` y `"digital"`, usar un mapa de estrategias o clases polimórficas evita tener el mismo `if tipo == "express"` repetido en 7 archivos distintos (carrito, factura, email, rastreo).',
    whyItBreaks:
      'Crear jerarquías profundas de herencia (4–5 niveles de padre → hijo → nieto) acopla todo y rompe subclases cuando cambias el padre. Regla práctica: prefiere *composición* e interfaces/estrategias pequeñas sobre cadenas largas de herencia.',
  },

  'm21-l5-errores-archivos': {
    lessonId: 'm21-l5-errores-archivos',
    moduleCode: '2.1',
    plainLanguage:
      'El manejo de errores con `try / catch` (o `try / except`) es como la red de seguridad debajo de un trapecista: el sistema externo (un archivo borrado, un JSON corrupto, internet caído) puede fallar en cualquier momento, y tu programa decide cómo recuperarse sin morir de golpe.',
    underTheHood:
      'Cuando ocurre una excepción, el runtime detiene la línea actual y recorre la pila de llamadas hacia arriba buscando el `catch`/`except` más cercano; si nadie la captura, el proceso entero termina con error fatal. Los bloques `finally` o `with open(...)` en Python garantizan cerrar descriptores de archivo aunque ocurra un error en medio.',
    productionCase:
      'Al leer un archivo de configuración o un payload JSON (`parsearJsonSeguro(texto, respaldo)`), un solo carácter corrupto lanza `SyntaxError`/`JSONDecodeError`. Capturar exactamente esa excepción y devolver un respaldo seguro mantiene la app arriba y registra el fallo en logs.',
    whyItBreaks:
      'El antipatrón más peligroso es `except: pass` o `catch (e) {}` vacío: traga el error en silencio y oculta bugs graves durante meses. Regla práctica: captura excepciones específicas, registra el contexto del fallo y devuelve un estado de recuperación claro.',
  },

  'm21-l6-organizacion-proyecto': {
    lessonId: 'm21-l6-organizacion-proyecto',
    moduleCode: '2.1',
    plainLanguage:
      'Organizar un proyecto en módulos es como ordenar un taller en gavetas etiquetadas (validación, cálculos, base de datos, rutas) en vez de tirar todos los tornillos y herramientas en una sola caja gigante de 2,000 líneas.',
    underTheHood:
      'El cargador de módulos (`import` / `export`) construye un grafo de dependencias entre archivos. Si el módulo A importa a B y B vuelve a importar a A (*importación circular*), las referencias pueden llegar como `undefined` en tiempo de carga y provocar fallos crípticos.',
    productionCase:
      'Al separar `validarItems(items)` de `calcularTotal(items)` y `guardarPedido(pedido)`, puedes reutilizar la validación en el backend, en un worker de importación CSV y en 20 tests unitarios que corren en 10 ms.',
    whyItBreaks:
      'Poner toda la app en un solo `app.js` o `main.py` convierte cada cambio pequeño en conflictos de Git y regresiones inesperadas. Regla práctica: mantén archivos cortos con una responsabilidad clara y dependencias en una sola dirección (de rutas → servicios → datos).',
  },

  // =========================================================================
  // MÓDULO 2.2 · BASES DE DATOS NoSQL (5/5)
  // =========================================================================
  'm22-l1-nosql-vs-sql': {
    lessonId: 'm22-l1-nosql-vs-sql',
    moduleCode: '2.2',
    plainLanguage:
      'SQL es como un sistema de hojas contables conectadas con reglas estrictas, ideal cuando los datos tienen relaciones fijas (clientes, facturas, saldos); NoSQL es como carpetas de expedientes flexibles donde cada ficha puede tener atributos distintos y leerse de una sola vez.',
    underTheHood:
      'Las bases SQL priorizan normalización, `JOIN`s eficientes y transacciones ACID estrictas. Las bases NoSQL (documentos, clave-valor, columnares, grafos) relajan esquemas rígidos o `JOIN`s para optimizar lecturas en un solo documento, velocidad en RAM o escalado horizontal particionado (*sharding*).',
    productionCase:
      'En un e-commerce real se usa *persistencia políglota*: PostgreSQL guarda usuarios, pagos y saldos (ACID), MongoDB puede almacenar fichas de catálogo con atributos variables (ropa vs electrónica) y Redis acelera sesiones y caché de respuestas.',
    whyItBreaks:
      'Elegir NoSQL "porque es más moderno" para datos financieros altamente relacionales obliga a reimplementar `JOIN`s y transacciones a mano en el backend. Regla práctica: ante la duda empieza con SQL relacional, y suma NoSQL cuando tengas un caso de uso concreto que lo justifique.',
  },

  'm22-l2-documentos-colecciones': {
    lessonId: 'm22-l2-documentos-colecciones',
    moduleCode: '2.2',
    plainLanguage:
      'Una base documental (como MongoDB) guarda cada registro como un documento JSON completo dentro de una colección: en vez de repartir un pedido en 3 tablas separadas, guardas el pedido con su lista de ítems directamente adentro.',
    underTheHood:
      'Internamente MongoDB almacena los documentos en BSON (JSON binario con tipos como fechas y decimales) y asigna un `_id` indexado automáticamente. Leer un pedido con sus 5 ítems requiere 1 sola lectura de disco sin `JOIN`, pero debes seguir creando índices en los campos por los que filtras (`cliente_id`, `estado`).',
    productionCase:
      'Al leer un documento de pedido `{ id: "p1", items: [{ precio: 20, cant: 2 }, { precio: 15, cant: 1 }] }`, la API obtiene todo en una sola consulta. Aun así, como el esquema es flexible, tu código debe protegerse siempre contra documentos antiguos donde falte `items`.',
    whyItBreaks:
      'Creer que "sin esquema" significa "sin validación" llena la colección de documentos con campos inconsistentes (`price` vs `precio`). Regla práctica: valida siempre los documentos en tu aplicación (Zod/Pydantic) y usa validación de esquema en la colección.',
  },

  'm22-l3-clave-valor-redis': {
    lessonId: 'm22-l3-clave-valor-redis',
    moduleCode: '2.2',
    plainLanguage:
      'Redis es como tener el menú del día pegado en la barra frente al cajero en lugar de caminar hasta la bodega (la base de datos en disco) cada vez que alguien pregunta el precio del café.',
    underTheHood:
      'Redis mantiene sus datos directamente en memoria RAM con estructuras simples (`STRING`, `HASH`, `LIST`, `SET`, `ZSET`), logrando respuestas por debajo de 1 milisegundo. Cada clave puede llevar un `TTL` (*Time To Live*) en segundos para expirar automáticamente y evitar quedarse sin RAM.',
    productionCase:
      'En una API con 2,000 lecturas por segundo del catálogo principal, guardar el JSON serializado en Redis con `TTL = 60s` baja la carga de PostgreSQL en más de 90% y reduce la latencia p95 de 180 ms a 4 ms.',
    whyItBreaks:
      'Guardar claves en Redis sin `TTL` llena la RAM hasta que Redis empieza a expulsar sesiones activas o rechazar escrituras. Regla práctica: usa convenciones de nombres con dos puntos (`sesion:user:42`, `cache:catalogo:mx`) y asigna siempre un `TTL` explícito.',
  },

  'm22-l4-modelado-sin-tablas': {
    lessonId: 'm22-l4-modelado-sin-tablas',
    moduleCode: '2.2',
    plainLanguage:
      'Modelar en NoSQL se resume en una pregunta: "¿estos datos se leen siempre juntos y tienen un tamaño acotado?". Si sí (como los 3 ítems de una factura), embébelos; si crecen sin límite (como 50,000 comentarios o logs), sepáralos en otra colección con referencia.',
    underTheHood:
      'Los documentos tienen límites estrictos de tamaño (16 MB en MongoDB) y reescribir un documento gigante cada vez que agregas 1 elemento fragmenta el disco y satura la red. Además, si duplicas datos embebidos (como el nombre de un autor en 10,000 posts), actualizarlo exige sincronizar miles de copias.',
    productionCase:
      'En una red social, embeber los últimos 3 comentarios de vista previa en el post es rápido, pero guardar los 100,000 comentarios completos dentro del documento del post hace que explote el límite de 16 MB; deben vivir en la colección `comentarios` referenciando `post_id`.',
    whyItBreaks:
      'El error número uno en MongoDB es el *unbounded array* (arreglo que crece indefinidamente dentro de un documento). Regla práctica: embebe listas pequeñas y estables; referencia colecciones cuando el tamaño puede crecer sin cota o los datos se actualizan seguido.',
  },

  'm22-l5-consistencia-casos': {
    lessonId: 'm22-l5-consistencia-casos',
    moduleCode: '2.2',
    plainLanguage:
      'La consistencia eventual es como actualizar el precio en la matriz y avisar por teléfono a las sucursales: durante unos milisegundos una sucursal puede mostrar el precio anterior, pero enseguida todas quedan iguales.',
    underTheHood:
      'En sistemas distribuidos con réplicas (Teorema CAP), cuando hay latencia o partición de red debes elegir entre bloquear escrituras hasta confirmar en todos los nodos (*consistencia fuerte*) o responder rápido desde el primario y replicar en segundo plano (*consistencia eventual*, generando un pequeño *replication lag*).',
    productionCase:
      'Un contador de "Me gusta" o un feed de noticias tolera perfecto 300 ms de consistencia eventual. En cambio, el saldo de una cuenta bancaria o el último asiento de un vuelo exige consistencia fuerte para evitar doble gasto o sobreventa.',
    whyItBreaks:
      'Leer desde una réplica justo 50 ms después de guardar un perfil hace que el usuario vea su nombre antiguo y piense que la app no guardó. Regla práctica: usa consistencia fuerte donde hay dinero/inventario, y en flujos de usuario devuelve el dato actualizado o lee del primario tras su propia escritura.',
  },

  // =========================================================================
  // MÓDULO 2.3 · ADMINISTRACIÓN DE BASES DE DATOS / DBA (5/5)
  // =========================================================================
  'm23-l1-usuarios-roles': {
    lessonId: 'm23-l1-usuarios-roles',
    moduleCode: '2.3',
    plainLanguage:
      'Los roles en una base de datos son como las llaves de un edificio: el personal de limpieza no lleva la llave de la bóveda ni la copia maestra del director; cada aplicación recibe solo los permisos mínimos que necesita para su trabajo.',
    underTheHood:
      'El motor evalúa permisos por rol (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `DDL`) antes de ejecutar cualquier sentencia. Si un servicio de reportes corre con rol `readonly` (`GRANT SELECT`), incluso una inyección SQL o un bug grave jamás podrá borrar tablas ni alterar saldos.',
    productionCase:
      'En producción separas al menos 3 roles: `app_rw` (solo CRUD de datos, sin `DROP`/`ALTER`), `bi_ro` (solo `SELECT` sobre réplica de lectura) y `migrator` (usado únicamente en el pipeline de despliegues para ejecutar migraciones).',
    whyItBreaks:
      'Conectar todos los servicios con el superusuario `postgres` o `root` por comodidad convierte cualquier bug menor en una pérdida catastrófica de tablas. Regla práctica: aplica mínimo privilegio desde el primer despliegue y rota credenciales periódicamente.',
  },

  'm23-l2-backups-restauracion': {
    lessonId: 'm23-l2-backups-restauracion',
    moduleCode: '2.3',
    plainLanguage:
      'Un respaldo (backup) es como un paracaídas: no basta con tener una mochila guardada en el clóset; solo sirve si lo revisas, lo guardas fuera del mismo avión y pruebas periódicamente que realmente se abre.',
    underTheHood:
      'Los respaldos se miden con dos métricas clave: **RPO** (cuántos minutos de datos puedes permitirte perder entre el último backup y el desastre) y **RTO** (cuántos minutos tardas en restaurar y volver a operar). Combinar backups diarios completos (`pg_dump`/snapshots) con archivo continuo de logs transaccionales (PITR) permite restaurar al segundo exacto previo a un borrado accidental.',
    productionCase:
      'Si tu script nocturno falla en silencio y sube archivos `.sql` de 0 bytes a S3, no te enteras hasta el día que falla el disco. Probar la restauración automática cada semana en un entorno temporal detecta el fallo antes de una crisis real.',
    whyItBreaks:
      'Guardar los respaldos en el mismo disco del servidor de BD o nunca probar el comando de `restore` deja a la empresa expuesta a pérdida total. Regla práctica: sigue la regla 3-2-1 (3 copias, 2 medios distintos, 1 fuera del sitio) y automatiza pruebas de restauración.',
  },

  'm23-l3-indices-rendimiento': {
    lessonId: 'm23-l3-indices-rendimiento',
    moduleCode: '2.3',
    plainLanguage:
      'Un índice en SQL es exactamente como el índice alfabético al final de un libro de 1,000 páginas: sin él tienes que leer página por página (*Seq Scan*) hasta encontrar un término; con índice saltas directo a la página exacta en milisegundos.',
    underTheHood:
      'El índice estándar (B-Tree) mantiene los valores de una columna ordenados en una estructura de árbol balanceado que apunta a las filas en disco, bajando búsquedas de O(n) a O(log n). El costo oculto es que cada `INSERT`/`UPDATE`/`DELETE` también debe actualizar los índices de esa tabla, por lo que indexar todas las columnas a ciegas ralentiza las escrituras.',
    productionCase:
      'En una tabla `pedidos` de 1.4 millones de filas, buscar por `customer_email` sin índice tarda ~4.8 segundos y dispara la CPU al 98%. Crear `CREATE INDEX idx_pedidos_email ON pedidos(customer_email)` (con `CONCURRENTLY` en PostgreSQL) baja la consulta a 6 ms.',
    whyItBreaks:
      'Crear `CREATE INDEX` sin `CONCURRENTLY` en producción bloquea escrituras en la tabla entera, y aplicar funciones sobre la columna (`WHERE LOWER(email) = ...`) impide usar un índice normal. Regla práctica: inspecciona siempre con `EXPLAIN` antes y después de indexar, y crea índices solo sobre columnas usadas en `WHERE`, `JOIN` u `ORDER BY`.',
  },

  'm23-l4-transacciones-bloqueos': {
    lessonId: 'm23-l4-transacciones-bloqueos',
    moduleCode: '2.3',
    plainLanguage:
      'Una transacción ACID (`BEGIN ... COMMIT`) es como meter dos movimientos bancarios en un sobre sellado: o salen los `$100` de la cuenta A Y entran a la cuenta B juntos, o si algo falla a mitad de camino se deshace todo (`ROLLBACK`) como si nunca hubiera ocurrido.',
    underTheHood:
      'ACID garantiza **Atomicidad** (todo o nada), **Consistencia** (se respetan llaves y constraints), **Aislamiento** (dos transacciones concurrentes no ven estados intermedios rotos) y **Durabilidad** (una vez hecho `COMMIT`, sobrevive a cortes de luz gracias al WAL). Si dos transacciones bloquean filas en orden opuesto (A→B y B→A), ocurre un *deadlock* y el motor aborta una para destrabar el sistema.',
    productionCase:
      'En una transferencia entre cuenta 1 y cuenta 2, ejecutar dos `UPDATE` sueltos sin `BEGIN TRANSACTION` deja dinero perdido si cae la conexión entre ambos. Envolverlos en una transacción atómica asegura que la suma total de saldos jamás se descuadre.',
    whyItBreaks:
      'Dejar una transacción abierta mientras llamas a una API externa lenta mantiene bloqueos activos sobre las filas y frena a todos los demás usuarios. Regla práctica: mantén las transacciones lo más cortas posible y haz llamadas HTTP externas fuera del bloque `BEGIN ... COMMIT`.',
  },

  'm23-l5-mantenimiento-dba': {
    lessonId: 'm23-l5-mantenimiento-dba',
    moduleCode: '2.3',
    plainLanguage:
      'Una migración de base de datos es como remodelar una tienda mientras los clientes siguen comprando adentro: debes versionar cada cambio (`001_add_activo.sql`) y aplicarlo de forma reversible sin borrar datos existentes ni cerrar las puertas.',
    underTheHood:
      'Cada migración queda registrada en una tabla de historial para garantizar que se ejecute exactamente una vez en local, staging y producción. Operaciones como `ALTER TABLE usuarios ADD COLUMN activo INTEGER NOT NULL DEFAULT 1` añaden columnas seguras con valor por defecto sin romper consultas antiguas; en cambio, renombrar o borrar columnas de golpe rompe el código que aún corre durante el despliegue.',
    productionCase:
      'Para cambiar un esquema sin tiempo de caída (*zero-downtime*), se usa el patrón Expand-Contract: primero agregas la nueva columna con `DEFAULT`, haces backfill y actualizas el código, y solo en un despliegue posterior retiras la columna vieja.',
    whyItBreaks:
      'Editar tablas a mano en producción con un cliente gráfico provoca que staging y producción diverjan (*schema drift*) y los siguientes despliegues fallen. Regla práctica: todo cambio de esquema debe ir en un archivo de migración versionado en Git y probado sobre un backup antes de producción.',
  },

  // =========================================================================
  // MÓDULO 2.4 · GIT Y TERMINAL BÁSICA (6/6)
  // =========================================================================
  'm24-l1-comandos-terminal': {
    lessonId: 'm24-l1-comandos-terminal',
    moduleCode: '2.4',
    plainLanguage:
      'La terminal es como hablar directamente con el sistema operativo por texto en lugar de hacer 12 clics en ventanas: te permite moverte entre carpetas (`cd`, `pwd`, `ls`), automatizar tareas y conectarte a servidores remotos que ni siquiera tienen pantalla gráfica.',
    underTheHood:
      'Cada comando es un programa pequeño que recibe texto por entrada estándar (`stdin`), escribe resultados en `stdout`, errores en `stderr` y devuelve un código de salida (`0` = éxito, distinto de `0` = error). Los permisos en Linux (`rwx`) controlan quién puede leer, modificar o ejecutar un archivo.',
    productionCase:
      'Cuando despliegas un servidor Linux en la nube o corres un pipeline en GitHub Actions, no existe interfaz gráfica: todo diagnóstico de logs, permisos (`chmod +x`) y ejecuciones ocurre en la terminal.',
    whyItBreaks:
      'Ejecutar comandos en la carpeta equivocada (sin confirmar antes con `pwd`) o correr `rm -rf` con una ruta mal escrita causa pérdidas irreversibles. Regla práctica: confirma siempre dónde estás con `pwd` y `ls` antes de borrar o mover archivos.',
  },

  'm24-l2-git-primer-commit': {
    lessonId: 'm24-l2-git-primer-commit',
    moduleCode: '2.4',
    plainLanguage:
      'Git funciona como un álbum de fotografías con zona de preparación: primero eliges qué cambios van a salir en la foto (`git add` al *staging area*) y luego tomas la fotografía permanente con una descripción clara (`git commit`).',
    underTheHood:
      'Cada commit guarda un snapshot inmutable del árbol de archivos identificado por un hash criptográfico SHA, apuntando a su commit padre. El archivo `.gitignore` le indica a Git qué rutas (como `.env`, `node_modules/`, `dist/`) jamás deben rastrearse ni entrar al historial.',
    productionCase:
      'Antes de cada commit, correr `git status` y `git diff --staged` evita subir accidentalmente contraseñas de `.env` o 4,000 archivos de `node_modules/` al repositorio del equipo.',
    whyItBreaks:
      'Hacer `git add .` a ciegas sin `.gitignore` y escribir mensajes como `"cambios"`, `"final2"` vuelve inútil el historial cuando necesitas rastrear qué commit introdujo un bug. Regla práctica: revisa `git status`, usa `.gitignore` desde el minuto 1 y escribe mensajes claros en imperativo (`fix: validar monto negativo en checkout`).',
  },

  'm24-l3-ramas-merge': {
    lessonId: 'm24-l3-ramas-merge',
    moduleCode: '2.4',
    plainLanguage:
      'Una rama (`branch`) en Git es como un borrador paralelo de tu documento: puedes experimentar, romper cosas y probar ideas nuevas sin tocar la copia limpia que ya está en producción (`main`).',
    underTheHood:
      'En Git una rama no duplica tus archivos: es simplemente un puntero ligero de 41 bytes que apunta al último commit de esa línea de trabajo, por eso crear ramas (`git switch -c feat/pagos`) es instantáneo. Al hacer `git merge`, Git une las dos líneas ya sea moviendo el puntero (*fast-forward*) o creando un commit de fusión.',
    productionCase:
      'Mientras desarrollas un módulo nuevo de 3 días en `feat/reportes`, surge un bug urgente en producción: cambias a `main` limpio, creas `fix/iva-cero`, despliegas el arreglo en 15 minutos y luego vuelves a tu rama sin mezclar código a medias.',
    whyItBreaks:
      'Trabajar directamente sobre `main` impide sacar arreglos urgentes porque `main` queda contaminado con trabajo incompleto. Regla práctica: mantén `main` siempre estable y desplegable; toda tarea nueva nace en su propia rama corta.',
  },

  'm24-l4-conflictos-resolucion': {
    lessonId: 'm24-l4-conflictos-resolucion',
    moduleCode: '2.4',
    plainLanguage:
      'Un conflicto de merge no es un error grave ni significa que rompiste Git: simplemente ocurre cuando dos personas editaron exactamente la misma línea y Git se detiene con prudencia para preguntarte a ti cómo combinar ambas ideas.',
    underTheHood:
      'Cuando Git no puede fusionar automáticamente una línea, pausa el merge e inserta marcadores de texto (`<<<<<<< HEAD`, `=======`, `>>>>>>> main`) mostrando ambas versiones lado a lado. Una vez que editas el archivo dejando el código final limpio (sin marcadores) y ejecutas `git add` + `git commit`, el grafo queda unido.',
    productionCase:
      'Si tú agregaste cupones en `pricing.ts` y otra compañera agregó IVA en la misma línea, elegir "quedarte solo con tu versión" borra silenciosamente el IVA de producción. Resolver bien implica integrar ambas reglas y correr los tests.',
    whyItBreaks:
      'El error típico es aceptar una versión a ciegas sin leer la otra o dejar marcadores `<<<<<<<` olvidados que rompen la compilación. Regla práctica: lee ambos bloques, integra la lógica correcta, elimina todos los marcadores y corre siempre los tests antes de commitear el merge.',
  },

  'm24-l5-remotos-pull-requests': {
    lessonId: 'm24-l5-remotos-pull-requests',
    moduleCode: '2.4',
    plainLanguage:
      'Un repositorio remoto (GitHub/GitLab) es la copia compartida del equipo en la nube, y un Pull Request (PR) es la solicitud formal para integrar tu rama en `main` después de que las pruebas automáticas pasen y un colega revise tu cambio.',
    underTheHood:
      '`git fetch` descarga commits remotos sin tocar tu código actual; `git pull` hace `fetch` + integración; `git push` publica tus commits locales. Si otro compañero subió commits antes que tú, Git rechaza tu `push` (`non-fast-forward`) para protegerte de sobrescribir su trabajo.',
    productionCase:
      'En equipos reales, la rama `main` está protegida: nadie puede hacer `push` directo; todo cambio pasa por PR con CI en verde (lint + tests + build) y al menos 1 aprobación de Code Review.',
    whyItBreaks:
      'Usar `git push --force` en una rama compartida borra el trabajo de tus compañeros del historial remoto. Regla práctica: ante un rechazo `non-fast-forward`, ejecuta `git pull` (o `git pull --rebase`), verifica los tests y vuelve a hacer `git push`.',
  },

  'm24-l6-flujo-equipo': {
    lessonId: 'm24-l6-flujo-equipo',
    moduleCode: '2.4',
    plainLanguage:
      'Trabajar limpio en equipo con Git es como entregar mudanzas en cajas pequeñas y etiquetadas en lugar de un solo contenedor gigante sin nombre: cada Pull Request pequeño se revisa en minutos y tiene mucho menos riesgo de romper producción.',
    underTheHood:
      'Las ramas de vida corta (1–2 días) integradas frecuentemente contra `main` (*Trunk-Based Development* / GitHub Flow) reducen drásticamente la divergencia del árbol de commits y, por tanto, el número y tamaño de conflictos de merge.',
    productionCase:
      'Un PR de 200 líneas enfocado en una sola mejora con descripción clara (qué cambia, evidencia y cómo probarlo) recibe aprobación en menos de 1 hora; un PR de 2,400 líneas mezclando 3 tareas queda estancado toda la semana.',
    whyItBreaks:
      'Acumular 2 semanas de trabajo en una rama sin sincronizar con `main` ni dividir entregas genera conflictos gigantes y revisiones superficiales ("LGTM" sin leer). Regla práctica: PRs pequeños (<300 líneas), 1 propósito por PR, sincronización diaria con `main` y auto-revisión de tu propio diff antes de pedir review.',
  },
};
