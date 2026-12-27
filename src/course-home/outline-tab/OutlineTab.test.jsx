import { Factory } from 'rosie';
import {
  getAnalyticsService, getAppConfig, getAuthenticatedHttpClient, getSiteConfig, mergeAppConfig, runPageRules,
  setAuthenticatedUser, WidgetOperationTypes,
} from '@openedx/frontend-base';
import MockAdapter from 'axios-mock-adapter';
import Cookies from 'js-cookie';
import userEvent from '@testing-library/user-event';
import {
  act, fireEvent, screen, waitFor, within,
} from '@testing-library/react';

import { appId } from '@src/constants';
import { courseHomeMetaQuery } from '@src/course-home/data/apiHooks';
import routes from '@src/routes';
import { courseHomeSectionOutlineSlotId } from '@src/slots/CourseHomeSectionOutlineSlot';
import { courseOutlineTabNotificationsSlotId } from '@src/slots/CourseOutlineTabNotificationsSlot';
import { authenticatedUser } from '@src/tests/authenticatedUser';
import { mockLocation, preventNavigation } from '@src/tests/location';
import { renderRoutes } from '@src/tests/render';
import { addSlotOperations } from '@src/tests/slots';
import messages from './messages';

import { buildMinimalCourseBlocks } from '../../shared/data/__factories__/courseBlocks.factory';
import { appendBrowserTimezoneToUrl } from '../../utils';
import { CERT_STATUS_TYPE } from './alerts/certificate-status-alert/CertificateStatusAlert';

const { sendTrackEvent, sendTrackingLogEvent } = getAnalyticsService();

