import { WidgetOperationTypes } from '@openedx/frontend-base';
import { screen } from '@testing-library/react';

import { render } from '@src/tests/render';
import { addSlotOperations } from '@src/tests/slots';

import CourseInfoStripSlot, { courseInfoStripSlotId } from '.';

jest.mock('@src/pathways/pathways-strip/CoursePathwaysStrip', () => ({
  CoursePathwaysStrip: ({ courseId }: { courseId?: string }) => `Course pathways strip: ${courseId}`,
}));

describe('CourseInfoStripSlot', () => {
  const courseId = 'course-v1:edX+DemoX+Demo_Course';

  it('renders the course pathways strip by default', () => {
    render(<CourseInfoStripSlot courseId={courseId} />);

    expect(screen.getByText(`Course pathways strip: ${courseId}`)).toBeInTheDocument();
  });

  it('passes its props to a widget that replaces the default content', () => {
    const Widget = jest.fn<null, [object]>(() => null);
    addSlotOperations([{
      slotId: courseInfoStripSlotId,
      id: 'org.example.widget',
      op: WidgetOperationTypes.REPLACE,
      relatedId: 'defaultContent',
      component: Widget,
    }]);

    render(<CourseInfoStripSlot courseId={courseId} />);

    expect(screen.queryByText(`Course pathways strip: ${courseId}`)).not.toBeInTheDocument();
    expect(Widget.mock.calls[0][0]).toEqual({ courseId });
  });
});
