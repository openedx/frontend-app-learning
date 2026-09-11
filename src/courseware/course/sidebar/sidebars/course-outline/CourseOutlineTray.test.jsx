import { MemoryRouter } from 'react-router-dom';
import { Factory } from 'rosie';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import courseOutlineMessages from '@src/course-home/outline-tab/messages';
import { getCourseOutline } from '@src/courseware/data/api';
import { CourseParamsProvider } from '@src/generic/course-params';
import CourseQueryGate from '@src/tests/CourseQueryGate';
import MountCourseQueryHooks from '@src/tests/MountCourseQueryHooks';
import { mockCourseRequests, unitPath } from '@src/tests/courseware';
import { render } from '@src/tests/render';
import { SidebarProvider } from '../../SidebarContext';
import CourseOutlineTray from './CourseOutlineTray';
import { ID as outlineSidebarId } from './constants';
import messages from './messages';

describe('<CourseOutlineTray />', () => {
  let section = {};
  let sequence = {};
  let unit;
  let unitId;
  let courseId;
  let activeSequenceId;

  const { innerWidth: originalInnerWidth, innerHeight: originalInnerHeight } = window;

  afterEach(() => {
    window.innerWidth = originalInnerWidth;
    window.innerHeight = originalInnerHeight;
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  const initTestData = async (options) => {
    ({ courseId, sequenceId: activeSequenceId, unitId } = mockCourseRequests(options));

    if (!options?.preventOutlineSidebarLoad) {
      const outline = await getCourseOutline(courseId);
      [activeSequenceId] = Object.keys(outline.sequences);
      sequence = outline.sequences[activeSequenceId];
      const activeSectionId = Object.keys(outline.sections)[0];
      section = outline.sections[activeSectionId];
      [unitId] = sequence.unitIds;
      unit = outline.units[unitId];
    }

    // The outline is the stored sidebar, so it is open on any viewport.
    window.localStorage.setItem(`sidebar.${courseId}`, JSON.stringify(outlineSidebarId));
  };

  const collapseButton = () => screen.queryByRole('button', { name: messages.toggleCourseOutlineTrigger.defaultMessage });

  function renderWithProvider() {
    const { container } = render(
      <MemoryRouter initialEntries={[unitPath(courseId, activeSequenceId, unitId)]}>
        <CourseParamsProvider courseId={courseId} sequenceId={activeSequenceId} unitId={unitId}>
          <SidebarProvider courseId={courseId} unitId={unitId} widgets={[]}>
            <CourseOutlineTray />
          </SidebarProvider>
        </CourseParamsProvider>
      </MemoryRouter>,
    );
    return container;
  }

  // Loaded = both queries resolved: the sequence row comes from the outline query and its
  // completion sr-only text from the toggles query (the spinner tracks only the outline).
  const waitForOutlineLoaded = () => screen.findByText(`, ${courseOutlineMessages.incompleteAssignment.defaultMessage}`);

  it('renders correctly when course outline is loading', async () => {
    await initTestData({ preventOutlineSidebarLoad: true });
    renderWithProvider();

    expect(await screen.findByText(messages.loading.defaultMessage)).toBeInTheDocument();
    expect(screen.getByText(messages.courseOutlineTitle.defaultMessage)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Course outline' })).not.toBeInTheDocument();
  });

  it('renders correctly when course outline is loaded', async () => {
    await initTestData();
    renderWithProvider();
    await waitForOutlineLoaded();

    expect(screen.queryByText(messages.loading.defaultMessage)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: section.title })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: messages.toggleCourseOutlineTrigger.defaultMessage })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: new RegExp(`${sequence.title} , ${courseOutlineMessages.incompleteAssignment.defaultMessage}`) })).toBeInTheDocument();
    expect(screen.getByText(unit.title)).toBeInTheDocument();
  });

  it('renders nothing during an active entrance exam', async () => {
    const sectionId = 'block-v1:edX+DemoX+Demo_Course+type@chapter+block@entrance_exam';
    await initTestData({
      courseMetadata: Factory.build('courseMetadata', {
        entrance_exam_data: {
          entrance_exam_enabled: true,
          entrance_exam_id: sectionId,
          entrance_exam_passed: false,
        },
      }),
    });
    const { container } = render(
      <MemoryRouter initialEntries={[unitPath(courseId, activeSequenceId, unitId)]}>
        <CourseParamsProvider courseId={courseId} sequenceId={activeSequenceId} unitId={unitId}>
          <MountCourseQueryHooks courseId={courseId} />
          <CourseQueryGate courseId={courseId}>
            <SidebarProvider courseId={courseId} unitId={unitId} widgets={[]}>
              <CourseOutlineTray />
            </SidebarProvider>
          </CourseQueryGate>
        </CourseParamsProvider>
      </MemoryRouter>,
    );
    await screen.findByTestId('course-query-gate-open');

    expect(container.querySelector('nav.outline-sidebar')).not.toBeInTheDocument();
  });

  it('exposes aria-expanded=true on the in-tray toggle button', async () => {
    await initTestStore();
    renderWithProvider();

    const collapseBtn = screen.getByRole('button', { name: messages.toggleCourseOutlineTrigger.defaultMessage });
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true');
    expect(collapseBtn).toHaveAttribute('aria-controls', 'outline-sidebar-outline');
  });

  it('collapses sidebar correctly when toggle button is clicked', async () => {
    const user = userEvent.setup();
    await initTestData();
    renderWithProvider();
    await waitForOutlineLoaded();

    const sidebarBackBtn = screen.queryByRole('button', { name: section.title });
    expect(sidebarBackBtn).toBeInTheDocument();
    expect(collapseButton()).toBeInTheDocument();

    await user.click(collapseButton());

    expect(collapseButton()).not.toBeInTheDocument();
  });

  it('collapses sidebar correctly when screen is resized', async () => {
    await initTestData();
    renderWithProvider();
    await waitForOutlineLoaded();
    expect(collapseButton()).toBeInTheDocument();

    // Simulate screen resize
    await act(async () => {
      window.innerWidth = 500;
      window.dispatchEvent(new Event('resize'));
    });

    expect(collapseButton()).not.toBeInTheDocument();
  });

  it('does not collapse sidebar when only the window height changes', async () => {
    window.innerWidth = 500;
    window.innerHeight = 800;
    await initTestData();
    renderWithProvider();
    await waitForOutlineLoaded();

    // Mobile browsers fire `resize` while scrolling, when the URL bar shows/hides. Only the
    // height changes, and the sidebar must stay open so its content remains scrollable.
    await act(async () => {
      window.innerHeight = 650;
      window.dispatchEvent(new Event('resize'));
    });

    expect(collapseButton()).toBeInTheDocument();
  });

  it('does not collapse sidebar when resized to a width that still displays it', async () => {
    window.innerWidth = 1300;
    await initTestData();
    renderWithProvider();
    await waitForOutlineLoaded();

    await act(async () => {
      window.innerWidth = 1250;
      window.dispatchEvent(new Event('resize'));
    });

    expect(collapseButton()).toBeInTheDocument();
  });

  it('navigates to section or sequence level correctly on click by back/section button', async () => {
    const user = userEvent.setup();
    await initTestData();
    renderWithProvider();
    await waitForOutlineLoaded();

    const sidebarBackBtn = screen.queryByRole('button', { name: section.title });
    expect(sidebarBackBtn).toBeInTheDocument();
    expect(screen.getByRole('button', { name: new RegExp(`${sequence.title} , ${courseOutlineMessages.incompleteAssignment.defaultMessage}`) })).toBeInTheDocument();

    await user.click(sidebarBackBtn);
    expect(sidebarBackBtn).not.toBeInTheDocument();
    expect(screen.queryByText(messages.courseOutlineTitle.defaultMessage)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: new RegExp(`${section.title} , ${courseOutlineMessages.incompleteSection.defaultMessage}`) }));
    expect(screen.queryByRole('button', { name: section.title })).toBeInTheDocument();
  });
});
