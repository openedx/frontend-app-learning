import { type ReactNode } from 'react';
import { useIntl } from '@openedx/frontend-base';

import { Toast } from '@openedx/paragon';
import type { CourseHomeMeta } from '../course-home/data/api';
import { useToast } from '../generic/ToastContext';

import genericMessages from '../generic/messages';
import messages from './messages';
import CourseLoadedTabPage, { type FrameContentProps } from './CourseLoadedTabPage';
import TabPage from './TabPage';
import { type TabStatus } from './utils';

export type CourseStatus = TabStatus<CourseHomeMeta>;

export interface CourseTabPageProps extends FrameContentProps {
  courseId?: string;
  courseStatus: CourseStatus;
  // Rendered once loaded, above everything else the frame renders but the toast (the outline's screen-reader-only
  // tour button goes here).
  aboveContent?: ReactNode;
  // The tab shows itself to a learner denied access (the outline does). Otherwise the frame renders nothing for them:
  // on Learning's routes, the page sends them elsewhere.
  showWhenDenied?: boolean;
  children?: ReactNode;
}

const hasCourseAccess = (metadata: CourseHomeMeta) => !!metadata.courseAccess?.hasAccess;

const CourseTabPage = ({
  courseId,
  courseStatus,
  aboveContent = null,
  showWhenDenied = false,
  children,
  ...frameContentProps
}: CourseTabPageProps) => {
  const intl = useIntl();
  const { toastContent, isToastOpen, closeToast } = useToast();

  return (
    // The tab can see the course metadata before the page above it does, so a denied learner may reach the frame
    // before the page has redirected them: TabPage renders nothing for them, as the redirect did here before.
    <TabPage
      status={courseStatus}
      hasAccess={hasCourseAccess}
      showWhenDenied={showWhenDenied}
      loadingMessage={intl.formatMessage(messages.loading)}
      failureMessage={intl.formatMessage(messages.failure)}
      aboveContent={(
        <>
          <Toast
            action={toastContent?.action}
            closeLabel={intl.formatMessage(genericMessages.close)}
            onClose={closeToast}
            show={isToastOpen}
          >
            {toastContent?.message ?? ''}
          </Toast>
          {aboveContent}
        </>
      )}
    >
      {courseId && (
        <CourseLoadedTabPage courseId={courseId} {...frameContentProps}>
          {children}
        </CourseLoadedTabPage>
      )}
    </TabPage>
  );
};

export default CourseTabPage;
