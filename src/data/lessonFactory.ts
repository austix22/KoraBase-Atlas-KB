import {
  AnalogyDiagramType,
  EmbeddedSimulatorSpec,
  LessonCommonMistakeBlock,
  LessonContent,
  LessonPcBridgeBlock,
  LessonPredictBlock,
  LessonUnit,
  LocalBridgeSpec,
  OfficialSourceLink,
  PracticalTemplateSpec,
  PredictionGateSpec,
} from '../types/atlas';

export interface StructuredLessonSpec {
  id: string;
  order: number;
  title: string;
  shortSummary: string;
  durationMin: number;
  diagramType?: AnalogyDiagramType;
  analogyTitle: string;
  everydayStory: string;
  takeaway: string;
  diagramCaption: string;
  controlLabel: string;
  controlKey?: string;
  controlMin: number;
  controlMax: number;
  controlStep?: number;
  controlDefault: number;
  controlUnit: string;
  threshold: number;
  /**
   * 'atMost' (default): ok when val <= threshold (e.g. latency, errors, risk).
   * 'atLeast': ok when val >= threshold (e.g. test coverage, checklist items, quality score).
   * If omitted and threshold === controlMax, automatically infers 'atLeast' to prevent inverted logic.
   */
  thresholdDirection?: 'atMost' | 'atLeast';
  toggleLabel?: string;
  toggleDefault?: boolean;
  pseudoActionOk: string;
  pseudoActionWarn: string;
  pseudoVarName?: string;
  pythonCode?: string[];
  jsCode?: string[];
  javaCode?: string[];
  csharpCode?: string[];
  practicalTemplate?: PracticalTemplateSpec;
  okOutput: (val: number, flag: boolean) => string;
  errorTitle: string;
  errorDetail: string;
  errorFix: string;
  level1Prompt: string;
  level1Before: string;
  level1Placeholder: string;
  level1After: string;
  level1Accepted: string[];
  level1Hint: string;
  level2Prompt: string;
  level2Lines: Array<{ num: number; text: string; isBug?: boolean }>;
  level2BugLine: number;
  level2CorrectLabel: string;
  level2WrongLabel: string;
  level2SuccessFeedback: string;
  level3Prompt: string;
  level3Hints: string[];
  level3RequiredTokens: string[];
  proTitle: string;
  proBody: string;
  proExample: string;
  realProblem?: string;
  predictionGate?: PredictionGateSpec;
  predictBlock?: LessonPredictBlock;
  commonMistake?: LessonCommonMistakeBlock;
  localBridge?: LocalBridgeSpec;
  pcBridge?: LessonPcBridgeBlock;
  embeddedSimulator?: EmbeddedSimulatorSpec;
  officialSources?: OfficialSourceLink[];
}

