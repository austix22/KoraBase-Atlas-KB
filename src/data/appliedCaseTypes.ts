export interface AppliedCaseOption {
  id: string;
  label: string;
  isCorrect: boolean;
  explanation: string;
}

export interface AppliedCaseStep {
  prompt: string;
  options: [AppliedCaseOption, AppliedCaseOption, AppliedCaseOption];
}

export interface AppliedCaseSpec {
  lessonId: string;
  moduleCode: string;
  badge: string;
  scenarioTitle: string;
  scenarioContext: string;
  artifactLabel: string;
  artifactCode: string;
  stepA: AppliedCaseStep;
  stepB: AppliedCaseStep;
}
