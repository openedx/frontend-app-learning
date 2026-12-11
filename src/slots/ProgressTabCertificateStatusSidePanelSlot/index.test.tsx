import { WidgetOperationTypes } from '@openedx/frontend-base';
import { breakpoints } from '@openedx/paragon';
import { screen } from '@testing-library/react';

import { render } from '@src/tests/render';
import { addSlotOperations } from '@src/tests/slots';

import ProgressTabCertificateStatusSidePanelSlot, { progressTabCertificateStatusSidePanelSlotId } from '.';

jest.mock('@src/course-home/progress-tab/certificate-status/CertificateStatus', () => () => 'Certificate status');

describe('ProgressTabCertificateStatusSidePanelSlot', () => {
  const courseId = 'course-v1:edX+DemoX+Demo_Course';
  const targetUserId = '42';
  const { innerWidth } = global;
  const wide = breakpoints.large.minWidth ?? 0;
  const narrow = wide - 1;

  afterEach(() => {
    global.innerWidth = innerWidth;
  });

  it('renders the certificate status by default on a wide screen', () => {
    global.innerWidth = wide;
    render(<ProgressTabCertificateStatusSidePanelSlot courseId={courseId} />);

    expect(screen.getByText('Certificate status')).toBeInTheDocument();
  });

  it('renders nothing by default on a narrow screen', () => {
    global.innerWidth = narrow;
    render(<ProgressTabCertificateStatusSidePanelSlot courseId={courseId} />);

    expect(screen.queryByText('Certificate status')).not.toBeInTheDocument();
  });

  it.each([
    ['the learner', { courseId }],
    ['another learner', { courseId, targetUserId }],
  ])('passes its props to a widget that replaces the default content, for %s', (_name, props) => {
    global.innerWidth = wide;
    const Widget = jest.fn<null, [object]>(() => null);
    addSlotOperations([{
      slotId: progressTabCertificateStatusSidePanelSlotId,
      id: 'org.example.widget',
      op: WidgetOperationTypes.REPLACE,
      relatedId: 'defaultContent',
      component: Widget,
    }]);

    render(<ProgressTabCertificateStatusSidePanelSlot {...props} />);

    expect(screen.queryByText('Certificate status')).not.toBeInTheDocument();
    expect(Widget.mock.calls[0][0]).toEqual(props);
  });
});
