import { Factory } from 'rosie';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { breakpoints } from '@openedx/paragon';

import { mockCourseRequests, renderInCourseware } from '@src/tests/courseware';
import { render } from '@src/tests/render';
import SidebarState from '@src/tests/SidebarState';
import { SidebarProvider } from '../../SidebarContext';
import CourseOutlineTrigger from './CourseOutlineTrigger';
import { ID as outlineSidebarId } from './constants';
import messages from './messages';

describe('<CourseOutlineTrigger />', () => {
  let courseId;
  let sequenceId;
  let unitId;

  const { innerWidth: originalInnerWidth } = window;

  afterEach(() => {
    window.innerWidth = originalInnerWidth;
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  const initTestStore = (options) => {
    ({ courseId, sequenceId, unitId } = mockCourseRequests(options));
  };

  const toggleButton = () => screen.queryByRole('button', { name: messages.toggleCourseOutlineTrigger.defaultMessage });
  const currentSidebar = () => screen.getByTestId('current-sidebar').textContent;

  function renderWithProvider(props = {}) {
    const { container } = render(
      <SidebarProvider courseId={courseId} unitId={unitId} widgets={[]}>
        <CourseOutlineTrigger {...props} />
        <SidebarState />
      </SidebarProvider>,
      { wrapWithRouter: true, courseParams: { courseId, unitId } },
    );
    return container;
  }

  it('renders correctly for desktop when sidebar is enabled', async () => {
    const user = userEvent.setup();
    // A desktop viewport with the sidebar closed by the user: the outline is not open, so the
    // trigger shows; clicking it opens the outline, which hides the trigger.
    window.innerWidth = breakpoints.extraExtraLarge.minWidth;
    window.sessionStorage.setItem('sidebarClosedByUser', 'true');
    initTestStore();
    renderWithProvider({ isMobileView: false });

    expect(toggleButton()).toBeInTheDocument();
    expect(currentSidebar()).toBe('null');

    await user.click(toggleButton());

    expect(currentSidebar()).toBe(outlineSidebarId);
    expect(toggleButton()).not.toBeInTheDocument();
  });

  it('renders correctly for mobile when sidebar is enabled', async () => {
    const user = userEvent.setup();
    initTestStore();
    renderWithProvider({ isMobileView: true });

    expect(toggleButton()).toBeInTheDocument();
    expect(currentSidebar()).toBe('null');

    await user.click(toggleButton());

    expect(currentSidebar()).toBe(outlineSidebarId);
  });

  it('renders nothing for the desktop trigger on a narrow viewport', () => {
    initTestStore();
    renderWithProvider();

    expect(toggleButton()).not.toBeInTheDocument();
  });

  it.each([
    { isStaff: false, visible: false },
    { isStaff: true, visible: true },
  ])('when the entrance exam has not been passed and isStaff is $isStaff, trigger visible: $visible', async ({ isStaff, visible }) => {
    const courseMetadata = Factory.build('courseMetadata', {
      entrance_exam_data: { entrance_exam_enabled: true, entrance_exam_passed: false },
    });
    initTestStore({
      courseMetadata,
      courseHomeMetadata: Factory.build('courseHomeMetadata', { id: courseMetadata.id, is_staff: isStaff }),
    });
    renderInCourseware(
      <SidebarProvider courseId={courseId} unitId={unitId} widgets={[]}>
        <CourseOutlineTrigger isMobileView />
        <SidebarState />
      </SidebarProvider>,
      { courseId, sequenceId, unitId },
    );

    await screen.findByTestId('current-sidebar');
    expect(!!toggleButton()).toBe(visible);
  });

  it('changes current sidebar value on click', async () => {
    const user = userEvent.setup();
    initTestStore();
    window.localStorage.setItem(`sidebar.${courseId}`, JSON.stringify(outlineSidebarId));
    renderWithProvider({ isMobileView: true });

    expect(currentSidebar()).toBe(outlineSidebarId);

    await user.click(toggleButton());

    expect(currentSidebar()).toBe('null');
  });
});
