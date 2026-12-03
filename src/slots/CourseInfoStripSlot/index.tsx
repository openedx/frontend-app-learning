import { Slot } from '@openedx/frontend-base';

import { CoursePathwaysStrip } from '@src/pathways/pathways-strip/CoursePathwaysStrip';

export const courseInfoStripSlotId = 'org.openedx.frontend.slot.learning.courseInfoStrip.v1';

export interface CourseInfoStripSlotProps {
  courseId?: string;
}

const CourseInfoStripSlot = ({ courseId }: CourseInfoStripSlotProps) => (
  <Slot id={courseInfoStripSlotId} courseId={courseId}>
    <CoursePathwaysStrip courseId={courseId} />
  </Slot>
);

export default CourseInfoStripSlot;
