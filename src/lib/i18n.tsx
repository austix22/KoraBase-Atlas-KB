import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type AppLocale = 'en' | 'es' | 'pt' | 'fr' | 'ja';

export const LOCALE_STORAGE_KEY = 'korabase_lang';

export const LOCALE_OPTIONS: Array<{
  code: AppLocale;
  short: string;
  nativeLabel: string;
}> = [
  { code: 'en', short: 'EN', nativeLabel: 'English' },
  { code: 'es', short: 'ES', nativeLabel: 'Español' },
  { code: 'pt', short: 'PT', nativeLabel: 'Português' },
  { code: 'fr', short: 'FR', nativeLabel: 'Français' },
  { code: 'ja', short: 'JA', nativeLabel: '日本語' },
];

const SUPPORTED_LOCALES: AppLocale[] = ['en', 'es', 'pt', 'fr', 'ja'];

export function detectInitialLocale(): AppLocale {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY) as AppLocale | null;
    if (saved && SUPPORTED_LOCALES.includes(saved)) {
      return saved;
    }
    const navLangs =
      navigator.languages && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language || 'en'];
    for (const raw of navLangs) {
      const code = String(raw || '').toLowerCase().slice(0, 2) as AppLocale;
      if (SUPPORTED_LOCALES.includes(code)) {
        return code;
      }
    }
  } catch {
    // Fallback to English primary default
  }
  return 'en';
}

export interface UiDictionary {
  metaTitle: string;
  brandTagline: string;
  navHome: string;
  navHomeSub: string;
  navRoute: string;
  navRouteSub: string;
  navSimulators: string;
  navSimulatorsSub: string;
  navPractice: string;
  navPracticeSub: string;
  navAtlas: string;
  navAtlasSub: string;
  navPortfolio: string;
  searchPlaceholder: string;
  floatingPanel: string;
  floatingPanelShort: string;
  freeMode: string;
  enableDb: string;
  lessonsLabel: string;
  languageLabel: string;
  // Home
  homeEyebrow: string;
  homeTitle: string;
  homeDesc: string;
  homeFlowTitle: string;
  homeStartStage1: string;
  homeStats: string;
  homeDemoTitle: string;
  homeDemoDesc: string;
  homeAutoOn: string;
  homeAutoOff: string;
  homeOpenLesson: string;
  homeWorkspaceTitle: string;
  homeWorkspaceDesc: string;
  homeOpenFloating: string;
  homeResetOrder: string;
  homeStage1Tag: string;
  homeViewAllStages: string;
  homeLabsTitle: string;
  homeLabsDesc: string;
  homeOpenLabs: string;
  homeAtlasTitle: string;
  homeAtlasDesc: string;
  homeOpenAtlas: string;
  homeVideosCta: string;
  // Route
  routeTitle: string;
  routeDesc: string;
  routeGuided: string;
  routeExplore: string;
  routeStageOf: string;
  routeModulesAvailable: string;
  routeOpenReadings: string;
  // Practice
  practiceTitle: string;
  practiceDesc: string;
  practiceTabChallenges: string;
  practiceTabLabs: string;
  practiceTabSrs: string;
  practiceAllStages: string;
  practiceLabsBanner: string;
  practiceLabsTried: string;
  practiceOpenChallenge: string;
  // Atlas
  atlasTitle: string;
  atlasDesc: string;
  atlasTabEncyclopedia: string;
  atlasTabCommands: string;
  atlasTabSetup: string;
  atlasTabTech: string;
  atlasTabTemplates: string;
  atlasTabVideos: string;
  // Lesson
  lessonBackToRoute: string;
  lessonStep1: string;
  lessonStep2: string;
  lessonStep3: string;
  lessonStep4: string;
  lessonComplete: string;
  lessonCompletedFree: string;
  lessonCompletedDb: string;
  // Videos
  videosSectionTitle: string;
  videosSectionDesc: string;
  videosFilterAll: string;
  videosFilterEs: string;
  videosFilterEn: string;
  videosWatchBtn: string;
  videosSearchPlaceholder: string;
  videosExtraBadge: string;
  videosOpenModule: string;
  // Stage Titles
  stageTitles: Record<number, string>;
  // Module Titles (optional native translation for key modules)
  moduleTitles: Record<string, string>;
}

