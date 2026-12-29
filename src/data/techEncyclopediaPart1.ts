import { ProductionTechGuide } from '../types/atlas';

export const TECH_GUIDES_PART_1: ProductionTechGuide[] = [
  // =========================================================================
  // 1. FRONTEND, UI Y GRÁFICOS WEB (13)
  // =========================================================================
  {
    id: 'react-vite-ts',
    name: 'React + Vite + TypeScript',
    categoryId: 'frontend-ui',
    subtitle: 'SPA moderna · Componentes y tipado estático',
    productionPurpose:
      'Construye interfaces web interactivas rápidas usando componentes reutilizables, recarga instantánea en desarrollo y tipos que detectan errores antes de compilar.',
    whenToUse:
      'Dashboards, apps SaaS, herramientas interactivas y productos donde la fluidez en el navegador manda.',
    whenNotToUse:
      'Blogs o páginas institucionales puramente estáticas donde el SEO sin JavaScript pesado es prioridad.',
    stepsLabel: 'Arranque, estructura y componente con hooks',
    practicalSteps: [
      'Crea el proyecto con plantilla React + TS y separa carpetas en components/, hooks/, lib/ y data/.',
      'Tipa props y estados desde el inicio; usa useEffect solo para sincronizar con sistemas externos (APIs, eventos).',
      'Ejecuta npm run build para generar el bundle optimizado en dist/ antes de subir a producción.',
    ],
    codeSnippet: `npm create vite@latest mi-app -- --template react-ts
cd mi-app && npm install && npm run dev

// src/components/Contador.tsx
import { useState } from 'react';

export function Contador({ inicial = 0 }: { inicial?: number }) {
  const [n, setN] = useState(inicial);
  return <button onClick={() => setN((v) => v + 1)}>Clics: {n}</button>;
}`,
    typicalPitfall:
      'Meter estado derivado dentro de un useEffect (generando renders dobles) o pasar objetos nuevos en cada render rompiendo dependencias.',
    howToAvoid:
      'Calcula valores derivados directamente durante el render con variables normales o useMemo solo si el cálculo es realmente costoso.',
    keywords: ['react', 'vite', 'typescript', 'hooks', 'useState', 'useEffect', 'spa', 'frontend'],
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
      { id: 'etapa-1-fundamentos-programacion', label: '1.2 Fundamentos' },
    ],
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    categoryId: 'frontend-ui',
    subtitle: 'Framework full-stack React · App Router',
    productionPurpose:
      'Permite renderizar páginas React desde el servidor (SSR/SSG) con rutas basadas en carpetas, SEO nativo y endpoints backend en el mismo repositorio.',
    whenToUse:
      'Tiendas online, portales públicos, SaaS con SEO importante y apps que combinan Server Components con interactividad.',
    whenNotToUse:
      'Micro-herramientas 100% cliente o proyectos que ya tienen un backend separado y solo necesitan archivos estáticos.',
    stepsLabel: 'App Router: Server Component vs Client Component',
    practicalSteps: [
      'Mantén las páginas (page.tsx) como Server Components por defecto para cargar datos sin enviar JS extra al navegador.',
      'Agrega "use client" únicamente en hojas pequeñas que requieran clics, formularios o hooks del navegador.',
      'Elige SSG para contenido que cambia poco, SSR para datos por usuario y CSR para widgets privados en vivo.',
    ],
    codeSnippet: `npx create-next-app@latest mi-portal --ts --tailwind --app

// app/productos/page.tsx (Server Component por defecto)
export default async function ProductosPage() {
  const res = await fetch('https://api.ejemplo.dev/productos', {
    next: { revalidate: 60 }, // ISR: regenera cada 60s
  });
  const items = await res.json();
  return <main>{items.length} productos disponibles</main>;
}`,
    typicalPitfall:
      'Poner "use client" en el layout raíz y perder todas las ventajas de Server Components, o filtrar secretos en variables NEXT_PUBLIC_*.',
    howToAvoid:
      'Empuja "use client" lo más abajo posible en el árbol de componentes y deja claves privadas solo en código de servidor.',
    keywords: ['nextjs', 'app router', 'ssr', 'ssg', 'csr', 'rsc', 'server components', 'seo'],
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
    ],
  },
  {
    id: 'angular',
    name: 'Angular',
    categoryId: 'frontend-ui',
    subtitle: 'Framework empresarial · Standalone e inyección de dependencias',
    productionPurpose:
      'Ofrece una arquitectura completa y estandarizada con routing, formularios reactivos, HTTP e inyección de dependencias lista para equipos grandes.',
    whenToUse:
      'Aplicaciones corporativas complejas (banca, ERP, salud) donde varios equipos necesitan convenciones estrictas.',
    whenNotToUse:
      'Landing pages rápidas o prototipos pequeños donde su estructura inicial resulta excesiva.',
    stepsLabel: 'CLI, componente standalone y servicio inyectable',
    practicalSteps: [
      'Genera componentes y servicios con ng generate para mantener la estructura oficial del proyecto.',
      'Usa componentes standalone (sin NgModules) y Signals para reactividad clara y performante.',
      'Centraliza llamadas HTTP en servicios con providedIn: "root" e inyéctalos con inject().',
    ],
    codeSnippet: `npm i -g @angular/cli
ng new portal-erp --routing --style=css
ng generate component pedidos/lista --standalone
ng generate service servicios/pedidos

// pedidos.component.ts
@Component({ standalone: true, selector: 'app-lista', template: '{{ total() }}' })
export class ListaComponent {
  private api = inject(PedidosService);
  total = signal(0);
}`,
    typicalPitfall:
      'Suscribirse a Observables (RxJS) sin cancelar la suscripción al destruir el componente, causando fugas de memoria.',
    howToAvoid:
      'Usa el pipe async en la plantilla, toSignal() o takeUntilDestroyed() para limpiar suscripciones automáticamente.',
    keywords: ['angular', 'standalone', 'di', 'rxjs', 'ng generate', 'signals', 'routing'],
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
      { id: 'etapa-2-lenguajes-poo', label: '2.1 Lenguajes y POO' },
    ],
  },
  {
    id: 'vue-nuxt',
    name: 'Vue 3 + Nuxt',
    categoryId: 'frontend-ui',
    subtitle: 'Composition API · Reactividad progresiva y SSR',
    productionPurpose:
      'Combina plantillas HTML intuitivas con reactividad fina basada en proxies (ref, computed) y renderizado híbrido de servidor mediante Nuxt.',
    whenToUse:
      'Equipos que buscan productividad rápida, curva de aprendizaje amable y separación limpia de plantilla, lógica y estilo.',
    whenNotToUse:
      'Organizaciones cuyo ecosistema interno y librerías UI ya están estandarizados al 100% en React o Angular.',
    stepsLabel: 'Componente Vue 3 con <script setup> y Nuxt',
    practicalSteps: [
      'Usa <script setup lang="ts"> para escribir menos código repetitivo y obtener inferencia completa.',
      'Declara estado reactivo con ref() y valores derivados con computed() en lugar de watchers manuales.',
      'En Nuxt, usa useFetch() para evitar duplicar peticiones entre servidor y cliente.',
    ],
    codeSnippet: `npx nuxi@latest init mi-app-nuxt
cd mi-app-nuxt && npm install && npm run dev

<!-- components/Carrito.vue -->
<script setup lang="ts">
import { ref, computed } from 'vue';
const precio = ref(25);
const cantidad = ref(2);
const total = computed(() => precio.value * cantidad.value);
</script>
<template><p>Total: \${{ total }}</p></template>`,
    typicalPitfall:
      'Desestructurar un objeto reactive() directamente y perder la reactividad sin notar por qué la vista no se actualiza.',
    howToAvoid:
      'Prefiere ref() como estándar o usa toRefs() cuando necesites desestructurar propiedades reactivas.',
    keywords: ['vue', 'vue3', 'nuxt', 'composition api', 'ref', 'computed', 'ssr'],
    relatedModules: [{ id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' }],
  },
  {
    id: 'svelte-sveltekit',
    name: 'Svelte / SvelteKit',
    categoryId: 'frontend-ui',
    subtitle: 'Compilador sin Virtual DOM · Runes y SSR',
    productionPurpose:
      'Compila tus componentes en JavaScript mínimo que actualiza el DOM directamente, logrando tiempos de carga ultrarrápidos y menos código.',
    whenToUse:
      'Apps web ligeras, visualizaciones interactivas y proyectos full-stack rápidos donde el tamaño del bundle importa.',
    whenNotToUse:
      'Empresas que necesitan contratar decenas de desarrolladores especializados de inmediato en mercados locales muy orientados a React.',
    stepsLabel: 'Crear proyecto SvelteKit con reactividad limpia',
    practicalSteps: [
      'Inicializa con npx sv create para incluir TypeScript y routing por archivos.',
      'Usa $state y $derived (Svelte 5) para expresar estado local sin boilerplate.',
      'Aprovecha +page.server.ts y Form Actions para enviar formularios que funcionan incluso antes de cargar JS.',
    ],
    codeSnippet: `npx sv create mi-sitio-svelte
cd mi-sitio-svelte && npm install && npm run dev

<!-- src/routes/+page.svelte -->
<script lang="ts">
  let horas = $state(4);
  let tarifa = $derived(horas * 20);
</script>
<button onclick={() => horas++}>Horas: {horas} (\${tarifa})</button>`,
    typicalPitfall:
      'Mezclar lógica exclusiva del navegador (window, localStorage) en bloques que SvelteKit ejecuta primero durante SSR.',
    howToAvoid:
      'Accede a APIs del navegador dentro de $effect/onMount o comprueba el flag browser de $app/environment.',
    keywords: ['svelte', 'sveltekit', 'virtual dom', 'runes', 'compilador', 'frontend'],
    relatedModules: [{ id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' }],
  },
  {
    id: 'astro',
    name: 'Astro',
    categoryId: 'frontend-ui',
    subtitle: 'Arquitectura de Islas · Cero JS por defecto',
    productionPurpose:
      'Genera sitios web orientados a contenido casi instantáneos enviando HTML puro y cargando JavaScript solo en pequeñas "islas" interactivas.',
    whenToUse:
      'Documentación técnica, blogs, portafolios, sitios de marketing y catálogos donde SEO y Core Web Vitals son críticos.',
    whenNotToUse:
      'Aplicaciones tipo Figma, editores complejos o dashboards donde toda la pantalla es estado interactivo continuo.',
    stepsLabel: 'Proyecto Astro hidratando una isla React solo al ser visible',
    practicalSteps: [
      'Escribe las páginas principales en .astro o Markdown/MDX usando Content Collections tipadas.',
      'Agrega soporte para React, Vue o Svelte solo para los widgets que necesiten interactividad.',
      'Usa directivas como client:visible o client:idle para diferir el JavaScript hasta que realmente haga falta.',
    ],
    codeSnippet: `npm create astro@latest mi-docs
npx astro add tailwind react

---
// src/pages/index.astro (corre en build/servidor)
import Buscador from '../components/Buscador.tsx';
---
<h1>Guía de Ingeniería</h1>
<Buscador client:visible />`,
    typicalPitfall:
      'Poner client:load en todos los componentes y anular el beneficio principal de rendimiento de Astro.',
    howToAvoid:
      'Deja sin directiva los bloques estáticos y usa client:visible para componentes debajo del primer pliegue.',
    keywords: ['astro', 'islands', 'islas', 'ssg', 'mdx', 'seo', 'performance'],
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
      { id: 'etapa-5-comunicacion', label: '5.4 Comunicación Técnica' },
    ],
  },
  {
    id: 'tailwind-css',
    name: 'Tailwind CSS',
    categoryId: 'frontend-ui',
    subtitle: 'CSS utilitario · Mobile-first y tema oscuro',
    productionPurpose:
      'Permite diseñar interfaces consistentes directo en el marcado con clases utilitarias compiladas a un CSS mínimo sin conflictos de nombres.',
    whenToUse:
      'Prácticamente cualquier proyecto moderno con componentes (React, Vue, Astro) para iterar diseño rápido y mantenible.',
    whenNotToUse:
      'Proyectos legados sin paso de compilación ni componentes donde ya existe un sistema CSS propio maduro.',
    stepsLabel: 'Diseño responsive mobile-first y modo oscuro',
    practicalSteps: [
      'Diseña primero para móvil sin prefijo y escala progresivamente con sm:, md: y lg:.',
      'Usa variables de tema o tokens consistentes en lugar de valores arbitrarios repetidos por todo el código.',
      'Combina Prettier con prettier-plugin-tailwindcss para mantener siempre el mismo orden de clases.',
    ],
    codeSnippet: `/* src/index.css (Tailwind v4) */
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

<!-- Tarjeta responsive y dual-theme -->
<article class="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-2xl
  bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
  <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">Título</h2>
</article>`,
    typicalPitfall:
      'Construir nombres de clases dinámicos con interpolación (`bg-${color}-500`), lo que impide que Tailwind los detecte al compilar.',
    howToAvoid:
      'Mapea variantes usando objetos con clases completas literales (`{ ok: "bg-emerald-500", err: "bg-rose-500" }`).',
    keywords: ['tailwind', 'css', 'responsive', 'mobile-first', 'dark mode', 'estilos'],
    relatedModules: [{ id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' }],
  },
  {
    id: 'shadcn-radix',
    name: 'shadcn/ui + Radix UI',
    categoryId: 'frontend-ui',
    subtitle: 'Componentes accesibles propios · Sin caja negra',
    productionPurpose:
      'Aporta primitivos accesibles (modales, menús, combobox con teclado y ARIA) cuyo código fuente copias directamente a tu repo para personalizarlo sin límites.',
    whenToUse:
      'Apps React + Tailwind que necesitan calidad visual profesional y accesibilidad real sin pelear contra overrides de una librería cerrada.',
    whenNotToUse:
      'Proyectos que no usan React o equipos que prefieren no mantener sus propios archivos de componentes UI.',
    stepsLabel: 'Inicializar y añadir componentes accesibles bajo tu control',
    practicalSteps: [
      'Inicializa shadcn para configurar tokens de color y la utilidad cn() (clsx + tailwind-merge).',
      'Agrega solo los componentes que necesitas (dialog, dropdown-menu, tabs) en src/components/ui/.',
      'Audita foco por teclado (Tab, Esc) y contrastes en modo claro y oscuro tras personalizar.',
    ],
    codeSnippet: `npx shadcn@latest init
npx shadcn@latest add dialog button tabs

// Uso con accesibilidad ARIA y cierre con Esc incluido
<Dialog>
  <DialogTrigger asChild><Button>Abrir guía</Button></DialogTrigger>
  <DialogContent>
    <DialogTitle>Confirmar cambio</DialogTitle>
  </DialogContent>
</Dialog>`,
    typicalPitfall:
      'Omitir DialogTitle o cambiar estilos de foco (outline-none sin ring) rompiendo navegación con teclado y lectores de pantalla.',
    howToAvoid:
      'Conserva siempre títulos semánticos (o sr-only) y añade focus-visible:ring-2 en todos los botones e inputs.',
    keywords: ['shadcn', 'radix', 'accesibilidad', 'a11y', 'aria', 'ui', 'componentes'],
    relatedModules: [{ id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' }],
  },
  {
    id: 'framer-motion',
    name: 'Framer Motion',
    categoryId: 'frontend-ui',
    subtitle: 'Animaciones declarativas · Gestos y layoutId',
    productionPurpose:
      'Crea transiciones fluidas de estado, pestañas animadas compartidas (layoutId), arrastre y montaje/desmontaje limpio en React.',
    whenToUse:
      'Micro-interacciones con propósito (modales, pestañas activas, reordenamiento de listas, feedback táctil) que orientan al usuario.',
    whenNotToUse:
      'Hover simples de color u opacidad donde una transición CSS de 150ms basta y ahorra JavaScript.',
    stepsLabel: 'Indicador compartido con layoutId y AnimatePresence',
    practicalSteps: [
      'Anima propiedades de compositor (transform/x/y/scale y opacity) para mantener 60fps estables.',
      'Envuelve vistas o modales condicionales con <AnimatePresence> para animar su salida.',
      'Respeta siempre a usuarios sensibles al movimiento envolviendo la app en <MotionConfig reducedMotion="user">.',
    ],
    codeSnippet: `npm install framer-motion

import { motion } from 'framer-motion';

export function Tab({ activa, texto }: { activa: boolean; texto: string }) {
  return (
    <div className="relative px-4 py-2">
      {activa && (
        <motion.span layoutId="tab-bg" className="absolute inset-0 rounded-xl bg-sky-200" />
      )}
      <span className="relative z-10">{texto}</span>
    </div>
  );
}`,
    typicalPitfall:
      'Animar width/height o colocar animaciones lentas (>500ms) en botones frecuentes que hacen sentir pesada la interfaz.',
    howToAvoid:
      'Mantén micro-interacciones entre 120ms y 220ms y usa springs firmes sin rebote excesivo.',
    keywords: ['framer motion', 'animaciones', 'layoutid', 'animatepresence', 'gestos', 'ui'],
    relatedModules: [{ id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' }],
  },
  {
    id: 'threejs-r3f',
    name: 'Three.js + React Three Fiber',
    categoryId: 'frontend-ui',
    subtitle: 'Gráficos 3D WebGL · Escenas interactivas',
    productionPurpose:
      'Renderiza escenas 3D aceleradas por GPU en el navegador: configuradores de productos, mapas espaciales, visualizaciones técnicas y modelos GLTF.',
    whenToUse:
      'Visualizadores 3D, gemelos digitales, simuladores educativos o experiencias interactivas que requieren profundidad real.',
    whenNotToUse:
      'Decoración pesada en sitios informativos donde un SVG o imagen optimizada carga 20 veces más rápido y cuida la batería.',
    stepsLabel: 'Escena R3F con luz, cámara y modelo interactivo',
    practicalSteps: [
      'Comprime modelos en formato .glb con Draco/Meshopt y limita el tamaño de texturas (máx. 1K–2K).',
      'Usa frameloop="demand" en configuradores estáticos para que la GPU no trabaje si el usuario no mueve la cámara.',
      'Libera geometrías y materiales al desmontar o deja que R3F gestione su ciclo de vida.',
    ],
    codeSnippet: `npm install three @types/three @react-three/fiber @react-three/drei

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

export function Escena3D() {
  return (
    <Canvas camera={{ position: [0, 2, 5], fov: 45 }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 5, 5]} />
      <mesh><boxGeometry /><meshStandardMaterial color="#93c5fd" /></mesh>
      <OrbitControls enableDamping />
    </Canvas>
  );
}`,
    typicalPitfall:
      'Llamar setState dentro de useFrame (60 veces por segundo) bloqueando React, o subir archivos GLTF sin comprimir de 40 MB.',
    howToAvoid:
      'Muta refs directamente (`meshRef.current.rotation.y += delta`) dentro de useFrame y optimiza modelos con gltf-transform.',
    keywords: ['threejs', 'webgl', '3d', 'react three fiber', 'r3f', 'gltf', 'drei'],
    relatedModules: [{ id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' }],
  },
  {
    id: 'tanstack-query',
    name: 'TanStack Query (React Query)',
    categoryId: 'frontend-ui',
    subtitle: 'Estado asíncrono del servidor · Caché y revalidación',
    productionPurpose:
      'Gestiona peticiones a APIs con caché inteligente, estados de carga/error, reintentos automáticos y sincronización al volver a la pestaña.',
    whenToUse:
      'Cualquier app que consume APIs REST o GraphQL y necesita datos frescos sin escribir useEffect + loading + error a mano.',
    whenNotToUse:
      'Estado puramente local de UI (modales abiertos, pestaña seleccionada, borrador de formulario).',
    stepsLabel: 'Query tipada y mutación con invalidación automática',
    practicalSteps: [
      'Envuelve la app en QueryClientProvider y define un staleTime razonable (ej. 30–60s).',
      'Usa queryKey descriptivas con parámetros (["pedidos", filtro]) para aislar cada caché.',
      'Tras un POST/PUT/DELETE con useMutation, invalida la query relacionada para refrescar la UI.',
    ],
    codeSnippet: `npm install @tanstack/react-query

const { data, isLoading, error } = useQuery({
  queryKey: ['usuarios', pagina],
  queryFn: () => fetch(\`/api/usuarios?p=\${pagina}\`).then((r) => r.json()),
  staleTime: 60_000,
});`,
    typicalPitfall:
      'Copiar la respuesta de useQuery a un useState local y desincronizar la pantalla cuando llega una actualización en segundo plano.',
    howToAvoid:
      'Trata el retorno de useQuery como la única fuente de verdad para datos remotos y usa mutations para modificarlos.',
    keywords: ['tanstack query', 'react query', 'cache', 'fetch', 'useQuery', 'useMutation'],
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
    ],
  },
  {
    id: 'zustand-redux',
    name: 'Zustand / Redux Toolkit',
    categoryId: 'frontend-ui',
    subtitle: 'Estado global de cliente · Stores predecibles',
    productionPurpose:
      'Comparte estado de aplicación entre componentes distantes (carrito, filtros complejos, sesión UI) evitando pasar props por 6 niveles.',
    whenToUse:
      'Zustand para estado global limpio y ligero; Redux Toolkit cuando equipos grandes requieren trazabilidad estricta con DevTools y middlewares.',
    whenNotToUse:
      'Para cachear respuestas del servidor (usa TanStack Query) o para estado que solo vive dentro de un componente.',
    stepsLabel: 'Store mínimo en Zustand con selectores finos',
    practicalSteps: [
      'Mantén el store pequeño y enfocado solo en estado realmente compartido por varias vistas.',
      'Selecciona únicamente la propiedad que necesitas (`s => s.items`) para evitar renders innecesarios.',
      'Si necesitas persistir preferencias en localStorage, usa el middleware persist integrado.',
    ],
    codeSnippet: `npm install zustand

import { create } from 'zustand';

interface CarritoStore {
  items: number;
  agregar: () => void;
}
export const useCarrito = create<CarritoStore>((set) => ({
  items: 0,
  agregar: () => set((s) => ({ items: s.items + 1 })),
}));`,
    typicalPitfall:
      'Suscribirse al store entero (`const store = useCarrito()`) haciendo que toda la pantalla se re-renderice con cualquier cambio mínimo.',
    howToAvoid:
      'Usa selectores atómicos (`const items = useCarrito((s) => s.items)`) en cada componente.',
    keywords: ['zustand', 'redux', 'redux toolkit', 'estado global', 'store', 'react'],
    relatedModules: [{ id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' }],
  },
  {
    id: 'zod',
    name: 'Zod',
    categoryId: 'frontend-ui',
    subtitle: 'Validación en tiempo de ejecución · Inferencia TypeScript',
    productionPurpose:
      'Valida datos externos (formularios, bodies HTTP, JSON y variables .env) en tiempo de ejecución y genera automáticamente los tipos de TypeScript.',
    whenToUse:
      'En cada frontera de tu app: formularios web, endpoints backend, respuestas de terceros y lectura de process.env.',
    whenNotToUse:
      'Para validar objetos internos que ya construiste y controlas dentro del mismo módulo tipado.',
    stepsLabel: 'Definir esquema, inferir tipo y validar con safeParse',
    practicalSteps: [
      'Define un esquema Zod único y extrae el tipo con z.infer<typeof Esquema> para no duplicar interfaces.',
      'Usa safeParse() en formularios y APIs para devolver mensajes claros en español sin lanzar excepciones inesperadas.',
      'Valida process.env al iniciar el servidor para fallar rápido si falta una variable obligatoria.',
    ],
    codeSnippet: `npm install zod

import { z } from 'zod';

const RegistroSchema = z.object({
  email: z.string().email('Correo inválido'),
  edad: z.coerce.number().int().min(18, 'Debes ser mayor de edad'),
});
type Registro = z.infer<typeof RegistroSchema>;

const res = RegistroSchema.safeParse({ email: 'ana@dev.io', edad: '22' });`,
    typicalPitfall:
      'Confiar en que las interfaces de TypeScript protegen en producción (TypeScript desaparece al compilar a JavaScript).',
    howToAvoid:
      'Valida siempre el payload real con Zod en la entrada de cada endpoint y formulario.',
    keywords: ['zod', 'validacion', 'esquemas', 'typescript', 'formularios', 'env'],
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
    ],
  },

  // =========================================================================
  // 2. BACKEND, APIS Y STACKS COMPLETOS (15)
  // =========================================================================
  {
    id: 'nodejs-express',
    name: 'Node.js + Express',
    categoryId: 'backend-apis',
    subtitle: 'Servidor REST ligero · Middlewares y ecosistema enorme',
    productionPurpose:
      'Permite crear APIs REST y backends rápidos en JavaScript/TypeScript con una cadena flexible de middlewares para auth, logs y errores.',
    whenToUse:
      'APIs JSON, BFFs (Backend for Frontend), prototipos productivos y equipos que quieren unificar lenguaje con React/TS.',
    whenNotToUse:
      'Procesamiento intensivo de CPU (video, cálculo científico pesado) en el hilo principal sin workers dedicados.',
    stepsLabel: 'Servidor Express con validación y manejo centralizado de errores',
    practicalSteps: [
      'Agrega express.json(), helmet() y rate-limiting antes de montar tus rutas.',
      'Separa rutas, controladores y servicios para que la lógica de negocio no quede acoplada a req/res.',
      'Define un middleware final de 4 parámetros `(err, req, res, next)` para responder JSON consistente sin filtrar stack traces.',
    ],
    codeSnippet: `npm install express helmet dotenv
import express from 'express';

const app = express();
app.use(express.json());

app.get('/api/salud', (_req, res) => res.json({ ok: true }));
app.use((err: Error, _req: any, res: any, _next: any) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});
app.listen(process.env.PORT || 3000);`,
    typicalPitfall:
      'En Express 4, olvidar capturar promesas rechazadas en rutas async y tumbar el proceso completo de Node.',
    howToAvoid:
      'Usa Express 5 (manejo async nativo) o envuelve tus handlers con un helper asyncHandler que pase el error a next(err).',
    keywords: ['nodejs', 'express', 'rest', 'middlewares', 'api', 'backend', 'dotenv'],
    relatedModules: [{ id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' }],
  },
  {
    id: 'fastify',
    name: 'Fastify',
    categoryId: 'backend-apis',
    subtitle: 'Backend Node.js de alta velocidad · Schemas y plugins',
    productionPurpose:
      'Alternativa moderna a Express con menor sobrecarga, validación JSON Schema integrada, serialización veloz y logger Pino de fábrica.',
    whenToUse:
      'Nuevas APIs en Node.js/TypeScript donde importan alto throughput, validación estricta y plugins encapsulados.',
    whenNotToUse:
      'Si tu equipo depende de middlewares legados exclusivos de Express que no vale la pena migrar.',
    stepsLabel: 'Ruta Fastify con schema de entrada/salida y logs Pino',
    practicalSteps: [
      'Activa `{ logger: true }` al instanciar Fastify para obtener logs JSON estructurados gratis.',
      'Declara schema en cada ruta (o integra Zod con fastify-type-provider-zod) para validar y acelerar res.send.',
      'Organiza módulos como plugins registrados con `fastify.register()`.',
    ],
    codeSnippet: `npm install fastify
import Fastify from 'fastify';

const app = Fastify({ logger: true });
app.post('/pedidos', {
  schema: { body: { type: 'object', required: ['total'], properties: { total: { type: 'number' } } } },
}, async (req) => ({ recibido: req.body }));

await app.listen({ port: 3000, host: '0.0.0.0' });`,
    typicalPitfall:
      'Escuchar solo en localhost dentro de Docker, haciendo inaccesible el contenedor desde afuera.',
    howToAvoid:
      'Configura siempre `host: "0.0.0.0"` en Fastify cuando despliegues en contenedores o servidores.',
    keywords: ['fastify', 'nodejs', 'json schema', 'pino', 'api', 'rendimiento'],
    relatedModules: [{ id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' }],
  },
  {
    id: 'nestjs',
    name: 'NestJS',
    categoryId: 'backend-apis',
    subtitle: 'Arquitectura modular empresarial en TypeScript',
    productionPurpose:
      'Aporta una estructura opinada (módulos, controladores, servicios, guards y pipes) ideal para backends grandes y mantenibles en TypeScript.',
    whenToUse:
      'Backends medianos o grandes con múltiples desarrolladores, reglas de seguridad complejas, microservicios o GraphQL.',
    whenNotToUse:
      'APIs pequeñas de 3–5 endpoints donde Express o Fastify resuelven en un solo archivo sin sobrecarga.',
    stepsLabel: 'Generar recurso completo con CLI y ValidationPipe global',
    practicalSteps: [
      'Usa `nest g resource` para crear módulo, controlador, servicio y DTOs consistentes.',
      'Activa `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })` en main.ts.',
      'Aplica Guards para autenticación/roles en lugar de repetir condicionales en cada controlador.',
    ],
    codeSnippet: `npm i -g @nestjs/cli
nest new api-empresa
nest g resource pedidos

// main.ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));`,
    typicalPitfall:
      'Crear dependencias circulares entre módulos cuando dos servicios se importan mutuamente.',
    howToAvoid:
      'Extrae la lógica compartida a un tercer módulo de dominio o usa eventos internos en lugar de abusar de forwardRef().',
    keywords: ['nestjs', 'typescript', 'controllers', 'services', 'modules', 'di', 'backend'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-3-analisis-diseno', label: '3.2 Análisis y Diseño' },
    ],
  },
  {
    id: 'fastapi',
    name: 'FastAPI (Python)',
    categoryId: 'backend-apis',
    subtitle: 'APIs modernas en Python · Pydantic y Swagger automático',
    productionPurpose:
      'Construye APIs muy rápidas en Python usando anotaciones de tipo que validan datos automáticamente y generan documentación OpenAPI en /docs.',
    whenToUse:
      'Servicios de IA/datos, microservicios Python modernos y APIs REST limpias con documentación interactiva automática.',
    whenNotToUse:
      'Aplicaciones que requieren un panel de administración y CMS completo sin programar desde el día uno (ahí brilla Django).',
    stepsLabel: 'Endpoint tipado con Pydantic y servidor Uvicorn',
    practicalSteps: [
      'Modela entradas y salidas con clases BaseModel de Pydantic para validar y filtrar campos.',
      'Usa `async def` solo si las librerías que llamas son asíncronas; si son síncronas (requests/psycopg2), usa `def` normal.',
      'Inspecciona y prueba tus rutas en tiempo real entrando a http://localhost:8000/docs.',
    ],
    codeSnippet: `pip install "fastapi[standard]"
fastapi dev main.py

# main.py
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()
class Pedido(BaseModel):
    producto: str
    cantidad: int

@app.post("/pedidos")
def crear_pedido(p: Pedido):
    return {"ok": True, "item": p.producto}`,
    typicalPitfall:
      'Ejecutar llamadas bloqueantes (time.sleep, consultas SQL síncronas) dentro de un `async def`, congelando todo el event loop.',
    howToAvoid:
      'Usa librerías async (httpx, asyncpg) en rutas `async def`, o declara la ruta con `def` para que FastAPI la corra en un threadpool.',
    keywords: ['fastapi', 'python', 'pydantic', 'uvicorn', 'swagger', 'openapi', 'async'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-4-ciencia-datos', label: '4.1 Ciencia de Datos' },
    ],
  },
  {
    id: 'django-drf',
    name: 'Django / Django REST Framework (Python)',
    categoryId: 'backend-apis',
    subtitle: 'Baterías incluidas · ORM, Admin y Auth listas',
    productionPurpose:
      'Framework completo de Python que incluye ORM, migraciones, panel de administración, autenticación y seguridad contra CSRF/XSS listos para producción.',
    whenToUse:
      'Plataformas de negocio, portales internos, marketplaces y SaaS donde necesitas avanzar rápido con modelos relacionales y backoffice.',
    whenNotToUse:
      'Microservicios diminutos sin base de datos relacional o servicios enfocados únicamente en WebSockets de altísima concurrencia.',
    stepsLabel: 'Arranque, migraciones y ViewSet con DRF',
    practicalSteps: [
      'Define tus modelos en models.py y genera cambios de esquema con makemigrations + migrate.',
      'Expone APIs REST con Serializers y ModelViewSet de Django REST Framework.',
      'Activa select_related / prefetch_related en querysets con llaves foráneas para evitar consultas N+1.',
    ],
    codeSnippet: `pip install django djangorestframework
django-admin startproject core .
python manage.py migrate
python manage.py createsuperuser

# views.py (DRF)
class ProductoViewSet(viewsets.ModelViewSet):
    queryset = Producto.objects.select_related("categoria").all()
    serializer_class = ProductoSerializer`,
    typicalPitfall:
      'Dejar `DEBUG = True` en producción (expone variables y código al ocurrir un error) o sufrir consultas N+1 en serializers anidados.',
    howToAvoid:
      'Lee DEBUG y SECRET_KEY desde variables de entorno y audita queries con django-debug-toolbar antes de desplegar.',
    keywords: ['django', 'drf', 'python', 'orm', 'admin', 'migrations', 'rest'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-1-bases-datos-sql', label: '1.3 SQL Relacional' },
    ],
  },
  {
    id: 'spring-boot',
    name: 'Spring Boot (Java)',
    categoryId: 'backend-apis',
    subtitle: 'Estándar Java empresarial · DI, JPA y Spring Security',
    productionPurpose:
      'Simplifica la creación de backends Java robustos con servidor embebido, inyección de dependencias, acceso a datos JPA y seguridad corporativa.',
    whenToUse:
      'Sistemas financieros, telecomunicaciones, microservicios críticos de larga vida y grandes empresas con ecosistema JVM.',
    whenNotToUse:
      'Scripts rápidos o funciones serverless donde el tiempo de arranque en frío y la RAM mínima son limitantes (salvo GraalVM Native).',
    stepsLabel: 'RestController limpio con inyección por constructor',
    practicalSteps: [
      'Genera la base en start.spring.io con Web, Validation y Spring Data JPA.',
      'Inyecta dependencias por constructor (en vez de @Autowired en campos) para facilitar pruebas unitarias.',
      'Separa DTOs de entidades @Entity para no exponer columnas internas ni disparar cargas perezosas inesperadas.',
    ],
    codeSnippet: `./mvnw spring-boot:run

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {
  private final ClienteService service;
  public ClienteController(ClienteService service) { this.service = service; }

  @GetMapping("/{id}")
  public ClienteDto obtener(@PathVariable Long id) {
    return service.buscarPorId(id);
  }
}`,
    typicalPitfall:
      'Devolver entidades JPA directamente en JSON provocando LazyInitializationException o exponiendo campos sensibles como passwordHash.',
    howToAvoid:
      'Mapea siempre tus respuestas a Java Records / DTOs explícitos en la capa de servicio.',
    keywords: ['spring boot', 'java', 'jpa', 'hibernate', 'spring security', 'maven', 'rest'],
    relatedModules: [
      { id: 'etapa-2-lenguajes-poo', label: '2.1 Lenguajes y POO' },
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
    ],
  },
  {
    id: 'aspnet-core',
    name: 'ASP.NET Core (C#)',
    categoryId: 'backend-apis',
    subtitle: 'Backend .NET multiplataforma · Minimal APIs y EF Core',
    productionPurpose:
      'Framework de alto rendimiento en C# para APIs REST, tiempo real (SignalR) y aplicaciones empresariales que corren nativamente en Linux y contenedores.',
    whenToUse:
      'Backends corporativos, APIs de alta velocidad con tipado fuerte, ecosistemas Microsoft/Azure y apps con Entity Framework Core.',
    whenNotToUse:
      'Equipos 100% Python o JS que solo necesitan un servicio auxiliar pequeño y no desean mantener otro runtime.',
    stepsLabel: 'Minimal API tipada con Entity Framework Core',
    practicalSteps: [
      'Crea el proyecto con `dotnet new webapi` y registra DbContext en el contenedor DI de Program.cs.',
      'Usa Minimal APIs para servicios compactos o Controllers cuando necesites filtros y convenciones amplias.',
      'Aplica `.AsNoTracking()` en consultas EF Core de solo lectura para reducir memoria y acelerar respuestas.',
    ],
    codeSnippet: `dotnet new webapi -n ApiPedidos
dotnet run

// Program.cs (Minimal API)
app.MapGet("/api/pedidos/{id:int}", async (int id, AppDb db) =>
    await db.Pedidos.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id)
        is { } pedido ? Results.Ok(pedido) : Results.NotFound());`,
    typicalPitfall:
      'Bloquear hilos llamando `.Result` o `.Wait()` sobre tareas async, causando deadlocks y agotamiento del thread pool bajo carga.',
    howToAvoid:
      'Propaga `async/await` de extremo a extremo y pasa siempre `CancellationToken` a consultas de base de datos.',
    keywords: ['aspnet', 'dotnet', 'csharp', 'minimal apis', 'ef core', 'entity framework'],
    relatedModules: [
      { id: 'etapa-2-lenguajes-poo', label: '2.1 Lenguajes y POO' },
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
    ],
  },
  {
    id: 'composer-laravel',
    name: 'Composer + Laravel (PHP)',
    categoryId: 'backend-apis',
    subtitle: 'Ecosistema PHP moderno · PSR-4, MVC y Eloquent ORM',
    productionPurpose:
      'Combina la gestión de dependencias y autoload PSR-4 de Composer con el framework más productivo de PHP para webs completas, colas y APIs.',
    whenToUse:
      'Productos SaaS, comercios, sistemas administrativos y equipos que valoran velocidad de entrega con colas, mail, auth y ORM integrados.',
    whenNotToUse:
      'Servicios de streaming binario ultra-bajo nivel o pipelines de machine learning nativos.',
    stepsLabel: 'Crear proyecto Laravel, migración y ruta API',
    practicalSteps: [
      'Usa Composer (`composer install --no-dev --optimize-autoloader`) en producción y versiona composer.lock.',
      'Declara reglas en FormRequest y protege campos asignables con `$fillable` en modelos Eloquent.',
      'Usa `php artisan config:cache` y `route:cache` al desplegar para acelerar cada petición.',
    ],
    codeSnippet: `composer create-project laravel/laravel tienda-app
php artisan make:model Producto -mcr
php artisan migrate

// routes/api.php
Route::get('/productos', fn () => Producto::with('categoria')->paginate(20));`,
    typicalPitfall:
      'Desactivar la protección de asignación masiva (`$guarded = []`) y pasar `$request->all()` directo al modelo permitiendo modificar roles o precios.',
    howToAvoid:
      'Valida siempre con FormRequest y guarda únicamente `$request->validated()`.',
    keywords: ['php', 'composer', 'laravel', 'eloquent', 'psr-4', 'artisan', 'mvc'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-1-bases-datos-sql', label: '1.3 SQL Relacional' },
    ],
  },
  {
    id: 'go-gin-fiber',
    name: 'Go (Gin / Fiber)',
    categoryId: 'backend-apis',
    subtitle: 'Binario único ultraligero · Concurrencia con goroutines',
    productionPurpose:
      'Compila a un solo ejecutable con consumo mínimo de RAM y miles de peticiones concurrentes, ideal para microservicios, proxies y herramientas CLI.',
    whenToUse:
      'Microservicios de alto tráfico, API gateways, workers concurrentes, herramientas DevOps y despliegues con contenedores diminutos.',
    whenNotToUse:
      'Apps CRUD con formularios complejos y panel admin donde un framework con baterías incluidas (Django/Laravel) entrega mucho antes.',
    stepsLabel: 'API concurrente en Go con Gin y cierre limpio',
    practicalSteps: [
      'Inicializa el módulo con `go mod init` y maneja cada error explícitamente sin ignorar `_`.',
      'Propaga `context.Context` en llamadas a BD y HTTP para cancelar operaciones cuando el cliente corta la conexión.',
      'Compila un binario estático dentro de un Dockerfile multi-stage sobre imagen distroless o scratch.',
    ],
    codeSnippet: `go mod init ejemplo.dev/api
go get github.com/gin-gonic/gin

r := gin.Default()
r.GET("/salud", func(c *gin.Context) {
    c.JSON(200, gin.H{"ok": true})
})
r.Run(":8080")`,
    typicalPitfall:
      'Lanzar goroutines sin límite ni timeout, acumulando miles de rutinas colgadas hasta agotar la memoria.',
    howToAvoid:
      'Usa `context.WithTimeout`, canales acotados o `errgroup` con límite de concurrencia.',
    keywords: ['go', 'golang', 'gin', 'fiber', 'goroutines', 'microservicios', 'concurrencia'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
    ],
  },
  {
    id: 'rust-axum-actix',
    name: 'Rust (Axum / Actix)',
    categoryId: 'backend-apis',
    subtitle: 'Rendimiento máximo · Seguridad de memoria sin Garbage Collector',
    productionPurpose:
      'Entrega latencias predecibles de sub-milisegundo y elimina bugs de memoria y carreras de datos en tiempo de compilación.',
    whenToUse:
      'Motores críticos de altísima carga, procesamiento en tiempo real, proxies, sistemas embebidos y módulos sensibles a costos de CPU.',
    whenNotToUse:
      'MVPs con requisitos cambiantes cada semana donde la velocidad de iteración importa más que exprimir el último milisegundo.',
    stepsLabel: 'Servidor asíncrono en Rust con Axum y Tokio',
    practicalSteps: [
      'Usa Cargo para gestionar crates y compila siempre con `--release` antes de medir rendimiento.',
      'Comparte estado (pools de BD) usando `Arc<AppState>` inyectado con `.with_state(...)`.',
      'Modela fallos de negocio con `Result<T, AppError>` e implementa `IntoResponse` para errores HTTP claros.',
    ],
    codeSnippet: `cargo new api-rust && cd api-rust
cargo add axum tokio --features tokio/full

#[tokio::main]
async fn main() {
    let app = axum::Router::new().route("/salud", axum::routing::get(|| async { "ok" }));
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}`,
    typicalPitfall:
      'Usar `.unwrap()` en rutas de producción (un error inesperado hace panic al hilo) o ejecutar código bloqueante en tareas Tokio.',
    howToAvoid:
      'Propaga errores con `?` hacia un tipo de error HTTP propio y mueve trabajo bloqueante a `tokio::task::spawn_blocking`.',
    keywords: ['rust', 'axum', 'actix', 'tokio', 'cargo', 'memoria', 'alto rendimiento'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
    ],
  },
  {
    id: 'stacks-mean-mern-pern',
    name: 'Stacks MEAN, MERN y PERN',
    categoryId: 'backend-apis',
    subtitle: 'Arquitecturas full-stack JavaScript/TypeScript',
    productionPurpose:
      'Estandarizan cómo se conectan base de datos + Express + Frontend (Angular o React) + Node.js para construir aplicaciones web completas.',
    whenToUse:
      'PERN (PostgreSQL) si tus datos tienen relaciones y transacciones claras; MERN/MEAN si el esquema de documentos es muy variable.',
    whenNotToUse:
      'No elijas MongoDB solo por costumbre del acrónimo MERN cuando tu dominio (facturas, inventarios, pagos) es claramente relacional.',
    stepsLabel: 'Mapa de conexión extremo a extremo (Frontend ↔ API ↔ DB)',
    practicalSteps: [
      'PERN = PostgreSQL + Express + React + Node | MERN = MongoDB + Express + React + Node | MEAN = MongoDB + Express + Angular + Node.',
      'Comparte contratos JSON (o tipos TS en un paquete shared/) entre el frontend y el servidor Express.',
      'Coloca un proxy inverso (Caddy/Nginx) delante para servir el build del frontend y enrutar /api hacia Node.',
    ],
    codeSnippet: `Flujo real de una petición en PERN / MERN / MEAN:
[Navegador: React o Angular]
       │  fetch("/api/pedidos", { method: "POST", body: JSON })
       ▼
[Node.js + Express] -> Valida (Zod) -> Autentica -> Reglas de negocio
       │  SQL parametrizado (PostgreSQL) o driver (MongoDB)
       ▼
[Base de Datos] -> Persiste y responde -> Express devuelve 201 JSON`,
    typicalPitfall:
      'Conectar el frontend directamente a la base de datos o mezclar lógica de negocio y consultas SQL dentro de los archivos de rutas.',
    howToAvoid:
      'Mantén siempre la frontera HTTP (Frontend → API → Servicio → Repositorio → DB) y valida permisos en el servidor.',
    keywords: ['mean', 'mern', 'pern', 'fullstack', 'arquitectura', 'express', 'react', 'angular'],
    relatedModules: [
      { id: 'etapa-3-analisis-diseno', label: '3.2 Análisis y Diseño' },
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
    ],
  },
  {
    id: 'graphql-apollo',
    name: 'GraphQL (Apollo)',
    categoryId: 'backend-apis',
    subtitle: 'Lenguaje de consultas para APIs · Esquema tipado',
    productionPurpose:
      'Permite que cada cliente (web, móvil) pida exactamente los campos que necesita en una sola petición sobre un esquema fuertemente tipado.',
    whenToUse:
      'Productos con múltiples clientes (iOS, Android, Web) que consumen grafos de datos complejos y necesitan evitar over-fetching.',
    whenNotToUse:
      'APIs CRUD simples, webhooks o descargas de archivos donde REST con caché HTTP nativa es mucho más sencillo.',
    stepsLabel: 'Schema GraphQL, Query y solución al problema N+1',
    practicalSteps: [
      'Diseña tu esquema alrededor de casos de uso del producto, no copiando 1 a 1 cada tabla de la base.',
      'Agrupa consultas de resolvers hijos con DataLoader para evitar lanzar 100 queries por una lista de 100 elementos.',
      'Limita profundidad y complejidad de consultas en producción para prevenir ataques de denegación de servicio.',
    ],
    codeSnippet: `# schema.graphql
type Usuario { id: ID! nombre: String! pedidos: [Pedido!]! }
type Query { usuario(id: ID!): Usuario }

# Consulta desde el cliente (pide solo lo necesario)
query {
  usuario(id: "42") { nombre pedidos { total } }
}`,
    typicalPitfall:
      'El clásico problema N+1: cargar 50 usuarios y disparar 50 consultas individuales adicionales para traer sus pedidos.',
    howToAvoid:
      'Implementa DataLoader por petición para agrupar IDs en un solo `WHERE usuario_id IN (...)`.',
    keywords: ['graphql', 'apollo', 'queries', 'mutations', 'n+1', 'dataloader', 'api'],
    relatedModules: [{ id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' }],
  },
  {
    id: 'grpc-protobuf',
    name: 'gRPC y Protocol Buffers',
    categoryId: 'backend-apis',
    subtitle: 'RPC binario sobre HTTP/2 · Contratos estrictos',
    productionPurpose:
      'Comunica microservicios internos con mensajes binarios compactos, tipado estricto (.proto), streaming bidireccional y latencia mínima.',
    whenToUse:
      'Comunicación interna servicio-a-servicio (Go ↔ Python ↔ Java) de alto volumen donde eficiencia y contratos fuertes son clave.',
    whenNotToUse:
      'APIs públicas pensadas para terceros o navegadores sin proxy (los navegadores requieren gRPC-Web o un gateway REST).',
    stepsLabel: 'Contrato .proto compartido para generar cliente y servidor',
    practicalSteps: [
      'Define mensajes y servicios en archivos .proto y genera el código automáticamente con protoc/buf.',
      'Nunca reutilices ni cambies el número de etiqueta (`= 1`, `= 2`) de un campo ya publicado.',
      'Configura deadlines (timeouts) en cada llamada cliente para evitar cascadas de bloqueos.',
    ],
    codeSnippet: `syntax = "proto3";
package pagos;

service PagosService {
  rpc Cobrar (CobroRequest) returns (CobroResponse);
}
message CobroRequest { string pedido_id = 1; int64 centavos = 2; }
message CobroResponse { bool aprobado = 1; string referencia = 2; }`,
    typicalPitfall:
      'Renumerar campos en un archivo `.proto` en producción rompiendo silenciosamente la deserialización de servicios antiguos.',
    howToAvoid:
      'Marca campos eliminados como `reserved` y valida compatibilidad hacia atrás en CI con `buf breaking`.',
    keywords: ['grpc', 'protobuf', 'protocol buffers', 'http2', 'microservicios', 'rpc'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-4-redes', label: '4.2 Redes' },
    ],
  },
  {
    id: 'websockets-socketio',
    name: 'WebSockets / Socket.io',
    categoryId: 'backend-apis',
    subtitle: 'Comunicación bidireccional en tiempo real',
    productionPurpose:
      'Mantiene una conexión persistente cliente-servidor para enviar eventos al instante: chats, notificaciones, pizarras colaborativas y marcadores en vivo.',
    whenToUse:
      'Cuando tanto cliente como servidor necesitan empujar mensajes frecuentes en milisegundos sin hacer polling constante.',
    whenNotToUse:
      'Si solo el servidor envía actualizaciones unidireccionales (usa SSE / Server-Sent Events) o si basta refrescar cada minuto.',
    stepsLabel: 'Salas y eventos en vivo con Socket.io',
    practicalSteps: [
      'Autentica el handshake inicial (token/sesión) antes de permitir que el socket se una a salas privadas.',
      'Agrupa usuarios en rooms (`socket.join("sala-12")`) en lugar de hacer broadcast global.',
      'Cuando escales a varias instancias de servidor, conecta un adaptador Redis Pub/Sub para sincronizar eventos.',
    ],
    codeSnippet: `npm install socket.io
// Servidor
io.on('connection', (socket) => {
  socket.join('chat-general');
  socket.on('mensaje', (texto) => {
    io.to('chat-general').emit('mensaje', { texto, hora: Date.now() });
  });
});`,
    typicalPitfall:
      'Escalar a 2 servidores detrás de un balanceador y perder mensajes porque el usuario A está conectado al nodo 1 y el B al nodo 2.',
    howToAvoid:
      'Usa `@socket.io/redis-adapter` (o sticky sessions + pub/sub) y maneja reconexiones con recuperación de estado.',
    keywords: ['websockets', 'socketio', 'tiempo real', 'chat', 'notificaciones', 'sse'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-4-redes', label: '4.2 Redes' },
    ],
  },
  {
    id: 'trpc',
    name: 'tRPC',
    categoryId: 'backend-apis',
    subtitle: 'Tipos compartidos de extremo a extremo en TypeScript',
    productionPurpose:
      'Permite llamar funciones del backend desde el frontend con autocompletado y seguridad de tipos inmediata sin generar esquemas ni documentación intermedia.',
    whenToUse:
      'Monorepos full-stack donde tanto el backend como el frontend están escritos en TypeScript (ej. Next.js o Vite + Node).',
    whenNotToUse:
      'APIs públicas abiertas a clientes externos o entornos políglotas (móvil nativo Swift/Kotlin, clientes Python).',
    stepsLabel: 'Procedimiento tipado con Zod en servidor y llamada en cliente',
    practicalSteps: [
      'Valida cada input de procedimiento con `.input(z.object(...))` en el router del servidor.',
      'Exporta únicamente `type AppRouter = typeof appRouter` hacia el cliente para no importar código de servidor.',
      'Combínalo con TanStack Query para obtener caché y estados de carga sobre cada procedimiento.',
    ],
    codeSnippet: `// server/router.ts
export const appRouter = router({
  saludar: publicProcedure
    .input(z.object({ nombre: z.string() }))
    .query(({ input }) => ({ mensaje: \`Hola, \${input.nombre}\` })),
});
export type AppRouter = typeof appRouter;

// client: autocompletado total sin código generado
const { data } = trpc.saludar.useQuery({ nombre: 'KoraBase' });`,
    typicalPitfall:
      'Importar valores reales del servidor en vez de `import type { AppRouter }`, arrastrando credenciales o código Node al bundle del navegador.',
    howToAvoid:
      'Usa siempre `import type` para compartir `AppRouter` y configura reglas de lint que bloqueen imports del servidor en el cliente.',
    keywords: ['trpc', 'typescript', 'fullstack', 'monorepo', 'zod', 'rpc'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
    ],
  },

  // =========================================================================
  // 3. BASES DE DATOS, CACHÉ Y ORMS (12)
  // =========================================================================
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    categoryId: 'databases-orms',
    subtitle: 'Estándar relacional open-source · ACID, JSONB y UUID',
    productionPurpose:
      'Motor relacional robusto y extensible para producción que combina integridad transaccional estricta, JSONB indexable, búsqueda de texto y analítica.',
    whenToUse:
      'Tu primera opción por defecto para casi cualquier aplicación web, SaaS, finanzas, inventario o sistema multiusuario.',
    whenNotToUse:
      'Apps móviles/escritorio embebidas sin servidor (usa SQLite) o caché volátil de sub-milisegundo (usa Redis).',
    stepsLabel: 'Tabla moderna con UUID, JSONB, índice y psql',
    practicalSteps: [
      'Usa `TIMESTAMPTZ` para fechas y `NUMERIC` (nunca FLOAT) para dinero.',
      'Crea índices en llaves foráneas y columnas usadas en `WHERE`, y audita con `EXPLAIN ANALYZE`.',
      'Usa un pool de conexiones (PgBouncer o pool nativo) si tienes muchas funciones serverless o instancias.',
    ],
    codeSnippet: `psql "$DATABASE_URL"

CREATE TABLE eventos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo TEXT NOT NULL,
  meta JSONB NOT NULL DEFAULT '{}',
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_eventos_tipo ON eventos (tipo);`,
    typicalPitfall:
      'Abrir una nueva conexión PostgreSQL por cada petición HTTP en producción hasta agotar `max_connections`.',
    howToAvoid:
      'Usa siempre un connection pool reutilizable y configura copias de seguridad automáticas probadas.',
    keywords: ['postgresql', 'postgres', 'sql', 'jsonb', 'uuid', 'psql', 'acid', 'indices'],
    relatedModules: [
      { id: 'etapa-1-bases-datos-sql', label: '1.3 SQL Relacional' },
      { id: 'etapa-2-dba', label: '2.3 Administración DBA' },
    ],
  },
  {
    id: 'mysql-mariadb',
    name: 'MySQL / MariaDB',
    categoryId: 'databases-orms',
    subtitle: 'Relacional clásico muy extendido en web y hosting',
    productionPurpose:
      'Motor SQL rápido, maduro y presente en millones de aplicaciones web, CMS (WordPress) y entornos de hosting tradicional o nube.',
    whenToUse:
      'Proyectos PHP/Laravel, sistemas legados, equipos con amplia experiencia DBA en InnoDB o hosting compartido.',
    whenNotToUse:
      'Cuando necesitas capacidades SQL avanzadas, tipos personalizados o extensiones como PostGIS/pgvector (PostgreSQL sobresale ahí).',
    stepsLabel: 'Tabla InnoDB en UTF8MB4 y respaldo rápido con mysqldump',
    practicalSteps: [
      'Asegura siempre el motor `InnoDB` (transacciones ACID) y codificación `utf8mb4` para soportar emojis y acentos.',
      'Respalda en caliente sin bloquear lecturas usando `mysqldump --single-transaction`.',
      'Revisa el slow query log regularmente para detectar consultas sin índice.',
    ],
    codeSnippet: `CREATE TABLE clientes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

# Backup consistente sin detener la app
mysqldump --single-transaction -u root -p tienda > backup.sql`,
    typicalPitfall:
      'Usar `utf8` (que en MySQL antiguo solo guarda 3 bytes) y fallar al guardar emojis o ciertos caracteres Unicode.',
    howToAvoid:
      'Configura explícitamente `utf8mb4` y `utf8mb4_unicode_ci` en la base, tablas y conexión.',
    keywords: ['mysql', 'mariadb', 'innodb', 'sql', 'mysqldump', 'utf8mb4'],
    relatedModules: [
      { id: 'etapa-1-bases-datos-sql', label: '1.3 SQL Relacional' },
      { id: 'etapa-2-dba', label: '2.3 Administración DBA' },
    ],
  },
  {
    id: 'sqlite',
    name: 'SQLite',
    categoryId: 'databases-orms',
    subtitle: 'Base SQL embebida en archivo único · WAL y FTS5',
    productionPurpose:
      'Motor SQL completo sin servidor que guarda toda la base en un único archivo `.db` portable, rapidísimo y confiable para local-first o apps pequeñas/medianas.',
    whenToUse:
      'Apps móviles, escritorio, prototipos, herramientas offline-first (como KoraBase `.db`) y backends en un solo nodo con muchas lecturas.',
    whenNotToUse:
      'Sistemas distribuidos donde múltiples servidores independientes deben escribir intensivamente al mismo archivo en paralelo.',
    stepsLabel: 'Activar modo WAL, llaves foráneas e índice FTS5',
    practicalSteps: [
      'Ejecuta `PRAGMA journal_mode = WAL;` para permitir lecturas simultáneas mientras ocurre una escritura.',
      'Activa `PRAGMA foreign_keys = ON;` en cada conexión (en SQLite viene desactivado por compatibilidad histórica).',
      'Respalda de forma segura usando `.backup` o `VACUUM INTO` en lugar de copiar el archivo mientras se escribe.',
    ],
    codeSnippet: `sqlite3 korabase-progreso.db

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
PRAGMA busy_timeout = 5000;

-- Respaldo seguro en vivo
VACUUM INTO 'respaldo-hoy.db';`,
    typicalPitfall:
      'Recibir errores `SQLITE_BUSY` porque no se activó WAL ni `busy_timeout`, o asumir que `FOREIGN KEY` se valida sin activarlo.',
    howToAvoid:
      'Aplica los 3 PRAGMAs (`journal_mode=WAL`, `foreign_keys=ON`, `busy_timeout=5000`) al abrir la base.',
    keywords: ['sqlite', 'wal', 'fts5', 'offline-first', 'db', 'embebida', 'sql'],
    relatedModules: [
      { id: 'etapa-1-bases-datos-sql', label: '1.3 SQL Relacional' },
      { id: 'etapa-2-dba', label: '2.3 Administración DBA' },
    ],
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    categoryId: 'databases-orms',
    subtitle: 'Base NoSQL documental · JSON/BSON y agregaciones',
    productionPurpose:
      'Almacena documentos flexibles en colecciones estilo JSON/BSON, ideal cuando cada registro puede tener atributos distintos y estructuras anidadas.',
    whenToUse:
      'Catálogos heterogéneos, gestión de contenido, perfiles dinámicos, logs de eventos y modelos donde los datos se leen juntos como un documento.',
    whenNotToUse:
      'Sistemas con muchísimas relaciones muchos-a-muchos, reportes cruzados complejos y contabilidad estricta (mejor SQL).',
    stepsLabel: 'CRUD con $set y pipeline de agregación',
    practicalSteps: [
      'Modela pensando en cómo lee tu app: embebe subdocumentos pequeños y referencia colecciones que crecen sin límite.',
      'Usa `$set` en actualizaciones para modificar solo los campos deseados y no sobrescribir el documento entero.',
      'Crea índices compuestos siguiendo la regla ESR (Equality, Sort, Range) y explora datos con MongoDB Compass.',
    ],
    codeSnippet: `// Actualizar sin borrar otros campos
db.productos.updateOne(
  { sku: "KB-01" },
  { $set: { precio: 39.9, activo: true } }
);

// Agregación: ventas por categoría
db.pedidos.aggregate([
  { $match: { estado: "pagado" } },
  { $group: { _id: "$categoria", total: { $sum: "$monto" } } }
]);`,
    typicalPitfall:
      'Crear arrays embebidos que crecen infinitamente (ej. millones de comentarios en un solo documento) chocando contra el límite de 16 MB.',
    howToAvoid:
      'Separa listas sin techo en su propia colección referenciada e indexada por ID padre.',
    keywords: ['mongodb', 'nosql', 'bson', 'documentos', 'compass', 'agregaciones', 'mongoose'],
    relatedModules: [{ id: 'etapa-2-bases-datos-nosql', label: '2.2 Bases NoSQL' }],
  },
  {
    id: 'redis',
    name: 'Redis',
    categoryId: 'databases-orms',
    subtitle: 'Almacén en memoria · Caché TTL, sesiones y rate limiting',
    productionPurpose:
      'Responde en microsegundos desde memoria RAM para cachear consultas costosas, gestionar sesiones, limitar abuso de APIs y coordinar colas.',
    whenToUse:
      'Cache-Aside delante de PostgreSQL/MySQL, rate limiting por IP/usuario, tokens temporales, rankings y pub/sub en tiempo real.',
    whenNotToUse:
      'Como única base de datos principal para datos transaccionales complejos que exceden la memoria RAM disponible.',
    stepsLabel: 'Caché con TTL y contador atómico para rate limit',
    practicalSteps: [
      'Asigna siempre un TTL (`EX`) a claves de caché para evitar llenar la RAM con datos obsoletos.',
      'Usa nombres de clave con prefijos claros (`app:recurso:id`) para auditar y purgar fácil.',
      'Configura política de expulsión (`maxmemory-policy allkeys-lru`) en instancias dedicadas a caché.',
    ],
    codeSnippet: `# Guardar caché por 5 minutos (300s)
SET perfil:usr_42 '{"nombre":"Ana"}' EX 300

# Rate limit atómico por minuto
INCR rate:ip:203.0.113.10
EXPIRE rate:ip:203.0.113.10 60 NX`,
    typicalPitfall:
      'Ejecutar `KEYS *` en producción bloqueando el único hilo de Redis durante segundos y tirando el sitio completo.',
    howToAvoid:
      'Usa `SCAN` de forma iterativa cuando necesites inspeccionar claves y define TTLs desde el inicio.',
    keywords: ['redis', 'cache', 'ttl', 'rate limiting', 'pubsub', 'sesiones', 'memoria'],
    relatedModules: [
      { id: 'etapa-2-bases-datos-nosql', label: '2.2 Bases NoSQL' },
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
    ],
  },
  {
    id: 'clickhouse-timescaledb',
    name: 'ClickHouse / TimescaleDB',
    categoryId: 'databases-orms',
    subtitle: 'Analítica columnar y series de tiempo a escala',
    productionPurpose:
      'Ingieren y agregan millones de eventos por segundo (métricas IoT, clics, precios, logs) respondiendo consultas analíticas en milisegundos.',
    whenToUse:
      'ClickHouse para analítica masiva de solo inserción (OLAP); TimescaleDB cuando ya usas PostgreSQL y quieres series de tiempo con SQL estándar.',
    whenNotToUse:
      'Operaciones transaccionales frecuentes de actualización fila por fila (`UPDATE` / `DELETE` individuales en ClickHouse son costosos).',
    stepsLabel: 'Consulta por ventanas de tiempo y compresión automática',
    practicalSteps: [
      'Inserta eventos en lotes (batches de miles de filas) en lugar de una fila por petición.',
      'Define particionamiento por fecha (ej. mes/semana) y políticas de retención para borrar datos viejos sin degradar disco.',
      'Usa vistas materializadas para precalcular tableros que se consultan todo el día.',
    ],
    codeSnippet: `-- TimescaleDB (extensión de PostgreSQL)
SELECT create_hypertable('lecturas_sensor', 'registrado_en');

SELECT time_bucket('15 minutes', registrado_en) AS bloque,
       AVG(temperatura) AS promedio
FROM lecturas_sensor
WHERE registrado_en > now() - INTERVAL '24 hours'
GROUP BY bloque ORDER BY bloque DESC;`,
    typicalPitfall:
      'Tratar ClickHouse como una base OLTP haciendo miles de pequeños INSERT individuales y `ALTER TABLE UPDATE` constantes.',
    howToAvoid:
      'Agrupa inserciones en lotes y modela cambios como nuevos eventos inmutables (append-only).',
    keywords: ['clickhouse', 'timescaledb', 'olap', 'series de tiempo', 'analitica', 'iot'],
    relatedModules: [
      { id: 'etapa-4-ciencia-datos', label: '4.1 Ciencia de Datos' },
      { id: 'etapa-5-bi', label: '5.3 Inteligencia de Negocios' },
    ],
  },
  {
    id: 'elasticsearch-meilisearch',
    name: 'Elasticsearch / Meilisearch',
    categoryId: 'databases-orms',
    subtitle: 'Motores de búsqueda full-text ultrarrápidos',
    productionPurpose:
      'Ofrecen búsqueda instantánea tolerante a errores tipográficos, facetas/filtros y ranking de relevancia sobre millones de documentos.',
    whenToUse:
      'Meilisearch para buscadores de producto/e-commerce listos en minutos; Elasticsearch para búsqueda masiva y análisis de logs empresariales.',
    whenNotToUse:
      'Catálogos pequeños (<50k filas) donde `tsvector` de PostgreSQL o FTS5 de SQLite bastan sin mantener otro servidor.',
    stepsLabel: 'Indexar y buscar tolerando errores tipográficos en Meilisearch',
    practicalSteps: [
      'Mantén tu base SQL como fuente de verdad y sincroniza cambios al buscador mediante eventos o colas.',
      'Configura solo los atributos realmente buscables y filtrables para reducir RAM y acelerar indexado.',
      'Aplica debounce (200–300ms) en el input del frontend para no saturar el motor en cada tecla.',
    ],
    codeSnippet: `# Indexar documentos en Meilisearch
curl -X POST 'http://localhost:7700/indexes/libros/documents' \\
  -H 'Content-Type: application/json' \\
  -d '[{"id":1,"titulo":"Algoritmos en la práctica","categoria":"código"}]'

# Buscar incluso con error de escritura ("algoritmz")
curl -X POST 'http://localhost:7700/indexes/libros/search' \\
  -H 'Content-Type: application/json' -d '{"q":"algoritmz"}'`,
    typicalPitfall:
      'Usar Elasticsearch como base de datos primaria sin respaldo externo o dejar el puerto 9200 expuesto sin autenticación.',
    howToAvoid:
      'Trata el índice de búsqueda como reconstruible desde tu DB principal y protégelo en red privada con API keys.',
    keywords: ['elasticsearch', 'meilisearch', 'full-text', 'buscador', 'typo tolerance', 'facetas'],
    relatedModules: [
      { id: 'etapa-2-bases-datos-nosql', label: '2.2 Bases NoSQL' },
      { id: 'etapa-3-estructuras-datos', label: '3.1 Estructuras de Datos' },
    ],
  },
  {
    id: 'vector-dbs',
    name: 'pgvector / Pinecone / Qdrant',
    categoryId: 'databases-orms',
    subtitle: 'Bases vectoriales · Búsqueda semántica y RAG',
    productionPurpose:
      'Almacenan embeddings numéricos para encontrar documentos por significado (no solo palabras exactas) en buscadores semánticos y sistemas RAG.',
    whenToUse:
      'pgvector si ya usas PostgreSQL y quieres simplicidad + filtros SQL; Qdrant/Pinecone para cientos de millones de vectores especializados.',
    whenNotToUse:
      'Búsquedas por códigos exactos (SKU, números de factura, nombres propios), donde la búsqueda léxica clásica es superior.',
    stepsLabel: 'Búsqueda por similitud coseno con índice HNSW en pgvector',
    practicalSteps: [
      'Genera embeddings con el mismo modelo tanto al indexar documentos como al consultar preguntas.',
      'Combina búsqueda vectorial + filtros de metadatos (tenant_id, fecha) o búsqueda híbrida (BM25 + vector).',
      'Crea un índice HNSW para acelerar consultas cuando superes decenas de miles de fragmentos.',
    ],
    codeSnippet: `CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE fragmentos (
  id BIGSERIAL PRIMARY KEY,
  contenido TEXT NOT NULL,
  embedding VECTOR(768)
);
CREATE INDEX ON fragmentos USING hnsw (embedding vector_cosine_ops);

SELECT contenido FROM fragmentos
ORDER BY embedding <=> $1::vector LIMIT 5;`,
    typicalPitfall:
      'Olvidar filtrar por permisos/usuario antes o durante la búsqueda vectorial y filtrar documentos privados de otro cliente al LLM.',
    howToAvoid:
      'Incluye siempre `WHERE organizacion_id = $2` y valida permisos a nivel de documento antes de pasarlo al contexto.',
    keywords: ['pgvector', 'pinecone', 'qdrant', 'vectores', 'embeddings', 'rag', 'ia'],
    relatedModules: [
      { id: 'etapa-4-ciencia-datos', label: '4.1 Ciencia de Datos' },
      { id: 'etapa-1-bases-datos-sql', label: '1.3 SQL Relacional' },
    ],
  },
  {
    id: 'prisma-orm',
    name: 'Prisma ORM',
    categoryId: 'databases-orms',
    subtitle: 'ORM declarativo y cliente tipado en TypeScript',
    productionPurpose:
      'Define tu esquema de base de datos en un archivo claro (`schema.prisma`), genera migraciones SQL y un cliente TypeScript con autocompletado total.',
    whenToUse:
      'Backends TypeScript/Node.js que buscan máxima ergonomía, migraciones ordenadas y cero desajustes entre tablas y tipos.',
    whenNotToUse:
      'Consultas analíticas muy complejas con múltiples CTEs y window functions donde conviene escribir SQL directo o usar Drizzle.',
    stepsLabel: 'Esquema declarativo, migración y consulta tipada',
    practicalSteps: [
      'Versiona siempre la carpeta `prisma/migrations/` en Git y aplica en producción con `prisma migrate deploy`.',
      'Selecciona solo los campos necesarios con `select` en vez de traer filas enteras con relaciones profundas.',
      'Instancia un solo `PrismaClient` compartido en toda la aplicación para no abrir múltiples pools.',
    ],
    codeSnippet: `npx prisma migrate dev --name crear_pedidos
npx prisma generate

// Uso tipado en TypeScript
const pedidos = await prisma.pedido.findMany({
  where: { estado: 'PAGADO' },
  select: { id: true, total: true, usuario: { select: { nombre: true } } },
});`,
    typicalPitfall:
      'Ejecutar `prisma db push` o `migrate dev` en producción (pueden borrar datos) o crear un `new PrismaClient()` dentro de cada función.',
    howToAvoid:
      'Usa exclusivamente `npx prisma migrate deploy` en producción y mantén un singleton de PrismaClient.',
    keywords: ['prisma', 'orm', 'typescript', 'migraciones', 'sql', 'schema'],
    relatedModules: [
      { id: 'etapa-1-bases-datos-sql', label: '1.3 SQL Relacional' },
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
    ],
  },
  {
    id: 'drizzle-orm',
    name: 'Drizzle ORM',
    categoryId: 'databases-orms',
    subtitle: 'ORM ligero y SQL-first para TypeScript',
    productionPurpose:
      'Ofrece tipado estático completo en TypeScript con una sintaxis casi idéntica a SQL real, cero binarios pesados y excelente arranque en edge/serverless.',
    whenToUse:
      'Proyectos TypeScript/PostgreSQL/SQLite donde dominas SQL y buscas máximo control de las queries generadas y mínimo overhead.',
    whenNotToUse:
      'Si tu equipo prefiere no pensar en JOINs explícitos y se siente más cómodo con modelos orientados a objetos.',
    stepsLabel: 'Definición de tabla y consulta SQL tipada con Drizzle',
    practicalSteps: [
      'Define tus tablas en `src/db/schema.ts` y configura `drizzle.config.ts` para generar migraciones SQL legibles.',
      'Aplica migraciones con `drizzle-kit migrate` en producción y usa `drizzle-kit studio` para inspeccionar en local.',
      'Aprovecha `.returning()` y transacciones `db.transaction()` para mantener operaciones atómicas.',
    ],
    codeSnippet: `npm install drizzle-orm && npm i -D drizzle-kit
npx drizzle-kit generate && npx drizzle-kit migrate

// Consulta SQL-like 100% tipada
const activos = await db
  .select({ id: usuarios.id, nombre: usuarios.nombre })
  .from(usuarios)
  .where(eq(usuarios.activo, true));`,
    typicalPitfall:
      'Olvidar la cláusula `.where(...)` en un `db.update()` o `db.delete()`, modificando todas las filas de la tabla.',
    howToAvoid:
      'Encapsula escrituras en funciones revisadas con pruebas de integración y activa backups antes de migraciones.',
    keywords: ['drizzle', 'orm', 'sql', 'typescript', 'postgresql', 'sqlite', 'serverless'],
    relatedModules: [
      { id: 'etapa-1-bases-datos-sql', label: '1.3 SQL Relacional' },
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
    ],
  },
  {
    id: 'sqlalchemy',
    name: 'SQLAlchemy (Python)',
    categoryId: 'databases-orms',
    subtitle: 'ORM y toolkit SQL estándar del ecosistema Python',
    productionPurpose:
      'Combina un constructor SQL expresivo (Core) y un ORM moderno tipado (v2.0) compatible con PostgreSQL, MySQL y SQLite, tanto sync como async.',
    whenToUse:
      'Backends FastAPI/Flask, pipelines de datos y cualquier servicio Python que necesite control fino de transacciones y SQL.',
    whenNotToUse:
      'Proyectos Django que ya usan el Django ORM nativo (mezclar dos ORMs duplica complejidad sin beneficio).',
    stepsLabel: 'Modelo SQLAlchemy 2.0 y sesión segura con context manager',
    practicalSteps: [
      'Adopta la sintaxis SQLAlchemy 2.0 (`Mapped`, `mapped_column`, `select()`) para tener tipado limpio.',
      'Gestiona migraciones de esquema usando Alembic desde el primer día.',
      'Abre y cierra sesiones por petición usando bloques `with Session(engine) as session:`.',
    ],
    codeSnippet: `pip install sqlalchemy alembic

from sqlalchemy import select
from sqlalchemy.orm import Session

with Session(engine) as db:
    stmt = select(Usuario).where(Usuario.activo == True).limit(20)
    usuarios = db.scalars(stmt).all()`,
    typicalPitfall:
      'Compartir una misma instancia de `Session` entre varias peticiones concurrentes o dejar sesiones abiertas sin cerrar.',
    howToAvoid:
      'Crea una sesión por solicitud (ej. con `Depends(get_db)` en FastAPI) y usa `try/finally` o context managers.',
    keywords: ['sqlalchemy', 'python', 'alembic', 'orm', 'fastapi', 'sql'],
    relatedModules: [
      { id: 'etapa-1-bases-datos-sql', label: '1.3 SQL Relacional' },
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
    ],
  },
  {
    id: 'supabase-firebase',
    name: 'Supabase / Firebase',
    categoryId: 'databases-orms',
    subtitle: 'Backend-as-a-Service · Auth, BD gestionada y Storage',
    productionPurpose:
      'Proveen autenticación, base de datos en tiempo real, almacenamiento de archivos y funciones listas para lanzar productos sin administrar servidores.',
    whenToUse:
      'Supabase cuando quieres PostgreSQL real con SQL y Row Level Security; Firebase para sincronización móvil/web instantánea con Firestore.',
    whenNotToUse:
      'Sistemas con requisitos regulatorios on-premise estrictos o lógica backend sumamente pesada que conviene aislar en servicios dedicados.',
    stepsLabel: 'Regla de seguridad obligatoria (RLS en Supabase / Firestore Rules)',
    practicalSteps: [
      'Activa Row Level Security (RLS) en cada tabla pública de Supabase o reglas estrictas en `firestore.rules`.',
      'Usa llaves públicas (`anon` / `firebaseConfig`) en el navegador y guarda llaves de servicio (`service_role`) solo en backend.',
      'Configura límites de presupuesto y alertas de cuotas para evitar sorpresas por lecturas en bucle.',
    ],
    codeSnippet: `-- Supabase: política RLS para que cada usuario vea solo sus notas
ALTER TABLE notas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "solo_dueno" ON notas
  FOR ALL USING (auth.uid() = usuario_id);`,
    typicalPitfall:
      'Dejar tablas sin RLS en Supabase o reglas `allow read, write: if true;` en Firestore, exponiendo toda la base de datos a internet.',
    howToAvoid:
      'Bloquea todo por defecto, permite acceso solo verificando `auth.uid()` y prueba tus reglas con casos negativos.',
    keywords: ['supabase', 'firebase', 'firestore', 'rls', 'auth', 'storage', 'baas'],
    relatedModules: [
      { id: 'etapa-2-bases-datos-nosql', label: '2.2 Bases NoSQL' },
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
    ],
  },

  // =========================================================================
  // 4. MENSAJERÍA, COLAS Y PROCESOS EN SEGUNDO PLANO (5)
  // =========================================================================
  {
    id: 'rabbitmq',
    name: 'RabbitMQ',
    categoryId: 'messaging-queues',
    subtitle: 'Broker de colas AMQP · Tareas pesadas desacopladas',
    productionPurpose:
      'Recibe mensajes y los entrega a workers en segundo plano para enviar correos, generar PDFs o procesar pagos sin hacer esperar al usuario HTTP.',
    whenToUse:
      'Enrutamiento flexible de tareas, reintentos con colas de mensajes fallidos (DLQ) y desacoplar microservicios con cargas variables.',
    whenNotToUse:
      'Si necesitas reproducir el historial completo de eventos de meses pasados (para eso existe Apache Kafka).',
    stepsLabel: 'Publicar trabajo y confirmar (ACK) solo al terminar',
    practicalSteps: [
      'Marca colas como `durable: true` y mensajes como `persistent: true` para sobrevivir reinicios.',
      'Envía confirmación (`ack`) únicamente después de completar el trabajo y configura una Dead Letter Queue (DLQ).',
      'Asegura que tus workers sean idempotentes por si un mensaje se entrega dos veces.',
    ],
    codeSnippet: `# Levantar RabbitMQ con panel de gestión en local
docker run -d --name rabbit -p 5672:5672 -p 15672:15672 rabbitmq:3-management

// Consumidor con confirmación explícita
channel.consume('facturas', async (msg) => {
  if (!msg) return;
  await generarPdf(JSON.parse(msg.content.toString()));
  channel.ack(msg); // Solo confirma si no falló
});`,
    typicalPitfall:
      'Usar `noAck: true` (auto-confirmación) y perder trabajos críticos si el worker se cae a mitad de ejecución.',
    howToAvoid:
      'Usa ACK manual, establece `prefetch(N)` para no saturar un worker y envía fallos repetidos a una DLQ.',
    keywords: ['rabbitmq', 'amqp', 'colas', 'workers', 'dlq', 'mensajeria', 'async'],
    relatedModules: [
      { id: 'etapa-3-analisis-diseno', label: '3.2 Análisis y Diseño' },
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
    ],
  },
  {
    id: 'apache-kafka',
    name: 'Apache Kafka',
    categoryId: 'messaging-queues',
    subtitle: 'Streaming distribuido de eventos a gran escala',
    productionPurpose:
      'Registra flujos continuos de eventos inmutables particionados para que múltiples sistemas los consuman a su propio ritmo y puedan reproducir historial.',
    whenToUse:
      'Arquitecturas orientadas a eventos de alto volumen, auditoría, telemetría masiva y sincronización entre muchos microservicios.',
    whenNotToUse:
      'Equipos pequeños que solo necesitan una cola simple para mandar 500 correos diarios (usa BullMQ o RabbitMQ).',
    stepsLabel: 'Concepto de Topic, Particiones y Consumer Groups',
    practicalSteps: [
      'Elige bien la `key` del mensaje (ej. `pedido_id`) para garantizar orden de eventos por entidad dentro de la misma partición.',
      'Asigna un `group.id` distinto a cada servicio consumidor para que todos reciban su copia del flujo.',
      'Versiona esquemas de eventos (Avro/Protobuf/JSON Schema) para no romper consumidores al agregar campos.',
    ],
    codeSnippet: `# Crear topic con 3 particiones
kafka-topics.sh --create --topic pagos.eventos \\
  --partitions 3 --replication-factor 1 --bootstrap-server localhost:9092

// Cada servicio lee con su propio consumer group
// [pagos.eventos] ─┬─> group: facturacion
//                  └─> group: analitica`,
    typicalPitfall:
      'Usar Kafka por moda para colas simples de tareas y asumir la carga operativa de clústeres, particiones y rebalanceos sin necesitarlo.',
    howToAvoid:
      'Adopta Kafka solo cuando requieras replay de eventos, múltiples consumidores independientes o muy alto throughput.',
    keywords: ['kafka', 'streaming', 'eventos', 'topics', 'particiones', 'microservicios'],
    relatedModules: [
      { id: 'etapa-3-analisis-diseno', label: '3.2 Análisis y Diseño' },
      { id: 'etapa-4-ciencia-datos', label: '4.1 Ciencia de Datos' },
    ],
  },
  {
    id: 'bullmq',
    name: 'BullMQ (Node + Redis)',
    categoryId: 'messaging-queues',
    subtitle: 'Colas de trabajos, reintentos y cron jobs en Node.js',
    productionPurpose:
      'Aprovecha Redis para ejecutar trabajos en segundo plano, tareas programadas y reintentos con espera exponencial en aplicaciones Node/TypeScript.',
    whenToUse:
      'Backends Node.js que ya usan Redis y necesitan enviar emails, procesar imágenes, sincronizar APIs externas o correr cron jobs confiables.',
    whenNotToUse:
      'Si no puedes mantener persistencia mínima en Redis o necesitas streaming masivo multi-lenguaje.',
    stepsLabel: 'Encolar job con reintento exponencial y procesarlo en Worker',
    practicalSteps: [
      'Configura `attempts` y `backoff: { type: "exponential" }` para tolerar caídas temporales de APIs externas.',
      'Configura `removeOnComplete` para evitar que los jobs terminados llenen la memoria de Redis.',
      'Ejecuta el Worker en un proceso separado de tu servidor HTTP para aislar picos de CPU.',
    ],
    codeSnippet: `npm install bullmq ioredis

const cola = new Queue('correos', { connection });
await cola.add('bienvenida', { email: 'ana@dev.io' }, {
  attempts: 3,
  backoff: { type: 'exponential', delay: 2000 },
  removeOnComplete: 500,
});`,
    typicalPitfall:
      'Apuntar BullMQ a una instancia Redis configurada con expulsión `allkeys-lru`, borrando silenciosamente trabajos pendientes.',
    howToAvoid:
      'Usa una base/instancia Redis con `maxmemory-policy noeviction` dedicada a BullMQ.',
    keywords: ['bullmq', 'redis', 'nodejs', 'colas', 'cron', 'jobs', 'background'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-2-bases-datos-nosql', label: '2.2 Bases NoSQL' },
    ],
  },
  {
    id: 'celery-python',
    name: 'Celery (Python)',
    categoryId: 'messaging-queues',
    subtitle: 'Tareas asíncronas distribuidas en backends Python',
    productionPurpose:
      'Ejecuta procesos largos (reportes, ETL, scraping, envíos masivos, inferencia) fuera del ciclo HTTP en proyectos Django y FastAPI.',
    whenToUse:
      'Aplicaciones Python que requieren workers distribuidos, reintentos automáticos y tareas periódicas (Celery Beat).',
    whenNotToUse:
      'Tareas ligeras de menos de 200ms donde `BackgroundTasks` de FastAPI basta sin infraestructura adicional.',
    stepsLabel: 'Definir tarea con reintento automático y encolarla',
    practicalSteps: [
      'Pasa solo IDs simples (int/str) como argumentos de la tarea, nunca objetos de base de datos completos.',
      'Define `soft_time_limit` y `time_limit` para evitar workers colgados eternamente.',
      'Monitorea colas y fallos en vivo con Flower o métricas hacia Prometheus.',
    ],
    codeSnippet: `pip install celery redis
celery -A tareas worker --loglevel=info

@app.task(bind=True, autoretry_for=(ConnectionError,), retry_backoff=True, max_retries=3)
def generar_reporte(self, pedido_id: int):
    # Consulta fresca desde DB usando el ID
    return f"Reporte listo para #{pedido_id}"`,
    typicalPitfall:
      'Lanzar `.delay()` antes de que la transacción SQL haya hecho `COMMIT`, haciendo que el worker no encuentre el registro recién creado.',
    howToAvoid:
      'Encola la tarea dentro de un hook post-commit (`transaction.on_commit` en Django) o justo después de cerrar la transacción.',
    keywords: ['celery', 'python', 'workers', 'django', 'fastapi', 'redis', 'beat'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-4-ciencia-datos', label: '4.1 Ciencia de Datos' },
    ],
  },
  {
    id: 'webhooks',
    name: 'Webhooks',
    categoryId: 'messaging-queues',
    subtitle: 'Notificaciones HTTP push desde servicios externos',
    productionPurpose:
      'Permiten que proveedores como Stripe, GitHub o MercadoPago avisen a tu servidor en tiempo real cuando ocurre un pago, commit o evento.',
    whenToUse:
      'Siempre que necesites reaccionar a eventos externos sin bombardear la API del proveedor preguntando cada 5 segundos.',
    whenNotToUse:
      'Cuando tu servidor no puede recibir tráfico entrante desde internet (en desarrollo local usa túneles o CLI del proveedor).',
    stepsLabel: 'Verificar firma HMAC, responder 200 rápido y evitar duplicados',
    practicalSteps: [
      'Verifica obligatoriamente la firma criptográfica (HMAC) usando el cuerpo crudo (raw body) de la petición.',
      'Responde `200 OK` en menos de 2 segundos y delega el procesamiento pesado a una cola.',
      'Guarda el `event_id` en una tabla con índice `UNIQUE` para que reintentos duplicados no cobren o activen dos veces.',
    ],
    codeSnippet: `// Express: verificar firma HMAC con cuerpo crudo (express.raw)
app.post('/webhooks/pagos', express.raw({ type: 'application/json' }), (req, res) => {
  const firma = req.header('x-signature') ?? '';
  const esperada = crypto.createHmac('sha256', process.env.WEBHOOK_SECRET!)
    .update(req.body).digest('hex');
  if (!crypto.timingSafeEqual(Buffer.from(firma), Buffer.from(esperada))) {
    return res.status(401).end();
  }
  // Encolar evento por event_id (idempotente) y responder 200
  res.status(200).json({ recibido: true });
});`,
    typicalPitfall:
      'Confiar en un webhook sin validar su firma (cualquiera podría simular un "pago aprobado") o procesar el mismo evento dos veces.',
    howToAvoid:
      'Valida firma HMAC con comparación en tiempo constante (`timingSafeEqual`) y registra cada `event_id` procesado.',
    keywords: ['webhooks', 'stripe', 'hmac', 'idempotencia', 'eventos', 'pagos', 'http'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
    ],
  },
];
