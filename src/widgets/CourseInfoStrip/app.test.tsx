import { WidgetOperationTypes } from '@openedx/frontend-base';

import { learningCourseRole } from '@src/constants';
import slots from '@src/slots';

import courseInfoStripApp, { courseInfoStripWidgetId, LazyCourseInfoStripWidget } from './app';

describe('courseInfoStripApp', () => {
  it("prepends the strip to the shell's masquerade bar on Learning course routes", () => {
    expect(courseInfoStripApp.slots).toEqual([{
      slotId: 'org.openedx.frontend.slot.header.masqueradeBar.v1',
      id: courseInfoStripWidgetId,
      op: WidgetOperationTypes.PREPEND,
      component: LazyCourseInfoStripWidget,
      condition: { active: [learningCourseRole] },
    }]);
  });

  it("is part of Learning's slot operations", () => {
    expect(slots).toEqual(expect.arrayContaining(courseInfoStripApp.slots ?? []));
  });
});
