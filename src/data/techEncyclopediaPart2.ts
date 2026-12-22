import { ProductionTechGuide } from '../types/atlas';

export const TECH_GUIDES_PART_2: ProductionTechGuide[] = [
  // =========================================================================
  // 5. CONTROL DE VERSIONES, FLUJO Y DOCUMENTACIÓN DE APIS (9)
  // =========================================================================
  {
    id: 'git-avanzado',
    name: 'Git avanzado',
    categoryId: 'vcs-workflow-docs',
    subtitle: 'rebase, cherry-pick, stash, bisect, revert y reflog',
    productionPurpose:
      'Domina herramientas quirúrgicas para mantener historiales limpios, aislar en qué commit nació un bug y rescatar trabajo perdido en segundos.',
    whenToUse:
      'En trabajo real en equipo: actualizar ramas sin ruido (`rebase`), deshacer en producción seguro (`revert`) y encontrar regresiones (`bisect`).',
    whenNotToUse:
      'Nunca hagas `git rebase` ni `push --force` sobre ramas compartidas como `main` donde otras personas ya basaron commits.',
    stepsLabel: 'Comandos clave de rescate y depuración en Git',
    practicalSteps: [
      'Usa `git revert <hash>` para deshacer un cambio ya publicado en `main` sin reescribir la historia.',
      'Usa `git bisect` (búsqueda binaria) para hallar el commit exacto que rompió una prueba entre 100 commits.',
      'Si borras una rama o haces un reset por error, `git reflog` guarda tus posiciones recientes durante días.',
    ],
    codeSnippet: `# Guardar cambios temporales sin hacer commit
git stash push -m "wip filtro" && git stash pop

# Traer un único commit puntual a otra rama
git cherry-pick a1b2c3d

# Deshacer de forma segura un commit ya en main
git revert a1b2c3d

# Rescatar un commit perdido tras un reset accidental
git reflog -n 10`,
    typicalPitfall:
      'Ejecutar `git push --force` en una rama colaborativa borrando commits de compañeros.',
    howToAvoid:
      'Usa siempre `git push --force-with-lease` solo en tus ramas personales y protege `main` contra force-push.',
    keywords: ['git', 'rebase', 'cherry-pick', 'stash', 'bisect', 'revert', 'reflog'],
    relatedModules: [{ id: 'etapa-2-git-terminal', label: '2.4 Git y Terminal' }],
  },
  {
    id: 'github-ecosistema',
    name: 'GitHub (ecosistema completo)',
    categoryId: 'vcs-workflow-docs',
    subtitle: 'Pull Requests, Code Review, Issues, Projects, Pages y Releases',
    productionPurpose:
      'Centraliza el ciclo completo de ingeniería: revisión de código en Pull Requests, gestión de tareas, publicación de versiones y hosting estático.',
    whenToUse:
      'Colaboración en equipos distribuidos, proyectos open-source y flujos modernos integrados con GitHub Actions.',
    whenNotToUse:
      'Entornos corporativos cerrados sin salida a la nube (ahí se usa GitHub Enterprise Server o GitLab autoalojado).',
    stepsLabel: 'Flujo profesional de Pull Request y Release desde terminal (gh)',
    practicalSteps: [
      'Activa Branch Protection en `main` exigiendo al menos 1 aprobación y checks de CI en verde.',
      'Mantén Pull Requests pequeños (<400 líneas) con descripción clara del problema, pruebas y capturas si cambia la UI.',
      'Publica versiones con etiquetas SemVer (`v1.2.0`) y notas automáticas en GitHub Releases.',
    ],
    codeSnippet: `# Crear Pull Request enlazado a un Issue usando GitHub CLI
gh pr create --title "feat: filtro por categoría" --body "Closes #42"

# Publicar una nueva release con notas autogeneradas
gh release create v1.2.0 --generate-notes`,
    typicalPitfall:
      'Subir Pull Requests gigantes de 3,000 líneas que nadie revisa a fondo y terminan metiendo bugs en producción.',
    howToAvoid:
      'Divide funcionalidades grandes en PRs incrementales detrás de feature flags o commits bien acotados.',
    keywords: ['github', 'pull request', 'code review', 'issues', 'projects', 'pages', 'releases'],
    relatedModules: [
      { id: 'etapa-2-git-terminal', label: '2.4 Git y Terminal' },
      { id: 'etapa-5-gestion-proyectos', label: '5.2 Gestión de Proyectos' },
    ],
  },
  {
    id: 'gitlab-bitbucket',
    name: 'GitLab / Bitbucket',
    categoryId: 'vcs-workflow-docs',
    subtitle: 'Plataformas Git empresariales con CI/CD integrado',
    productionPurpose:
      'Ofrecen repositorios privados, Merge/Pull Requests, registro de imágenes Docker y pipelines CI/CD unificados (incluyendo despliegue on-premise en GitLab).',
    whenToUse:
      'GitLab para empresas que requieren autoalojamiento y DevSecOps todo-en-uno; Bitbucket en organizaciones centradas en Jira/Atlassian.',
    whenNotToUse:
      'Proyectos abiertos a la comunidad donde el efecto red de contribuidores de GitHub es decisivo.',
    stepsLabel: 'Pipeline mínimo en .gitlab-ci.yml (lint → test → build)',
    practicalSteps: [
      'Define etapas claras (`stages`) y cachea `node_modules` o entornos virtuales para acelerar pipelines.',
      'Guarda tokens y credenciales en CI/CD Variables marcadas como `Protected` y `Masked`.',
      'Usa Merge Request Templates para estandarizar criterios de revisión en todo el equipo.',
    ],
    codeSnippet: `# .gitlab-ci.yml
stages: [test, build]

pruebas:
  image: node:22-alpine
  stage: test
  script:
    - npm ci
    - npm test`,
    typicalPitfall:
      'Imprimir variables de entorno secretas en el log del pipeline (`printenv`) exponiéndolas a todo el equipo.',
    howToAvoid:
      'Marca secretos como `Masked` en la configuración del proyecto y nunca hagas echo de tokens en scripts CI.',
    keywords: ['gitlab', 'bitbucket', 'merge request', 'ci/cd', 'jira', 'devops'],
    relatedModules: [
      { id: 'etapa-2-git-terminal', label: '2.4 Git y Terminal' },
      { id: 'etapa-5-gestion-proyectos', label: '5.2 Gestión de Proyectos' },
    ],
  },
  {
    id: 'postman-bruno-thunder',
    name: 'Postman / Bruno / Thunder Client',
    categoryId: 'vcs-workflow-docs',
    subtitle: 'Clientes HTTP · Colecciones, entornos y pruebas',
    productionPurpose:
      'Permiten probar endpoints REST/GraphQL, guardar colecciones organizadas, alternar entornos (local/staging/prod) y automatizar validaciones.',
    whenToUse:
      'Bruno cuando quieres versionar colecciones en archivos de texto dentro de Git sin nube; Thunder Client dentro de VS Code; Postman en equipos amplios.',
    whenNotToUse:
      'No sustituyen a pruebas automatizadas en el repositorio ni a un contrato OpenAPI formal.',
    stepsLabel: 'Variables de entorno y verificación automática en respuesta',
    practicalSteps: [
      'Usa variables como `{{baseUrl}}` y `{{token}}` en vez de pegar URLs y JWTs a mano en cada petición.',
      'Añade un script de prueba breve para validar código HTTP (`200`/`201`) y guardar el token al hacer login.',
      'Nunca subas archivos de entorno con secretos reales de producción al repositorio Git.',
    ],
    codeSnippet: `// Ejemplo de petición con variables de entorno
GET {{baseUrl}}/api/pedidos?estado=pagado
Authorization: Bearer {{token}}

// Test rápido en Postman / Bruno
pm.test("Responde 200 y lista JSON", () => {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json()).to.be.an("array");
});`,
    typicalPitfall:
      'Ejecutar una petición destructiva (`DELETE`) contra producción creyendo que tenías seleccionado el entorno local.',
    howToAvoid:
      'Separa claramente colores/nombres de entorno (`LOCAL`, `STAGING`) y usa cuentas de solo lectura para consultar producción.',
    keywords: ['postman', 'bruno', 'thunder client', 'api', 'http', 'colecciones', 'testing'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' },
    ],
  },
  {
    id: 'swagger-openapi',
    name: 'Swagger / OpenAPI',
    categoryId: 'vcs-workflow-docs',
    subtitle: 'Contratos estándar de API · Docs interactivas',
    productionPurpose:
      'Describe formalmente cada endpoint, parámetro, esquema JSON y código de error para generar documentación interactiva y clientes tipados automáticamente.',
    whenToUse:
      'En toda API compartida entre frontend, móvil, QA o clientes externos para evitar malentendidos sobre campos y formatos.',
    whenNotToUse:
      'No escribas un archivo YAML manual desconectado del código si tu framework (FastAPI, NestJS, Zod-OpenAPI) puede generarlo.',
    stepsLabel: 'Contrato OpenAPI 3.1 y generación de tipos para frontend',
    practicalSteps: [
      'Genera el archivo `openapi.json` desde tu backend (o diseña API-first) y publícalo en `/docs` para entornos internos.',
      'Genera tipos TypeScript del cliente con `openapi-typescript` para detectar cambios que rompan al frontend.',
      'Documenta también las respuestas de error (`400`, `401`, `404`, `409`), no solo el `200 OK`.',
    ],
    codeSnippet: `# Generar tipos TypeScript directo desde el contrato OpenAPI
npx openapi-typescript http://localhost:8000/openapi.json -o src/types/api.d.ts

# Fragmento OpenAPI 3.1
paths:
  /api/cursos:
    get:
      summary: Lista cursos activos
      responses:
        '200': { description: OK }`,
    typicalPitfall:
      'Documentación Swagger desactualizada que dice que un campo es `string` cuando el backend ya espera un `number`.',
    howToAvoid:
      'Genera la especificación desde el mismo esquema de validación (Pydantic/Zod/DTOs) y valida el diff en CI.',
    keywords: ['swagger', 'openapi', 'documentacion', 'contratos', 'api', 'rest'],
    relatedModules: [
      { id: 'etapa-3-backend-apis', label: '3.4 Backend y APIs' },
      { id: 'etapa-5-comunicacion', label: '5.4 Comunicación Técnica' },
    ],
  },
  {
    id: 'eslint-prettier-biome',
    name: 'ESLint + Prettier / Biome',
    categoryId: 'vcs-workflow-docs',
    subtitle: 'Calidad estática y formateo automático',
    productionPurpose:
      'Eliminan discusiones de estilo en revisiones de código y detectan bugs sutiles (variables sin usar, dependencias rotas de hooks) al guardar.',
    whenToUse:
      'En el 100% de proyectos JavaScript/TypeScript desde el primer commit; Biome destaca por velocidad unificando lint y formato en una sola herramienta.',
    whenNotToUse:
      'No desactives reglas de lint globalmente solo para silenciar avisos sin entender la causa.',
    stepsLabel: 'Configuración rápida con Biome o ESLint + Prettier en CI',
    practicalSteps: [
      'Configura el editor con "Format on Save" y ejecuta el chequeo en pre-commit o GitHub Actions.',
      'Si usas ESLint + Prettier, agrega `eslint-config-prettier` para evitar peleas entre reglas de formato.',
      'En proyectos nuevos que buscan máxima velocidad, prueba `biome check --write .`.',
    ],
    codeSnippet: `# Opción rápida todo-en-uno (Biome)
npm install -D @biomejs/biome
npx biome init
npx biome check --write ./src

# En package.json
"scripts": { "lint": "eslint .", "format": "prettier --write ." }`,
    typicalPitfall:
      'Introducir un formateador en un PR mezclado con lógica de negocio, generando cientos de líneas de diff imposibles de revisar.',
    howToAvoid:
      'Aplica el formateo inicial en un commit aislado (`style: aplicar prettier`) y luego mantenlo automático en cada guardado.',
    keywords: ['eslint', 'prettier', 'biome', 'linter', 'formateo', 'calidad'],
    relatedModules: [
      { id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' },
      { id: 'etapa-2-git-terminal', label: '2.4 Git y Terminal' },
    ],
  },
  {
    id: 'conventional-commits-semver',
    name: 'Conventional Commits + Semantic Versioning',
    categoryId: 'vcs-workflow-docs',
    subtitle: 'Historial legible y versionado MAJOR.MINOR.PATCH',
    productionPurpose:
      'Estandariza los mensajes de commit (`feat:`, `fix:`, `refactor:`) para entender cambios rápido y calcular automáticamente versiones y changelogs.',
    whenToUse:
      'Librerías, APIs versionadas y cualquier proyecto en equipo que publica lanzamientos frecuentes.',
    whenNotToUse:
      'No vuelvas el proceso burocrático en experimentos desechables de una tarde; úsalo con sentido común.',
    stepsLabel: 'Convención de commits y significado real de MAJOR.MINOR.PATCH',
    practicalSteps: [
      'Usa `fix:` para correcciones (sube PATCH: `1.2.3 → 1.2.4`) y `feat:` para nuevas funciones compatibles (sube MINOR: `1.2.3 → 1.3.0`).',
      'Usa `feat!:` o `BREAKING CHANGE:` cuando rompes compatibilidad (sube MAJOR: `1.3.0 → 2.0.0`).',
      'Escribe el mensaje en imperativo explicando el "qué" y, si hace falta, el "por qué" en el cuerpo.',
    ],
    codeSnippet: `git commit -m "feat(atlas): agrega filtros por categoría de tecnologías"
git commit -m "fix(sql): evita división por cero en promedio vacío"
git commit -m "feat(api)!: cambia formato de fecha a ISO-8601 UTC"

# SemVer: MAJOR.MINOR.PATCH -> 2.0.0`,
    typicalPitfall:
      'Publicar un cambio que rompe contratos de API subiendo solo el número PATCH (`1.0.4 → 1.0.5`), rompiendo a todos los consumidores.',
    howToAvoid:
      'Aplica SemVer con honestidad: cualquier cambio incompatible exige incrementar MAJOR y avisar en el changelog.',
    keywords: ['conventional commits', 'semver', 'semantic versioning', 'changelog', 'git'],
    relatedModules: [
      { id: 'etapa-2-git-terminal', label: '2.4 Git y Terminal' },
      { id: 'etapa-5-comunicacion', label: '5.4 Comunicación Técnica' },
    ],
  },
  {
    id: 'storybook',
    name: 'Storybook',
    categoryId: 'vcs-workflow-docs',
    subtitle: 'Taller aislado y catálogo vivo de componentes UI',
    productionPurpose:
      'Permite desarrollar, documentar y probar todos los estados de un componente UI (vacío, cargando, error, móvil, oscuro) sin levantar el backend.',
    whenToUse:
      'Sistemas de diseño, librerías compartidas entre varias apps y equipos de frontend/diseño que colaboran estrechamente.',
    whenNotToUse:
      'Apps pequeñas con un solo desarrollador donde levantar Storybook consume más tiempo del que ahorra.',
    stepsLabel: 'Inicializar Storybook y escribir una historia con variantes',
    practicalSteps: [
      'Crea historias para estados límite: textos larguísimos, listas vacías, error de red y modo oscuro.',
      'Agrega el addon de accesibilidad (`@storybook/addon-a11y`) para auditar contrastes y ARIA automáticamente.',
      'Usa interacciones (`play`) para probar clics y formularios dentro de la propia historia.',
    ],
    codeSnippet: `npx storybook@latest init

// Boton.stories.tsx
export const Primario = { args: { label: 'Guardar', disabled: false } };
export const Cargando = { args: { label: 'Guardando...', loading: true } };`,
    typicalPitfall:
      'Acoplar los componentes UI a llamadas `fetch` o contexto global complejo, haciendo imposible renderizarlos en Storybook.',
    howToAvoid:
      'Separa componentes presentacionales puros (reciben datos por props) de contenedores que consultan la API.',
    keywords: ['storybook', 'design system', 'ui', 'componentes', 'documentacion', 'a11y'],
    relatedModules: [
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
      { id: 'etapa-5-comunicacion', label: '5.4 Comunicación Técnica' },
    ],
  },
  {
    id: 'mermaidjs',
    name: 'Mermaid.js',
    categoryId: 'vcs-workflow-docs',
    subtitle: 'Diagramas como código dentro de Markdown',
    productionPurpose:
      'Genera diagramas de flujo, secuencia, entidad-relación y arquitectura directamente desde texto plano versionado en Git (renderiza nativo en GitHub).',
    whenToUse:
      'READMEs, ADRs (Architecture Decision Records), Pull Requests y documentación técnica que debe evolucionar junto con el código.',
    whenNotToUse:
      'Presentaciones comerciales o diagramas gráficos muy artísticos que requieren control manual pixel por pixel.',
    stepsLabel: 'Diagrama de secuencia HTTP/Auth listo para pegar en README.md',
    practicalSteps: [
      'Coloca tus diagramas dentro de bloques ```mermaid en Markdown para que GitHub/GitLab los renderice solos.',
      'Usa `sequenceDiagram` para flujos de API/Auth, `erDiagram` para tablas SQL y `flowchart TD` para decisiones.',
      'Mantén cada diagrama bajo 12 nodos; si crece demasiado, divídelo en dos vistas claras.',
    ],
    codeSnippet: `\`\`\`mermaid
sequenceDiagram
  Cliente->>API: POST /login (credenciales)
  API->>DB: Buscar usuario y verificar hash Argon2
  DB-->>API: Usuario válido
  API-->>Cliente: 200 OK + Cookie HttpOnly
\`\`\``,
    typicalPitfall:
      'Guardar diagramas solo como imágenes `.png` exportadas que nadie vuelve a actualizar y quedan obsoletas al mes siguiente.',
    howToAvoid:
      'Versiona diagramas en Mermaid dentro del mismo repo y actualízalos en el mismo PR donde cambias la arquitectura.',
    keywords: ['mermaid', 'diagramas', 'markdown', 'arquitectura', 'secuencia', 'er', 'adr'],
    relatedModules: [
      { id: 'etapa-3-analisis-diseno', label: '3.2 Análisis y Diseño' },
      { id: 'etapa-5-comunicacion', label: '5.4 Comunicación Técnica' },
    ],
  },

  // =========================================================================
  // 6. TESTING, QA Y CALIDAD AUTOMATIZADA (7)
  // =========================================================================
  {
    id: 'vitest-jest',
    name: 'Vitest / Jest',
    categoryId: 'testing-qa',
    subtitle: 'Pruebas unitarias y de integración en JS/TS',
    productionPurpose:
      'Verifican en milisegundos que funciones de negocio, validaciones y servicios sigan funcionando correctamente tras cada cambio de código.',
    whenToUse:
      'Vitest en proyectos Vite/TypeScript modernos por su velocidad nativa; Jest en ecosistemas legados o React Native.',
    whenNotToUse:
      'No uses mocks excesivos para probar detalles internos que cambian al refactorizar; prueba comportamientos observables.',
    stepsLabel: 'Prueba unitaria clara con patrón AAA (Arrange-Act-Assert)',
    practicalSteps: [
      'Estructura cada test en 3 pasos: preparar datos (Arrange), ejecutar función (Act) y verificar resultado (Assert).',
      'Prueba siempre bordes reales: cero, números negativos, listas vacías, nulos y entradas inválidas.',
      'Ejecuta `vitest run` en tu pipeline de CI antes de permitir el merge.',
    ],
    codeSnippet: `npm install -D vitest

import { describe, it, expect } from 'vitest';
import { calcularEnvio } from './envio';

describe('calcularEnvio', () => {
  it('aplica envío gratis desde $50', () => {
    expect(calcularEnvio(50, false)).toBe(0);
  });
});`,
    typicalPitfall:
      'Perseguir 100% de cobertura escribiendo pruebas triviales que nunca fallan aunque la lógica real se rompa.',
    howToAvoid:
      'Prioriza casos críticos de negocio (pagos, permisos, cálculos) y pruebas que validen contratos reales.',
    keywords: ['vitest', 'jest', 'testing', 'unit tests', 'qa', 'typescript', 'aaa'],
    relatedModules: [{ id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' }],
  },
  {
    id: 'react-testing-library',
    name: 'React Testing Library',
    categoryId: 'testing-qa',
    subtitle: 'Pruebas de componentes centradas en el usuario',
    productionPurpose:
      'Prueba interfaces React buscando botones, etiquetas y textos tal como lo hace una persona real (y un lector de pantalla), no por clases CSS.',
    whenToUse:
      'Validar formularios, filtros, estados de error y flujos interactivos de componentes sin necesitar un navegador completo.',
    whenNotToUse:
      'Flujos multi-página que dependen de navegación real, CSS layout o pagos integrados (usa Playwright para eso).',
    stepsLabel: 'Probar un formulario buscando por rol accesible y texto',
    practicalSteps: [
      'Prioriza `getByRole` y `getByLabelText` sobre `getByTestId`: además de probar, valida accesibilidad.',
      'Simula interacciones realistas con `@testing-library/user-event` en lugar de `fireEvent`.',
      'Usa `findBy*` para esperar elementos que aparecen tras llamadas asíncronas.',
    ],
    codeSnippet: `npm install -D @testing-library/react @testing-library/user-event

render(<LoginForm />);
await userEvent.type(screen.getByLabelText(/correo/i), 'ana@dev.io');
await userEvent.click(screen.getByRole('button', { name: /entrar/i }));
expect(await screen.findByText(/bienvenida/i)).toBeInTheDocument();`,
    typicalPitfall:
      'Usar `setTimeout` fijos o buscar por clases de Tailwind/CSS que se rompen apenas rediseñas un botón.',
    howToAvoid:
      'Consulta por roles ARIA (`button`, `textbox`, `dialog`) y espera condiciones reales con `findBy` o `waitFor`.',
    keywords: ['react testing library', 'rtl', 'testing', 'componentes', 'user-event', 'qa'],
    relatedModules: [
      { id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' },
      { id: 'etapa-3-frontend', label: '3.3 Desarrollo Frontend' },
    ],
  },
  {
    id: 'pytest',
    name: 'Pytest (Python)',
    categoryId: 'testing-qa',
    subtitle: 'Fixtures, mocks y pruebas parametrizadas en Python',
    productionPurpose:
      'Framework de pruebas estándar en Python con aserciones simples (`assert`), fixtures reutilizables y pruebas parametrizadas para cubrir múltiples casos.',
    whenToUse:
      'En todo proyecto Python (FastAPI, Django, scripts de datos, automatización) para pruebas unitarias y de API.',
    whenNotToUse:
      'No abuses de mocks que ocultan bugs reales de SQL; para endpoints usa una base de prueba temporal (SQLite/Postgres en contenedor).',
    stepsLabel: 'Test parametrizado y fixture de cliente FastAPI',
    practicalSteps: [
      'Agrupa preparación compartida (DB de prueba, cliente HTTP) en `conftest.py` usando `@pytest.fixture`.',
      'Usa `@pytest.mark.parametrize` para probar 10 combinaciones de entrada sin copiar y pegar funciones.',
      'Corre `pytest -q --maxfail=1` en desarrollo para feedback inmediato.',
    ],
    codeSnippet: `pip install pytest
pytest -v

import pytest

@pytest.mark.parametrize("compra,esperado", [(49, 55), (50, 50), (120, 120)])
def test_total_con_envio(compra, esperado):
    assert total_pedido(compra) == esperado`,
    typicalPitfall:
      'Compartir estado mutable entre pruebas (ej. registros dejados en la BD) haciendo que un test pase solo si corre en cierto orden.',
    howToAvoid:
      'Aísla cada prueba haciendo rollback de la transacción en el fixture o creando datos frescos por caso.',
    keywords: ['pytest', 'python', 'fixtures', 'parametrize', 'mocks', 'testing'],
    relatedModules: [
      { id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' },
      { id: 'etapa-1-fundamentos-programacion', label: '1.2 Fundamentos' },
    ],
  },
  {
    id: 'junit-xunit',
    name: 'JUnit / xUnit',
    categoryId: 'testing-qa',
    subtitle: 'Pruebas unitarias empresariales en Java y C#',
    productionPurpose:
      'Frameworks maduros y tipados para validar servicios, controladores y reglas de negocio en ecosistemas Java (JUnit 5) y .NET (xUnit).',
    whenToUse:
      'En todo backend Spring Boot o ASP.NET Core, combinados con Mockito/NSubstitute y Testcontainers para pruebas reales de BD.',
    whenNotToUse:
      'No levantes el contexto completo de Spring (`@SpringBootTest`) para probar una simple regla matemática pura.',
    stepsLabel: 'Pruebas rápidas en JUnit 5 (Java) y xUnit (C#)',
    practicalSteps: [
      'Mantén pruebas unitarias puras sin servidor ni BD para que corran en milisegundos.',
      'Para repositorios SQL reales, usa Testcontainers y prueba contra un PostgreSQL real desechable.',
      'Nombra tus tests describiendo escenario y resultado esperado (`debeRechazarSaldoInsuficiente`).',
    ],
    codeSnippet: `// JUnit 5 (Java)
@Test
void aplicaDescuentoVolumen() {
  assertEquals(85.0, Calculadora.total(10, 10.0));
}

// xUnit (C#)
[Theory]
[InlineData(50, 0)]
[InlineData(30, 6)]
public void CalculaEnvio(decimal monto, decimal esperado)
  => Assert.Equal(esperado, Envio.Calcular(monto));`,
    typicalPitfall:
      'Tener suites que tardan 15 minutos porque cada prueba unitaria arranca el servidor web completo innecesariamente.',
    howToAvoid:
      'Separa pruebas unitarias rápidas (`*Test`) de pruebas de integración (`*IT`) y corre las rápidas en cada guardado.',
    keywords: ['junit', 'xunit', 'java', 'csharp', 'testcontainers', 'testing', 'qa'],
    relatedModules: [
      { id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' },
      { id: 'etapa-2-lenguajes-poo', label: '2.1 Lenguajes y POO' },
    ],
  },
  {
    id: 'playwright-cypress',
    name: 'Playwright / Cypress',
    categoryId: 'testing-qa',
    subtitle: 'Pruebas End-to-End (E2E) en navegadores reales',
    productionPurpose:
      'Automatizan un navegador real (Chromium, Firefox, WebKit) para verificar de inicio a fin los flujos más valiosos: registro, checkout y guardado.',
    whenToUse:
      'Proteger los 5–15 recorridos críticos que, si fallan en producción, detienen el negocio.',
    whenNotToUse:
      'No cubras cada validación menor de campo con E2E: son más lentos que los unitarios y más sensibles a cambios de red.',
    stepsLabel: 'Test E2E confiable con auto-espera en Playwright',
    practicalSteps: [
      'Usa localizadores semánticos (`getByRole`, `getByLabel`) y evita `waitForTimeout(3000)` arbitrarios.',
      'Activa `trace: "on-first-retry"` en Playwright para ver video, red y DOM exacto cuando un test falla en CI.',
      'Usa usuarios/datos de prueba dedicados y limpia o aísla sesiones con `storageState`.',
    ],
    codeSnippet: `npm init playwright@latest
npx playwright test --ui

// tests/checkout.spec.ts
test('usuario abre la ruta y entra a etapa 1', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.getByRole('button', { name: /ruta/i }).click();
  await expect(page.getByText(/etapa 1/i)).toBeVisible();
});`,
    typicalPitfall:
      'Pruebas "flaky" (a veces pasan, a veces fallan) por pausas fijas (`sleep`) o porque comparten el mismo registro entre tests paralelos.',
    howToAvoid:
      'Confía en las auto-esperas de Playwright (`expect(...).toBeVisible()`) y crea datos únicos por cada test.',
    keywords: ['playwright', 'cypress', 'e2e', 'navegador', 'qa', 'automatizacion'],
    relatedModules: [{ id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' }],
  },
  {
    id: 'k6-locust-artillery',
    name: 'k6 / Locust / Artillery',
    categoryId: 'testing-qa',
    subtitle: 'Pruebas de carga y estrés para APIs',
    productionPurpose:
      'Simulan cientos o miles de usuarios concurrentes contra tu API para descubrir cuellos de botella, latencia p95 y límites antes de un lanzamiento.',
    whenToUse:
      'Antes de campañas de alto tráfico, lanzamientos masivos o al optimizar consultas SQL, cachés e infraestructura.',
    whenNotToUse:
      'Nunca lances pruebas de carga directamente contra producción sin aviso, autorización y límites controlados.',
    stepsLabel: 'Script k6 con rampa de usuarios y umbral p95 < 300ms',
    practicalSteps: [
      'Define umbrales claros (`thresholds`): ej. 95% de respuestas bajo 300ms y tasa de error menor al 1%.',
      'Ejecuta la prueba sobre un entorno de staging parecido a producción mientras observas CPU, RAM y consultas lentas.',
      'Incluye pausas realistas (`sleep(1)`) entre peticiones para imitar comportamiento humano.',
    ],
    codeSnippet: `k6 run carga.js

// carga.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 50, duration: '30s',
  thresholds: { http_req_duration: ['p(95)<300'], http_req_failed: ['rate<0.01'] },
};
export default function () {
  const res = http.get('http://localhost:3000/api/salud');
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}`,
    typicalPitfall:
      'Probar solo el endpoint `/salud` en memoria y creer que la app soporta 1,000 usuarios cuando la consulta real con JOIN colapsa a los 40.',
    howToAvoid:
      'Modela un flujo realista (login, búsqueda, creación) sobre un volumen de datos representativo.',
    keywords: ['k6', 'locust', 'artillery', 'carga', 'estres', 'p95', 'rendimiento'],
    relatedModules: [
      { id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' },
      { id: 'etapa-2-dba', label: '2.3 Administración DBA' },
    ],
  },
  {
    id: 'sonarqube',
    name: 'SonarQube',
    categoryId: 'testing-qa',
    subtitle: 'Análisis estático · Deuda técnica y seguridad',
    productionPurpose:
      'Inspecciona el código fuente automáticamente en cada Pull Request para detectar vulnerabilidades, duplicación, bugs sutiles y baja cobertura.',
    whenToUse:
      'Equipos medianos o grandes con múltiples repositorios que necesitan Quality Gates uniformes antes de liberar a producción.',
    whenNotToUse:
      'Proyectos personales muy pequeños donde ESLint + TypeScript estricto + Dependabot ya cubren lo esencial sin servidor extra.',
    stepsLabel: 'Quality Gate enfocado en código nuevo ("Clean as You Code")',
    practicalSteps: [
      'Aplica el Quality Gate sobre el código nuevo del PR en vez de bloquear al equipo por deuda heredada de hace 5 años.',
      'Integra el reporte `lcov.info` de Vitest/Pytest/JaCoCo para medir cobertura real sobre líneas modificadas.',
      'Revisa los "Security Hotspots" en equipo antes de marcarlos como seguros.',
    ],
    codeSnippet: `# Ejecutar análisis en CI contra SonarQube / SonarCloud
sonar-scanner \\
  -Dsonar.projectKey=korabase-api \\
  -Dsonar.sources=src \\
  -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info`,
    typicalPitfall:
      'Configurar reglas tan rígidas sobre código antiguo que todo el equipo termina ignorando el panel de SonarQube.',
    howToAvoid:
      'Adopta la estrategia "Clean as You Code": cero bugs ni vulnerabilidades nuevas en cada PR.',
    keywords: ['sonarqube', 'sonarcloud', 'analisis estatico', 'deuda tecnica', 'quality gate'],
    relatedModules: [
      { id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' },
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
    ],
  },

  // =========================================================================
  // 7. CONTENEDORES, ORQUESTACIÓN Y DEVOPS (7)
  // =========================================================================
  {
    id: 'docker',
    name: 'Docker',
    categoryId: 'containers-devops',
    subtitle: 'Dockerfile multi-stage, volúmenes, redes y .dockerignore',
    productionPurpose:
      'Empaqueta tu aplicación con sus dependencias exactas en una imagen inmutable que corre idéntica en tu laptop, CI y servidor de producción.',
    whenToUse:
      'Casi cualquier servicio backend, worker, base de datos local o despliegue reproducible en la nube.',
    whenNotToUse:
      'No metas secretos dentro de la imagen (`COPY .env .`) ni ejecutes contenedores como usuario `root` en producción.',
    stepsLabel: 'Dockerfile multi-stage seguro, pequeño y con caché de capas',
    practicalSteps: [
      'Crea `.dockerignore` excluyendo `node_modules`, `.git` y `.env` para acelerar builds y evitar fugas.',
      'Copia primero `package*.json`, instala dependencias y después copia el código para aprovechar caché de Docker.',
      'Usa una segunda etapa (`FROM node:22-alpine`) con `USER node` para reducir peso y superficie de ataque.',
    ],
    codeSnippet: `# Dockerfile multi-stage
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
USER node
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "dist/server.js"]`,
    typicalPitfall:
      'Generar imágenes de 1.5 GB con compiladores y archivos `.env` dentro, y perder datos de base de datos al recrear el contenedor sin volumen.',
    howToAvoid:
      'Usa builds multi-stage, `.dockerignore`, variables de entorno en tiempo de ejecución y volúmenes nombrados para datos.',
    keywords: ['docker', 'dockerfile', 'multi-stage', 'contenedores', 'volumenes', 'dockerignore'],
    relatedModules: [{ id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' }],
  },
  {
    id: 'docker-compose',
    name: 'Docker Compose',
    categoryId: 'containers-devops',
    subtitle: 'Stack completo multi-contenedor en un archivo YAML',
    productionPurpose:
      'Define y levanta juntos tu aplicación, PostgreSQL, Redis y proxy inverso en una red privada aislada con un solo comando.',
    whenToUse:
      'Entornos de desarrollo locales idénticos para todo el equipo y despliegues limpios en un VPS único.',
    whenNotToUse:
      'Clústeres de muchos servidores con autoescalado automático y alta disponibilidad multi-nodo (ahí entra Kubernetes o servicios gestionados).',
    stepsLabel: 'compose.yaml con healthcheck, volumen persistente y red privada',
    practicalSteps: [
      'Usa `healthcheck` en la base de datos y `depends_on: { condition: service_healthy }` para que la API arranque cuando DB esté lista.',
      'No expongas el puerto de PostgreSQL o Redis al exterior (`ports:`) en producción; déjalos solo en la red interna.',
      'Usa `restart: unless-stopped` y volúmenes nombrados para sobrevivir reinicios del servidor.',
    ],
    codeSnippet: `services:
  db:
    image: postgres:16-alpine
    environment: { POSTGRES_PASSWORD: "\${DB_PASS}" }
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
  api:
    build: .
    depends_on: { db: { condition: service_healthy } }
    ports: ["3000:3000"]
volumes: { pgdata: }`,
    typicalPitfall:
      'Usar `depends_on: [db]` sin healthcheck: el contenedor DB arrancó hace 10ms pero aún no acepta conexiones y la API crashea.',
    howToAvoid:
      'Combina `healthcheck` + `condition: service_healthy` y reintentos breves de conexión al iniciar la API.',
    keywords: ['docker compose', 'yaml', 'healthcheck', 'volumenes', 'stack', 'vps'],
    relatedModules: [
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
      { id: 'etapa-5-proyecto-final', label: '5.6 Proyecto Final' },
    ],
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes (K8s) — panorama esencial',
    categoryId: 'containers-devops',
    subtitle: 'Orquestación de contenedores · Pods, Deployments y Services',
    productionPurpose:
      'Automatiza el despliegue, reinicio, balanceo de tráfico y escalado horizontal de contenedores repartidos en múltiples servidores.',
    whenToUse:
      'Empresas con decenas de microservicios, múltiples equipos desplegando a diario y necesidades estrictas de alta disponibilidad y escalado.',
    whenNotToUse:
      'Startups tempranas o apps con 1–3 servicios: un VPS con Docker Compose o un PaaS (Cloud Run/Fly/Railway) te ahorra meses de operación.',
    stepsLabel: 'Mapa mental y Deployment básico con probes y límites',
    practicalSteps: [
      'Entiende las 4 piezas base: Pod (instancia), Deployment (mantiene N réplicas), Service (IP interna estable) e Ingress (tráfico externo).',
      'Define siempre `requests` y `limits` de CPU/RAM para evitar que un contenedor con fuga tumbe todo el nodo.',
      'Configura `readinessProbe` para no enviar tráfico a un Pod antes de que termine de iniciar.',
    ],
    codeSnippet: `kubectl get pods -n produccion
kubectl logs -f deploy/api-pagos -n produccion

# Fragmento esencial de Deployment
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: api
          image: ghcr.io/org/api:1.4.0
          resources:
            requests: { cpu: "100m", memory: "128Mi" }
            limits:   { cpu: "500m", memory: "512Mi" }`,
    typicalPitfall:
      'Adoptar Kubernetes "por currículum" para una app pequeña y gastar más tiempo manteniendo YAML y certificados que desarrollando el producto.',
    howToAvoid:
      'Empieza simple (PaaS o Docker Compose) y migra a K8s gestionado (GKE/EKS/AKS) solo cuando la escala real lo justifique.',
    keywords: ['kubernetes', 'k8s', 'pods', 'deployments', 'services', 'kubectl', 'orquestacion'],
    relatedModules: [
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
    ],
  },
  {
    id: 'helm',
    name: 'Helm',
    categoryId: 'containers-devops',
    subtitle: 'Gestor de paquetes y plantillas para Kubernetes',
    productionPurpose:
      'Empaqueta todos los manifiestos YAML de una app (Deployment, Service, Ingress) en un "Chart" parametrizable y versionado con rollback en 1 comando.',
    whenToUse:
      'Cuando despliegas la misma aplicación en varios entornos (dev/staging/prod) sobre Kubernetes o instalas herramientas como Prometheus/Ingress.',
    whenNotToUse:
      'Si no usas Kubernetes o si solo necesitas ajustar 3 campos de un YAML simple (Kustomize es más liviano).',
    stepsLabel: 'Instalar, actualizar y revertir un release con Helm',
    practicalSteps: [
      'Separa `values.yaml` base de `values-prod.yaml` para variar réplicas, dominios y recursos sin duplicar manifiestos.',
      'Verifica siempre qué YAML generará Helm usando `helm template` o `helm diff` antes de aplicar.',
      'Fija versiones exactas de charts externos (`--version`) para evitar cambios sorpresa.',
    ],
    codeSnippet: `helm upgrade --install mi-api ./charts/api \\
  -n produccion --create-namespace \\
  -f values-prod.yaml --atomic

# Si algo falla, volver a la revisión anterior
helm rollback mi-api 1 -n produccion`,
    typicalPitfall:
      'Guardar contraseñas en texto plano dentro de `values-prod.yaml` y subirlo al repositorio Git.',
    howToAvoid:
      'Inyecta secretos mediante External Secrets Operator o Sealed Secrets, nunca en claro en el chart.',
    keywords: ['helm', 'charts', 'kubernetes', 'k8s', 'values', 'rollback'],
    relatedModules: [{ id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' }],
  },
  {
    id: 'terraform-opentofu',
    name: 'Terraform / OpenTofu',
    categoryId: 'containers-devops',
    subtitle: 'Infraestructura como Código (IaC) declarativa',
    productionPurpose:
      'Describe servidores, bases de datos, redes, DNS y permisos en archivos versionados para crear y replicar entornos en la nube sin clics manuales.',
    whenToUse:
      'Equipos que gestionan recursos en AWS/GCP/Azure/Cloudflare y necesitan auditoría, reproducibilidad y entornos staging idénticos a prod.',
    whenNotToUse:
      'Un único sitio estático o proyecto de prueba en Vercel/Railway donde la plataforma ya gestiona toda la infraestructura.',
    stepsLabel: 'Flujo seguro: init → plan → apply con estado remoto',
    practicalSteps: [
      'Guarda el archivo de estado (`terraform.tfstate`) en un backend remoto con bloqueo (S3/GCS), nunca en Git.',
      'Revisa siempre la salida de `terraform plan` (especialmente cambios `destroy/replace`) antes de ejecutar `apply`.',
      'Separa entornos en directorios o workspaces aislados para no tocar producción por accidente.',
    ],
    codeSnippet: `tofu init
tofu plan -out=tfplan
tofu apply tfplan

# main.tf (ejemplo declarativo)
resource "google_storage_bucket" "backups" {
  name     = "korabase-backups-prod"
  location = "US"
  uniform_bucket_level_access = true
}`,
    typicalPitfall:
      'Hacer cambios manuales en la consola web de la nube ("ClickOps") creando drift y haciendo que el próximo `apply` destruya algo crítico.',
    howToAvoid:
      'Aplica todos los cambios vía Pull Request + `plan` en CI y usa `prevent_destroy = true` en bases de datos.',
    keywords: ['terraform', 'opentofu', 'iac', 'infraestructura', 'cloud', 'devops'],
    relatedModules: [{ id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' }],
  },
  {
    id: 'ansible',
    name: 'Ansible',
    categoryId: 'containers-devops',
    subtitle: 'Automatización de servidores Linux vía SSH sin agentes',
    productionPurpose:
      'Configura múltiples servidores Linux de forma idempotente (paquetes, firewall, Docker, usuarios, parches) conectándose únicamente por SSH.',
    whenToUse:
      'Administrar varios VPS o servidores bare-metal asegurando que todos tengan exactamente la misma configuración y parches de seguridad.',
    whenNotToUse:
      'Entornos 100% serverless o contenedores inmutables donde cada cambio se despliega reconstruyendo una imagen Docker.',
    stepsLabel: 'Playbook idempotente para endurecer y preparar servidores',
    practicalSteps: [
      'Asegura que cada tarea sea idempotente: correr el playbook 2 veces seguidas debe dejar el mismo estado sin errores.',
      'Cifra variables sensibles (claves, contraseñas) con `ansible-vault`.',
      'Prueba cambios en modo simulación con `--check --diff` antes de aplicar en producción.',
    ],
    codeSnippet: `ansible-playbook -i inventario.ini setup.yml --check --diff

# setup.yml
- hosts: servidores_web
  become: true
  tasks:
    - name: Instalar Nginx y UFW
      apt: { name: [nginx, ufw], state: present, update_cache: true }`,
    typicalPitfall:
      'Usar el módulo `shell:` para todo perdiendo idempotencia y rompiendo servidores cuando se ejecuta una segunda vez.',
    howToAvoid:
      'Utiliza módulos declarativos oficiales (`apt`, `copy`, `template`, `systemd`, `user`) siempre que existan.',
    keywords: ['ansible', 'ssh', 'linux', 'playbooks', 'automatizacion', 'devops'],
    relatedModules: [{ id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' }],
  },
  {
    id: 'github-actions-gitlab-ci',
    name: 'GitHub Actions / GitLab CI',
    categoryId: 'containers-devops',
    subtitle: 'Pipelines CI/CD · lint → test → build → deploy',
    productionPurpose:
      'Ejecutan automáticamente pruebas, linters, compilación y despliegue cada vez que subes un commit o abres un Pull Request.',
    whenToUse:
      'En absolutamente todo proyecto real: elimina despliegues manuales por FTP y atrapa regresiones antes de llegar a los usuarios.',
    whenNotToUse:
      'No metas lógica compleja de 300 líneas en YAML; llama scripts versionados de tu repo para poder probarlos también en local.',
    stepsLabel: 'Workflow CI completo en GitHub Actions',
    practicalSteps: [
      'Ordena los pasos del más rápido al más lento: `lint` → `typecheck` → `test` → `build` → `deploy`.',
      'Usa `npm ci` (no `npm install`) para respetar el lockfile exacto y activa caché de dependencias.',
      'Restringe permisos del `GITHUB_TOKEN` al mínimo (`permissions: { contents: read }`).',
    ],
    codeSnippet: `# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  verificar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci && npm run lint && npm test && npm run build`,
    typicalPitfall:
      'Desplegar sin pasar pruebas o exponer secretos en Pull Requests enviados desde forks externos.',
    howToAvoid:
      'Requiere que el job `verificar` pase antes de `deploy` y usa Environments protegidos para claves de producción.',
    keywords: ['github actions', 'gitlab ci', 'ci/cd', 'pipelines', 'deploy', 'automatizacion'],
    relatedModules: [
      { id: 'etapa-5-qa-testing', label: '5.1 QA y Testing' },
      { id: 'etapa-5-proyecto-final', label: '5.6 Proyecto Final' },
    ],
  },

  // =========================================================================
  // 8. REDES, PROXIES, DOMINIOS Y DESPLIEGUE (8)
  // =========================================================================
  {
    id: 'nginx',
    name: 'Nginx',
    categoryId: 'networking-deploy',
    subtitle: 'Reverse proxy, servidor estático y balanceador de carga',
    productionPurpose:
      'Recibe el tráfico HTTP/HTTPS externo, sirve archivos estáticos con altísima eficiencia, comprime respuestas y reenvía `/api` a tus servidores internos.',
    whenToUse:
      'Servidores VPS Linux, despliegues de alto tráfico, balanceo de carga y control fino de cabeceras, caché y límites de subida.',
    whenNotToUse:
      'Si solo quieres HTTPS automático en 3 líneas sin gestionar Certbot ni renovaciones (Caddy te ahorra trabajo).',
    stepsLabel: 'Configuración de reverse proxy pasando IP real y WebSockets',
    practicalSteps: [
      'Pasa cabeceras `Host`, `X-Real-IP` y `X-Forwarded-Proto` para que tu backend conozca la IP y protocolo reales.',
      'Valida siempre la sintaxis con `nginx -t` antes de recargar con `systemctl reload nginx`.',
      'Configura `client_max_body_size` explícitamente si tu app recibe archivos grandes.',
    ],
    codeSnippet: `server {
  listen 80;
  server_name app.ejemplo.dev;

  location /api/ {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
# Verificar y recargar sin caída: sudo nginx -t && sudo systemctl reload nginx`,
    typicalPitfall:
      'Reiniciar Nginx con un error de sintaxis tirando el tráfico o perder el `/` final en `proxy_pass` alterando las rutas que llegan a la API.',
    howToAvoid:
      'Corre siempre `nginx -t`, usa `reload` (no `restart`) y prueba las rutas resultantes con `curl -i`.',
    keywords: ['nginx', 'reverse proxy', 'load balancer', 'estaticos', 'http', 'https'],
    relatedModules: [
      { id: 'etapa-4-redes', label: '4.2 Redes' },
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
    ],
  },
  {
    id: 'caddy',
    name: 'Caddy',
    categoryId: 'networking-deploy',
    subtitle: 'Reverse proxy moderno con HTTPS automático',
    productionPurpose:
      'Configura proxy inverso, compresión y certificados TLS (Let’s Encrypt) renovados automáticamente en un archivo `Caddyfile` de pocas líneas.',
    whenToUse:
      'Despliegues en VPS con Docker Compose o binarios donde quieres HTTPS perfecto en minutos sin lidiar con Certbot.',
    whenNotToUse:
      'Entornos corporativos que ya estandarizaron Nginx con módulos C personalizados o reglas complejas heredadas.',
    stepsLabel: 'Caddyfile de producción con HTTPS automático y compresión',
    practicalSteps: [
      'Apunta tu registro DNS A/AAAA hacia la IP pública del servidor y abre solo puertos 80 y 443.',
      'Declara el dominio y `reverse_proxy api:3000` en el `Caddyfile`: Caddy tramita y renueva el certificado solo.',
      'Persiste los volúmenes `/data` y `/config` en Docker para no regenerar certificados en cada reinicio.',
    ],
    codeSnippet: `# Caddyfile
miapp.ejemplo.dev {
  encode zstd gzip
  reverse_proxy api:3000
}

# Recargar configuración en vivo
caddy reload --config /etc/caddy/Caddyfile`,
    typicalPitfall:
      'No montar el volumen `/data` en Docker y agotar el límite semanal de emisión de certificados de Let’s Encrypt tras varios despliegues.',
    howToAvoid:
      'Guarda siempre `/data` en un volumen persistente de Docker Compose.',
    keywords: ['caddy', 'https', 'tls', 'lets encrypt', 'reverse proxy', 'caddyfile'],
    relatedModules: [
      { id: 'etapa-4-redes', label: '4.2 Redes' },
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
    ],
  },
  {
    id: 'traefik',
    name: 'Traefik',
    categoryId: 'networking-deploy',
    subtitle: 'Reverse proxy dinámico nativo para Docker y K8s',
    productionPurpose:
      'Detecta contenedores nuevos automáticamente mediante etiquetas (labels), asigna rutas por subdominio y gestiona HTTPS sin editar archivos al escalar.',
    whenToUse:
      'Servidores con múltiples contenedores/microservicios que se despliegan o escalan con frecuencia en Docker o Kubernetes.',
    whenNotToUse:
      'Un solo servidor con 1 o 2 apps fijas donde Caddy o Nginx son más sencillos de leer y depurar.',
    stepsLabel: 'Enrutar un contenedor automáticamente con Docker labels',
    practicalSteps: [
      'Activa `exposedByDefault: false` para que solo los contenedores marcados explícitamente con `traefik.enable=true` salgan a internet.',
      'Protege el dashboard de Traefik con autenticación y red privada (nunca `--api.insecure=true` en público).',
      'Usa una red Docker externa compartida (`proxy`) para conectar tus apps con Traefik.',
    ],
    codeSnippet: `# Fragmento dentro de compose.yaml de tu servicio
services:
  api:
    image: mi-api:1.0
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.api.rule=Host(\`api.ejemplo.dev\`)"
      - "traefik.http.routers.api.tls.certresolver=letsencrypt"`,
    typicalPitfall:
      'Exponer el dashboard de Traefik sin contraseña en el puerto 8080, revelando toda la topología interna de servicios.',
    howToAvoid:
      'Desactiva el modo inseguro en producción y restringe el dashboard por VPN (Tailscale) o BasicAuth sobre HTTPS.',
    keywords: ['traefik', 'docker', 'reverse proxy', 'labels', 'microservicios', 'tls'],
    relatedModules: [
      { id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' },
      { id: 'etapa-4-redes', label: '4.2 Redes' },
    ],
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    categoryId: 'networking-deploy',
    subtitle: 'DNS ultrarrápido, CDN/WAF, SSL y Pages/Workers',
    productionPurpose:
      'Acelera tu web cacheando contenido cerca de cada usuario, oculta la IP real de tu servidor, frena ataques DDoS/bots y aloja sitios estáticos/edge.',
    whenToUse:
      'Prácticamente en cualquier dominio público para gestionar DNS, proteger tu servidor contra picos maliciosos y acelerar activos estáticos.',
    whenNotToUse:
      'No uses Cloudflare Proxy (nube naranja) sobre puertos no HTTP como SSH/PostgreSQL (deja esos registros en "Solo DNS" o usa Tunnel).',
    stepsLabel: 'Configuración SSL segura y caché en borde',
    practicalSteps: [
      'Configura el modo SSL/TLS en **Full (Strict)** con certificado válido en tu origen (nunca en "Flexible").',
      'Agrega reglas WAF simples para limitar fuerza bruta en `/login` y bloquear rutas inexistentes de bots.',
      'Usa Cloudflare Tunnel (`cloudflared`) si quieres publicar un servicio interno sin abrir puertos entrantes en el router.',
    ],
    codeSnippet: `# Verificar propagación DNS y cabeceras de caché Cloudflare
dig +short app.ejemplo.dev A
curl -I https://app.ejemplo.dev | grep -iE "cf-cache-status|server"

# Desplegar un sitio estático en Cloudflare Pages
npx wrangler pages deploy dist --project-name mi-web`,
    typicalPitfall:
      'Dejar SSL en modo "Flexible", lo que genera bucles infinitos de redirección (`ERR_TOO_MANY_REDIRECTS`) y tráfico sin cifrar hacia tu servidor.',
    howToAvoid:
      'Usa siempre **Full (Strict)** con certificado Origin CA de Cloudflare o Let’s Encrypt en tu servidor.',
    keywords: ['cloudflare', 'dns', 'cdn', 'waf', 'ssl', 'ddos', 'pages', 'workers'],
    relatedModules: [
      { id: 'etapa-4-redes', label: '4.2 Redes' },
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
    ],
  },
  {
    id: 'tailscale-wireguard',
    name: 'Tailscale / WireGuard',
    categoryId: 'networking-deploy',
    subtitle: 'VPN Mesh cifrada · Acceso privado sin puertos abiertos',
    productionPurpose:
      'Crea una red privada punto a punto cifrada entre tu laptop y tus servidores para conectarte por SSH o a bases de datos sin exponer puertos a internet.',
    whenToUse:
      'Acceder de forma segura a paneles administrativos (Grafana, PgAdmin), servidores VPS, SSH y entornos de oficina/casa.',
    whenNotToUse:
      'Para tráfico público de clientes finales en tu web (eso sigue pasando por HTTPS público / Cloudflare).',
    stepsLabel: 'Unir un servidor a tu tailnet y cerrar SSH público',
    practicalSteps: [
      'Instala Tailscale en tu laptop y en tu servidor VPS, y autentícalos en la misma cuenta/organización.',
      'Configura el firewall (UFW) para aceptar SSH (22) y puertos internos únicamente desde la interfaz `tailscale0`.',
      'Usa ACLs de Tailscale para limitar qué desarrolladores pueden llegar a servidores de producción.',
    ],
    codeSnippet: `# Instalar y activar Tailscale en servidor Linux
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up --ssh

# Permitir SSH solo desde la red privada Tailscale
sudo ufw allow in on tailscale0 to any port 22`,
    typicalPitfall:
      'Dejar abiertos los puertos 5432 (PostgreSQL) o 6379 (Redis) a `0.0.0.0/0` solo para poder conectarte desde tu laptop.',
    howToAvoid:
      'Cierra todos los puertos internos en el firewall público y conéctate exclusivamente a través de Tailscale/WireGuard.',
    keywords: ['tailscale', 'wireguard', 'vpn', 'mesh', 'redes', 'seguridad', 'ssh'],
    relatedModules: [
      { id: 'etapa-4-redes', label: '4.2 Redes' },
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
    ],
  },
  {
    id: 'ssh-systemd',
    name: 'SSH y systemd en Linux',
    categoryId: 'networking-deploy',
    subtitle: 'Acceso remoto con llaves y servicios persistentes',
    productionPurpose:
      'SSH permite administrar servidores Linux de forma cifrada con llaves públicas; `systemd` mantiene tu app viva y la reinicia automáticamente si falla o el servidor reinicia.',
    whenToUse:
      'En cualquier VPS Linux (Ubuntu/Debian) donde ejecutas binarios (Go, Node, Python) o scripts sin depender solo de sesiones de terminal.',
    whenNotToUse:
      'Nunca corras un servidor de producción dejando una terminal abierta (`node server.js` a mano): se cerrará al desconectarte.',
    stepsLabel: 'Llave Ed25519 y archivo de servicio systemd robusto',
    practicalSteps: [
      'Genera una llave moderna Ed25519, cópiala al servidor y desactiva el login por contraseña en `/etc/ssh/sshd_config`.',
      'Crea un archivo `/etc/systemd/system/mi-api.service` corriendo con usuario no-root y `Restart=always`.',
      'Consulta los logs del servicio en tiempo real con `journalctl -u mi-api -f`.',
    ],
    codeSnippet: `# Crear llave SSH segura
ssh-keygen -t ed25519 -C "tu@correo.dev"
ssh-copy-id usuario@203.0.113.42

# /etc/systemd/system/mi-api.service
[Service]
User=appuser
WorkingDirectory=/srv/mi-api
ExecStart=/usr/bin/node /srv/mi-api/dist/server.js
Restart=always
RestartSec=3

# Activar: sudo systemctl enable --now mi-api`,
    typicalPitfall:
      'Cerrar el acceso SSH por contraseña antes de comprobar en una segunda terminal que tu llave SSH funciona, quedándote fuera del servidor.',
    howToAvoid:
      'Prueba siempre la nueva sesión SSH en otra ventana antes de cerrar tu sesión actual.',
    keywords: ['ssh', 'systemd', 'linux', 'ed25519', 'journalctl', 'vps', 'servidor'],
    relatedModules: [{ id: 'etapa-4-sistemas-docker', label: '4.3 SO y Docker' }],
  },
  {
    id: 'paas-vs-vps',
    name: 'Vercel / Netlify / Railway / Render / Fly.io',
    categoryId: 'networking-deploy',
    subtitle: 'Despliegue PaaS moderno vs VPS tradicional',
    productionPurpose:
      'Permiten desplegar apps en minutos conectando tu repositorio Git con HTTPS, previews por Pull Request y bases de datos gestionadas sin administrar Linux.',
    whenToUse:
      'Vercel/Netlify para frontends y Next.js; Railway/Render/Fly.io para APIs, Docker y BD cuando prefieres enfocarte 100% en producto.',
    whenNotToUse:
      'Cuando tu tráfico o almacenamiento crece mucho y el costo por uso de un PaaS supera ampliamente a un VPS o nube optimizada.',
    stepsLabel: 'Criterio práctico de decisión: PaaS vs VPS',
    practicalSteps: [
      'Elige PaaS para validar rápido, obtener deploy previews automáticos y cero mantenimiento de sistema operativo.',
      'Elige VPS (Hetzner, DigitalOcean, Lightsail) + Docker + Caddy cuando quieras costos fijos predecibles y control total.',
      'Mantén tu app empaquetada en un `Dockerfile` estándar para poder moverte entre proveedores sin quedar atrapado.',
    ],
    codeSnippet: `# Regla de portabilidad: si corre con Docker, puedes moverlo en 10 min
# PaaS:   git push -> build automático -> HTTPS + Preview URL
# VPS:    VPS Linux + Docker Compose + Caddy + backups diarios a S3

# Verificar salud tras desplegar en cualquier proveedor
curl -fsS https://tu-app.ejemplo.dev/api/salud`,
    typicalPitfall:
      'Guardar archivos subidos por usuarios en el disco local efímero de Render/Railway/Vercel y perderlos en el siguiente despliegue.',
    howToAvoid:
      'Guarda siempre archivos subidos en Object Storage (S3, Cloudflare R2, GCS) y el estado en una base de datos persistente.',
    keywords: ['vercel', 'netlify', 'railway', 'render', 'flyio', 'paas', 'vps', 'deploy'],
    relatedModules: [
      { id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' },
      { id: 'etapa-5-proyecto-final', label: '5.6 Proyecto Final' },
    ],
  },
  {
    id: 'aws-gcp-azure-mapa',
    name: 'AWS / Google Cloud / Azure (mapa clave)',
    categoryId: 'networking-deploy',
    subtitle: 'Equivalencias esenciales de nube pública',
    productionPurpose:
      'Traduce los 4 pilares universales de la nube (cómputo, almacenamiento de objetos, base de datos gestionada e IAM) entre los tres grandes proveedores.',
    whenToUse:
      'Al diseñar arquitectura, leer ofertas laborales o migrar proyectos entre AWS, Google Cloud y Microsoft Azure sin perderte en nombres comerciales.',
    whenNotToUse:
      'No memorices 200 servicios de golpe; domina primero estos 5 bloques base que cubren el 85% de los sistemas reales.',
    stepsLabel: 'Tabla mental rápida de equivalencias (AWS · GCP · Azure)',
    practicalSteps: [
      'Activa siempre una alerta de presupuesto (Billing Alert) el primer día que abras una cuenta en la nube.',
      'Aplica principio de mínimo privilegio en IAM y activa MFA en la cuenta raíz.',
      'Prefiere contenedores gestionados (Cloud Run / ECS Fargate / Container Apps) antes que administrar VMs o K8s a mano.',
    ],
    codeSnippet: `Servicio           | AWS             | Google Cloud      | Azure
-------------------+-----------------+-------------------+--------------------
VM / Servidor      | EC2             | Compute Engine    | Virtual Machines
Contenedor sin ops | ECS / AppRunner | Cloud Run         | Container Apps
Object Storage     | S3              | Cloud Storage     | Blob Storage
Base SQL gestionada| RDS / Aurora    | Cloud SQL         | Azure SQL / Flex
Permisos           | IAM             | Cloud IAM         | Entra ID / RBAC`,
    typicalPitfall:
      'Usar las credenciales de la cuenta root en el código o olvidar apagar una base de datos de prueba que genera una factura inesperada.',
    howToAvoid:
      'Crea usuarios/roles IAM acotados por proyecto, define alertas de gasto y etiqueta cada recurso con `env=dev/prod`.',
    keywords: ['aws', 'gcp', 'google cloud', 'azure', 's3', 'rds', 'iam', 'cloud run'],
    relatedModules: [{ id: 'etapa-4-cloud-seguridad', label: '4.4 Cloud y Seguridad' }],
  },
];
