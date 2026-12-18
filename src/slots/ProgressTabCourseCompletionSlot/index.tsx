import { Slot } from '@openedx/frontend-base';

import CourseCompletion from '@src/course-home/progress-tab/course-completion/CourseCompletion';

export const progressTabCourseCompletionSlotId = 'org.openedx.frontend.slot.learning.progressTabCourseCompletion.v1';

export interface ProgressTabCourseCompletionSlotProps {
  courseId: string;
  enableProgressGraph: boolean;
  /**
   * The Progress tab widget's own `targetUserId` prop, passed down: the ID of the learner whose progress the tab shows.
   * Undefined when the tab was given none.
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