const DICTIONARIES: Record<AppLocale, UiDictionary> = {
  en: {
    metaTitle: 'KoraBase Atlas — Software Engineering from Zero to Production',
    brandTagline: 'Step-by-step engineering',
    navHome: 'Home',
    navHomeSub: 'Overview, diagnostic & demo',
    navRoute: 'Path',
    navRouteSub: 'Stages & guided modules',
    navSimulators: 'Simulators',
    navSimulatorsSub: '11 offline interactive labs',
    navPractice: 'Practice',
    navPracticeSub: 'Challenges & SRS cards',
    navAtlas: 'Atlas',
    navAtlasSub: 'Encyclopedia, templates & guides',
    navPortfolio: 'My Portfolio',
    searchPlaceholder: 'Search lessons, simulators, templates, or commands...',
    floatingPanel: 'Floating panel',
    floatingPanelShort: 'Movable panel',
    freeMode: 'Free mode',
    enableDb: 'Enable .db file',
    lessonsLabel: 'lessons',
    languageLabel: 'Language',
    homeEyebrow: 'Free · Offline-first · 6 stages from 0 to production & teamwork',
    homeTitle: 'Learn software engineering by thinking in logic first',
    homeDesc:
      'From clear pseudocode to Python, JavaScript, SQL, infrastructure, and real teamwork. Zero accounts, zero cloud lock-in, and at your own pace.',
    homeFlowTitle: 'Live thought flow',
    homeStartStage1: 'Start Stage 1',
    homeStats: '25 core modules · 4 steps per lesson · Zero servers',
    homeDemoTitle: 'Live demo: from your logic to real code',
    homeDemoDesc: 'Change values or keep auto-demo on to watch each line react.',
    homeAutoOn: 'Auto-demo on',
    homeAutoOff: 'Enable auto-demo',
    homeOpenLesson: 'Open full lesson →',
    homeWorkspaceTitle: 'Your customizable study space',
    homeWorkspaceDesc: 'Drag panels by their handle (or use the arrows) to arrange them your way.',
    homeOpenFloating: 'Open floating panel',
    homeResetOrder: 'Reset order',
    homeStage1Tag: 'Stage 1 · Starting point',
    homeViewAllStages: 'View all 6 stages →',
    homeLabsTitle: 'Interactive laboratories',
    homeLabsDesc:
      'Real-Time Simulation Center with 9 labs: Flows, RAM, Memory X-Ray, Web + Flexbox/Grid, Terminal & Git, animated SQL, connected APIs, Docker, and Workplace Scenarios.',
    homeOpenLabs: 'Open labs',
    homeAtlasTitle: 'Atlas reference, commands & video library',
    homeAtlasDesc:
      'Jargon-free encyclopedia, copyable commands, local setup, 103 production tech guides, and extra ES/EN videos per topic.',
    homeOpenAtlas: 'Explore Atlas',
    homeVideosCta: 'Videos (ES / EN)',
    routeTitle: 'Learning path',
    routeDesc:
      'Six progressive stages from your first conditional logic to deploying production systems and collaborating effectively in real software teams.',
    routeGuided: 'Guided path',
    routeExplore: 'Explore all',
    routeStageOf: 'Stage',
    routeModulesAvailable: 'modules available',
    routeOpenReadings: 'Recommended open readings · Stage',
    practiceTitle: 'Practice',
    practiceDesc:
      'Consolidate what you study with 3-level gradual challenges across 25 modules and spaced repetition (SRS) cards.',
    practiceTabChallenges: 'Challenges',
    practiceTabLabs: 'Labs (9)',
    practiceTabSrs: 'SRS',
    practiceAllStages: 'All stages (25)',
    practiceLabsBanner: 'Real-Time Simulation Center · 100% in your browser',
    practiceLabsTried: 'labs tried',
    practiceOpenChallenge: 'Open challenge',
    atlasTitle: 'Reference Atlas',
    atlasDesc:
      'Browse everyday analogies, copyable daily commands, local PC setup, 103 production tech guides, and extra ES/EN video lessons.',
    atlasTabEncyclopedia: 'Encyclopedia',
    atlasTabCommands: 'Commands',
    atlasTabSetup: 'PC Setup',
    atlasTabTech: 'Languages & Tech',
    atlasTabTemplates: 'Work Templates',
    atlasTabVideos: 'Videos (ES / EN)',
    lessonBackToRoute: 'Back to Path',
    lessonStep1: '1. Idea',
    lessonStep2: '2. Logic',
    lessonStep3: '3. Code',
    lessonStep4: '4. Challenge',
    lessonComplete: 'Mark lesson completed',
    lessonCompletedFree: 'Lesson completed (Saved locally)',
    lessonCompletedDb: 'Saved to korabase-progreso.db',
    videosSectionTitle: 'Extra Video Resources (Spanish & English)',
    videosSectionDesc:
      'Curated free videos in Spanish and English for every topic so you can reinforce what you just practiced.',
    videosFilterAll: 'All (ES + EN)',
    videosFilterEs: 'Español (ES)',
    videosFilterEn: 'English (EN)',
    videosWatchBtn: 'Watch on YouTube',
    videosSearchPlaceholder: 'Search video topic or channel (e.g. CS50, SQL, Docker, MoureDev)...',
    videosExtraBadge: 'Extra videos · ES & EN',
    videosOpenModule: 'Go to module',
    stageTitles: {
      1: 'Foundations of Computational Thinking',
      2: 'Deep Dive into Code & Data',
      3: 'Systems Design & Web Development',
      4: 'Data, Networks, Infrastructure & Security',
      5: 'Quality, Management & Product Delivery',
      6: 'Team Engineering, Human Relations & Work Life',
    },
    moduleTitles: {
      'etapa-1-logica-pseudocodigo': 'Logic & Pseudocode',
      'etapa-1-fundamentos-programacion': 'Programming Fundamentals',
      'etapa-1-bases-datos-sql': 'Database Basics (SQL)',
      'etapa-2-lenguajes-poo': 'Languages & OOP',
      'etapa-2-bases-datos-nosql': 'NoSQL Databases',
      'etapa-2-dba': 'Database Administration (DBA)',
      'etapa-2-git-terminal': 'Git & Terminal',
      'etapa-3-estructuras-datos': 'Data Structures & Algorithms',
      'etapa-3-analisis-diseno': 'Software Analysis & Design',
      'etapa-3-frontend': 'Frontend Development',
      'etapa-3-backend-apis': 'Backend & REST APIs',
      'etapa-4-ciencia-datos': 'Data Science & Analytics',
      'etapa-4-redes': 'Computer Networks',
      'etapa-4-sistemas-docker': 'OS, Servers & Docker',
      'etapa-4-cloud-seguridad': 'Cloud & App Security',
      'etapa-5-qa-testing': 'QA & Automated Testing',
      'etapa-5-gestion-proyectos': 'Agile Project Management',
      'etapa-5-bi': 'Business Intelligence (BI)',
      'etapa-5-comunicacion': 'Technical Communication',
      'etapa-5-gestion-innovacion': 'Product & Innovation',
      'etapa-5-proyecto-final': 'Capstone Production Project',
      'etapa-6-comunicacion-feedback': 'Technical Communication & Ego-Free Feedback',
      'etapa-6-relaciones-equipo': 'Human Relations & Teamwork',
      'etapa-6-autogestion-bienestar': 'Self-Management, Unblocking & Sustainable Habits',
      'etapa-6-etica-empleabilidad': 'Ethics, Business Context & Real Employability',
    },
  },
  es: {
    metaTitle: 'KoraBase Atlas — Ingeniería de Software de Cero a Producción',
    brandTagline: 'Ingeniería paso a paso',
    navHome: 'Inicio',
    navHomeSub: 'Resumen, diagnóstico y demo',
    navRoute: 'Ruta',
    navRouteSub: 'Etapas y módulos guiados',
    navSimulators: 'Simuladores',
    navSimulatorsSub: '11 simuladores offline',
    navPractice: 'Practicar',
    navPracticeSub: 'Retos graduales y SRS',
    navAtlas: 'Atlas',
    navAtlasSub: 'Enciclopedia, plantillas y guías',
    navPortfolio: 'Mi Portafolio',
    searchPlaceholder: 'Buscar lecciones, simuladores, plantillas o comandos...',
    floatingPanel: 'Panel flotante',
    floatingPanelShort: 'Panel movible',
    freeMode: 'Modo libre',
    enableDb: 'Activar archivo .db',
    lessonsLabel: 'lecciones',
    languageLabel: 'Idioma',
    homeEyebrow: 'Gratuita · Offline-first · 6 etapas de 0 a producción y trabajo en equipo',
    homeTitle: 'Aprende ingeniería de software pensando primero en la lógica',
    homeDesc:
      'De pseudocódigo en español a Python, JavaScript, SQL, infraestructura, producto real y trabajo en equipo. Sin cuentas, sin nube obligatoria y a tu ritmo.',
    homeFlowTitle: 'Flujo vivo de pensamiento',
    homeStartStage1: 'Empezar Etapa 1',
    homeStats: '25 módulos troncales · 4 pasos por lección · Cero servidores',
    homeDemoTitle: 'Demo en vivo: de tu lógica a código real',
    homeDemoDesc: 'Cambia los datos o deja el modo vivo encendido para ver cómo responde cada línea.',
    homeAutoOn: 'Auto-demo activo',
    homeAutoOff: 'Activar auto-demo',
    homeOpenLesson: 'Abrir lección completa →',
    homeWorkspaceTitle: 'Tu espacio de estudio personalizable',
    homeWorkspaceDesc: 'Arrastra los paneles desde su manija lateral (o usa las flechas) para ordenarlos como prefieras.',
    homeOpenFloating: 'Abrir panel flotante',
    homeResetOrder: 'Restablecer orden',
    homeStage1Tag: 'Etapa 1 · Punto de partida',
    homeViewAllStages: 'Ver las 6 etapas →',
    homeLabsTitle: 'Laboratorios interactivos',
    homeLabsDesc:
      'Centro de Simulación en Tiempo Real con 9 laboratorios: Flujos, RAM, Rayos X de Memoria, Web + Flexbox/Grid, Terminal y Git, SQL animado, APIs conectadas, Docker y Escenarios Laborales.',
    homeOpenLabs: 'Abrir simuladores',
    homeAtlasTitle: 'Atlas, comandos y biblioteca de videos',
    homeAtlasDesc:
      'Enciclopedia con analogías, comandos copiables, setup local, 103 guías prácticas de producción y videos extra en español e inglés.',
    homeOpenAtlas: 'Consultar el Atlas',
    homeVideosCta: 'Videos (ES / EN)',
    routeTitle: 'Ruta de aprendizaje',
    routeDesc:
      'Seis etapas progresivas desde tu primera condición en español hasta desplegar sistemas en producción y colaborar con criterio en equipos reales.',
    routeGuided: 'Camino guiado',
    routeExplore: 'Explorar todo',
    routeStageOf: 'Etapa',
    routeModulesAvailable: 'módulos disponibles',
    routeOpenReadings: 'Lecturas abiertas recomendadas · Etapa',
    practiceTitle: 'Practicar',
    practiceDesc:
      'Afianza cada concepto con retos graduales de 3 niveles en los 25 módulos y tarjetas de repaso espaciado (SRS).',
    practiceTabChallenges: 'Retos',
    practiceTabLabs: 'Labs (9)',
    practiceTabSrs: 'SRS',
    practiceAllStages: 'Todas las etapas (25)',
    practiceLabsBanner: 'Centro de Simulación en Tiempo Real · 100% en tu navegador',
    practiceLabsTried: 'laboratorios probados',
    practiceOpenChallenge: 'Abrir reto',
    atlasTitle: 'Atlas de referencia',
    atlasDesc:
      'Consulta conceptos con analogías, comandos copiables, setup local, 103 guías de producción y videos extra en español e inglés por cada tema.',
    atlasTabEncyclopedia: 'Enciclopedia',
    atlasTabCommands: 'Comandos',
    atlasTabSetup: 'Setup PC',
    atlasTabTech: 'Lenguajes y Tecnologías',
    atlasTabTemplates: 'Plantillas de Trabajo',
    atlasTabVideos: 'Videos (ES / EN)',
    lessonBackToRoute: 'Volver a la Ruta',
    lessonStep1: '1. Idea',
    lessonStep2: '2. Lógica',
    lessonStep3: '3. Código',
    lessonStep4: '4. Reto',
    lessonComplete: 'Marcar lección como completada',
    lessonCompletedFree: 'Lección completada (Guardada localmente)',
    lessonCompletedDb: 'Guardada en korabase-progreso.db',
    videosSectionTitle: 'Recursos extra en video (Español e Inglés)',
    videosSectionDesc:
      'Videos gratuitos seleccionados en español y en inglés para cada tema y sección, listos para reforzar lo aprendido.',
    videosFilterAll: 'Todos (ES + EN)',
    videosFilterEs: 'Español (ES)',
    videosFilterEn: 'English (EN)',
    videosWatchBtn: 'Ver en YouTube',
    videosSearchPlaceholder: 'Buscar tema o canal (ej. CS50, SQL, Docker, MoureDev)...',
    videosExtraBadge: 'Videos extra · ES y EN',
    videosOpenModule: 'Ir al módulo',
    stageTitles: {
      1: 'Fundamentos del Pensamiento Computacional',
      2: 'Profundización en Código y Datos',
      3: 'Diseño de Sistemas y Desarrollo Web',
      4: 'Datos, Redes, Infraestructura y Seguridad',
      5: 'Calidad, Gestión y Entrega de Producto',
      6: 'Ingeniería en Equipo, Relaciones Humanas y Vida Laboral',
    },
    moduleTitles: {},
  },
  pt: {
    metaTitle: 'KoraBase Atlas — Engenharia de Software do Zero à Produção',
    brandTagline: 'Engenharia passo a passo',
    navHome: 'Início',
    navHomeSub: 'Resumo, diagnóstico e demo',
    navRoute: 'Trilha',
    navRouteSub: 'Etapas e módulos guiados',
    navSimulators: 'Simuladores',
    navSimulatorsSub: '11 laboratórios offline',
    navPractice: 'Praticar',
    navPracticeSub: 'Desafios graduais e SRS',
    navAtlas: 'Atlas',
    navAtlasSub: 'Enciclopédia, modelos e guias',
    navPortfolio: 'Meu Portfólio',
    searchPlaceholder: 'Buscar aulas, simuladores, modelos ou comandos...',
    floatingPanel: 'Painel flutuante',
    floatingPanelShort: 'Painel móvel',
    freeMode: 'Modo livre',
    enableDb: 'Ativar arquivo .db',
    lessonsLabel: 'aulas',
    languageLabel: 'Idioma',
    homeEyebrow: 'Gratuito · Offline-first · 5 etapas do 0 à produção',
    homeTitle: 'Aprenda engenharia de software pensando primeiro na lógica',
    homeDesc:
      'Do pseudocódigo claro a Python, JavaScript, SQL, infraestrutura e produto real. Sem contas, sem nuvem obrigatória e no seu ritmo.',
    homeFlowTitle: 'Fluxo vivo de pensamento',
    homeStartStage1: 'Começar Etapa 1',
    homeStats: '21 módulos centrais · 4 passos por aula · Zero servidores',
    homeDemoTitle: 'Demo ao vivo: da sua lógica ao código real',
    homeDemoDesc: 'Altere os valores ou deixe o modo automático ligado para ver cada linha reagir.',
    homeAutoOn: 'Auto-demo ativo',
    homeAutoOff: 'Ativar auto-demo',
    homeOpenLesson: 'Abrir aula completa →',
    homeWorkspaceTitle: 'Seu espaço de estudo personalizável',
    homeWorkspaceDesc: 'Arraste os painéis pela alça lateral (ou use as setas) para organizá-los.',
    homeOpenFloating: 'Abrir painel flutuante',
    homeResetOrder: 'Restaurar ordem',
    homeStage1Tag: 'Etapa 1 · Ponto de partida',
    homeViewAllStages: 'Ver as 5 etapas →',
    homeLabsTitle: 'Laboratórios interativos',
    homeLabsDesc:
      'Centro de Simulação em Tempo Real com 9 laboratórios: Fluxos, RAM, Raio-X de Memória, Web + Flexbox/Grid, Terminal e Git, SQL animado, APIs, Docker e Cenários de Trabalho.',
    homeOpenLabs: 'Abrir laboratórios',
    homeAtlasTitle: 'Atlas de referência, comandos e vídeos',
    homeAtlasDesc:
      'Enciclopédia sem jargão, comandos copiáveis, setup local, 103 guias de produção e vídeos extras em espanhol e inglês.',
    homeOpenAtlas: 'Explorar Atlas',
    homeVideosCta: 'Vídeos (ES / EN)',
    routeTitle: 'Trilha de aprendizagem',
    routeDesc:
      'Cinco etapas progressivas desde sua primeira condição até publicar um sistema completo em produção.',
    routeGuided: 'Caminho guiado',
    routeExplore: 'Explorar tudo',
    routeStageOf: 'Etapa',
    routeModulesAvailable: 'módulos disponíveis',
    routeOpenReadings: 'Leituras abertas recomendadas · Etapa',
    practiceTitle: 'Praticar',
    practiceDesc:
      'Consolide conceitos com desafios graduais em 21 módulos e cartões de repetição espaçada (SRS).',
    practiceTabChallenges: 'Desafios',
    practiceTabLabs: 'Labs (9)',
    practiceTabSrs: 'SRS',
    practiceAllStages: 'Todas as etapas (21)',
    practiceLabsBanner: 'Centro de Simulação em Tempo Real · 100% no navegador',
    practiceLabsTried: 'laboratórios testados',
    practiceOpenChallenge: 'Abrir desafio',
    atlasTitle: 'Atlas de referência',
    atlasDesc:
      'Consulte analogias do dia a dia, comandos copiáveis, setup do PC, 103 guias de produção e vídeos extras em espanhol e inglês.',
    atlasTabEncyclopedia: 'Enciclopédia',
    atlasTabCommands: 'Comandos',
    atlasTabSetup: 'Setup PC',
    atlasTabTech: 'Linguagens e Tech',
    atlasTabTemplates: 'Modelos de Trabalho',
    atlasTabVideos: 'Vídeos (ES / EN)',
    lessonBackToRoute: 'Voltar à Trilha',
    lessonStep1: '1. Ideia',
    lessonStep2: '2. Lógica',
    lessonStep3: '3. Código',
    lessonStep4: '4. Desafio',
    lessonComplete: 'Marcar aula como concluída',
    lessonCompletedFree: 'Aula concluída (Modo livre)',
    lessonCompletedDb: 'Salvo em korabase-progreso.db',
    videosSectionTitle: 'Recursos extras em vídeo (Espanhol e Inglês)',
    videosSectionDesc:
      'Vídeos gratuitos selecionados em espanhol e inglês para cada tema e seção.',
    videosFilterAll: 'Todos (ES + EN)',
    videosFilterEs: 'Español (ES)',
    videosFilterEn: 'English (EN)',
    videosWatchBtn: 'Assistir no YouTube',
    videosSearchPlaceholder: 'Buscar tema ou canal (ex. CS50, SQL, Docker, MoureDev)...',
    videosExtraBadge: 'Vídeos extras · ES e EN',
    videosOpenModule: 'Ir ao módulo',
    stageTitles: {
      1: 'Fundamentos do Pensamento Computacional',
      2: 'Aprofundamento em Código e Dados',
      3: 'Design de Sistemas e Desenvolvimento Web',
      4: 'Dados, Redes, Infraestrutura e Segurança',
      5: 'Qualidade, Gestão e Entrega de Produto',
      6: 'Engenharia em Equipe, Relações Humanas e Vida Profissional',
    },
    moduleTitles: {
      'etapa-1-logica-pseudocodigo': 'Lógica e Pseudocódigo',
      'etapa-1-fundamentos-programacion': 'Fundamentos de Programação',
      'etapa-1-bases-datos-sql': 'Bancos de Dados (SQL básico)',
      'etapa-2-lenguajes-poo': 'Linguagens e POO',
      'etapa-2-bases-datos-nosql': 'Bancos de Dados NoSQL',
      'etapa-2-dba': 'Administração de BD (DBA)',
      'etapa-2-git-terminal': 'Git e Terminal',
      'etapa-3-estructuras-datos': 'Estruturas de Dados e Algoritmos',
      'etapa-3-analisis-diseno': 'Análise e Design de Sistemas',
      'etapa-3-frontend': 'Desenvolvimento Frontend',
      'etapa-3-backend-apis': 'Backend e APIs REST',
      'etapa-4-ciencia-datos': 'Ciência de Dados',
      'etapa-4-redes': 'Redes de Computadores',
      'etapa-4-sistemas-docker': 'SO, Servidores e Docker',
      'etapa-4-cloud-seguridad': 'Nuvem e Segurança',
      'etapa-5-qa-testing': 'QA e Testes Automatizados',
      'etapa-5-gestion-proyectos': 'Gestão de Projetos Ágeis',
      'etapa-5-bi': 'Business Intelligence (BI)',
      'etapa-5-comunicacion': 'Comunicação Técnica',
      'etapa-5-gestion-innovacion': 'Produto e Inovação',
      'etapa-5-proyecto-final': 'Projeto Final em Produção',
      'etapa-6-comunicacion-feedback': 'Comunicação Técnica e Feedback sem Ego',
      'etapa-6-relaciones-equipo': 'Relações Humanas e Trabalho em Equipe',
      'etapa-6-autogestion-bienestar': 'Autogestão, Bloqueios e Hábitos Saudáveis',
      'etapa-6-etica-empleabilidad': 'Ética, Negócio e Empregabilidade Real',
    },
  },
  fr: {
    metaTitle: 'KoraBase Atlas — Génie Logiciel de Zéro à la Production',
    brandTagline: 'Ingénierie pas à pas',
    navHome: 'Accueil',
    navHomeSub: 'Aperçu, diagnostic et démo',
    navRoute: 'Parcours',
    navRouteSub: 'Étapes et modules guidés',
    navSimulators: 'Simulateurs',
    navSimulatorsSub: '11 laboratoires hors-ligne',
    navPractice: 'Pratiquer',
    navPracticeSub: 'Défis graduels et SRS',
    navAtlas: 'Atlas',
    navAtlasSub: 'Encyclopédie, modèles et guides',
    navPortfolio: 'Mon Portfolio',
    searchPlaceholder: 'Rechercher leçons, simulateurs, modèles ou commandes...',
    floatingPanel: 'Panneau flottant',
    floatingPanelShort: 'Panneau mobile',
    freeMode: 'Mode libre',
    enableDb: 'Activer fichier .db',
    lessonsLabel: 'leçons',
    languageLabel: 'Langue',
    homeEyebrow: 'Gratuit · Hors-ligne · 5 étapes de 0 à la production',
    homeTitle: "Apprenez l'ingénierie logicielle par la logique d'abord",
    homeDesc:
      'Du pseudocode clair à Python, JavaScript, SQL, infrastructure et produit réel. Sans compte, sans cloud imposé et à votre rythme.',
    homeFlowTitle: 'Flux de pensée en direct',
    homeStartStage1: 'Commencer Étape 1',
    homeStats: '21 modules clés · 4 étapes par leçon · Zéro serveur',
    homeDemoTitle: 'Démo en direct : de la logique au vrai code',
    homeDemoDesc: 'Modifiez les valeurs ou laissez la démo auto observer chaque ligne.',
    homeAutoOn: 'Auto-démo actif',
    homeAutoOff: 'Activer auto-démo',
    homeOpenLesson: 'Ouvrir la leçon →',
    homeWorkspaceTitle: 'Votre espace d’étude personnalisable',
    homeWorkspaceDesc: 'Glissez les panneaux par leur poignée (ou utilisez les flèches) pour les réorganiser.',
    homeOpenFloating: 'Ouvrir panneau flottant',
    homeResetOrder: 'Réinitialiser',
    homeStage1Tag: 'Étape 1 · Point de départ',
    homeViewAllStages: 'Voir les 5 étapes →',
    homeLabsTitle: 'Laboratoires interactifs',
    homeLabsDesc:
      'Centre de Simulation en Temps Réel avec 9 labs : Flux, RAM, Rayons X Mémoire, Web + Flexbox/Grid, Terminal & Git, SQL animé, APIs, Docker et Scénarios en Équipe.',
    homeOpenLabs: 'Ouvrir les labs',
    homeAtlasTitle: 'Atlas, commandes et vidéothèque',
    homeAtlasDesc:
      'Encyclopédie claire, commandes copiables, installation PC, 103 guides de production et vidéos bonus en espagnol et anglais.',
    homeOpenAtlas: "Explorer l'Atlas",
    homeVideosCta: 'Vidéos (ES / EN)',
    routeTitle: "Parcours d'apprentissage",
    routeDesc:
      "Cinq étapes progressives de votre première condition jusqu'au déploiement complet en production.",
    routeGuided: 'Parcours guidé',
    routeExplore: 'Tout explorer',
    routeStageOf: 'Étape',
    routeModulesAvailable: 'modules disponibles',
    routeOpenReadings: 'Lectures libres recommandées · Étape',
    practiceTitle: 'Pratiquer',
    practiceDesc:
      'Progressez avec des défis graduels sur 21 modules et des cartes de répétition espacée (SRS).',
    practiceTabChallenges: 'Défis',
    practiceTabLabs: 'Labs (9)',
    practiceTabSrs: 'SRS',
    practiceAllStages: 'Toutes les étapes (21)',
    practiceLabsBanner: 'Centre de Simulation en Temps Réel · 100% navigateur',
    practiceLabsTried: 'labs testés',
    practiceOpenChallenge: 'Ouvrir le défi',
    atlasTitle: 'Atlas de référence',
    atlasDesc:
      'Analogies du quotidien, commandes copiables, guide d’installation, 103 guides techniques et vidéos bonus ES/EN.',
    atlasTabEncyclopedia: 'Encyclopédie',
    atlasTabCommands: 'Commandes',
    atlasTabSetup: 'Setup PC',
    atlasTabTech: 'Langages & Tech',
    atlasTabTemplates: 'Modèles de Travail',
    atlasTabVideos: 'Vidéos (ES / EN)',
    lessonBackToRoute: 'Retour au Parcours',
    lessonStep1: '1. Idée',
    lessonStep2: '2. Logique',
    lessonStep3: '3. Code',
    lessonStep4: '4. Défi',
    lessonComplete: 'Marquer comme terminée',
    lessonCompletedFree: 'Leçon terminée (Mode libre)',
    lessonCompletedDb: 'Enregistrée dans korabase-progreso.db',
    videosSectionTitle: 'Ressources vidéo bonus (Espagnol et Anglais)',
    videosSectionDesc:
      'Vidéos gratuites sélectionnées en espagnol et en anglais pour chaque module.',
    videosFilterAll: 'Toutes (ES + EN)',
    videosFilterEs: 'Español (ES)',
    videosFilterEn: 'English (EN)',
    videosWatchBtn: 'Voir sur YouTube',
    videosSearchPlaceholder: 'Rechercher un sujet ou une chaîne (ex. CS50, SQL, Docker)...',
    videosExtraBadge: 'Vidéos bonus · ES & EN',
    videosOpenModule: 'Aller au module',
    stageTitles: {
      1: 'Fondamentaux de la Pensée Informatique',
      2: 'Approfondissement Code et Données',
      3: 'Conception de Systèmes et Web',
      4: 'Données, Réseaux, Infrastructure et Sécurité',
      5: 'Qualité, Gestion et Produit',
      6: 'Ingénierie en Équipe, Relations Humaines et Vie Professionnelle',
    },
    moduleTitles: {
      'etapa-1-logica-pseudocodigo': 'Logique et Pseudocode',
      'etapa-1-fundamentos-programacion': 'Fondamentaux de Programmation',
      'etapa-1-bases-datos-sql': 'Bases de Données (SQL)',
      'etapa-2-lenguajes-poo': 'Langages et POO',
      'etapa-2-bases-datos-nosql': 'Bases NoSQL',
      'etapa-2-dba': 'Administration BD (DBA)',
      'etapa-2-git-terminal': 'Git et Terminal',
      'etapa-3-estructuras-datos': 'Structures de Données et Algorithmes',
      'etapa-3-analisis-diseno': 'Analyse et Conception',
      'etapa-3-frontend': 'Développement Frontend',
      'etapa-3-backend-apis': 'Backend et APIs REST',
      'etapa-4-ciencia-datos': 'Science des Données',
      'etapa-4-redes': 'Réseaux Informatiques',
      'etapa-4-sistemas-docker': 'OS, Serveurs et Docker',
      'etapa-4-cloud-seguridad': 'Cloud et Sécurité',
      'etapa-5-qa-testing': 'QA et Tests Automatisés',
      'etapa-5-gestion-proyectos': 'Gestion de Projets Agile',
      'etapa-5-bi': 'Business Intelligence (BI)',
      'etapa-5-comunicacion': 'Communication Technique',
      'etapa-5-gestion-innovacion': 'Produit et Innovation',
      'etapa-5-proyecto-final': 'Projet Final en Production',
      'etapa-6-comunicacion-feedback': 'Communication Technique et Feedback sans Ego',
      'etapa-6-relaciones-equipo': 'Relations Humaines et Travail en Équipe',
      'etapa-6-autogestion-bienestar': 'Autogestion, Blocages et Équilibre',
      'etapa-6-etica-empleabilidad': 'Éthique, Métier et Employabilité Réelle',
    },
  },
  ja: {
    metaTitle: 'KoraBase Atlas — ゼロから本番までのソフトウェア工学',
    brandTagline: '一歩ずつ学ぶエンジニアリング',
    navHome: 'ホーム',
    navHomeSub: '概要・診断・ライブデモ',
    navRoute: '学習パス',
    navRouteSub: 'ステージとガイドモジュール',
    navSimulators: 'シミュレーター',
    navSimulatorsSub: '11のオフライン実験室',
    navPractice: '実践',
    navPracticeSub: '段階的課題とSRS',
    navAtlas: 'アトラス',
    navAtlasSub: '用語辞典・テンプレート・ガイド',
    navPortfolio: 'ポートフォリオ',
    searchPlaceholder: 'レッスン、シミュレーター、テンプレートを検索...',
    floatingPanel: 'フローティング',
    floatingPanelShort: '移動メモパネル',
    freeMode: 'フリーモード',
    enableDb: '.dbを有効化',
    lessonsLabel: 'レッスン',
    languageLabel: '言語',
    homeEyebrow: '無料・オフライン対応・ゼロから本番までの5ステージ',
    homeTitle: 'まずはロジック思考からソフトウェア工学を学ぶ',
    homeDesc:
      'わかりやすい擬似コードからPython、JavaScript、SQL、インフラ、本番プロダクトまで。アカウント不要で自分のペースで学習できます。',
    homeFlowTitle: 'ライブ思考フロー',
    homeStartStage1: 'ステージ1を始める',
    homeStats: '21コアモジュール・1レッスン4ステップ・サーバー不要',
    homeDemoTitle: 'ライブデモ：ロジックから実際のコードへ',
    homeDemoDesc: '値を変えるか自動デモをオンにして、各行の動きを確認しましょう。',
    homeAutoOn: '自動デモ実行中',
    homeAutoOff: '自動デモをオン',
    homeOpenLesson: 'フルレッスンを開く →',
    homeWorkspaceTitle: 'カスタマイズ可能な学習スペース',
    homeWorkspaceDesc: 'ハンドルをドラッグ（または矢印ボタン）でパネルを自由に並べ替えられます。',
    homeOpenFloating: 'フローティングを開く',
    homeResetOrder: '順序をリセット',
    homeStage1Tag: 'ステージ1・スタート地点',
    homeViewAllStages: '全5ステージを見る →',
    homeLabsTitle: 'インタラクティブ・ラボ',
    homeLabsDesc:
      '9つのリアルタイム実験室：フロー図、RAMメモリ、メモリX線、Web＋Flex/Grid、ターミナル＆Git、SQL可視化、API通信、Docker、実務シナリオ。',
    homeOpenLabs: 'ラボを開く',
    homeAtlasTitle: 'リファレンス・コマンド・動画ライブラリ',
    homeAtlasDesc:
      'やさしい例え辞典、コピー可能なコマンド集、PC環境構築、103の実務技術ガイド、スペイン語・英語の解説動画。',
    homeOpenAtlas: 'アトラスを見る',
    homeVideosCta: '解説動画 (ES / EN)',
    routeTitle: '学習パス',
    routeDesc:
      '最初の条件分岐から本番システムの本番デプロイまで、段階的に学べる5ステージ構成です。',
    routeGuided: 'ガイド順',
    routeExplore: 'すべて探索',
    routeStageOf: 'ステージ',
    routeModulesAvailable: 'モジュール利用可能',
    routeOpenReadings: 'おすすめのオープン教材・ステージ',
    practiceTitle: '実践トレーニング',
    practiceDesc:
      '21モジュールの段階的チャレンジと間隔反復カード（SRS）で知識を定着させます。',
    practiceTabChallenges: '課題',
    practiceTabLabs: 'ラボ (9)',
    practiceTabSrs: 'SRS',
    practiceAllStages: '全ステージ (21)',
    practiceLabsBanner: 'リアルタイム実験センター・100%ブラウザ完結',
    practiceLabsTried: 'ラボ体験済み',
    practiceOpenChallenge: '課題を開く',
    atlasTitle: 'リファレンス・アトラス',
    atlasDesc:
      '日常の例え辞典、よく使うコマンド、PCセットアップ、103の実務技術ガイド、各テーマのスペイン語・英語動画リソース。',
    atlasTabEncyclopedia: '用語辞典',
    atlasTabCommands: 'コマンド集',
    atlasTabSetup: 'PC環境構築',
    atlasTabTech: '言語と技術',
    atlasTabTemplates: '実務テンプレート',
    atlasTabVideos: '動画 (ES / EN)',
    lessonBackToRoute: '学習パスに戻る',
    lessonStep1: '1. 考え方',
    lessonStep2: '2. ロジック',
    lessonStep3: '3. コード',
    lessonStep4: '4. 課題',
    lessonComplete: 'レッスン完了にする',
    lessonCompletedFree: '完了済み（フリーモード）',
    lessonCompletedDb: 'korabase-progreso.db に保存済み',
    videosSectionTitle: '追加の解説動画リソース（スペイン語・英語）',
    videosSectionDesc:
      '各モジュールに対応したスペイン語（ES）と英語（EN）の無料学習動画を厳選しました。',
    videosFilterAll: 'すべて (ES + EN)',
    videosFilterEs: 'スペイン語 (ES)',
    videosFilterEn: '英語 (EN)',
    videosWatchBtn: 'YouTubeで見る',
    videosSearchPlaceholder: 'テーマやチャンネルを検索（例: CS50, SQL, Docker）...',
    videosExtraBadge: '追加動画・ES & EN',
    videosOpenModule: 'モジュールへ',
    stageTitles: {
      1: '計算論的思考の基礎',
      2: 'コードとデータの深掘り',
      3: 'システム設計とWeb開発',
      4: 'データ・ネットワーク・インフラ・セキュリティ',
      5: '品質・マネジメント・プロダクト実践',
      6: 'チーム開発・人間関係・仕事の進め方',
    },
    moduleTitles: {
      'etapa-1-logica-pseudocodigo': 'ロジックと擬似コード',
      'etapa-1-fundamentos-programacion': 'プログラミング基礎',
      'etapa-1-bases-datos-sql': 'データベース基礎 (SQL)',
      'etapa-2-lenguajes-poo': '言語とオブジェクト指向',
      'etapa-2-bases-datos-nosql': 'NoSQLデータベース',
      'etapa-2-dba': 'データベース運用 (DBA)',
      'etapa-2-git-terminal': 'Gitとターミナル',
      'etapa-3-estructuras-datos': 'データ構造とアルゴリズム',
      'etapa-3-analisis-diseno': 'システム分析と設計',
      'etapa-3-frontend': 'フロントエンド開発',
      'etapa-3-backend-apis': 'バックエンドとREST API',
      'etapa-4-ciencia-datos': 'データサイエンス入門',
      'etapa-4-redes': 'コンピュータネットワーク',
      'etapa-4-sistemas-docker': 'OS・サーバー・Docker',
      'etapa-4-cloud-seguridad': 'クラウドとセキュリティ',
      'etapa-5-qa-testing': 'QAと自動テスト',
      'etapa-5-gestion-proyectos': 'アジャイル開発管理',
      'etapa-5-bi': 'ビジネスインテリジェンス (BI)',
      'etapa-5-comunicacion': '技術コミュニケーション',
      'etapa-5-gestion-innovacion': 'プロダクトとイノベーション',
      'etapa-5-proyecto-final': '本番総合プロジェクト',
      'etapa-6-comunicacion-feedback': '技術コミュニケーションと建設的フィードバック',
      'etapa-6-relaciones-equipo': '人間関係とチーム協働',
      'etapa-6-autogestion-bienestar': '自己管理・ブロッカー解消・持続可能な習慣',
      'etapa-6-etica-empleabilidad': '倫理・ビジネス理解・実務ポートフォリオ',
    },
  },
};

interface I18nContextValue {
  locale: AppLocale;
  setLocale: (next: AppLocale) => void;
  t: UiDictionary;
  getStageTitle: (stageNumber: number, fallback: string) => string;
  getModuleTitle: (moduleId: string, fallback: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<AppLocale>(() => detectInitialLocale());

  const setLocale = useCallback((next: AppLocale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const dict = DICTIONARIES[locale];
    document.documentElement.lang = locale;
    document.title = dict.metaTitle;
  }, [locale]);

  const value: I18nContextValue = {
    locale,
    setLocale,
    t: DICTIONARIES[locale],
    getStageTitle: (stageNumber, fallback) =>
      DICTIONARIES[locale].stageTitles[stageNumber] || fallback,
    getModuleTitle: (moduleId, fallback) =>
      DICTIONARIES[locale].moduleTitles[moduleId] || fallback,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
