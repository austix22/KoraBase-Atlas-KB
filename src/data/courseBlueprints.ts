import { CourseBlueprint } from '../types/atlas';
import { COURSE_BLUEPRINTS_STAGES_1_TO_3 } from './courseBlueprintsStages1to3';
import { COURSE_BLUEPRINTS_STAGES_4_TO_5 } from './courseBlueprintsStages4to5';
import { COURSE_BLUEPRINTS_STAGE_6 } from './courseBlueprintsStage6';
import { COURSE_BLUEPRINTS_EXTENDED } from './courseBlueprintsExtended';

export const COURSE_BLUEPRINTS: Record<string, CourseBlueprint> = {
  ...COURSE_BLUEPRINTS_STAGES_1_TO_3,
  ...COURSE_BLUEPRINTS_STAGES_4_TO_5,
  ...COURSE_BLUEPRINTS_STAGE_6,
  ...COURSE_BLUEPRINTS_EXTENDED,
};

export function getCourseBlueprint(moduleId: string): CourseBlueprint | undefined {
  return COURSE_BLUEPRINTS[moduleId];
}

export function getModuleEstimatedHours(moduleId: string): number {
  return COURSE_BLUEPRINTS[moduleId]?.estimatedHours ?? 20;
}

export function getModuleRecommendedWeeks(moduleId: string): string {
  return COURSE_BLUEPRINTS[moduleId]?.recommendedWeeks ?? '2–3 semanas';
}

export function getTotalCurriculumHours(): number {
  return Object.values(COURSE_BLUEPRINTS).reduce(
    (sum, bp) => sum + bp.estimatedHours,
    0
  );
}

export function getTotalPracticeProjectsCount(): number {
  return Object.values(COURSE_BLUEPRINTS).reduce(
    (sum, bp) => sum + bp.practiceProjects.length,
    0
  );
}
