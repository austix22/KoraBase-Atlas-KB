import { AppliedCaseSpec } from './appliedCaseTypes';

/**
 * 21 unique technical "Caso aplicado · Diagnóstico real" suites for:
 * - Module 2.2 NoSQL (3 remaining non-code lessons)
 * - Module 2.3 DBA (2 remaining non-SQL lessons)
 * - Module 2.4 Git y Terminal (6/6 lessons)
 * - Module 3.2 Análisis y Diseño (5/5 lessons)
 * - Module 3.5 Móvil Multiplataforma (5/5 lessons)
 */
export const APPLIED_CASES_STAGE_2_AND_3: Record<string, AppliedCaseSpec> = {
  // === 2.2 NoSQL (3 restantes) ===
  'm22-l1-nosql-vs-sql': {
    lessonId: 'm22-l1-nosql-vs-sql',
    moduleCode: '2.2',
    badge: 'Arquitectura de Datos · SQL vs NoSQL',
    scenarioTitle: 'Transferencias bancarias en colección sin transacciones',
    scenarioContext:
      'Un equipo guardó saldos de cuentas y transferencias en documentos JSON sin relaciones ni transacciones multi-documento. Tras un corte de red a mitad de una transferencia, el dinero salió de la cuenta A pero nunca llegó a la B.',
    artifactLabel: 'Log de conciliación',
    artifactCode: `tx_9041: debit cuenta_A (-$500) -> OK
tx_9041: credit cuenta_B (+$500) -> ECONNRESET
Balance global desfasado: -$500 sin rollback automático.`,
    stepA: {
      prompt: 'Paso A · ¿Cuál es la causa raíz arquitectónica de esta inconsistencia?',
      options: [
        {
          id: 'a1',
          label: 'Se eligió un modelo NoSQL orientado a documentos sin garantías ACID multi-registro para datos financieros altamente relacionales',
          isCorrect: true,
          explanation: 'Exacto: transferencias y saldos exigen atomicidad (todo o nada) e integridad referencial estricta, terreno natural de SQL relacional.',
        },
        {
          id: 'a2',
          label: 'El formato JSON no soporta números decimales positivos ni negativos',
          isCorrect: false,
          explanation: 'JSON soporta números; el problema es la falta de atomicidad transaccional entre dos escrituras dependientes.',
        },
        {
          id: 'a3',
          label: 'Faltó aumentar la RAM del servidor web de la API',
          isCorrect: false,
          explanation: 'Más RAM en la API no evita cortes de red a mitad de dos operaciones separadas.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cuál es la decisión técnica correcta para este módulo?',
      options: [
        {
          id: 'b1',
          label: 'Mover cuentas y transferencias a PostgreSQL usando transacciones ACID (`BEGIN ... COMMIT`) y dejar NoSQL solo para catálogo/logs',
          isCorrect: true,
          explanation: 'Correcto: persistencia políglota — SQL para dinero/transacciones y NoSQL donde realmente aporta flexibilidad o caché.',
        },
        {
          id: 'b2',
          label: 'Reintentar la transferencia en un bucle `while(true)` desde el navegador del cliente',
          isCorrect: false,
          explanation: 'Reintentar desde el cliente sin transacción ni idempotencia puede duplicar débitos.',
        },
        {
          id: 'b3',
          label: 'Desactivar las alertas de conciliación para evitar falsos positivos',
          isCorrect: false,
          explanation: 'Ocultar el descuadre financiero empeora la pérdida económica.',
        },
      ],
    },
  },

  'm22-l4-modelado-sin-tablas': {
    lessonId: 'm22-l4-modelado-sin-tablas',
    moduleCode: '2.2',
    badge: 'Modelado NoSQL · Embebido vs Referenciado',
    scenarioTitle: 'Documento de usuario supera el límite de 16 MB en MongoDB',
    scenarioContext:
      'Cada documento en la colección `usuarios` embebe un arreglo `historial_eventos: [...]` que crece con cada clic del usuario. Los usuarios antiguos empiezan a fallar al guardar.',
    artifactLabel: 'Error de producción MongoDB',
    artifactCode: `MongoServerError: Document size 16,842,110 bytes exceeds maximum BSON size of 16MB
Collection: usuarios | Field: historial_eventos (len: 214,800)`,
    stepA: {
      prompt: 'Paso A · ¿Qué antipatrón de modelado NoSQL provocó este fallo?',
      options: [
        {
          id: 'a1',
          label: 'Arreglo sin límite de crecimiento (unbounded array) embebido dentro de un documento padre',
          isCorrect: true,
          explanation: 'Exacto: en bases documentales solo debes embeber listas acotadas (ej. direcciones o ítems de un pedido), nunca logs infinitos.',
        },
        {
          id: 'a2',
          label: 'Haber usado `_id` de tipo ObjectId en lugar de un entero secuencial',
          isCorrect: false,
          explanation: 'ObjectId ocupa solo 12 bytes y no causa el crecimiento de 16 MB.',
        },
        {
          id: 'a3',
          label: 'No comprimir el nombre del usuario en Base64',
          isCorrect: false,
          explanation: 'Base64 incluso aumenta el tamaño en ~33%; el problema es el arreglo infinito.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo remodelas estos datos correctamente?',
      options: [
        {
          id: 'b1',
          label: 'Extraer los eventos a una colección separada `eventos` con referencia `usuario_id` e índice por `(usuario_id, fecha)`',
          isCorrect: true,
          explanation: 'Correcto: referenciar una colección separada permite crecimiento ilimitado y consultas paginadas rápidas.',
        },
        {
          id: 'b2',
          label: 'Crear campos `historial_eventos_2`, `historial_eventos_3` dentro del mismo documento',
          isCorrect: false,
          explanation: 'Todos siguen sumando al mismo límite de 16 MB por documento.',
        },
        {
          id: 'b3',
          label: 'Guardar el arreglo completo como un solo string gigante con `JSON.stringify`',
          isCorrect: false,
          explanation: 'Sigue superando los 16 MB y además pierdes la capacidad de indexar y consultar campos.',
        },
      ],
    },
  },

  'm22-l5-consistencia-casos': {
    lessonId: 'm22-l5-consistencia-casos',
    moduleCode: '2.2',
    badge: 'Consistencia Eventual · Réplicas',
    scenarioTitle: 'El usuario guarda su perfil y al recargar ve el nombre viejo',
    scenarioContext:
      'Tu app escribe en el nodo primario y lee inmediatamente desde una réplica con 400 ms de retardo de replicación. Al guardar el perfil y redirigir a `/perfil`, el usuario cree que se perdió su cambio.',
    artifactLabel: 'Traza de petición (120 ms total)',
    artifactCode: `00:00.000 POST /perfil -> PRIMARY (OK, nombre="Ana Gómez")
00:00.090 GET  /perfil -> REPLICA-2 (lag: 400ms -> devuelve "Ana")`,
    stepA: {
      prompt: 'Paso A · ¿Qué fenómeno de sistemas distribuidos estás observando?',
      options: [
        {
          id: 'a1',
          label: 'Lectura obsoleta (stale read) por consistencia eventual entre primario y réplica',
          isCorrect: true,
          explanation: 'Exacto: la escritura ya está confirmada en el primario, pero aún no se ha propagado a la réplica cuando llega el GET.',
        },
        {
          id: 'a2',
          label: 'Un ataque de inyección SQL en el campo nombre',
          isCorrect: false,
          explanation: 'No hay manipulación de consulta; es latencia normal de replicación asíncrona.',
        },
        {
          id: 'a3',
          label: 'El navegador bloqueó la petición por política CORS',
          isCorrect: false,
          explanation: 'Ambas peticiones devolvieron respuesta HTTP válida, no error CORS.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cuál es la solución estándar para garantizar "read-your-own-writes"?',
      options: [
        {
          id: 'b1',
          label: 'Devolver el recurso actualizado en la respuesta del POST o leer del primario durante unos segundos tras una escritura del propio usuario',
          isCorrect: true,
          explanation: 'Correcto: así el usuario ve su cambio al instante sin perder el beneficio de las réplicas para el resto de lecturas.',
        },
        {
          id: 'b2',
          label: 'Poner un `sleep(5000)` en el servidor antes de responder el POST',
          isCorrect: false,
          explanation: 'Bloquear el hilo 5 segundos degrada toda la experiencia y agota conexiones.',
        },
        {
          id: 'b3',
          label: 'Eliminar todas las réplicas y dejar un solo nodo sin respaldos',
          isCorrect: false,
          explanation: 'Pierdes tolerancia a fallos y escalabilidad de lectura sin necesidad.',
        },
      ],
    },
  },

  // === 2.3 DBA (2 restantes no-SQL) ===
  'm23-l1-usuarios-roles': {
    lessonId: 'm23-l1-usuarios-roles',
    moduleCode: '2.3',
    badge: 'Seguridad DBA · Mínimo Privilegio',
    scenarioTitle: 'Un script de reportes borró la tabla de clientes en producción',
    scenarioContext:
      'El servicio de BI se conectaba a PostgreSQL usando el mismo usuario `postgres` (superusuario) que las migraciones. Un bug en un script ejecutó `DROP TABLE clientes` y la BD lo permitió.',
    artifactLabel: 'Configuración actual (.env)',
    artifactCode: `BI_DATABASE_URL=postgres://postgres:supersecret@db:5432/prod
# Permisos del rol 'postgres': SUPERUSER, CREATEDB, CREATEROLE`,
    stepA: {
      prompt: 'Paso A · ¿Qué principio de administración de BD se violó?',
      options: [
        {
          id: 'a1',
          label: 'Principio de mínimo privilegio: un servicio de solo lectura jamás debe usar credenciales de superusuario',
          isCorrect: true,
          explanation: 'Exacto: si el servicio de reportes solo lee datos, su rol solo debe tener permiso `SELECT`.',
        },
        {
          id: 'a2',
          label: 'Faltó crear un índice B-Tree en la tabla `clientes`',
          isCorrect: false,
          explanation: 'Un índice acelera lecturas, pero no impide que un superusuario ejecute `DROP TABLE`.',
        },
        {
          id: 'a3',
          label: 'El puerto 5432 debe cambiarse por el 8080 para bloquear `DROP`',
          isCorrect: false,
          explanation: 'Cambiar el puerto no restringe permisos SQL.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué configuración de roles corrige esto de raíz?',
      options: [
        {
          id: 'b1',
          label: 'Crear un rol dedicado `bi_readonly` con `GRANT SELECT` únicamente y separar el rol de app (`SELECT, INSERT, UPDATE`) del rol de migraciones',
          isCorrect: true,
          explanation: 'Correcto: aislar roles por función limita el radio de impacto ante bugs o credenciales filtradas.',
        },
        {
          id: 'b2',
          label: 'Compartir el usuario `postgres` pero pedir por correo que nadie escriba `DROP`',
          isCorrect: false,
          explanation: 'La seguridad en producción se garantiza con permisos técnicos, no con acuerdos verbales.',
        },
        {
          id: 'b3',
          label: 'Guardar la contraseña del superusuario en un archivo público del repo para auditarla',
          isCorrect: false,
          explanation: 'Exponer credenciales en Git agrava gravemente el riesgo de seguridad.',
        },
      ],
    },
  },

  'm23-l2-backups-restauracion': {
    lessonId: 'm23-l2-backups-restauracion',
    moduleCode: '2.3',
    badge: 'Resiliencia DBA · Backups y RPO/RTO',
    scenarioTitle: 'El backup nocturno existía… pero el archivo pesaba 0 bytes',
    scenarioContext:
      'Tras una corrupción de disco, el equipo intentó restaurar el backup diario de los últimos 6 meses y descubrió que el script de `pg_dump` fallaba por contraseña expirada, generando archivos `.sql` vacíos sin avisar.',
    artifactLabel: 'Listado de respaldos en S3',
    artifactCode: `2026-04-01_prod.sql   0 B
2026-04-02_prod.sql   0 B
2026-04-03_prod.sql   0 B`,
    stepA: {
      prompt: 'Paso A · ¿Cuál fue el error crítico en la estrategia de respaldos?',
      options: [
        {
          id: 'a1',
          label: 'Asumir que un backup funciona sin probar periódicamente la restauración ni alertar fallos del script',
          isCorrect: true,
          explanation: 'Exacto: un backup cuya restauración nunca se ha probado ni verificado equivale a no tener backup.',
        },
        {
          id: 'a2',
          label: 'Guardar los archivos con extensión `.sql` en lugar de `.txt`',
          isCorrect: false,
          explanation: 'La extensión no importa; el archivo estaba vacío por un fallo silencioso.',
        },
        {
          id: 'a3',
          label: 'Hacer el respaldo de madrugada en lugar de al mediodía',
          isCorrect: false,
          explanation: 'El horario nocturno suele ser mejor; el fallo fue no verificar el éxito ni probar restore.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué práctica estándar previene perder datos así?',
      options: [
        {
          id: 'b1',
          label: 'Automatizar pruebas periódicas de restauración en un entorno aislado, verificar tamaño/checksum y alertar si el job falla',
          isCorrect: true,
          explanation: 'Correcto: validar el restore mide tu RTO real y detecta respaldos corruptos o vacíos antes de una emergencia.',
        },
        {
          id: 'b2',
          label: 'Guardar los backups únicamente en el mismo disco duro donde corre la base de datos',
          isCorrect: false,
          explanation: 'Si falla el disco o el servidor, pierdes la BD y el backup a la vez (regla 3-2-1).',
        },
        {
          id: 'b3',
          label: 'Aumentar el tamaño del disco del servidor principal',
          isCorrect: false,
          explanation: 'Más espacio en disco no detecta archivos de 0 bytes ni corrupción.',
        },
      ],
    },
  },

  // === 2.4 Git y Terminal (6/6) ===
  'm24-l1-comandos-terminal': {
    lessonId: 'm24-l1-comandos-terminal',
    moduleCode: '2.4',
    badge: 'Terminal · Rutas y Permisos',
    scenarioTitle: 'Script falla con "No such file or directory" al correr desde otra carpeta',
    scenarioContext:
      'Ejecutaste `node scripts/import.js` desde `/home/dev`, pero el proyecto vive en `/home/dev/app-tienda`. Además, al intentar ejecutar `./deploy.sh` obtienes `Permission denied`.',
    artifactLabel: 'Salida de terminal',
    artifactCode: `$ pwd
/home/dev
$ ./app-tienda/deploy.sh
bash: ./app-tienda/deploy.sh: Permission denied`,
    stepA: {
      prompt: 'Paso A · ¿Por qué aparece `Permission denied` al ejecutar `deploy.sh`?',
      options: [
        {
          id: 'a1',
          label: 'El archivo no tiene el permiso de ejecución (`+x`) habilitado en el sistema de archivos',
          isCorrect: true,
          explanation: 'Exacto: en Linux/macOS un script necesita el bit ejecutable (`chmod +x`) o invocarse vía `bash script.sh`.',
        },
        {
          id: 'a2',
          label: 'El archivo está corrupto y debe borrarse con `rm -rf`',
          isCorrect: false,
          explanation: 'No está corrupto; solo carece del bit de ejecución.',
        },
        {
          id: 'a3',
          label: 'La terminal no soporta archivos que terminen en `.sh`',
          isCorrect: false,
          explanation: 'Bash ejecuta archivos `.sh` de forma nativa.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué secuencia de comandos resuelve la ubicación y el permiso de forma segura?',
      options: [
        {
          id: 'b1',
          label: '`cd /home/dev/app-tienda && chmod +x deploy.sh && ./deploy.sh`',
          isCorrect: true,
          explanation: 'Correcto: entras al directorio del proyecto, otorgas permiso de ejecución al script y lo ejecutas.',
        },
        {
          id: 'b2',
          label: '`chmod 777 -R /` para dar permisos totales a todo el sistema operativo',
          isCorrect: false,
          explanation: '`chmod 777 -R /` destruye la seguridad y puede romper el sistema operativo completo.',
        },
        {
          id: 'b3',
          label: '`mkdir deploy.sh && ls -la`',
          isCorrect: false,
          explanation: '`mkdir` crea una carpeta, no otorga permisos ni ejecuta el script.',
        },
      ],
    },
  },

  'm24-l2-git-primer-commit': {
    lessonId: 'm24-l2-git-primer-commit',
    moduleCode: '2.4',
    badge: 'Git · Staging y .gitignore',
    scenarioTitle: '`git add .` preparó `.env` y `node_modules/` para el commit',
    scenarioContext:
      'Antes de hacer tu primer commit corres `git status` y ves que `.env` (con tu clave de BD) y 4,000 archivos de `node_modules/` están en verde listos para commitearse.',
    artifactLabel: 'Salida de git status',
    artifactCode: `Changes to be committed:
  new file:   .env
  new file:   node_modules/express/index.js
  new file:   src/server.js`,
    stepA: {
      prompt: 'Paso A · ¿Por qué NO debes ejecutar `git commit` todavía?',
      options: [
        {
          id: 'a1',
          label: 'Subir `.env` expone secretos en el historial de Git y subir `node_modules/` infla el repositorio innecesariamente',
          isCorrect: true,
          explanation: 'Exacto: las dependencias se reinstalan desde `package.json` y los secretos nunca deben entrar al historial de Git.',
        },
        {
          id: 'a2',
          label: 'Git prohíbe commitear más de 2 archivos al mismo tiempo',
          isCorrect: false,
          explanation: 'Git permite miles de archivos; el problema es de seguridad y buenas prácticas.',
        },
        {
          id: 'a3',
          label: 'El archivo `src/server.js` no puede ir junto a otros archivos',
          isCorrect: false,
          explanation: '`src/server.js` sí debe ir al commit; el problema son `.env` y `node_modules/`.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo limpias el staging area antes de commitear?',
      options: [
        {
          id: 'b1',
          label: 'Agregar `.env` y `node_modules/` a `.gitignore`, quitar del staging con `git restore --staged .env node_modules` y commitear solo el código + `.gitignore`',
          isCorrect: true,
          explanation: 'Correcto: sacas los archivos sensibles del staging sin borrarlos de tu PC y bloqueas que vuelvan a rastrearse.',
        },
        {
          id: 'b2',
          label: 'Hacer `git commit` ahora y luego borrar `.env` en un segundo commit',
          isCorrect: false,
          explanation: 'El secreto quedaría visible para siempre en el primer commit del historial.',
        },
        {
          id: 'b3',
          label: 'Ejecutar `rm -rf .git` y no usar control de versiones',
          isCorrect: false,
          explanation: 'Eso destruye todo el repositorio Git.',
        },
      ],
    },
  },

  'm24-l3-ramas-merge': {
    lessonId: 'm24-l3-ramas-merge',
    moduleCode: '2.4',
    badge: 'Git · Ramas y Aislamiento',
    scenarioTitle: 'Cambios experimentales rotos directamente en `main`',
    scenarioContext:
      'Estabas probando una nueva pasarela de pagos directamente sobre `main`, pero surgió un bug urgente en producción y necesitas desplegar un arreglo limpio sin mezclar tu código incompleto.',
    artifactLabel: 'Salida de git branch / status',
    artifactCode: `* main
modified: src/payments/stripe.ts (incompleto, rompe tests)
modified: src/checkout.ts`,
    stepA: {
      prompt: 'Paso A · ¿Qué mala práctica originó este bloqueo?',
      options: [
        {
          id: 'a1',
          label: 'Desarrollar funcionalidades a medias directamente en `main` en lugar de usar una rama `feat/...` aislada',
          isCorrect: true,
          explanation: 'Exacto: `main` debe mantenerse siempre desplegable; cada feature o fix va en su propia rama.',
        },
        {
          id: 'a2',
          label: 'Usar TypeScript en lugar de archivos `.txt`',
          isCorrect: false,
          explanation: 'El lenguaje no tiene relación con la gestión de ramas.',
        },
        {
          id: 'a3',
          label: 'No ejecutar `git push --force` cada 10 minutos',
          isCorrect: false,
          explanation: '`push --force` en `main` es peligroso y no resuelve el aislamiento.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo salvas tu trabajo actual y dejas `main` limpio para el hotfix?',
      options: [
        {
          id: 'b1',
          label: 'Crear una rama nueva con `git switch -c feat/pagos`, commitear ahí tu avance, volver a `main` limpio y crear `fix/urgente`',
          isCorrect: true,
          explanation: 'Correcto: rescatas tu progreso en una rama aparte y liberas `main` para el arreglo urgente.',
        },
        {
          id: 'b2',
          label: 'Ejecutar `git reset --hard HEAD` perdiendo todas las horas de código',
          isCorrect: false,
          explanation: 'Borrarías tu trabajo sin necesidad cuando moverlo a una rama toma 5 segundos.',
        },
        {
          id: 'b3',
          label: 'Subir el código roto a `main` y comentar los tests que fallan',
          isCorrect: false,
          explanation: 'Eso rompe producción y oculta regresiones.',
        },
      ],
    },
  },

  'm24-l4-conflictos-resolucion': {
    lessonId: 'm24-l4-conflictos-resolucion',
    moduleCode: '2.4',
    badge: 'Git · Resolución de Conflictos',
    scenarioTitle: 'Marcadores de conflicto quedaron dentro de `pricing.ts`',
    scenarioContext:
      'Al hacer merge de `main` en tu rama `feat/descuentos`, Git pausó el merge con conflicto en `pricing.ts`. Un compañero editó impuestos en las mismas líneas donde tú agregaste cupones.',
    artifactLabel: 'Fragmento de src/pricing.ts',
    artifactCode: `<<<<<<< HEAD
const total = subtotal - descuentoCupon;
=======
const total = subtotal * (1 + tasaIva);
>>>>>>> main`,
    stepA: {
      prompt: 'Paso A · ¿Qué significan los bloques `<<<<<<< HEAD`, `=======` y `>>>>>>> main`?',
      options: [
        {
          id: 'a1',
          label: 'Dos cambios concurrentes sobre la misma línea que Git no puede fusionar automáticamente sin perder lógica',
          isCorrect: true,
          explanation: 'Exacto: arriba está tu cambio (`HEAD`) y abajo el cambio que ya entró a `main`; ambos son necesarios.',
        },
        {
          id: 'a2',
          label: 'Son operadores nuevos de comparación de JavaScript',
          isCorrect: false,
          explanation: 'Son marcadores de conflicto de Git; si los dejas, causan `SyntaxError`.',
        },
        {
          id: 'a3',
          label: 'Indican que el repositorio remoto fue borrado',
          isCorrect: false,
          explanation: 'El remoto está intacto; es un conflicto local normal de merge.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cuál es la forma correcta de resolver este conflicto?',
      options: [
        {
          id: 'b1',
          label: 'Eliminar los marcadores, combinar ambas reglas (`(subtotal - descuentoCupon) * (1 + tasaIva)`), correr los tests y finalizar con `git add` + `git commit`',
          isCorrect: true,
          explanation: 'Correcto: preservar ambas funcionalidades y validar con tests evita regresiones silenciosas.',
        },
        {
          id: 'b2',
          label: 'Elegir siempre "Accept Current Change" para borrar los cambios de `main` sin leerlos',
          isCorrect: false,
          explanation: 'Sobrescribirías el cálculo de IVA que tu compañero ya había entregado.',
        },
        {
          id: 'b3',
          label: 'Dejar los marcadores `<<<<<<<` y hacer `git push --force`',
          isCorrect: false,
          explanation: 'El código ni siquiera compilaría.',
        },
      ],
    },
  },

  'm24-l5-remotos-pull-requests': {
    lessonId: 'm24-l5-remotos-pull-requests',
    moduleCode: '2.4',
    badge: 'Git · Remotos y Pull Requests',
    scenarioTitle: '`git push` rechazado por `non-fast-forward` en rama compartida',
    scenarioContext:
      'Intentaste subir tus commits a `feat/checkout`, donde también colabora otra desarrolladora, y Git rechazó el push indicando que el remoto tiene commits que tú no tienes en local.',
    artifactLabel: 'Salida de git push',
    artifactCode: `! [rejected] feat/checkout -> feat/checkout (non-fast-forward)
hint: Updates were rejected because the tip of your current branch is behind its remote counterpart.`,
    stepA: {
      prompt: 'Paso A · ¿Por qué Git rechazó tu `push`?',
      options: [
        {
          id: 'a1',
          label: 'Tu rama local está desactualizada respecto a commits nuevos que ya existen en el remoto',
          isCorrect: true,
          explanation: 'Exacto: Git te protege de sobrescribir el trabajo de tu compañera.',
        },
        {
          id: 'a2',
          label: 'Tu contraseña de GitHub expiró hace 5 minutos',
          isCorrect: false,
          explanation: 'Un error de autenticación diría `401/403 Authentication failed`, no `non-fast-forward`.',
        },
        {
          id: 'a3',
          label: 'La rama `feat/checkout` superó el límite de 3 commits',
          isCorrect: false,
          explanation: 'Git no tiene límite de commits por rama.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué comando seguro debes ejecutar?',
      options: [
        {
          id: 'b1',
          label: '`git pull` (o `git pull --rebase`), resolver si hay conflictos, correr tests y luego `git push`',
          isCorrect: true,
          explanation: 'Correcto: integras los commits remotos antes de publicar los tuyos sin borrar el trabajo ajeno.',
        },
        {
          id: 'b2',
          label: '`git push --force` inmediatamente para imponer tu versión',
          isCorrect: false,
          explanation: '`--force` en una rama compartida borra los commits de tu compañera.',
        },
        {
          id: 'b3',
          label: 'Eliminar el repositorio remoto y crear uno nuevo',
          isCorrect: false,
          explanation: 'Destruiría PRs, issues e historial del equipo.',
        },
      ],
    },
  },

  'm24-l6-flujo-equipo': {
    lessonId: 'm24-l6-flujo-equipo',
    moduleCode: '2.4',
    badge: 'Git en Equipo · PRs Atómicos',
    scenarioTitle: 'PR gigante de 2,400 líneas lleva 6 días bloqueado sin revisión',
    scenarioContext:
      'En un solo Pull Request mezclaste un refactor de estilos, una migración de base de datos y una pantalla nueva de perfil. Nadie en el equipo logra revisarlo completo y los conflictos crecen cada día.',
    artifactLabel: 'Resumen del Pull Request #412',
    artifactCode: `Files changed: 68 | +1,920 -480 lines
Commits: "wip", "cambios", "arreglos", "final2"
CI status: 3 checks pendientes`,
    stepA: {
      prompt: 'Paso A · ¿Por qué este PR frena a todo el equipo?',
      options: [
        {
          id: 'a1',
          label: 'Mezcla múltiples responsabilidades en un solo diff enorme y sin contexto, haciendo la revisión lenta y propensa a bugs',
          isCorrect: true,
          explanation: 'Exacto: los PRs grandes superan la capacidad de revisión humana y multiplican conflictos de merge.',
        },
        {
          id: 'a2',
          label: 'GitHub bloquea automáticamente cualquier PR con más de 10 archivos',
          isCorrect: false,
          explanation: 'GitHub no lo bloquea; el cuello de botella es cognitivo y operativo.',
        },
        {
          id: 'a3',
          label: 'Faltó agregar más commits con el mensaje "wip"',
          isCorrect: false,
          explanation: 'Los mensajes genéricos como "wip" empeoran la trazabilidad.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo restructuras el trabajo para destrabar las revisiones?',
      options: [
        {
          id: 'b1',
          label: 'Dividir en 3 PRs pequeños e independientes (1: migración BD, 2: refactor estilos, 3: pantalla perfil) con descripción clara y cómo probar cada uno',
          isCorrect: true,
          explanation: 'Correcto: PRs enfocados de <300 líneas se revisan en minutos, reducen riesgo y aceleran el despliegue continuo.',
        },
        {
          id: 'b2',
          label: 'Pedir permisos de administrador para auto-aprobar y mergear sin revisión',
          isCorrect: false,
          explanation: 'Saltarse el Code Review introduce bugs directamente en producción.',
        },
        {
          id: 'b3',
          label: 'Esperar 2 semanas más y añadir otros dos módulos al mismo PR',
          isCorrect: false,
          explanation: 'Hacer el PR aún más grande empeora el bloqueo y los conflictos.',
        },
      ],
    },
  },

  // === 3.2 Análisis y Diseño de Sistemas (5/5) ===
  'm32-l1-requerimientos': {
    lessonId: 'm32-l1-requerimientos',
    moduleCode: '3.2',
    badge: 'Requerimientos · RF vs RNF',
    scenarioTitle: 'El sistema "funciona" en local, pero falla con 300 usuarios concurrentes',
    scenarioContext:
      'El cliente aprobó todas las pantallas del sistema de reservas, pero el día de la apertura 300 personas entraron a la vez y el sitio tardó 18 segundos en responder.',
    artifactLabel: 'Especificación inicial del proyecto',
    artifactCode: `- El usuario puede buscar citas disponibles.
- El usuario puede reservar y cancelar una cita.
- "El sistema debe ser rápido y seguro." (sin métricas)`,
    stepA: {
      prompt: 'Paso A · ¿Qué falló en el levantamiento de requerimientos?',
      options: [
        {
          id: 'a1',
          label: 'Los Requerimientos No Funcionales (rendimiento y concurrencia) se escribieron vagos ("ser rápido") en lugar de medibles',
          isCorrect: true,
          explanation: 'Exacto: un RNF real exige cifras verificables (ej. p95 < 400 ms con 300 usuarios simultáneos).',
        },
        {
          id: 'a2',
          label: 'Faltó agregar más colores al botón de reservar',
          isCorrect: false,
          explanation: 'El fallo es de rendimiento bajo carga, no visual.',
        },
        {
          id: 'a3',
          label: 'No se debían escribir requerimientos funcionales',
          isCorrect: false,
          explanation: 'Se necesitan tanto RF (qué hace) como RNF medibles (qué tan bien lo hace).',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo redactarías el RNF correcto para guiar arquitectura y pruebas?',
      options: [
        {
          id: 'b1',
          label: '"El endpoint de reservas debe responder en < 400 ms (p95) bajo 300 usuarios concurrentes con tasa de error < 0.5%"',
          isCorrect: true,
          explanation: 'Correcto: es medible, verificable con pruebas de carga y orienta decisiones de caché/índices.',
        },
        {
          id: 'b2',
          label: '"El sistema debe ser súper veloz y nunca caerse jamás"',
          isCorrect: false,
          explanation: 'Sigue siendo subjetivo e imposible de probar objetivamente.',
        },
        {
          id: 'b3',
          label: '"Usar la librería más popular del año"',
          isCorrect: false,
          explanation: 'Eso es una preferencia de implementación, no un requerimiento medible.',
        },
      ],
    },
  },

  'm32-l2-historias-usuario': {
    lessonId: 'm32-l2-historias-usuario',
    moduleCode: '3.2',
    badge: 'Historias de Usuario · Criterios de Aceptación',
    scenarioTitle: 'Dev y QA discuten si el ticket de "Cupones" está terminado o no',
    scenarioContext:
      'El desarrollador aplicó el 20% de descuento en el total, pero QA devolvió el ticket porque el cupón funcionaba expirado y permitía dejar el total en negativo.',
    artifactLabel: 'Ticket original en el tablero',
    artifactCode: `Título: Implementar cupones de descuento
Descripción: Permitir que los clientes pongan un cupón en el checkout.
Criterios de aceptación: (vacío)`,
    stepA: {
      prompt: 'Paso A · ¿Por qué ocurrió este retrabajo entre Dev y QA?',
      options: [
        {
          id: 'a1',
          label: 'La historia de usuario carecía de criterios de aceptación verificables (Given/When/Then) y casos borde explícitos',
          isCorrect: true,
          explanation: 'Exacto: sin criterios de aceptación claros, cada rol asume reglas de negocio diferentes.',
        },
        {
          id: 'a2',
          label: 'QA no debería probar cupones expirados',
          isCorrect: false,
          explanation: 'Probar casos borde es precisamente el valor de QA.',
        },
        {
          id: 'a3',
          label: 'Los cupones siempre deben permitir saldos negativos',
          isCorrect: false,
          explanation: 'Un total negativo implicaría pagarle dinero al comprador.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué criterio de aceptación evita esta ambigüedad antes de programar?',
      options: [
        {
          id: 'b1',
          label: '"Dado un cupón expirado, cuando el cliente lo aplica, el sistema muestra error 400; y el total final nunca puede ser menor a $0"',
          isCorrect: true,
          explanation: 'Correcto: define comportamiento exacto para casos válidos e inválidos, listo para convertirse en tests.',
        },
        {
          id: 'b2',
          label: '"El desarrollador decidirá qué hacer si el cupón falla"',
          isCorrect: false,
          explanation: 'Delega reglas de negocio críticas a la improvisación.',
        },
        {
          id: 'b3',
          label: '"Usar una tabla llamada `coupons_v2` en SQL"',
          isCorrect: false,
          explanation: 'El nombre de la tabla no define las reglas de negocio del cupón.',
        },
      ],
    },
  },

  'm32-l3-diagramas-casos-uso': {
    lessonId: 'm32-l3-diagramas-casos-uso',
    moduleCode: '3.2',
    badge: 'Modelado · Flujos y Estados',
    scenarioTitle: 'Pedidos cancelados siguen enviándose a bodega por falta de máquina de estados',
    scenarioContext:
      'El sistema permite pasar un pedido de `cancelado` a `en_preparacion` porque nunca se diagramaron los estados válidos ni las transiciones permitidas.',
    artifactLabel: 'Registro de auditoría de pedido #884',
    artifactCode: `10:01 creado -> pagado
10:05 pagado -> cancelado (reembolso emitido)
10:09 cancelado -> en_preparacion (¡enviado a bodega!)`,
    stepA: {
      prompt: 'Paso A · ¿Qué herramienta de diseño habría prevenido esta transición ilegal?',
      options: [
        {
          id: 'a1',
          label: 'Un diagrama de estados y flujo con transiciones válidas explícitas (ej. `cancelado` es estado terminal)',
          isCorrect: true,
          explanation: 'Exacto: modelar estados y transiciones antes de codificar evita combinaciones imposibles que cuestan dinero.',
        },
        {
          id: 'a2',
          label: 'Un diagrama de colores de la marca',
          isCorrect: false,
          explanation: 'No tiene relación con las reglas de estado del dominio.',
        },
        {
          id: 'a3',
          label: 'Eliminar el estado `cancelado` de la base de datos',
          isCorrect: false,
          explanation: 'Necesitas registrar cancelaciones por auditoría y reembolsos.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo llevas ese diagrama al código del backend?',
      options: [
        {
          id: 'b1',
          label: 'Definir un mapa de transiciones permitidas (`pagado -> [en_preparacion, cancelado]`, `cancelado -> []`) y rechazar cualquier otra con HTTP 409',
          isCorrect: true,
          explanation: 'Correcto: haces imposible en el servidor una transición inválida y respondes `409 Conflict`.',
        },
        {
          id: 'b2',
          label: 'Ocultar solo el botón en el frontend sin validar en el backend',
          isCorrect: false,
          explanation: 'Cualquier worker, reintento o petición directa a la API podría disparar el cambio ilegal.',
        },
        {
          id: 'b3',
          label: 'Permitir cualquier estado y revisar manualmente cada viernes',
          isCorrect: false,
          explanation: 'Para el viernes los paquetes cancelados ya salieron de bodega.',
        },
      ],
    },
  },

  'm32-l4-arquitectura-capas': {
    lessonId: 'm32-l4-arquitectura-capas',
    moduleCode: '3.2',
    badge: 'Arquitectura · Separación en Capas',
    scenarioTitle: 'Imposible testear el cálculo de impuestos sin levantar Express y PostgreSQL',
    scenarioContext:
      'Toda la lógica de cálculo de facturas, validaciones HTTP (`req.body`) y queries SQL vive dentro de una sola función de 400 líneas en `routes/invoices.ts`.',
    artifactLabel: 'routes/invoices.ts (acoplado)',
    artifactCode: `app.post('/invoices', async (req, res) => {
  const rows = await db.query('SELECT ...');
  const tax = rows[0].amount * 0.16; // Mezclado con req/res y SQL
  res.json({ tax });
});`,
    stepA: {
      prompt: 'Paso A · ¿Por qué este diseño vuelve lentas y frágiles las pruebas unitarias?',
      options: [
        {
          id: 'a1',
          label: 'Acopla la lógica de dominio (impuestos) con la capa HTTP y la capa de base de datos en un mismo archivo/función',
          isCorrect: true,
          explanation: 'Exacto: al no separar capas, no puedes probar una regla matemática sin levantar servidor y BD.',
        },
        {
          id: 'a2',
          label: 'Usar `async/await` impide escribir pruebas unitarias',
          isCorrect: false,
          explanation: 'Todos los frameworks de testing soportan `async/await` de forma nativa.',
        },
        {
          id: 'a3',
          label: 'El endpoint usa `POST` en lugar de `GET`',
          isCorrect: false,
          explanation: 'El verbo HTTP es correcto para crear facturas; el problema es el acoplamiento interno.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo aplicas arquitectura en capas limpiamente?',
      options: [
        {
          id: 'b1',
          label: 'Separar en: Controlador/Ruta (HTTP) → Servicio/Dominio (reglas puras de impuestos) → Repositorio (SQL)',
          isCorrect: true,
          explanation: 'Correcto: el servicio de dominio se prueba en milisegundos sin BD ni HTTP, y cambiar de ORM no toca las reglas.',
        },
        {
          id: 'b2',
          label: 'Dividir el mismo archivo en 2 archivos sin separar SQL de las reglas de negocio',
          isCorrect: false,
          explanation: 'Partir líneas en archivos distintos sin separar responsabilidades mantiene el mismo acoplamiento.',
        },
        {
          id: 'b3',
          label: 'Mover el cálculo de impuestos al navegador del cliente',
          isCorrect: false,
          explanation: 'Las reglas de cobro e impuestos deben vivir y validarse en el servidor.',
        },
      ],
    },
  },

  'm32-l5-elegir-herramientas': {
    lessonId: 'm32-l5-elegir-herramientas',
    moduleCode: '3.2',
    badge: 'Criterio Técnico · Elección de Stack',
    scenarioTitle: 'Equipo de 2 personas con 5 semanas quiere usar Kubernetes + 6 microservicios',
    scenarioContext:
      'Para un MVP de agenda médica con ~200 usuarios esperados el primer trimestre, un consultor propone 6 microservicios en 3 lenguajes distintos desplegados en Kubernetes auto-administrado.',
    artifactLabel: 'Restricciones del proyecto',
    artifactCode: `Equipo: 2 devs full-stack (JS/TS + PostgreSQL)
Plazo MVP: 5 semanas | Tráfico inicial: ~200 usuarios/día`,
    stepA: {
      prompt: 'Paso A · ¿Cuál es el mayor riesgo técnico de adoptar ese stack ahora?',
      options: [
        {
          id: 'a1',
          label: 'Sobreingeniería: la complejidad operativa de Kubernetes + 3 lenguajes consumirá las 5 semanas antes de entregar valor al usuario',
          isCorrect: true,
          explanation: 'Exacto: la tecnología debe elegirse según restricciones reales del equipo y tráfico, no por moda.',
        },
        {
          id: 'a2',
          label: 'PostgreSQL no soporta 200 usuarios al día',
          isCorrect: false,
          explanation: 'PostgreSQL maneja miles de transacciones por segundo sin problemas.',
        },
        {
          id: 'a3',
          label: 'Kubernetes solo funciona con bases de datos NoSQL',
          isCorrect: false,
          explanation: 'Kubernetes corre cualquier contenedor; el problema es el costo operativo para 2 devs.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué arquitectura encaja mejor con las restricciones reales?',
      options: [
        {
          id: 'b1',
          label: 'Un monolito modular en el lenguaje que ya domina el equipo + PostgreSQL gestionado + PaaS con deploy automático',
          isCorrect: true,
          explanation: 'Correcto: entrega el MVP en 5 semanas con bajo costo operativo y módulos limpios por si escala después.',
        },
        {
          id: 'b2',
          label: 'Construir un sistema operativo y una base de datos propios desde cero',
          isCorrect: false,
          explanation: 'Multiplicaría aún más el tiempo sin resolver el problema del cliente.',
        },
        {
          id: 'b3',
          label: 'Usar 6 microservicios pero sin pruebas ni monitoreo para ahorrar tiempo',
          isCorrect: false,
          explanation: 'Microservicios sin observabilidad ni tests garantizan incidentes imposibles de depurar.',
        },
      ],
    },
  },

  // === 3.5 Móvil Multiplataforma (5/5) ===
  'm35-l1-nativo-vs-multiplataforma': {
    lessonId: 'm35-l1-nativo-vs-multiplataforma',
    moduleCode: '3.5',
    badge: 'Estrategia Móvil · Nativo vs Multiplataforma',
    scenarioTitle: 'Startup con 2 devs web necesita app en iOS y Android en 8 semanas',
    scenarioContext:
      'El producto es una app de pedidos con catálogo, carrito, notificaciones push y escaneo básico de QR. El equipo domina TypeScript/React y no tiene experiencia en Swift ni Kotlin.',
    artifactLabel: 'Requisitos y equipo',
    artifactCode: `Plataformas: iOS + Android simultáneo | Plazo: 8 semanas
Equipo: 2 devs TypeScript/React | Hardware: cámara QR + push`,
    stepA: {
      prompt: 'Paso A · ¿Por qué escribir dos apps 100% nativas (Swift + Kotlin) desde cero es riesgoso aquí?',
      options: [
        {
          id: 'a1',
          label: 'Duplica código, curva de aprendizaje y mantenimiento para 2 personas en 8 semanas cuando la app no requiere gráficos 3D/AR nativos extremos',
          isCorrect: true,
          explanation: 'Exacto: multiplataforma (React Native/Expo o Flutter) maximiza velocidad cuando el núcleo es UI de negocio + APIs.',
        },
        {
          id: 'a2',
          label: 'Swift y Kotlin no permiten escanear códigos QR',
          isCorrect: false,
          explanation: 'Ambos soportan cámara perfectamente; la restricción aquí es tiempo y equipo.',
        },
        {
          id: 'a3',
          label: 'Apple prohíbe apps hechas en Swift',
          isCorrect: false,
          explanation: 'Swift es el lenguaje oficial de Apple.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué elección técnica aprovecha mejor al equipo actual?',
      options: [
        {
          id: 'b1',
          label: 'Usar React Native con Expo (TypeScript) compartiendo lógica de negocio y módulos nativos gestionados para cámara QR y push',
          isCorrect: true,
          explanation: 'Correcto: aprovecha el dominio de TypeScript/React del equipo y entrega en iOS y Android desde una base compartida.',
        },
        {
          id: 'b2',
          label: 'Publicar solo un sitio web de escritorio sin adaptar a móvil ni permisos de cámara',
          isCorrect: false,
          explanation: 'No cumple la necesidad de app en tiendas ni notificaciones push nativas.',
        },
        {
          id: 'b3',
          label: 'Aprender Swift 4 semanas, Kotlin 4 semanas y dejar el código para después',
          isCorrect: false,
          explanation: 'Agotaría todo el plazo sin entregar la app.',
        },
      ],
    },
  },

  'm35-l2-ciclo-vida-offline': {
    lessonId: 'm35-l2-ciclo-vida-offline',
    moduleCode: '3.5',
    badge: 'Móvil · Modo Offline y Red Inestable',
    scenarioTitle: 'Repartidores pierden entregas registradas al entrar en estacionamientos sin señal',
    scenarioContext:
      'La app hace `POST /entregas` en el momento del clic y, si falla la red, solo muestra un spinner eterno o descarta el formulario cuando el usuario bloquea la pantalla.',
    artifactLabel: 'Reporte de campo (3G / sin señal)',
    artifactCode: `TypeError: Network request failed (POST /api/entregas)
Estado en memoria: perdido al pasar app a background`,
    stepA: {
      prompt: 'Paso A · ¿Por qué se pierden las entregas en dispositivos móviles reales?',
      options: [
        {
          id: 'a1',
          label: 'La app asume conectividad permanente y guarda el borrador solo en RAM volátil en lugar de persistencia local + cola de sincronización',
          isCorrect: true,
          explanation: 'Exacto: en móvil la red cae constantemente y el sistema operativo puede matar procesos en segundo plano.',
        },
        {
          id: 'a2',
          label: 'Los teléfonos no tienen almacenamiento local disponible',
          isCorrect: false,
          explanation: 'Todos los teléfonos ofrecen SQLite/AsyncStorage/SharedPreferences local.',
        },
        {
          id: 'a3',
          label: 'HTTP POST no funciona sobre redes celulares 4G',
          isCorrect: false,
          explanation: 'Funciona perfecto cuando hay señal; el problema es el corte intermitente.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué patrón resuelve entregas confiables sin señal?',
      options: [
        {
          id: 'b1',
          label: 'Guardar cada entrega localmente (outbox con `client_uuid` idempotente), mostrar estado "Pendiente de sincronizar" y reenviar al recuperar red',
          isCorrect: true,
          explanation: 'Correcto: Offline-First con cola local e idempotencia garantiza cero pérdidas y cero duplicados.',
        },
        {
          id: 'b2',
          label: 'Cerrar la app automáticamente si no detecta Wi-Fi',
          isCorrect: false,
          explanation: 'Bloquearía por completo el trabajo de los repartidores.',
        },
        {
          id: 'b3',
          label: 'Aumentar el timeout de `fetch` a 30 minutos',
          isCorrect: false,
          explanation: 'El sistema operativo suspenderá la app mucho antes y la UI quedará congelada.',
        },
      ],
    },
  },

  'm35-l3-permisos-seguridad-movil': {
    lessonId: 'm35-l3-permisos-seguridad-movil',
    moduleCode: '3.5',
    badge: 'Seguridad Móvil · Keychain / Keystore',
    scenarioTitle: 'Tokens de sesión guardados en texto plano en `AsyncStorage`',
    scenarioContext:
      'Una auditoría de seguridad móvil detectó que el JWT de refresco (`refresh_token`) se guarda sin cifrar en `AsyncStorage` y que la app pide permiso de cámara, micrófono y GPS apenas se abre por primera vez.',
    artifactLabel: 'Hallazgo de auditoría móvil',
    artifactCode: `await AsyncStorage.setItem('refresh_token', token); // Texto plano
Permissions: [CAMERA, MICROPHONE, LOCATION] solicitados en SplashScreen`,
    stepA: {
      prompt: 'Paso A · ¿Cuáles son los dos riesgos clave señalados por la auditoría?',
      options: [
        {
          id: 'a1',
          label: 'Guardar tokens sensibles fuera del almacén seguro del SO (Keychain/Keystore) y pedir permisos invasivos sin contexto',
          isCorrect: true,
          explanation: 'Exacto: `AsyncStorage` no cifra secretos y pedir permisos en el arranque dispara rechazos masivos y rechazos en App Store.',
        },
        {
          id: 'a2',
          label: 'Usar `await` al guardar datos en móvil está prohibido',
          isCorrect: false,
          explanation: 'El almacenamiento asíncrono es normal; el fallo es la falta de cifrado de hardware y el momento de los permisos.',
        },
        {
          id: 'a3',
          label: 'Los tokens JWT no deben usarse nunca en aplicaciones móviles',
          isCorrect: false,
          explanation: 'Se usan ampliamente siempre que se almacenen en Keychain/Keystore.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo corriges ambos problemas correctamente?',
      options: [
        {
          id: 'b1',
          label: 'Guardar tokens en `SecureStore`/Keychain/Keystore cifrado y solicitar cada permiso justo cuando el usuario activa la función que lo necesita',
          isCorrect: true,
          explanation: 'Correcto: protege credenciales a nivel de hardware y eleva la tasa de aceptación de permisos.',
        },
        {
          id: 'b2',
          label: 'Codificar el token en Base64 dentro de `AsyncStorage`',
          isCorrect: false,
          explanation: 'Base64 no es cifrado; cualquiera puede decodificarlo en 1 segundo.',
        },
        {
          id: 'b3',
          label: 'Hardcodear un token maestro compartido dentro del binario APK/IPA',
          isCorrect: false,
          explanation: 'Cualquiera puede descompilar el binario y extraer el secreto.',
        },
      ],
    },
  },

  'm35-l4-rendimiento-ui-movil': {
    lessonId: 'm35-l4-rendimiento-ui-movil',
    moduleCode: '3.5',
    badge: 'Rendimiento Móvil · 60 FPS y Listas',
    scenarioTitle: 'Scroll a 12 FPS y cierre por memoria (OOM) en catálogo de 1,500 productos',
    scenarioContext:
      'La pantalla de catálogo renderiza los 1,500 productos de golpe dentro de un `ScrollView` cargando fotos originales de 4000×3000 px en cada tarjeta.',
    artifactLabel: 'Perfilador móvil (Android gama media)',
    artifactCode: `JS/UI FPS: 12 fps (objetivo: 60 fps)
RAM usada: 740 MB -> Terminated (OutOfMemoryError)
Componente: <ScrollView>{items.map(renderCard)}</ScrollView>`,
    stepA: {
      prompt: 'Paso A · ¿Qué causa el desplome a 12 FPS y el cierre por memoria?',
      options: [
        {
          id: 'a1',
          label: 'Renderizar los 1,500 nodos simultáneamente sin virtualización y decodificar imágenes gigantes sin redimensionar',
          isCorrect: true,
          explanation: 'Exacto: `ScrollView` monta todos los hijos en memoria a la vez y cada imagen 4K consume decenas de MB en RAM.',
        },
        {
          id: 'a2',
          label: 'El usuario hace scroll demasiado rápido',
          isCorrect: false,
          explanation: 'Una lista bien virtualizada mantiene 60 FPS incluso con scroll rápido.',
        },
        {
          id: 'a3',
          label: 'Faltó usar animaciones 3D en cada tarjeta',
          isCorrect: false,
          explanation: 'Más animaciones empeorarían el consumo de GPU y batería.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué combinación devuelve fluidez de 60 FPS?',
      options: [
        {
          id: 'b1',
          label: 'Usar lista virtualizada (`FlatList`/`FlashList`/`ListView.builder`) + paginación + miniaturas optimizadas (WebP) con caché',
          isCorrect: true,
          explanation: 'Correcto: solo renderizas los ~8 elementos visibles en pantalla y reduces la RAM en más de 80%.',
        },
        {
          id: 'b2',
          label: 'Pedir a los usuarios que compren teléfonos de gama alta',
          isCorrect: false,
          explanation: 'La mayoría de usuarios reales usa dispositivos de gama media; debes optimizar tu app.',
        },
        {
          id: 'b3',
          label: 'Deshabilitar el scroll y mostrar los 1,500 productos en una sola cuadrícula minúscula',
          isCorrect: false,
          explanation: 'Rompe la usabilidad y sigue montando 1,500 imágenes en memoria.',
        },
      ],
    },
  },

  'm35-l5-publicacion-tiendas': {
    lessonId: 'm35-l5-publicacion-tiendas',
    moduleCode: '3.5',
    badge: 'Tiendas · App Store y Google Play',
    scenarioTitle: 'App rechazada en revisión de App Store y Google Play antes del lanzamiento',
    scenarioContext:
      'Subiste la primera versión el mismo día del lanzamiento y ambas tiendas la rechazaron: faltaba cuenta demo para el revisor, enlace de política de privacidad y opción para eliminar la cuenta del usuario.',
    artifactLabel: 'Motivo de rechazo en revisión',
    artifactCode: `Guideline 2.1: Login required without demo credentials
Guideline 5.1.1(v): Account creation without in-app account deletion
Google Play: Privacy Policy URL missing`,
    stepA: {
      prompt: 'Paso A · ¿Por qué las tiendas rechazan automáticamente estas omisiones?',
      options: [
        {
          id: 'a1',
          label: 'Son requisitos obligatorios de privacidad y revisión: el revisor debe poder probar la app y el usuario debe poder borrar su cuenta',
          isCorrect: true,
          explanation: 'Exacto: tanto Apple como Google exigen borrado de cuenta in-app, política de privacidad pública y acceso de prueba.',
        },
        {
          id: 'a2',
          label: 'Solo aceptan aplicaciones gratuitas sin pantalla de login',
          isCorrect: false,
          explanation: 'Aceptan apps con login siempre que incluyan credenciales de revisión.',
        },
        {
          id: 'a3',
          label: 'El nombre del archivo tenía letras minúsculas',
          isCorrect: false,
          explanation: 'Los motivos citados son claramente de privacidad y cuenta de prueba.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué flujo de publicación evita sorpresas el día del lanzamiento?',
      options: [
        {
          id: 'b1',
          label: 'Implementar borrado de cuenta + política HTTPS, subir a TestFlight/Internal Testing 1–2 semanas antes y enviar a revisión con cuenta demo',
          isCorrect: true,
          explanation: 'Correcto: probar en canales beta y enviar a revisión con margen evita retrasos de lanzamiento.',
        },
        {
          id: 'b2',
          label: 'Quitar el login temporalmente para pasar revisión y volverlo a poner sin avisar',
          isCorrect: false,
          explanation: 'Ocultar funcionalidades al revisor puede causar suspensión definitiva de la cuenta de desarrollador.',
        },
        {
          id: 'b3',
          label: 'Enviar el mismo binario 5 veces seguidas esperando otro revisor',
          isCorrect: false,
          explanation: 'Sin corregir los incumplimientos volverá a ser rechazada.',
        },
      ],
    },
  },
};
