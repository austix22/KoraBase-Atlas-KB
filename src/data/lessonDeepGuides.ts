import { LessonDeepGuide } from './deepGuidesTypes';
import { DEEP_GUIDES_STAGE_1 } from './deepGuidesStage1';
import { DEEP_GUIDES_STAGE_2 } from './deepGuidesStage2';
import { DEEP_GUIDES_STAGE_3_CORE } from './deepGuidesStage3Core';
import { DEEP_GUIDES_CORE_REMAINDER } from './deepGuidesCoreRemainder';
import { DEEP_GUIDES_SPECIALTIES_TECH } from './deepGuidesSpecialtiesTech';
import { DEEP_GUIDES_SPECIALTIES_BUSINESS } from './deepGuidesSpecialtiesBusiness';

export type { LessonDeepGuide } from './deepGuidesTypes';

/**
 * Central registry of scannable 4-part deep pedagogical guides.
 * 100% coverage: 178 / 178 lessons (104 Core + 39 Technical Specialties + 35 Management/Business/Leadership Specialties).
 */
export const LESSON_DEEP_GUIDES: Record<string, LessonDeepGuide> = {
  ...DEEP_GUIDES_STAGE_1,
  ...DEEP_GUIDES_STAGE_2,
  ...DEEP_GUIDES_STAGE_3_CORE,
  ...DEEP_GUIDES_CORE_REMAINDER,
  ...DEEP_GUIDES_SPECIALTIES_TECH,
  ...DEEP_GUIDES_SPECIALTIES_BUSINESS,
};

export function getLessonDeepGuide(lessonId: string): LessonDeepGuide | undefined {
  return LESSON_DEEP_GUIDES[lessonId];
}