describe('Outline Tab', () => {
  let axiosMock;
  let router;

  const courseId = 'course-v1:edX+DemoX+Demo_Course';
  let courseMetadataUrl = `${getSiteConfig().lmsBaseUrl}/api/course_home/course_metadata/${courseId}`;
  courseMetadataUrl = appendBrowserTimezoneToUrl(courseMetadataUrl);
  const enrollmentUrl = `${getSiteConfig().lmsBaseUrl}/api/enrollment/v2/enrollment/`;
  const goalUrl = `${getSiteConfig().lmsBaseUrl}/api/course_home/save_course_goal`;
  const masqueradeUrl = `${getSiteConfig().lmsBaseUrl}/courses/${courseId}/masquerade`;
  const outlineUrl = `${getSiteConfig().lmsBaseUrl}/api/course_home/outline/${courseId}`;
  const proctoringInfoUrl = `${getAppConfig(appId).EXAMS_BASE_URL}/api/v1/student/course_id/${encodeURIComponent(courseId)}/onboarding?username=MockUser`;

  const defaultMetadata = Factory.build('courseHomeMetadata');
  const defaultTabData = Factory.build('outlineTabData');

  function setMetadata(attributes, options) {
    const courseMetadata = Factory.build('courseHomeMetadata', attributes, options);
    axiosMock.onGet(courseMetadataUrl).reply(200, courseMetadata);
  }

  function setTabData(attributes, options) {
    const outlineTabData = Factory.build('outlineTabData', attributes, options);
    axiosMock.onGet(outlineUrl).reply(200, outlineTabData);
  }

  const outlinePath = `/learning/course/${courseId}/home`;

  async function fetchAndRender(path = '', { waitForLoaded = true } = {}) {
    const search = path.includes('?') ? path.slice(path.indexOf('?')) : '';
    const { queryClient, router: renderedRouter } = renderRoutes(routes, `${outlinePath}${search}`);
    router = renderedRouter;
    if (waitForLoaded) {
      // The account activation modal hides the page behind it from the accessibility tree.
      await screen.findByRole('heading', { level: 1, hidden: true });
      await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
    }
    return queryClient;
  }

  // The lazy route's first load compiles the whole page, which can outlast findBy's timeout.
  beforeAll(() => import('./OutlineTab'));

  beforeEach(async () => {
    axiosMock = new MockAdapter(getAuthenticatedHttpClient());

    // Set defaults for network requests
    axiosMock.onGet(courseMetadataUrl).reply(200, defaultMetadata);
    axiosMock.onPost(enrollmentUrl).reply(200, {});
    axiosMock.onPost(goalUrl).reply(200, { header: 'Success' });
    axiosMock.onGet(masqueradeUrl).reply(200, { success: true });
    axiosMock.onGet(outlineUrl).reply(200, defaultTabData);
    axiosMock.onGet(proctoringInfoUrl).reply(200, {
      onboarding_status: 'created',
      onboarding_link: 'test',
      expiration_date: null,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('page rules', () => {
    it('reports no page-rule diagnostics', async () => {
      await fetchAndRender();
      // The private course alert loads lazily: wait for it, so the rules see it and it cannot load after the test.
      await screen.findByTestId('private-course-alert');
      expect(runPageRules(document)).toEqual([]);
    });
  });

  describe('Access denied', () => {
    it('waits for the outline data before rendering for a denied learner (no crash)', async () => {
      setMetadata({ course_access: { has_access: false, error_code: 'authentication_required' }, is_enrolled: false });
      let resolveOutline;
      axiosMock.onGet(outlineUrl).reply(() => new Promise((resolve) => {
        resolveOutline = resolve;
      }));

      const queryClient = await fetchAndRender('', { waitForLoaded: false });

      await waitFor(() => expect(queryClient.getQueryData(courseHomeMetaQuery(courseId).queryKey)).toBeDefined());
      expect(screen.getByRole('status')).toBeInTheDocument();

      await act(async () => {
        resolveOutline([200, Factory.build('outlineTabData')]);
      });
      expect(await screen.findByTestId('private-course-alert')).toBeInTheDocument();
    });
  });

  describe('Course Outline', () => {
    it('displays link to start course', async () => {
      await fetchAndRender();
      expect(screen.getByRole('link', { name: messages.start.defaultMessage })).toBeInTheDocument();
    });

    it('displays link to resume course', async () => {
      setTabData({
        resume_course: {
          has_visited_course: true,
          url: `${getSiteConfig().lmsBaseUrl}/courses/${courseId}/jump_to/block-v1:edX+Test+Block@12345abcde`,
        },
      });
      await fetchAndRender();
      expect(screen.getByRole('link', { name: 'Resume course' })).toBeInTheDocument();
    });

    it('expands section that contains resume block', async () => {
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { resumeBlock: true });
      setTabData({
        course_blocks: { blocks: courseBlocks.blocks },
      });
      await fetchAndRender();
      const expandedSectionNode = screen.getByRole('button', { name: /Incomplete section/ });
      expect(expandedSectionNode).toHaveAttribute('aria-expanded', 'true');
    });

    it('renders a widget appended to the notifications slot, with the course ID', async () => {
      const Notification = jest.fn(() => <p>Course announcement</p>);
      addSlotOperations([{
        slotId: courseOutlineTabNotificationsSlotId,
        id: 'org.example.notification',
        op: WidgetOperationTypes.APPEND,
        component: Notification,
      }]);
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { resumeBlock: true });
      setTabData({
        course_blocks: { blocks: courseBlocks.blocks },
      });
      await fetchAndRender();

      expect(screen.getByText('Course announcement')).toBeInTheDocument();
      expect(Notification.mock.lastCall[0]).toEqual({ courseId });
    });

    it('renders a widget that replaces the section outline instead of it', async () => {
      addSlotOperations([{
        slotId: courseHomeSectionOutlineSlotId,
        id: 'org.example.outline',
        op: WidgetOperationTypes.REPLACE,
        relatedId: 'defaultContent',
        element: <p>Custom outline</p>,
      }]);
      await fetchAndRender();

      expect(screen.getByText('Custom outline')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Incomplete section/ })).not.toBeInTheDocument();
    });

    it('renders no section outline when an operation removes it', async () => {
      addSlotOperations([{
        slotId: courseHomeSectionOutlineSlotId,
        op: WidgetOperationTypes.REMOVE,
        relatedId: 'defaultContent',
      }]);
      await fetchAndRender();

      expect(screen.getByRole('button', { name: 'Expand all sections' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Incomplete section/ })).not.toBeInTheDocument();
    });

    it('handles expand/collapse all button click', async () => {
      const user = userEvent.setup();
      await fetchAndRender();
      // Button renders as "Expand all", announced as "Expand all sections"
      const expandButton = screen.getByRole('button', { name: 'Expand all sections' });
      expect(expandButton).toHaveTextContent('Expand all');

      // Section initially renders collapsed
      const collapsedSectionNode = screen.getByRole('button', { name: /Incomplete section/ });
      expect(collapsedSectionNode).toHaveAttribute('aria-expanded', 'false');

      // Click to expand section
      await user.click(expandButton);
      await waitFor(() => expect(collapsedSectionNode).toHaveAttribute('aria-expanded', 'true'));
      expect(expandButton).toHaveAccessibleName('Collapse all sections');
      expect(expandButton).toHaveTextContent('Collapse all');

      // Click to collapse section
      await user.click(expandButton);
      await waitFor(() => expect(collapsedSectionNode).toHaveAttribute('aria-expanded', 'false'));
    });

    it('displays correct icon for complete assignment', async () => {
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { complete: true });
      setTabData({
        course_blocks: { blocks: courseBlocks.blocks },
      });
      await fetchAndRender();
      expect(screen.getByLabelText('Completed section')).toBeInTheDocument();
    });

    it('displays correct icon for incomplete assignment', async () => {
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { complete: false });
      setTabData({
        course_blocks: { blocks: courseBlocks.blocks },
      });
      await fetchAndRender();
      expect(screen.getByLabelText('Incomplete section')).toBeInTheDocument();
    });

    it('SequenceLink displays link', async () => {
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { resumeBlock: true });
      setTabData({
        course_blocks: { blocks: courseBlocks.blocks },
      });
      await fetchAndRender();

      const sequenceLink = screen.getByText('Title of Sequence');
      expect(sequenceLink.getAttribute('href')).toContain(`/course/${courseId}`);
    });

    it('formats a sequence due date in the user_timezone from the course metadata', async () => {
      // Tests run in UTC (global-setup.js), so a non-UTC preference distinguishes the
      // preference from the browser fallback.
      setMetadata({ user_timezone: 'Asia/Tokyo' });
      const sequenceBlocks = [Factory.build(
        'block',
        { display_name: 'Title of Sequence', due: '2030-04-01T12:00:00Z', type: 'sequential' },
        { courseId },
      )];
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { resumeBlock: true, sequenceBlocks });
      setTabData({
        course_blocks: { blocks: courseBlocks.blocks },
      });
      await fetchAndRender();

      expect(screen.getByText('due Apr 1, 2030, 9:00 PM GMT+9')).toBeInTheDocument();
    });
  });

  describe('Suggested schedule alerts', () => {
    const dateBlocks = [
      {
        assignment_type: 'Homework',
        date: '2010-08-20T05:59:40.942669Z',
        date_type: 'assignment-due-date',
        description: '',
        learner_has_access: true,
        title: 'Missed assignment',
        extra_info: null,
      },
    ];

    beforeEach(() => {
      setMetadata({ is_enrolled: true, is_self_paced: true });
      setTabData({
        dates_banner_info: {
          content_type_gating_enabled: true,
          missed_deadlines: true,
          missed_gated_content: true,
          verified_upgrade_link: 'http://localhost:18130/basket/add/?sku=8CF08E5',
        },
      }, { date_blocks: dateBlocks });
    });

    it('renders UpgradeToShiftDatesAlert', async () => {
      await fetchAndRender();

      expect(screen.getByText('It looks like you missed some important deadlines based on our suggested schedule.')).toBeInTheDocument();
      expect(screen.getByText('To keep yourself on track, you can update this schedule and shift the past due assignments into the future. Don’t worry—you won’t lose any of the progress you’ve made when you shift your due dates.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Upgrade to shift due dates' })).toBeInTheDocument();
    });

    it('sends analytics event onClick of upgrade button in UpgradeToShiftDatesAlert', async () => {
      mockLocation({ replace: jest.fn() });
      await fetchAndRender();
      sendTrackEvent.mockClear();

      const upgradeButton = screen.getByRole('button', { name: 'Upgrade to shift due dates' });
      fireEvent.click(upgradeButton);

      expect(sendTrackEvent).toHaveBeenCalledTimes(1);
      expect(sendTrackEvent).toHaveBeenCalledWith('edx.bi.ecommerce.upsell_links_clicked', {
        org_key: 'edX',
        courserun_key: courseId,
        linkCategory: 'personalized_learner_schedules',
        linkName: 'course_home_upgrade_shift_dates',
        linkType: 'button',
        pageName: 'course_home',
      });
    });

    it('handles shift due dates click', async () => {
      const user = userEvent.setup();
      setTabData(
        { dates_banner_info: { missed_deadlines: true, missed_gated_content: false } },
        { date_blocks: dateBlocks },
      );
      await fetchAndRender();

      const button = await screen.findByRole('button', { name: 'Shift due dates' });

      axiosMock.onPost(`${getSiteConfig().lmsBaseUrl}/api/course_experience/v1/reset_course_deadlines`)
        .reply(200, { header: 'Dates shifted' });
      setTabData(
        { dates_banner_info: { missed_deadlines: false, missed_gated_content: false } },
        { date_blocks: dateBlocks },
      );

      await user.click(button);

      await waitFor(() => expect(screen.queryByRole('button', { name: 'Shift due dates' })).not.toBeInTheDocument());
    });
  });

  describe('Welcome Message', () => {
    beforeEach(() => {
      setMetadata({ is_enrolled: true });
    });

    it('does not render show more/less button under 100 words', async () => {
      await fetchAndRender();
      expect(screen.getByTestId('alert-container-welcome')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Show more' })).not.toBeInTheDocument();
    });

    describe('over 100 words', () => {
      beforeEach(async () => {
        setTabData({
          welcome_message_html: '<p>'
            + 'This is a test welcome message that happens to be longer than one hundred words. We hope it will be shortened.'
            + 'This is a test welcome message that happens to be longer than one hundred words. We hope it will be shortened.'
            + 'This is a test welcome message that happens to be longer than one hundred words. We hope it will be shortened.'
            + 'This is a test welcome message that happens to be longer than one hundred words. We hope it will be shortened.'
            + 'This is a test welcome message that happens to be longer than one hundred words. We hope it will be shortened.'
            + '</p>',
        });
        await fetchAndRender();
      });

      it('shortens message', async () => {
        expect(screen.getByTestId('short-welcome-message-iframe')).toBeInTheDocument();
        const showMoreButton = screen.queryByRole('button', { name: 'Show More' });
        expect(showMoreButton).toBeInTheDocument();
      });

      it('renders show more/less button and handles click', async () => {
        const user = userEvent.setup();
        expect(screen.getByTestId('alert-container-welcome')).toBeInTheDocument();
        let showMoreButton = screen.getByRole('button', { name: 'Show More' });
        expect(showMoreButton).toBeInTheDocument();

        await user.click(showMoreButton);
        let showLessButton = screen.getByRole('button', { name: 'Show Less' });
        expect(showLessButton).toBeInTheDocument();
        expect(screen.getByTestId('long-welcome-message-iframe')).toBeInTheDocument();

        await user.click(showLessButton);
        showLessButton = screen.queryByRole('button', { name: 'Show Less' });
        expect(showLessButton).not.toBeInTheDocument();
        showMoreButton = screen.getByRole('button', { name: 'Show More' });
        expect(showMoreButton).toBeInTheDocument();
      });

      it('dismisses message', async () => {
        expect(screen.getByTestId('alert-container-welcome')).toBeInTheDocument();
        const dismissButton = screen.queryByRole('button', { name: 'Dismiss' });
        const expandButton = screen.queryByRole('button', { name: 'Expand all sections' });

        fireEvent.click(dismissButton);

        expect(expandButton).toHaveFocus();

        expect(screen.queryByText('Welcome Message')).toBeNull();
      });
    });

    it('ignores comments and misformatted HTML', async () => {
      setTabData({
        welcome_message_html: '<p class="additional-spaces-in-tag"   >'
          + '<!-- Even if the welcome_message_html length is above the limit because of comments, we hope it will not be shortened. -->'
          + '<!-- Even if the welcome_message_html length is above the limit because of comments, we hope it will not be shortened. -->'
          + 'Test welcome message that happens to be longer than one hundred words because of comments but displayed content is less.'
          + 'It should not be shortened.'
          + '<!-- Even if the welcome_message_html length is above the limit because of comments, we hope it will not be shortened. -->'
          + '<!-- Even if the welcome_message_html length is above the limit because of comments, we hope it will not be shortened. -->'
          + '</p>',
      });
      await fetchAndRender();
      const showMoreButton = screen.queryByRole('button', { name: 'Show More' });
      expect(showMoreButton).not.toBeInTheDocument();
    });

    it('does not display if no update available', async () => {
      setTabData({ welcome_message_html: null });
      await fetchAndRender();
      expect(screen.queryByTestId('alert-container-welcome')).not.toBeInTheDocument();
    });
  });

  describe('Course Dates', () => {
    it('renders when course date blocks are populated', async () => {
      const startDate = new Date();
      startDate.setHours(startDate.getHours() + 1);
      setMetadata({ is_enrolled: true });
      setTabData({}, {
        date_blocks: [
          {
            date_type: 'course-start-date',
            date: startDate.toISOString(),
            title: 'Start',
          },
        ],
      });
      await fetchAndRender();
      expect(screen.getByRole('heading', { name: 'Important dates' })).toBeInTheDocument();
    });

    it('does not render when course date blocks are not populated', async () => {
      setMetadata({ is_enrolled: true });
      await fetchAndRender();
      expect(screen.queryByRole('heading', { name: 'Important dates' })).not.toBeInTheDocument();
    });

    it('sends analytics event onClick of upgrade link', async () => {
      const now = new Date();
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      setMetadata({ is_enrolled: true });
      setTabData({}, {
        date_blocks: [
          {
            date_type: 'verified-upgrade-deadline',
            date: tomorrow.toISOString(),
            link: 'https://example.com/upgrade',
            link_text: 'Upgrade to Verified Certificate',
            title: 'Verification Upgrade Deadline',
          },
        ],
      });
      await fetchAndRender();
      sendTrackEvent.mockClear();

      const upgradeLink = screen.getByRole('link', { name: 'Upgrade to Verified Certificate' });
      preventNavigation(upgradeLink);
      fireEvent.click(upgradeLink);

      expect(sendTrackEvent).toHaveBeenCalledTimes(1);
      expect(sendTrackEvent).toHaveBeenCalledWith('edx.bi.ecommerce.upsell_links_clicked', {
        org_key: 'edX',
        courserun_key: courseId,
        linkCategory: '(none)',
        linkName: 'course_home_dates',
        linkType: 'link',
        pageName: 'course_home',
      });
    });
  });

  describe('Start or Resume Course Card', () => {
    it('renders startOrResumeCourseCard', async () => {
      await fetchAndRender();
      expect(screen.queryByTestId('start-resume-card')).toBeInTheDocument();
    });
  });

  describe('Weekly Learning Goal', () => {
    it('does not post goals while masquerading', async () => {
      setMetadata({ is_enrolled: true, original_user_is_staff: true });
      setTabData({
        course_goals: {
          weekly_learning_goal_enabled: true,
        },
      });
      await fetchAndRender();
      const button = screen.getByTestId('weekly-learning-goal-input-Regular');
      fireEvent.click(button);
      expect(axiosMock.history.post.some(req => req.url.includes('save_course_goal'))).toBe(false);
    });

    it('post goal via query param', async () => {
      setTabData({
        course_goals: {
          weekly_learning_goal_enabled: true,
        },
      });
      sendTrackEvent.mockClear();

      await fetchAndRender('http://localhost/?weekly_goal=3');
      await waitFor(() => expect(
        axiosMock.history.post.filter(req => req.url.includes('save_course_goal')),
      ).toHaveLength(1));
      expect(sendTrackEvent).toHaveBeenCalledWith('enrollment.email.clicked.setgoal', {});
    });

    it('takes weekly_goal out of the address once the goal is saved', async () => {
      setTabData({
        course_goals: {
          weekly_learning_goal_enabled: true,
        },
      });

      await fetchAndRender('http://localhost/?weekly_goal=3');
      await waitFor(() => expect(router.state.location.search).toBe(''));
      // The address is rewritten in place: the reader stays where they are.
      expect(router.state.preventScrollReset).toBe(true);

      expect(axiosMock.history.post.filter(req => req.url.includes('save_course_goal'))).toHaveLength(1);
    });

    it('emit start course event via query param', async () => {
      sendTrackEvent.mockClear();
      await fetchAndRender('http://localhost/?start_course=1');
      expect(sendTrackEvent).toHaveBeenCalledWith('enrollment.email.clicked.startcourse', {});
    });

    it('sends the start course event once and takes start_course out of the address', async () => {
      sendTrackEvent.mockClear();
      await fetchAndRender('http://localhost/?start_course=1');
      await waitFor(() => expect(new URLSearchParams(router.state.location.search).has('start_course')).toBe(false));

      expect(router.state.historyAction).toBe('REPLACE');
      expect(router.state.preventScrollReset).toBe(true);
      expect(sendTrackEvent.mock.calls.filter(([name]) => name === 'enrollment.email.clicked.startcourse')).toHaveLength(1);
    });

    describe('weekly learning goal is not set', () => {
      beforeEach(async () => {
        setTabData({
          course_goals: {
            weekly_learning_goal_enabled: true,
          },
        });

        await fetchAndRender();
      });

      it('renders weekly learning goal card', async () => {
        expect(screen.queryByTestId('weekly-learning-goal-card')).toBeInTheDocument();
      });

      it.each(['Casual', 'Regular', 'Intense'])('shows the flag image on the %s goal button', (level) => {
        const image = screen.getByTestId(`weekly-learning-goal-input-${level}`).querySelector('img');

        expect(image).toHaveAttribute('src', 'SvgURL');
        expect(image).toHaveAttribute('alt', '');
      });

      it('disables the subscribe button if no goal is set', async () => {
        expect(screen.getByLabelText(messages.setGoalReminder.defaultMessage)).toBeDisabled();
      });

      it.each([
        { level: 'Casual', days: 1 },
        { level: 'Regular', days: 3 },
        { level: 'Intense', days: 5 },
      ])('calls the API with a goal of $days when $level goal is clicked', async ({ level, days }) => {
        // click on Casual goal
        const button = await screen.queryByTestId(`weekly-learning-goal-input-${level}`);
        fireEvent.click(button);
        // Verify the request was made
        await waitFor(() => {
          expect(axiosMock.history.post[0].url).toMatch(goalUrl);
          // subscribe is turned on automatically
          expect(axiosMock.history.post[0].data).toMatch(`{"course_id":"${courseId}","days_per_week":${days},"subscribed_to_reminders":true}`);
          // verify that the additional info about subscriptions shows up
          expect(screen.queryByText(messages.goalReminderDetail.defaultMessage)).toBeInTheDocument();
        });
        expect(screen.getByLabelText(messages.setGoalReminder.defaultMessage)).toBeEnabled();
      });

      it('shows and hides subscribe to reminders additional text', async () => {
        const button = await screen.getByTestId('weekly-learning-goal-input-Regular');
        fireEvent.click(button);
        // Verify the request was made
        await waitFor(() => {
          expect(axiosMock.history.post[0].url).toMatch(goalUrl);
          // subscribe is turned on automatically
          expect(axiosMock.history.post[0].data).toMatch(`{"course_id":"${courseId}","days_per_week":3,"subscribed_to_reminders":true}`);
          // verify that the additional info about subscriptions shows up
          expect(screen.queryByText(messages.goalReminderDetail.defaultMessage)).toBeInTheDocument();
        });
        expect(screen.getByLabelText(messages.setGoalReminder.defaultMessage)).toBeEnabled();

        // Click on subscribe to reminders toggle
        const subscriptionSwitch = await screen.getByRole('switch', { name: messages.setGoalReminder.defaultMessage });
        expect(subscriptionSwitch).toBeInTheDocument();

        fireEvent.click(subscriptionSwitch);
        await waitFor(() => {
          expect(axiosMock.history.post[1].url).toMatch(goalUrl);
          expect(axiosMock.history.post[1].data)
            .toMatch(`{"course_id":"${courseId}","days_per_week":3,"subscribed_to_reminders":false}`);
        });

        // verify that the additional info about subscriptions gets hidden
        expect(screen.queryByText(messages.goalReminderDetail.defaultMessage)).not.toBeInTheDocument();
      });
    });

    it('has button for weekly learning goal selected', async () => {
      setTabData({
        course_goals: {
          weekly_learning_goal_enabled: true,
          selected_goal: {
            subscribed_to_reminders: true,
            days_per_week: 3,
          },
        },
      });
      await fetchAndRender();

      const button = await screen.queryByTestId('weekly-learning-goal-input-Regular');
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass('flag-button-selected');
    });

    it('renders weekly learning goal card if ProctoringInfoPanel is not shown', async () => {
      setTabData({
        course_goals: {
          weekly_learning_goal_enabled: true,
        },
      });
      axiosMock.onGet(proctoringInfoUrl).reply(404);
      await fetchAndRender();
      expect(screen.queryByTestId('weekly-learning-goal-card')).toBeInTheDocument();
    });

    it('renders weekly learning goal card if ProctoringInfoPanel is not enabled', async () => {
      setTabData({
        course_goals: {
          weekly_learning_goal_enabled: true,
          enableProctoredExams: false,
        },
      });
      await fetchAndRender();
      expect(screen.queryByTestId('weekly-learning-goal-card')).toBeInTheDocument();
    });

    it('renders weekly learning goal card if ProctoringInfoPanel is enabled', async () => {
      setTabData({
        course_goals: {
          weekly_learning_goal_enabled: true,
          enableProctoredExams: true,
        },
      });
      await fetchAndRender();
      expect(screen.queryByTestId('weekly-learning-goal-card')).toBeInTheDocument();
    });
  });

  describe('Course Handouts', () => {
    it('renders title when handouts are available', async () => {
      await fetchAndRender();
      expect(screen.queryByRole('heading', { name: 'Course Handouts' })).toBeInTheDocument();
    });

    it('does not display title if no handouts available', async () => {
      setTabData({ handouts_html: null });
      await fetchAndRender();
      expect(screen.queryByRole('heading', { name: 'Course Handouts' })).not.toBeInTheDocument();
    });
  });

  describe('Course Tools', () => {
    it('renders title when tools are available', async () => {
      await fetchAndRender();
      expect(screen.getByRole('heading', { name: 'Course Tools' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Bookmarks' })).toBeInTheDocument();
    });

    it('does not render title when tools are not available', async () => {
      setTabData({
        course_tools: [],
      });
      await fetchAndRender();
      expect(screen.queryByRole('heading', { name: 'Course Tools' })).not.toBeInTheDocument();
    });
  });

  describe('Alert List', () => {
    describe('Private Course Alert', () => {
      it('does not display alert for enrolled user', async () => {
        setMetadata({ is_enrolled: true });
        await fetchAndRender();
        expect(screen.queryByRole('button', { name: 'Enroll now' })).not.toBeInTheDocument();
        expect(screen.queryByText('to access the full course')).not.toBeInTheDocument();
      });

      it('does not display enrollment button if enrollment is not available', async () => {
        setTabData({
          enroll_alert: {
            can_enroll: false,
          },
        });
        await fetchAndRender();

        const alert = await screen.findByTestId('private-course-alert');
        expect(alert).toHaveAttribute('role', 'alert');

        expect(screen.queryByRole('button', { name: 'Enroll now' })).not.toBeInTheDocument();
        expect(screen.getByText('You must be enrolled in the course to see course content.')).toBeInTheDocument();
      });

      it('displays alert for unenrolled user', async () => {
        await fetchAndRender();

        const alert = await screen.findByTestId('private-course-alert');
        expect(alert).toHaveAttribute('role', 'alert');

        expect(screen.getByRole('button', { name: 'Enroll now' })).toBeInTheDocument();
      });

      it('handles button click', async () => {
        const { reload } = mockLocation({ reload: jest.fn() });
        await fetchAndRender();

        const button = await screen.findByRole('button', { name: 'Enroll now' });
        fireEvent.click(button);
        await waitFor(() => expect(axiosMock.history.post).toHaveLength(1));
        expect(axiosMock.history.post[0].data)
          .toEqual(JSON.stringify({ course_details: { course_id: courseId } }));
        expect(reload).toHaveBeenCalledTimes(1);
      });
    });

    // The user messages provider takes the flash messages out of local storage when it mounts; the outline mounts
    // the only copy of it on the page.
    describe('Flash messages', () => {
      const flashMessagesKey = 'UserMessagesProvider.flashMessages';
      const storedFlashMessages = () => JSON.parse(localStorage.getItem(flashMessagesKey));

      afterEach(() => {
        localStorage.removeItem(flashMessagesKey);
      });

      it('keeps the enrollment success message for after the reload', async () => {
        const { reload } = mockLocation({ reload: jest.fn() });
        await fetchAndRender();

        fireEvent.click(await screen.findByRole('button', { name: 'Enroll now' }));
        await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));

        expect(storedFlashMessages()).toEqual([expect.objectContaining({
          flash: true, text: 'You\'ve successfully enrolled in this course!', type: 'success', topic: 'outline',
        })]);
      });

      it('shows the enrollment success message once the page has reloaded', async () => {
        const { reload } = mockLocation({ reload: jest.fn() });
        const { unmount } = renderRoutes(routes, outlinePath);
        fireEvent.click(await screen.findByRole('button', { name: 'Enroll now' }));
        await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
        expect(screen.queryByText('You\'ve successfully enrolled in this course!')).not.toBeInTheDocument();

        // The reload: the page mounts again.
        unmount();
        renderRoutes(routes, outlinePath);

        expect(await screen.findAllByText('You\'ve successfully enrolled in this course!')).toHaveLength(1);
        expect(await screen.findByTestId('private-course-alert')).toBeInTheDocument();
      });

      it('shows a flash message exactly once after a reload, and not after the next one', async () => {
        // What the enrollment flow stores, on the topic the outline shows above the page.
        localStorage.setItem(flashMessagesKey, JSON.stringify([{
          dismissible: true, flash: true, text: 'A flash message', type: 'success', topic: 'outline',
        }]));
        const { unmount } = renderRoutes(routes, outlinePath);

        expect(await screen.findAllByText('A flash message')).toHaveLength(1);
        expect(await screen.findByTestId('private-course-alert')).toBeInTheDocument();
        expect(storedFlashMessages()).toBeNull();

        unmount();
        renderRoutes(routes, outlinePath);
        expect(await screen.findByTestId('private-course-alert')).toBeInTheDocument();
        expect(screen.queryByText('A flash message')).not.toBeInTheDocument();
      });
    });

    describe('Access Expiration Alert', () => {
      it('renders page banner on masquerade', async () => {
        setMetadata({ is_enrolled: true, original_user_is_staff: true });
        setTabData({
          access_expiration: {
            expiration_date: '2020-01-01T12:00:00Z',
            masquerading_expired_course: true,
          },
        });
        await fetchAndRender();
        // The banner is loaded lazily, so it can arrive after the page has rendered.
        expect(await screen.findByText('This learner no longer has access to this course. Their access expired on', { exact: false })).toBeInTheDocument();
        expect(screen.getByText('1/1/2020', { exact: false })).toBeInTheDocument();
      });

      it('does not render banner when not masquerading', async () => {
        setMetadata({ is_enrolled: true, original_user_is_staff: true });
        setTabData({
          access_expiration: {
            expiration_date: '2020-01-01T12:00:00Z',
            masquerading_expired_course: false,
          },
        });
        await fetchAndRender();
        expect(screen.queryByText('This learner no longer has access to this course. Their access expired on', { exact: false })).not.toBeInTheDocument();
      });
    });

    describe('Course Start Alert', () => {
      // Only appears if enrolled and before start of course
      it('appears several days out', async () => {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() + 100);
        setMetadata({ is_enrolled: true, start: '2999-01-01T00:00:00Z' });
        await fetchAndRender();
        const node = await screen.findByText('Course starts', { exact: false });
        expect(node.textContent).toMatch(/.* on .*/); // several days away uses "on" before date
      });

      it('appears today', async () => {
        const startDate = new Date();
        startDate.setHours(startDate.getHours() + 1);
        setMetadata({ is_enrolled: true, start: startDate });
        await fetchAndRender();
        const node = await screen.findByText('Course starts', { exact: false });
        expect(node.textContent).toMatch(/.* at .*/); // same day uses "at" before date
      });
    });

    describe('Course End Alert', () => {
      // Only appears if enrolled and within 14 days before the end of course
      it('appears several days out', async () => {
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 13);
        setMetadata({ is_enrolled: true });
        setTabData({}, {
          date_blocks: [
            {
              date_type: 'course-end-date',
              date: endDate.toISOString(),
              title: 'End',
            },
          ],
        });
        await fetchAndRender();
        const node = await screen.findByText('This course is ending', { exact: false });
        expect(node.textContent).toMatch(/.* on .*/); // several days away uses "on" before date
      });

      it('appears today', async () => {
        const endDate = new Date();
        endDate.setHours(endDate.getHours() + 1);
        setMetadata({ is_enrolled: true });
        setTabData({}, {
          date_blocks: [
            {
              date_type: 'course-end-date',
              date: endDate.toISOString(),
              title: 'End',
            },
          ],
        });
        await fetchAndRender();
        const node = await screen.findByText('This course is ending', { exact: false });
        expect(node.textContent).toMatch(/.* at .*/); // same day uses "at" before date
      });

      it('formats the course end date in the user_timezone from the course metadata', async () => {
        // Tests run in UTC, so a non-UTC preference distinguishes the preference
        // from the browser fallback. 20:00 UTC is 05:00 the next day in
        // Asia/Tokyo, so the two zones put the course end on different days.
        const endDate = new Date();
        endDate.setUTCDate(endDate.getUTCDate() + 7);
        endDate.setUTCHours(20, 0, 0, 0);
        const format = (timeZone) => new Intl.DateTimeFormat('en-US', {
          day: 'numeric', month: 'short', timeZone, year: 'numeric',
        }).format(endDate);
        setMetadata({ is_enrolled: true, user_timezone: 'Asia/Tokyo' });
        setTabData({}, {
          date_blocks: [
            {
              date_type: 'course-end-date',
              date: endDate.toISOString(),
              title: 'End',
            },
          ],
        });
        await fetchAndRender();
        const node = await screen.findByText('This course is ending', { exact: false });
        expect(node.textContent).toContain(format('Asia/Tokyo'));
        expect(node.textContent).not.toContain(format('UTC'));
      });
    });

    describe('Certificate Available Alert', () => {
      // Must satisfy two conditions for alert to appear: enrolled and between course end and cert availability
      it('appears', async () => {
        const now = new Date();
        const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        setMetadata({ is_enrolled: true });
        setTabData({
          cert_data: {
            cert_status: CERT_STATUS_TYPE.EARNED_NOT_AVAILABLE,
            cert_web_view_url: null,
            certificate_available_date: tomorrow.toISOString(),
          },
        }, {
          date_blocks: [
            {
              date_type: 'course-end-date',
              date: yesterday.toISOString(),
              title: 'End',
            },
            {
              date_type: 'certificate-available-date',
              date: tomorrow.toISOString(),
              title: 'Cert Available',
            },
          ],
        });
        await fetchAndRender();
        expect(await screen.findByText('Your grade and certificate status will be available soon.')).toBeInTheDocument();
      });
      it('formats the certificate dates in the user_timezone from the course metadata', async () => {
        // Tests run in UTC, so a non-UTC preference distinguishes the preference
        // from the browser fallback. 20:00 UTC is 05:00 the next day in
        // Asia/Tokyo, so the two zones put each date on a different day.
        setMetadata({ is_enrolled: true, user_timezone: 'Asia/Tokyo' });
        setTabData({
          cert_data: {
            cert_status: CERT_STATUS_TYPE.EARNED_NOT_AVAILABLE,
            cert_web_view_url: null,
            certificate_available_date: '2030-04-10T20:00:00Z',
          },
        }, {
          date_blocks: [
            {
              date_type: 'course-end-date',
              date: '2030-04-01T20:00:00Z',
              title: 'End',
            },
            {
              date_type: 'certificate-available-date',
              date: '2030-04-10T20:00:00Z',
              title: 'Cert Available',
            },
          ],
        });
        await fetchAndRender();
        const node = await screen.findByText('This course ends on', { exact: false });
        expect(node.textContent).toContain('April 2, 2030');
        expect(node.textContent).toContain('April 11, 2030');
        expect(node.textContent).not.toContain('April 1, 2030');
        expect(node.textContent).not.toContain('April 10, 2030');
      });
      it('renders verification alert', async () => {
        const now = new Date();
        const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        setMetadata({ is_enrolled: true });
        setTabData({
          cert_data: {
            cert_status: CERT_STATUS_TYPE.UNVERIFIED,
            cert_web_view_url: null,
          },
        }, {
          date_blocks: [
            {
              date_type: 'course-end-date',
              date: yesterday.toISOString(),
              title: 'End',
            },
            {
              date_type: 'certificate-available-date',
              date: tomorrow.toISOString(),
              title: 'Cert Available',
            },
            {
              date_type: 'verification-deadline-date',
              date: tomorrow.toISOString(),
              link_text: 'Verify',
              title: 'Verification Upgrade Deadline',
            },
          ],
        });
        await fetchAndRender();
        expect(screen.queryByText('Verify your identity to qualify for a certificate.')).toBeInTheDocument();
      });
      it('renders non passing grade', async () => {
        const now = new Date();
        const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        setMetadata({ is_enrolled: true });
        setTabData({
          cert_data: {},
          user_has_passing_grade: false,
          has_ended: true,
          enrollment_mode: 'verified',
        }, {
          date_blocks: [
            {
              date_type: 'course-end-date',
              date: yesterday.toISOString(),
              title: 'End',
            },
            {
              date_type: 'certificate-available-date',
              date: tomorrow.toISOString(),
              title: 'Cert Available',
            },
            {
              date_type: 'verification-deadline-date',
              date: tomorrow.toISOString(),
              link_text: 'Verify',
              title: 'Verification Upgrade Deadline',
            },
          ],
        });
        await fetchAndRender();
        screen.getAllByText('You are not yet eligible for a certificate');
        expect(screen.queryByText('You are not yet eligible for a certificate')).toBeInTheDocument();
      });
      it('tracks request cert button', async () => {
        sendTrackEvent.mockClear();
        const now = new Date();
        const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        setMetadata({ is_enrolled: true });
        setTabData({
          cert_data: {
            cert_status: CERT_STATUS_TYPE.REQUESTING,
            cert_web_view_url: null,
          },
        }, {
          date_blocks: [
            {
              date_type: 'course-end-date',
              date: yesterday.toISOString(),
              title: 'End',
            },
            {
              date_type: 'certificate-available-date',
              date: tomorrow.toISOString(),
              title: 'Cert Available',
            },
            {
              date_type: 'verification-deadline-date',
              date: tomorrow.toISOString(),
              link_text: 'Verify',
              title: 'Verification Upgrade Deadline',
            },
          ],
        });
        await fetchAndRender();
        sendTrackEvent.mockClear();
        const requestingButton = screen.getByRole('button', { name: 'Request certificate' });
        fireEvent.click(requestingButton);
        expect(sendTrackEvent).toHaveBeenCalledTimes(1);
        expect(sendTrackEvent).toHaveBeenCalledWith(
          'edx.ui.lms.course_outline.certificate_alert_request_cert_button.clicked',
          {
            courserun_key: courseId,
            is_staff: false,
            org_key: 'edX',
          },
        );
      });

      it('tracks unverified cert button', async () => {
        sendTrackEvent.mockClear();
        const now = new Date();
        const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        setMetadata({ is_enrolled: true });
        setTabData({
          cert_data: {
            cert_status: CERT_STATUS_TYPE.UNVERIFIED,
            cert_web_view_url: null,
          },
        }, {
          date_blocks: [
            {
              date_type: 'course-end-date',
              date: yesterday.toISOString(),
              title: 'End',
            },
            {
              date_type: 'certificate-available-date',
              date: tomorrow.toISOString(),
              title: 'Cert Available',
            },
            {
              date_type: 'verification-deadline-date',
              date: tomorrow.toISOString(),
              link_text: 'Verify',
              title: 'Verification Upgrade Deadline',
            },
          ],
        });
        await fetchAndRender();
        sendTrackEvent.mockClear();
        const requestingButton = screen.getByRole('link', { name: 'Verify my ID' });
        preventNavigation(requestingButton);
        fireEvent.click(requestingButton);
        expect(sendTrackEvent).toHaveBeenCalledTimes(1);
        expect(sendTrackEvent).toHaveBeenCalledWith(
          'edx.ui.lms.course_outline.certificate_alert_unverified_button.clicked',
          {
            courserun_key: courseId,
            is_staff: false,
            org_key: 'edX',
          },
        );
      });
    });

    describe('Scheduled Content Alert', () => {
      it('appears correctly', async () => {
        const now = new Date();
        const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { hasScheduledContent: true });
        const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        setMetadata({ is_enrolled: true });
        setTabData({
          course_blocks: { blocks: courseBlocks.blocks },
          date_blocks: [
            {
              date_type: 'course-end-date',
              date: tomorrow.toISOString(),
              title: 'End',
            },
          ],
        });
        await fetchAndRender();
        expect(await screen.findByText('More content is coming soon!')).toBeInTheDocument();
      });
    });
    describe('Scheduled Content Alert not present without courseBlocks', () => {
      it('appears correctly', async () => {
        const now = new Date();
        const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        setMetadata({ is_enrolled: true });
        setTabData({
          course_blocks: null,
          date_blocks: [
            {
              date_type: 'course-end-date',
              date: tomorrow.toISOString(),
              title: 'End',
            },
          ],
        });
        await fetchAndRender();
        expect(screen.getByRole('link', { name: messages.start.defaultMessage })).toBeInTheDocument();
        expect(screen.queryByText('More content is coming soon!')).not.toBeInTheDocument();
      });
    });
  });

  describe('Certificate (web) Complete Alert', () => {
    it('appears', async () => {
      const now = new Date();
      const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      setMetadata({ is_enrolled: true });
      setTabData({
        cert_data: {
          cert_status: CERT_STATUS_TYPE.DOWNLOADABLE,
          cert_web_view_url: 'certificate/testuuid',
          certificate_available_date: null,
        },
      }, {
        date_blocks: [
          {
            date_type: 'course-end-date',
            date: yesterday.toISOString(),
            title: 'End',
          },
        ],
      });
      await fetchAndRender();
      expect(screen.queryByText('Congratulations! Your certificate is ready.')).toBeInTheDocument();
    });
  });

  describe('Requesting Certificate Alert', () => {
    it('appears', async () => {
      const now = new Date();
      const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      setMetadata({ is_enrolled: true });
      setTabData({
        cert_data: {
          cert_status: CERT_STATUS_TYPE.REQUESTING,
          cert_web_view_url: null,
          certificate_available_date: null,
        },
      }, {
        date_blocks: [
          {
            date_type: 'course-end-date',
            date: yesterday.toISOString(),
            title: 'End',
          },
        ],
      });
      await fetchAndRender();
      expect(screen.queryByText('Congratulations! Your certificate is ready.')).toBeInTheDocument();
      expect(screen.queryByText('Request certificate')).toBeInTheDocument();
    });
  });

  describe('Proctoring Info Panel', () => {
    const onboardingReleaseDate = new Date();
    onboardingReleaseDate.setDate(new Date().getDate() - 7);

    it('defers the weekly learning goal card until the proctoring info has settled', async () => {
      let resolveProctoringInfo;
      axiosMock.onGet(proctoringInfoUrl).reply(() => new Promise((resolve) => {
        resolveProctoringInfo = resolve;
      }));
      setTabData({
        enable_proctored_exams: true,
        course_goals: { weekly_learning_goal_enabled: true },
      });
      await fetchAndRender();

      expect(screen.queryByTestId('weekly-learning-goal-card')).not.toBeInTheDocument();

      await act(async () => {
        resolveProctoringInfo([200, {}]);
      });

      expect(await screen.findByTestId('weekly-learning-goal-card')).toBeInTheDocument();
      expect(screen.queryByText('This course contains proctored exams')).not.toBeInTheDocument();
    });

    it('appears', async () => {
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByRole('link', { name: 'Review instructions and system requirements' })).toBeInTheDocument();
    });

    it('appears for verified', async () => {
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: 'verified',
        onboarding_link: 'test',
        expiration_date: null,
        onboarding_release_date: onboardingReleaseDate.toISOString(),
      });
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByRole('link', { name: 'Complete Onboarding' })).not.toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Review instructions and system requirements' })).toBeInTheDocument();
      expect(screen.queryByText('You must complete the onboarding process prior to taking any proctored exam.')).not.toBeInTheDocument();
      expect(screen.queryByText('Onboarding profile review can take 2+ business days.')).not.toBeInTheDocument();
    });

    it('appears for rejected', async () => {
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: 'rejected',
        onboarding_link: 'test',
        expiration_date: null,
        onboarding_release_date: onboardingReleaseDate.toISOString(),
      });
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByRole('link', { name: 'Complete Onboarding' })).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Review instructions and system requirements' })).toBeInTheDocument();
      expect(screen.queryByText('You must complete the onboarding process prior to taking any proctored exam.')).toBeInTheDocument();
      expect(screen.queryByText('Onboarding profile review can take 2+ business days.')).toBeInTheDocument();
    });

    it('appears for started', async () => {
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: 'started',
        onboarding_link: 'test',
        expiration_date: null,
        onboarding_release_date: onboardingReleaseDate.toISOString(),
      });
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByText('Current Onboarding Status: Started')).toBeInTheDocument();
      expect(screen.queryByText('You have started your onboarding exam.')).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Complete Onboarding' })).toBeInTheDocument();
    });

    it('appears for submitted', async () => {
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: 'submitted',
        onboarding_link: 'test',
        expiration_date: null,
        onboarding_release_date: onboardingReleaseDate.toISOString(),
      });
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByText('Your submitted profile is in review.')).toBeInTheDocument();
      expect(screen.queryByText('Onboarding profile review can take 2+ business days.')).toBeInTheDocument();
    });

    it('appears for second_review_required', async () => {
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: 'second_review_required',
        onboarding_link: 'test',
        expiration_date: null,
        onboarding_release_date: onboardingReleaseDate.toISOString(),
      });
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByText('Your submitted profile is in review.')).toBeInTheDocument();
      expect(screen.queryByText('Onboarding profile review can take 2+ business days.')).toBeInTheDocument();
    });

    it('appears for other_course_approved if not expiring soon', async () => {
      const expirationDate = new Date();
      // Set the expiration date 40 days in the future, so as not to trigger the 28 day expiration warning
      expirationDate.setTime(expirationDate.getTime() + 3456900000);
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: 'other_course_approved',
        onboarding_link: 'test',
        expiration_date: expirationDate.toString(),
        onboarding_release_date: onboardingReleaseDate.toISOString(),
      });
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByText('Your onboarding exam has been approved in another course.')).toBeInTheDocument();
      expect(screen.queryByText('Onboarding profile review can take 2+ business days.')).not.toBeInTheDocument();
    });

    it('displays expiration warning', async () => {
      const expirationDate = new Date();
      // This message will render if the expiration date is within 28 days; set the date 10 days in future
      expirationDate.setTime(expirationDate.getTime() + 864800000);
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: 'verified',
        onboarding_link: 'test',
        expiration_date: expirationDate.toString(),
        onboarding_release_date: onboardingReleaseDate.toISOString(),
      });
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByText('Your onboarding profile has been approved. However, your onboarding status is expiring soon. Please complete onboarding again to ensure that you will be able to continue taking proctored exams.')).toBeInTheDocument();
      expect(screen.queryByText('Onboarding profile review can take 2+ business days.')).toBeInTheDocument();
    });

    it('displays expiration warning for other course', async () => {
      const expirationDate = new Date();
      // This message will render if the expiration date is within 28 days; set the date 10 days in future
      expirationDate.setTime(expirationDate.getTime() + 864800000);
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: 'other_course_approved',
        onboarding_link: 'test',
        expiration_date: expirationDate.toString(),
        onboarding_release_date: onboardingReleaseDate.toISOString(),
      });
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByText('Your onboarding profile has been approved. However, your onboarding status is expiring soon. Please complete onboarding again to ensure that you will be able to continue taking proctored exams.')).toBeInTheDocument();
      expect(screen.queryByText('Onboarding profile review can take 2+ business days.')).toBeInTheDocument();
    });

    it('displays expired', async () => {
      const expirationDate = new Date();
      // This message appears after expiration, set the date 10 days in the past
      expirationDate.setTime(expirationDate.getTime() - 864800000);
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: 'verified',
        onboarding_link: 'test',
        expiration_date: expirationDate.toString(),
        onboarding_release_date: onboardingReleaseDate.toISOString(),
      });
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByText('Your onboarding status has expired. Please complete onboarding again to continue taking proctored exams.')).toBeInTheDocument();
      expect(screen.queryByText('Onboarding profile review can take 2+ business days.')).toBeInTheDocument();
    });

    it('appears for no status', async () => {
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: '',
        onboarding_link: 'test',
        expiration_date: null,
        onboarding_release_date: onboardingReleaseDate.toISOString(),
      });
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByRole('link', { name: 'Complete Onboarding' })).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Review instructions and system requirements' })).toBeInTheDocument();
      expect(screen.queryByText('You must complete the onboarding process prior to taking any proctored exam.')).toBeInTheDocument();
      expect(screen.queryByText('Onboarding profile review can take 2+ business days.')).toBeInTheDocument();
    });

    it('does not appear for 404', async () => {
      axiosMock.onGet(proctoringInfoUrl).reply(404);
      await fetchAndRender();
      expect(screen.queryByRole('link', { name: 'Review instructions and system requirements' })).not.toBeInTheDocument();
    });

    it('appears with a disabled link if onboarding not yet released', async () => {
      const futureReleaseDate = new Date();
      futureReleaseDate.setDate(new Date().getDate() + 7);
      const expectedDateStr = new Intl.DateTimeFormat('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(futureReleaseDate);

      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: '',
        onboarding_link: 'test',
        expiration_date: null,
        onboarding_release_date: futureReleaseDate.toISOString(),
      });
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByText(`Onboarding Opens: ${expectedDateStr}`)).toBeInTheDocument();
    });

    it('appears and ignores a missing release date', async () => {
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: 'verified',
        onboarding_link: 'test',
        expiration_date: null,
        onboarding_release_date: onboardingReleaseDate.toISOString(),
      });
      await fetchAndRender();
      await screen.findByText('This course contains proctored exams');
      expect(screen.queryByRole('link', { name: 'Complete Onboarding' })).not.toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Review instructions and system requirements' })).toBeInTheDocument();
      expect(screen.queryByText('You must complete the onboarding process prior to taking any proctored exam.')).not.toBeInTheDocument();
      expect(screen.queryByText('Onboarding profile review can take 2+ business days.')).not.toBeInTheDocument();
    });
  });

  describe('Account Activation Alert', () => {
    beforeEach(() => {
      const intersectionObserverMock = () => ({
        observe: () => null,
        disconnect: () => null,
      });
      window.IntersectionObserver = jest.fn().mockImplementation(intersectionObserverMock);
    });
    it('displays account activation alert if cookie is set true', async () => {
      Cookies.set = jest.fn();
      Cookies.get = jest.fn().mockImplementation(() => 'true');
      Cookies.remove = jest.fn().mockImplementation(() => {
        Cookies.get = jest.fn();
      });

      await fetchAndRender();
      expect(screen.queryByText('Activate your account so you can log back in')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'resend the email' })).toBeInTheDocument();
    });

    it('do not displays account activation alert if cookie is not set true', async () => {
      Cookies.set = jest.fn();
      Cookies.get = jest.fn();
      Cookies.remove = jest.fn().mockImplementation(() => {
        Cookies.get = jest.fn();
      });

      await fetchAndRender();
      expect(screen.queryByText('Activate your account so you can log back in')).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'resend the email' })).not.toBeInTheDocument();
    });

    it('sends account activation email on clicking the re-send email in account activation alert', async () => {
      Cookies.set = jest.fn();
      Cookies.get = jest.fn().mockImplementation(() => 'true');
      Cookies.remove = jest.fn().mockImplementation(() => {
        Cookies.get = jest.fn();
      });

      await fetchAndRender();

      axiosMock = new MockAdapter(getAuthenticatedHttpClient());
      const resendEmailUrl = `${getSiteConfig().lmsBaseUrl}/api/send_account_activation_email`;
      axiosMock.onPost(resendEmailUrl).reply(200, {});

      const resendLink = screen.getByRole('button', { name: 'resend the email' });
      fireEvent.click(resendLink);

      await waitFor(() => expect(axiosMock.history.post).toHaveLength(1));
      expect(axiosMock.history.post[0].url).toEqual(resendEmailUrl);
    });

    it('section should show hidden from toc message when hide_from_toc is true', async () => {
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { resumeBlock: true });
      const courseBlocksIds = Object.keys(courseBlocks.blocks);
      const newCourseBlocks = courseBlocksIds.reduce((blocks, blockId) => ({
        ...blocks,
        [blockId]: {
          ...courseBlocks.blocks[blockId],
          hide_from_toc: true,
        },
      }), {});

      setTabData({
        course_blocks: { blocks: newCourseBlocks },
      });
      await fetchAndRender();

      const iconHiddenFromTocSectionNode = screen.getByTestId('hide-from-toc-section-icon');
      const textHiddenFromTocSectionNode = screen.getByTestId('hide-from-toc-section-text');
      expect(iconHiddenFromTocSectionNode).toBeInTheDocument();
      expect(textHiddenFromTocSectionNode).toBeInTheDocument();
      expect(textHiddenFromTocSectionNode.textContent).toBe('Hidden in Course Outline, accessible via link');
    });

    it('section should not show hidden from toc message when hide_from_toc is false', async () => {
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { resumeBlock: true });
      const courseBlocksIds = Object.keys(courseBlocks.blocks);
      const newCourseBlocks = courseBlocksIds.reduce((blocks, blockId) => ({
        ...blocks,
        [blockId]: {
          ...courseBlocks.blocks[blockId],
          hide_from_toc: false,
        },
      }), {});

      setTabData({
        course_blocks: { blocks: newCourseBlocks },
      });
      await fetchAndRender();

      const iconHiddenFromTocSectionNode = screen.queryByTestId('hide-from-toc-section-icon');
      const textHiddenFromTocSectionNode = screen.queryByTestId('hide-from-toc-section-text');

      expect(iconHiddenFromTocSectionNode).not.toBeInTheDocument();
      expect(textHiddenFromTocSectionNode).not.toBeInTheDocument();
    });

    it('sequence link should show hidden from toc message when hide_from_toc is true', async () => {
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { resumeBlock: true });
      const courseBlocksIds = Object.keys(courseBlocks.blocks);
      const newCourseBlocks = courseBlocksIds.reduce((blocks, blockId) => ({
        ...blocks,
        [blockId]: {
          ...courseBlocks.blocks[blockId],
          hide_from_toc: true,
        },
      }), {});

      setTabData({
        course_blocks: { blocks: newCourseBlocks },
      });
      await fetchAndRender();

      const iconHiddenFromTocSequenceLinkNode = screen.getByTestId('hide-from-toc-sequence-link-icon');
      const textHiddenFromTocSequenceLink = screen.getByTestId('hide-from-toc-sequence-link-text');
      expect(iconHiddenFromTocSequenceLinkNode).toBeInTheDocument();
      expect(textHiddenFromTocSequenceLink).toBeInTheDocument();
      expect(textHiddenFromTocSequenceLink.textContent).toBe('Subsections are not navigable between each other, they can only be accessed through their link.');
    });

    it('sequence link not show hidden from toc message when hide_from_toc is false', async () => {
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { resumeBlock: true });
      const courseBlocksIds = Object.keys(courseBlocks.blocks);
      const newCourseBlocks = courseBlocksIds.reduce((blocks, blockId) => ({
        ...blocks,
        [blockId]: {
          ...courseBlocks.blocks[blockId],
          hide_from_toc: false,
        },
      }), {});

      setTabData({
        course_blocks: { blocks: newCourseBlocks },
      });
      await fetchAndRender();

      const iconHiddenFromTocSequenceLink = screen.queryByTestId('hide-from-toc-sequence-link-icon');
      const textHiddenFromTocSequenceLink = screen.queryByTestId('hide-from-toc-sequence-link-text');

      expect(iconHiddenFromTocSequenceLink).not.toBeInTheDocument();
      expect(textHiddenFromTocSequenceLink).not.toBeInTheDocument();
    });
  });

  describe('Links to Learning pages', () => {
    const datesPath = `/learning/course/${courseId}/dates`;
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const startDateBlock = { date_type: 'course-start-date', date: tomorrow.toISOString(), title: 'Start' };
    const tabsWithout = (tabId) => defaultMetadata.tabs.filter((tab) => tab.tab_id !== tabId);

    it('links a sequence title to the sequence under the courseware route', async () => {
      const { courseBlocks, sequenceBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { resumeBlock: true });
      setTabData({ course_blocks: { blocks: courseBlocks.blocks } });
      await fetchAndRender();

      expect(screen.getByRole('link', { name: 'Title of Sequence' }))
        .toHaveAttribute('href', `/learning/course/${courseId}/${sequenceBlocks[0].id}`);
    });

    it('links the dates widget to the dates tab, and the click stays in the site', async () => {
      axiosMock.onGet(`${getSiteConfig().lmsBaseUrl}/api/course_home/dates/${courseId}`)
        .reply(200, Factory.build('datesTabData'));
      setMetadata({ is_enrolled: true });
      setTabData({}, { date_blocks: [startDateBlock] });
      await fetchAndRender();

      const link = screen.getByRole('link', { name: 'View all course dates' });
      expect(link).toHaveAttribute('href', datesPath);
      await userEvent.click(link);

      await waitFor(() => expect(router.state.location.pathname).toBe(datesPath));
    });

    it('shows the dates widget without its link for a course that has no dates tab', async () => {
      setMetadata({ is_enrolled: true, tabs: tabsWithout('dates') });
      setTabData({}, { date_blocks: [startDateBlock] });
      await fetchAndRender();

      expect(screen.getByRole('heading', { name: 'Important dates' })).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'View all course dates' })).not.toBeInTheDocument();
    });

    it('links the scheduled content alert to the dates tab', async () => {
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { hasScheduledContent: true });
      setMetadata({ is_enrolled: true });
      setTabData({ course_blocks: { blocks: courseBlocks.blocks } });
      await fetchAndRender();

      expect(await screen.findByRole('link', { name: 'View Course Schedule' })).toHaveAttribute('href', datesPath);
    });

    it('shows the scheduled content alert without its button for a course that has no dates tab', async () => {
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', { hasScheduledContent: true });
      setMetadata({ is_enrolled: true, tabs: tabsWithout('dates') });
      setTabData({ course_blocks: { blocks: courseBlocks.blocks } });
      await fetchAndRender();

      expect(await screen.findByText('More content is coming soon!')).toBeInTheDocument();
      expect(screen.queryByText('View Course Schedule')).not.toBeInTheDocument();
    });

    it('links the not-passing alert to the progress tab', async () => {
      setMetadata({ is_enrolled: true });
      setTabData({
        cert_data: {},
        user_has_passing_grade: false,
        has_ended: true,
        enrollment_mode: 'verified',
      }, {
        date_blocks: [{ date_type: 'course-end-date', date: yesterday.toISOString(), title: 'End' }],
      });
      await fetchAndRender();

      expect(await screen.findByRole('link', { name: 'View grades' }))
        .toHaveAttribute('href', `/learning/course/${courseId}/progress`);
    });
  });

  describe('Handouts and welcome message frames', () => {
    it('builds the frame document on the LMS base, with its stylesheet and the three rules inline', async () => {
      await fetchAndRender();
      const { srcdoc } = screen.getByTitle('Course Handouts');

      expect(srcdoc).toContain(`<base href="${getSiteConfig().lmsBaseUrl}" target="_parent">`);
      expect(srcdoc).toContain('<link rel="stylesheet" href="/static/css/bootstrap/lms-main.css">');
      expect(srcdoc.replace(/\s+/g, ' ')).toContain(
        '<style> body a { color: #00688D; } body.inline-link a { text-decoration: underline; } body.small { font-size: 0.875rem; } </style>',
      );
      expect(srcdoc).toContain('<body class="small"><ul><li>Handout 1</li></ul></body>');
    });

    it('links the stylesheet of the theme the app config names', async () => {
      mergeAppConfig(appId, { LEGACY_THEME_NAME: 'my-theme' });
      await fetchAndRender();

      expect(screen.getByTitle('Course Handouts').srcdoc)
        .toContain('<link rel="stylesheet" href="/static/my-theme/css/bootstrap/lms-main.css">');

      // reset config for other tests
      act(() => mergeAppConfig(appId, { LEGACY_THEME_NAME: null }));
    });
  });

  describe('Section', () => {
    it('opens and closes on its title and on its icon button', async () => {
      const user = userEvent.setup();
      await fetchAndRender();
      const section = screen.getByRole('button', { name: /Incomplete section/ });
      expect(section).toHaveAttribute('aria-expanded', 'false');

      await user.click(section);
      expect(section).toHaveAttribute('aria-expanded', 'true');

      await user.click(within(section).getByRole('button', { name: 'Close section Title of Section' }));
      expect(section).toHaveAttribute('aria-expanded', 'false');

      await user.click(within(section).getByRole('button', { name: 'Open section Title of Section' }));
      expect(section).toHaveAttribute('aria-expanded', 'true');
    });

    it('renders the outline of a course whose blocks include a unit', async () => {
      setTabData({ course_blocks: { blocks: Factory.build('courseBlocks', { courseId }).blocks } });
      await fetchAndRender();

      expect(screen.getAllByRole('button', { name: /Incomplete section/ })).toHaveLength(1);
    });

    it('renders the outline of a course whose sequences are given as a single block', async () => {
      const user = userEvent.setup();
      const sequence = Factory.build('block', { type: 'sequential', display_name: 'Only sequence' }, { courseId });
      const courseBlocks = Factory.build('courseBlocks', { courseId }, { sequences: sequence });
      setTabData({ course_blocks: { blocks: courseBlocks.blocks } });
      await fetchAndRender();

      await user.click(screen.getByRole('button', { name: /Incomplete section/ }));

      expect(screen.getByRole('link', { name: 'Only sequence' })).toBeInTheDocument();
    });

    it('links a sequence whose block carries its own URLs', async () => {
      const sequence = Factory.build('block', {
        type: 'sequential',
        display_name: 'Sequence with URLs',
        lms_web_url: `${getSiteConfig().lmsBaseUrl}/courses/${courseId}/jump_to/sequence`,
        student_view_url: `${getSiteConfig().lmsBaseUrl}/xblock/sequence`,
      }, { courseId });
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', {
        resumeBlock: true,
        sequenceBlocks: [sequence],
      });
      setTabData({ course_blocks: { blocks: courseBlocks.blocks } });
      await fetchAndRender();

      expect(screen.getByRole('link', { name: 'Sequence with URLs' })).toBeInTheDocument();
    });
  });

  describe('Start or resume button', () => {
    const resumeUrl = `${getSiteConfig().lmsBaseUrl}/courses/${courseId}/jump_to/block-v1:edX+Test+Block@12345abcde`;

    it.each([
      [false, 'Start course', 'start'],
      [true, 'Resume course', 'resume'],
    ])('reports a click with has_visited_course %s', async (hasVisitedCourse, name, eventType) => {
      setTabData({ resume_course: { has_visited_course: hasVisitedCourse, url: resumeUrl } });
      await fetchAndRender();
      const link = screen.getByRole('link', { name });
      preventNavigation(link);
      fireEvent.click(link);

      expect(sendTrackingLogEvent).toHaveBeenCalledWith('edx.course.home.resume_course.clicked', {
        org_key: 'edX',
        courserun_key: courseId,
        event_type: eventType,
        url: resumeUrl,
      });
    });

    it('renders no card without a resume URL', async () => {
      setTabData({ resume_course: { has_visited_course: false, url: null } });
      await fetchAndRender();

      expect(screen.queryByTestId('start-resume-card')).not.toBeInTheDocument();
    });
  });

  describe('Course tools', () => {
    const tool = (analyticsId) => ({ analytics_id: analyticsId, title: analyticsId, url: `https://example.com/${analyticsId}` });

    it.each([
      ['edx.bookmarks', 'bookmark'],
      ['edx.tool.verified_upgrade', 'certificate'],
      ['edx.tool.financial_assistance', 'info'],
      ['edx.calendar-sync', 'calendar'],
      ['edx.updates', 'newspaper'],
      ['edx.reviews', 'star'],
    ])('gives the %s tool the %s icon', async (analyticsId, icon) => {
      setTabData({ course_tools: [tool(analyticsId)] });
      await fetchAndRender();

      expect(screen.getByRole('link', { name: analyticsId }).querySelector('svg')).toHaveAttribute('data-icon', icon);
    });

    it('lists a tool it has no icon for without one', async () => {
      setTabData({ course_tools: [tool('example.unknown')] });
      await fetchAndRender();

      expect(screen.getByRole('link', { name: 'example.unknown' }).querySelector('svg')).not.toBeInTheDocument();
    });

    it('reports a click on a tool', async () => {
      await fetchAndRender();
      const link = screen.getByRole('link', { name: 'Bookmarks' });
      preventNavigation(link);
      fireEvent.click(link);

      expect(sendTrackingLogEvent).toHaveBeenCalledWith('edx.course.tool.accessed', {
        org_key: 'edX',
        courserun_key: courseId,
        course_id: courseId,
        is_staff: false,
        tool_name: 'edx.bookmarks',
      });
    });
  });

  describe('Certificate alert buttons', () => {
    const now = new Date();
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const endDateBlock = { date_type: 'course-end-date', date: yesterday.toISOString(), title: 'End' };
    const clickProperties = { org_key: 'edX', courserun_key: courseId, is_staff: false };

    it('reports a click on the certificate button', async () => {
      setMetadata({ is_enrolled: true });
      setTabData({
        cert_data: {
          cert_status: CERT_STATUS_TYPE.DOWNLOADABLE,
          cert_web_view_url: 'certificate/testuuid',
          certificate_available_date: null,
        },
      }, { date_blocks: [endDateBlock] });
      await fetchAndRender();
      const link = await screen.findByRole('link', { name: 'View my certificate' });
      sendTrackEvent.mockClear();
      preventNavigation(link);
      fireEvent.click(link);

      expect(sendTrackEvent).toHaveBeenCalledWith(
        'edx.ui.lms.course_outline.certificate_alert_downloadable_button.clicked',
        clickProperties,
      );
    });

    it('reports a click on the grades button', async () => {
      setMetadata({ is_enrolled: true });
      setTabData({
        cert_data: {},
        user_has_passing_grade: false,
        has_ended: true,
        enrollment_mode: 'verified',
      }, { date_blocks: [endDateBlock] });
      await fetchAndRender();
      const link = await screen.findByRole('link', { name: 'View grades' });
      sendTrackEvent.mockClear();
      preventNavigation(link);
      fireEvent.click(link);

      expect(sendTrackEvent).toHaveBeenCalledWith(
        'edx.ui.lms.course_outline.certificate_alert_view_grades_button.clicked',
        clickProperties,
      );
    });
  });

  describe('Proctoring onboarding past due', () => {
    it('shows a disabled past-due button', async () => {
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: '',
        onboarding_link: 'test',
        expiration_date: null,
        onboarding_past_due: true,
      });
      await fetchAndRender();

      expect(await screen.findByRole('button', { name: 'Onboarding Past Due' })).toBeDisabled();
    });
  });

  describe('Dates widget entries', () => {
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

    it('formats a date in the browser time zone when the learner has set none', async () => {
      setMetadata({ is_enrolled: true, user_timezone: null });
      setTabData({}, { date_blocks: [{ date_type: 'course-start-date', date: tomorrow.toISOString(), title: 'Start' }] });
      await fetchAndRender();

      const date = new Intl.DateTimeFormat('en', {
        day: 'numeric', month: 'short', weekday: 'short', year: 'numeric',
      }).format(tomorrow);
      expect(screen.getByText(date)).toBeInTheDocument();
    });

    it('links the title of an assignment the learner can open, and shows its description', async () => {
      setMetadata({ is_enrolled: true });
      setTabData({}, {
        date_blocks: [{
          date_type: 'assignment-due-date',
          date: tomorrow.toISOString(),
          title: 'Homework 1',
          link: 'https://example.com/homework-1',
          learner_has_access: true,
          description: 'Due before midnight.',
        }],
      });
      await fetchAndRender();

      expect(screen.getByRole('link', { name: 'Homework 1' })).toHaveAttribute('href', 'https://example.com/homework-1');
      expect(screen.getByText('Due before midnight.')).toBeInTheDocument();
    });

    it('sends no upsell event for a link that is not the upgrade deadline', async () => {
      setMetadata({ is_enrolled: true });
      setTabData({}, {
        date_blocks: [{
          date_type: 'certificate-available-date',
          date: tomorrow.toISOString(),
          title: 'Certificate Available',
          link: 'https://example.com/certificates',
          link_text: 'About certificates',
        }],
      });
      await fetchAndRender();
      sendTrackEvent.mockClear();
      const link = screen.getByRole('link', { name: 'About certificates' });
      preventNavigation(link);
      fireEvent.click(link);

      expect(sendTrackEvent).not.toHaveBeenCalled();
    });
  });

  describe('Section contents', () => {
    const renderSequence = async (attributes) => {
      const sequence = Factory.build('block', { type: 'sequential', ...attributes }, { courseId });
      const { courseBlocks } = await buildMinimalCourseBlocks(courseId, 'Title', {
        resumeBlock: true,
        sequenceBlocks: [sequence],
      });
      return { courseBlocks, sequence };
    };

    it('marks a completed sequence', async () => {
      const { courseBlocks } = await renderSequence({ display_name: 'Finished sequence', complete: true });
      setTabData({ course_blocks: { blocks: courseBlocks.blocks } });
      await fetchAndRender();

      expect(screen.getByRole('link', { name: 'Finished sequence' }).closest('li')).toHaveTextContent('Finished sequence, Completed');
    });

    it('shows a sequence the response gives no URL for as text, not a link', async () => {
      const { courseBlocks, sequence } = await renderSequence({ display_name: 'Locked sequence' });
      sequence.lms_web_url = null;
      setTabData({ course_blocks: { blocks: courseBlocks.blocks } });
      await fetchAndRender();

      expect(screen.getByText('Locked sequence')).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Locked sequence' })).not.toBeInTheDocument();
    });

    it('formats a sequence due date in the browser time zone when the learner has set none', async () => {
      const due = '2030-04-01T12:00:00Z';
      setMetadata({ user_timezone: null });
      const { courseBlocks } = await renderSequence({ display_name: 'Title of Sequence', due });
      setTabData({ course_blocks: { blocks: courseBlocks.blocks } });
      await fetchAndRender();

      const dueDate = new Intl.DateTimeFormat('en', {
        day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: 'numeric', timeZoneName: 'short',
      }).format(new Date(due));
      expect(screen.getByText(`due ${dueDate}`)).toBeInTheDocument();
    });
  });

  describe('Learner kinds', () => {
    afterEach(() => {
      setAuthenticatedUser(authenticatedUser);
    });

    const learnerType = () => document.querySelector('[data-learner-type]').getAttribute('data-learner-type');

    it('asks an anonymous visitor to a private course to sign in or register', async () => {
      setAuthenticatedUser(null);
      setMetadata({ is_enrolled: false });
      setTabData({ course_blocks: null });
      await fetchAndRender();

      expect(await screen.findByTestId('private-course-alert'))
        .toHaveTextContent('Sign in or register and then enroll in this course.');
      expect(await screen.findByText(/To see course content,/)).toBeInTheDocument();
      expect(learnerType()).toBe('b2c_learner');
    });

    it('marks the page for an enterprise learner', async () => {
      setAuthenticatedUser({ ...authenticatedUser, roles: ['enterprise_learner:*'] });
      await fetchAndRender();

      expect(learnerType()).toBe('enterprise_learner');
    });
  });

  describe('Outline responses with parts missing', () => {
    it('renders without the goal card when the response carries no course goals', async () => {
      setTabData({ course_goals: undefined });
      await fetchAndRender();

      expect(screen.getByTestId('start-resume-card')).toBeInTheDocument();
      expect(screen.queryByTestId('weekly-learning-goal-card')).not.toBeInTheDocument();
    });

    it('shows no certificate alert when the response carries no certificate data', async () => {
      setMetadata({ is_enrolled: true });
      setTabData({ cert_data: null });
      await fetchAndRender();

      expect(screen.getByTestId('start-resume-card')).toBeInTheDocument();
      expect(screen.queryByText('Congratulations! Your certificate is ready.')).not.toBeInTheDocument();
    });

    it('offers no enroll button when the response carries no enroll alert', async () => {
      setTabData({ enroll_alert: null });
      await fetchAndRender();

      const alert = await screen.findByTestId('private-course-alert');
      expect(alert).toHaveTextContent('You must be enrolled in the course to see course content.');
      expect(screen.queryByRole('button', { name: 'Enroll now' })).not.toBeInTheDocument();
    });
  });

  describe('Proctoring status the panel does not know', () => {
    it('shows the panel without a status line', async () => {
      axiosMock.onGet(proctoringInfoUrl).reply(200, {
        onboarding_status: 'something_new',
        onboarding_link: 'test',
        expiration_date: null,
      });
      await fetchAndRender();

      expect(await screen.findByText('This course contains proctored exams')).toBeInTheDocument();
      expect(screen.queryByText('Current Onboarding Status:', { exact: false })).not.toBeInTheDocument();
    });
  });

  describe('Changing a weekly learning goal', () => {
    const goalPosts = () => axiosMock.history.post.filter((request) => request.url.includes('save_course_goal'));
    const withGoal = (selectedGoal) => setTabData({
      course_goals: { weekly_learning_goal_enabled: true, selected_goal: selectedGoal },
    });

    it('keeps the reminder choice when the learner picks another goal', async () => {
      withGoal({ days_per_week: 3, subscribed_to_reminders: false });
      await fetchAndRender();
      fireEvent.click(screen.getByTestId('weekly-learning-goal-input-Casual'));

      await waitFor(() => expect(goalPosts()).toHaveLength(1));
      expect(JSON.parse(goalPosts()[0].data)).toEqual({
        course_id: courseId,
        days_per_week: 1,
        subscribed_to_reminders: false,
      });
    });

    it('does not save the reminder switch while masquerading', async () => {
      setMetadata({ is_enrolled: true, original_user_is_staff: true });
      withGoal({ days_per_week: 3, subscribed_to_reminders: false });
      await fetchAndRender();
      fireEvent.click(screen.getByRole('switch'));

      expect(screen.getByRole('switch')).toBeChecked();
      expect(goalPosts()).toHaveLength(0);
    });
  });

  describe('Frame height', () => {
    it('is set again when the frame document reports a resize', async () => {
      await fetchAndRender();
      const frame = screen.getByTitle('Course Handouts');
      frame.removeAttribute('height');
      fireEvent(window, new MessageEvent('message', { data: { type: 'lmshtmlfragment.resize' } }));

      expect(frame).toHaveAttribute('height');
    });

    it('is left alone on a message of another type', async () => {
      await fetchAndRender();
      const frame = screen.getByTitle('Course Handouts');
      frame.removeAttribute('height');
      fireEvent(window, new MessageEvent('message', { data: { type: 'something.else' } }));

      expect(frame).not.toHaveAttribute('height');
    });
  });

  describe('request count', () => {
    it('requests the course metadata once per load', async () => {
      const queryClient = await fetchAndRender();
      await waitFor(() => expect(queryClient.isFetching()).toBe(0));

      expect(axiosMock.history.get.filter((req) => req.url === courseMetadataUrl)).toHaveLength(1);
    });

    it('requests the outline once per load for staff, with the masquerade banners mounted', async () => {
      setMetadata({ original_user_is_staff: true });
      const queryClient = await fetchAndRender();
      await waitFor(() => expect(queryClient.isFetching()).toBe(0));

      expect(axiosMock.history.get.filter((req) => req.url === outlineUrl)).toHaveLength(1);
      expect(axiosMock.history.get.filter((req) => req.url.includes('/api/course_home/progress/'))).toHaveLength(0);
    });
  });
});