function deterministicHash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function buildLessonUnit(spec: StructuredLessonSpec): LessonUnit {
  const ctrlKey = spec.controlKey || 'valor';
  const varName = spec.pseudoVarName || ctrlKey;
  const hasToggle = Boolean(spec.toggleLabel);
  const direction: 'atMost' | 'atLeast' =
    spec.thresholdDirection ?? (spec.threshold >= spec.controlMax ? 'atLeast' : 'atMost');
  const comparator = direction === 'atLeast' ? '>=' : '<=';
  const thresholdConstName = direction === 'atLeast' ? 'UMBRAL_MINIMO' : 'UMBRAL_SEGURO';

  const controls: LessonContent['pseudocode']['controls'] = [
    {
      key: ctrlKey,
      label: spec.controlLabel,
      type: 'number',
      min: spec.controlMin,
      max: spec.controlMax,
      step: spec.controlStep ?? 1,
      unit: spec.controlUnit,
      defaultValue: spec.controlDefault,
    },
    ...(hasToggle
      ? [
          {
            key: 'modoSeguro',
            label: spec.toggleLabel!,
            type: 'boolean' as const,
            defaultValue: spec.toggleDefault ?? true,
          },
        ]
      : []),
  ];

  const fallbackLines = spec.practicalTemplate
    ? spec.practicalTemplate.content.split('\n').slice(0, 6)
    : ['// Ejemplo práctico'];

  const content: LessonContent = {
    analogy: {
      title: spec.analogyTitle,
      everydayStory: spec.everydayStory,
      takeaway: spec.takeaway,
      diagramType: spec.diagramType ?? 'generic_flow',
      diagramCaption: spec.diagramCaption,
    },
    pseudocode: {
      intro: `Ajusta ${spec.controlLabel.toLowerCase()} para ver cómo reacciona el flujo paso a paso y qué cambia en el Inspector de Memoria.`,
      controls,
      evaluate: (values) => {
        const val = Number(values[ctrlKey] ?? spec.controlDefault);
        const flag = hasToggle ? Boolean(values.modoSeguro ?? spec.toggleDefault ?? true) : true;
        const meetsThreshold =
          direction === 'atLeast' ? val >= spec.threshold : val <= spec.threshold;
        const ok = meetsThreshold && flag;
        const estado = ok ? spec.pseudoActionOk : spec.pseudoActionWarn;

        return {
          lines: [
            { num: 1, text: `DEFINIR ${varName} = ${val}${spec.controlUnit ? ` // ${spec.controlUnit}` : ''}`, active: true },
            { num: 2, text: `${thresholdConstName} = ${spec.threshold}`, active: true },
            {
              num: 3,
              text: hasToggle
                ? `SI ${varName} ${comparator} ${thresholdConstName} Y politicaActiva ENTONCES`
                : `SI ${varName} ${comparator} ${thresholdConstName} ENTONCES`,
              active: true,
            },
            { num: 4, text: `    estado = "${spec.pseudoActionOk}"`, active: ok },
            { num: 5, text: `SINO`, active: !ok },
            { num: 6, text: `    estado = "${spec.pseudoActionWarn}"`, active: !ok },
            { num: 7, text: `DEVOLVER estado`, active: true },
          ],
          memory: [
            {
              name: varName,
              type: 'Número',
              value: `${val}${spec.controlUnit ? ` ${spec.controlUnit}` : ''}`,
            },
            {
              name: thresholdConstName,
              type: 'Constante',
              value: `${spec.threshold}${spec.controlUnit ? ` ${spec.controlUnit}` : ''}`,
            },
            ...(hasToggle
              ? [
                  {
                    name: 'politicaActiva',
                    type: 'Booleano',
                    value: flag ? 'VERDADERO' : 'FALSO',
                  },
                ]
              : []),
            {
              name: 'estado',
              type: 'Texto',
              value: `"${estado}"`,
              note: ok ? 'Rama óptima' : 'Requiere ajuste',
            },
          ],
          output: `Resultado: ${estado} (${val}${spec.controlUnit ? ` ${spec.controlUnit}` : ''})`,
          branchSummary: ok
            ? `Cumple el criterio (${val} ${comparator} ${spec.threshold}): ${spec.pseudoActionOk}.`
            : `No cumple el umbral (${val} ${comparator} ${spec.threshold}) o política desactivada: ${spec.pseudoActionWarn}.`,
        };
      },
    },
    realCode: {
      intro: spec.practicalTemplate
        ? 'Usa esta plantilla práctica real lista para copiar en tu proyecto, documentación o reunión de equipo, y prueba abajo el error más común al aplicarla.'
        : 'Compara la misma regla escrita en pseudocódigo en español frente a su implementación real en Python, JavaScript, Java y C#.',
      pseudocodeLines: [
        `DEFINIR ${varName} = ${spec.controlDefault}`,
        `SI ${varName} ${comparator} ${spec.threshold} ENTONCES`,
        `    DEVOLVER "${spec.pseudoActionOk}"`,
        `SINO`,
        `    DEVOLVER "${spec.pseudoActionWarn}"`,
      ],
      snippets: {
        python: spec.pythonCode ?? fallbackLines,
        javascript: spec.jsCode ?? fallbackLines,
        java: spec.javaCode ?? fallbackLines,
        csharp: spec.csharpCode ?? fallbackLines,
      },
      practicalTemplate: spec.practicalTemplate,
      runSimulation: (_lang, values, simulateError) => {
        const val = Number(values[ctrlKey] ?? spec.controlDefault);
        const flag = hasToggle ? Boolean(values.modoSeguro ?? spec.toggleDefault ?? true) : true;
        if (simulateError) {
          return {
            ok: false,
            consoleOutput: `Error detectado: ${spec.errorTitle}`,
            spanishErrorTitle: spec.errorTitle,
            spanishErrorDetail: spec.errorDetail,
            spanishErrorFix: spec.errorFix,
          };
        }
        return {
          ok: true,
          consoleOutput: spec.okOutput(val, flag),
        };
      },
    },
    challenge: {
      level1: {
        prompt: spec.level1Prompt,
        codeBefore: spec.level1Before,
        blankPlaceholder: spec.level1Placeholder,
        codeAfter: spec.level1After,
        acceptedAnswers: spec.level1Accepted,
        explanationSuccess: '¡Correcto! Aplicaste exactamente la pieza clave del concepto.',
        explanationHint: spec.level1Hint,
      },
      level2: {
        prompt: spec.level2Prompt,
        lines: spec.level2Lines,
        bugLine: spec.level2BugLine,
        fixOptions: (() => {
          const baseOptions = [
            {
              id: 'correct',
              label: spec.level2CorrectLabel,
              isCorrect: true,
              feedback: spec.level2SuccessFeedback,
            },
            {
              id: 'wrong',
              label: spec.level2WrongLabel,
              isCorrect: false,
              feedback:
                'Ese cambio no ataca la causa raíz del bug. Revisa la línea marcada con lupa.',
            },
            {
              id: 'ignore',
              label: 'Omitir esta validación y dejar que el error aparezca solo en producción',
              isCorrect: false,
              feedback:
                'Ignorar el fallo solo posterga el incidente y multiplica el costo de corregirlo después.',
            },
          ];
          const shift = deterministicHash(spec.id) % baseOptions.length;
          return [
            baseOptions[shift % 3],
            baseOptions[(shift + 1) % 3],
            baseOptions[(shift + 2) % 3],
          ];
        })(),
      },
      level3: {
        prompt: spec.level3Prompt,
        starterByLang: {
          python: `# ${spec.title}\n`,
          javascript: `// ${spec.title}\n`,
          java: `// ${spec.title}\n`,
          csharp: `// ${spec.title}\n`,
        },
        hints: spec.level3Hints,
        validate: (code) => {
          const lower = code.toLowerCase();
          const checks = spec.level3RequiredTokens.map((tok) => ({
            label: `Incluye \`${tok}\``,
            ok: lower.includes(tok.toLowerCase()),
          }));
          const passed = checks.every((c) => c.ok) && code.trim().length >= 12;
          return {
            passed,
            checks,
            message: passed
              ? '¡Reto superado! Tu solución cumple los criterios clave.'
              : 'Revisa los elementos pendientes o desbloquea una pista.',
          };
        },
      },
      proTip: {
        title: spec.proTitle,
        body: spec.proBody,
        example: spec.proExample,
      },
    },
  };

  return {
    id: spec.id,
    order: spec.order,
    title: spec.title,
    shortSummary: spec.shortSummary,
    durationMin: spec.durationMin,
    content,
    ...(spec.realProblem ? { realProblem: spec.realProblem } : {}),
    ...(spec.predictionGate ? { predictionGate: spec.predictionGate } : {}),
    ...(spec.predictBlock ? { predictBlock: spec.predictBlock } : {}),
    ...(spec.commonMistake ? { commonMistake: spec.commonMistake } : {}),
    ...(spec.localBridge ? { localBridge: spec.localBridge } : {}),
    ...(spec.pcBridge ? { pcBridge: spec.pcBridge } : {}),
    ...(spec.embeddedSimulator ? { embeddedSimulator: spec.embeddedSimulator } : {}),
    ...(spec.officialSources ? { officialSources: spec.officialSources } : {}),
  };
}
