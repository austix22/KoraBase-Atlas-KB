# Reglas del proyecto: KoraBase Atlas

## Identidad y alcance
- KoraBase Atlas es una guía independiente, gratuita y offline-first de autoaprendizaje y referencia en ingeniería de software y trabajo en equipo.
- NO es una institución educativa acreditada, universidad ni academia formal.

## Blindaje legal y vocabulario obligatorio
- NUNCA uses palabras como: "universidad", "academia oficial", "carrera", "título", "diploma", "certificado oficial", "certificación avalada", "horas lectivas", "formación acreditada" ni promesas como "garantizamos empleo".
- USA en su lugar: "guía interactiva", "módulos de autoestudio", "laboratorios prácticos", "tiempo estimado de práctica", "registro de progreso" y "resumen de portafolio".
- Los temas de relaciones humanas, comunicación y bienestar laboral son estrictamente informativos sobre buenas prácticas en equipos de software; nunca deben presentarse como terapia psicológica, consejo médico ni asesoría legal.

## Reglas técnicas
- Todo debe funcionar 100% offline en el navegador (estado local / localStorage / WebAssembly si aplica). No agregues backends obligatorios ni cuentas de usuario.
- No borres ni reescribas módulos existentes si no se te pide explícitamente. Respeta el diseño visual, la paleta y la tipografía actual del proyecto.
- Cuando agregues fuentes o enlaces de respaldo, usa únicamente URLs reales y oficiales de raíz o documentación estable (MDN, OWASP, Scrum Guide, Google Engineering Practices, ACM). Nunca inventes rutas profundas.

## Estándar pedagógico obligatorio (PRIMM + Carga Cognitiva)

Toda lección y reto en KoraBase Atlas debe diseñarse para generar comprensión real y memoria muscular, nunca lectura pasiva.

### 1. Anatomía obligatoria de cada lección
Ninguna lección puede ser un muro de texto tipo Wikipedia. Cada lección debe seguir este orden exacto:
1. **Problema real (máx. 3 líneas):** Qué problema concreto de un proyecto o trabajo real resuelve este tema. Empieza directo con el escenario, nunca con definiciones de diccionario.
2. **Concepto mínimo + Analogía concreta:** Explica UNA sola idea central por bloque con párrafos cortos (máx. 3-4 líneas) y una analogía cotidiana precisa.
3. **Bloque de Predicción (Predict):** Muestra un fragmento corto (4 a 10 líneas) y obliga al estudiante a predecir qué saldrá o qué pasará ANTES de revelar la explicación.
4. **Simulador o Código comparado (Run & Investigate):** Conecta con un micro-simulador interactivo o comparación Pseudocódigo / Python / JS donde el estudiante cambia datos y observa el efecto.
5. **Error típico de principiante (Debugging preventivo):** Muestra un ejemplo real de código roto o mal hábito (con el mensaje de error realista) frente a la versión corregida y explica por qué ocurre.
6. **Acción inmediata (Modify / Make):** Un micro-reto concreto y, al cierre de cada etapa, una tarea de "Puente a tu PC" (hacerlo en su editor local, terminal o GitHub real).
7. **Fuentes oficiales verificables:** 1 a 3 enlaces reales a documentación estable (MDN, Python Docs, PostgreSQL, OWASP, Git Docs, Scrum Guide, Google Engineering Practices).

### 2. Reglas estrictas anti-relleno (Prohibido tono genérico de IA)
- PROHIBIDO empezar lecciones con frases vacías como: "En el mundo actual de la programación...", "Es muy importante entender...", "En esta lección aprenderemos sobre...", "Hoy en día el software...".
- PROHIBIDO usar adjetivos vacíos ("fascinante", "poderoso", "crucial", "indispensable") en lugar de explicar el mecanismo técnico concreto.
- PROHIBIDO usar solo ejemplos de juguete sin sentido (`foo`, `bar`, `baz`, `miVariable1`). Usa siempre dominios comprensibles: pedidos, carrito, usuarios, inventario, citas, mensajes, permisos o logs.
- Si una lección explica un error, DEBE mostrar el síntoma real que verá el estudiante en pantalla o consola.

### 3. Reglas de los retos de práctica
Todo módulo debe alternar estos 3 tipos de fricción real (no solo preguntas de opción múltiple de memoria):
- **Predecir:** Leer código y deducir su salida exacta o en qué línea falla.
- **Depurar (Debug):** Recibir código roto con un bug realista + su mensaje de error y elegir o escribir la corrección mínima.
- **Construir:** Resolver un problema desde cero validado con casos de prueba reales (incluyendo casos borde como listas vacías, `0`, nulos o texto inesperado).

