import { WidgetOperationTypes } from '@openedx/frontend-base';

import { learningCourseRole } from '@src/constants';
import slots from '@src/slots';

import courseInfoStripApp, { courseInfoStripWidgetId, LazyCourseInfoStripWidget } from './app';

describe('courseInfoStripApp', () => {
  it("appends the strip to the shell's main header slot on Learning course routes", () => {
    expect(courseInfoStripApp.slots).toEqual([{
      slotId: 'org.openedx.frontend.slot.header.main.v1',
      id: courseInfoStripWidgetId,
      op: WidgetOperationTypes.APPEND,
      component: LazyCourseInfoStripWidget,
      condition: { active: [learningCourseRole] },
    }]);
  });

  it("is part of Learning's slot operations", () => {
    expect(slots).toEqual(expect.arrayContaining(courseInfoStripApp.slots ?? []));
  });
});
