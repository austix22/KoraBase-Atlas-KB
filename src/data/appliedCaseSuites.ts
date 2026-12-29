import { AppliedCaseSpec } from './appliedCaseTypes';
import { APPLIED_CASES_STAGE_2_AND_3 } from './appliedCasesStage2and3';
import { APPLIED_CASES_STAGE_4_CORE } from './appliedCasesStage4Core';
import { APPLIED_CASES_STAGE_4_SPEC } from './appliedCasesStage4Spec';
import { APPLIED_CASES_STAGE_5 } from './appliedCasesStage5';
import { APPLIED_CASES_STAGE_6 } from './appliedCasesStage6';

export type { AppliedCaseOption, AppliedCaseSpec, AppliedCaseStep } from './appliedCaseTypes';

/**
 * 111 unique technical "Caso aplicado · Diagnóstico real" suites (2 chained steps × 3 shuffled options)
 * covering 100% of non-code/non-SQL lessons across Stages 2, 3, 4, 5, and 6.
 */
export const APPLIED_CASE_SUITES: Record<string, AppliedCaseSpec> = {
  ...APPLIED_CASES_STAGE_2_AND_3,
  ...APPLIED_CASES_STAGE_4_CORE,
  ...APPLIED_CASES_STAGE_4_SPEC,
  ...APPLIED_CASES_STAGE_5,
  ...APPLIED_CASES_STAGE_6,
};
