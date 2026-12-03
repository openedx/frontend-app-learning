import { App, WidgetOperationTypes } from '@openedx/frontend-base';
import { lazy, Suspense } from 'react';

import { learningCourseRole } from '@src/constants';

export const courseInfoStripWidgetId = 'org.openedx.frontend.widget.learning.courseInfoStrip.v1';

const CourseInfoStripWidget = lazy(() => import(/* webpackChunkName: "learning-course-info-strip" */ './CourseInfoStripWidget'));

export const LazyCourseInfoStripWidget = () => (
  <Suspense fallback={null}>
    <CourseInfoStripWidget />
  </Suspense>
);

const app: App = {
  appId: 'org.openedx.frontend.app.learning.courseInfoStrip',
  slots: [
    {
      slotId: 'org.openedx.frontend.slot.header.masqueradeBar.v1',
      id: courseInfoStripWidgetId,
      op: WidgetOperationTypes.PREPEND,
      component: LazyCourseInfoStripWidget,
      condition: { active: [learningCourseRole] },
    },
  ],
};

export default app;
