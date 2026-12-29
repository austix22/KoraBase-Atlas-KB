export interface LessonDeepGuide {
  lessonId: string;
  moduleCode: string;
  /** 1. Explicación clara en palabras simples con analogía cotidiana (2–3 frases) */
  plainLanguage: string;
  /** 2. Qué ocurre por debajo en memoria, flujo de ejecución o motor SQL (3–4 frases) */
  underTheHood: string;
  /** 3. Escenario real de trabajo/producción con datos o consecuencia concreta */
  productionCase: string;
  /** 4. Por qué ocurre el error típico de principiante y regla práctica para evitarlo */
  whyItBreaks: string;
}
