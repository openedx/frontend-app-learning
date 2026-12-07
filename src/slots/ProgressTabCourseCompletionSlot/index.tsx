import { Slot } from '@openedx/frontend-base';

import CourseCompletion from '@src/course-home/progress-tab/course-completion/CourseCompletion';

export const progressTabCourseCompletionSlotId = 'org.openedx.frontend.slot.learning.progressTabCourseCompletion.v1';

export interface ProgressTabCourseCompletionSlotProps {
  courseId: string;
  enableProgressGraph: boolean;
  /**
   * The user ID from the `progress/:targetUserId` route, which course staff use to view one learner's progress.
   * Undefined on the `progress` route.
   */
  targetUserId?: string;
}

const ProgressTabCourseCompletionSlot = ({ courseId, enableProgressGraph, targetUserId }: ProgressTabCourseCompletionSlotProps) => (
  <Slot
    id={progressTabCourseCompletionSlotId}
    courseId={courseId}
    enableProgressGraph={enableProgressGraph}
    targetUserId={targetUserId}
  >
    {enableProgressGraph && <CourseCompletion />}
  </Slot>
);

export default ProgressTabCourseCompletionSlot;
