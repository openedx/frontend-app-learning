import { SlotOperation } from '@openedx/frontend-base';

import { courseInfoStripApp } from './widgets/CourseInfoStrip';
import { coursewareSearchApp } from './widgets/CoursewareSearch';
import { coursewareTabApp } from './widgets/CoursewareTab';
import { datesTabApp } from './widgets/DatesTab';
import { learningHeaderApp } from './widgets/LearningHeader';
import { liveTabApp } from './widgets/LiveTab';
import { outlineTabApp } from './widgets/OutlineTab';
import { pathwayNavigationBarApp } from './widgets/PathwayNavigationBar';
import { progressTabApp } from './widgets/ProgressTab';

const slots: SlotOperation[] = [
  ...(learningHeaderApp.slots ?? []),
  ...(courseInfoStripApp.slots ?? []),
  ...(coursewareSearchApp.slots ?? []),
  ...(pathwayNavigationBarApp.slots ?? []),
  ...(outlineTabApp.slots ?? []),
  ...(datesTabApp.slots ?? []),
  ...(progressTabApp.slots ?? []),
  ...(liveTabApp.slots ?? []),
  ...(coursewareTabApp.slots ?? []),
];

export default slots;
