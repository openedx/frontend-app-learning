import React, { type ReactNode } from 'react';
import { useIntl } from '@openedx/frontend-base';

import { Toast } from '@openedx/paragon';
import PageLoading from '../generic/PageLoading';
import type { CourseHomeMeta } from '../course-home/data/api';
import { useToast } from '../generic/ToastContext';

import genericMessages from '../generic/messages';
import messages from './messages';
import LoadedTabPage, { type FrameContentProps } from './LoadedTabPage';
import { deriveView, type TabStatus } from './utils';

export type CourseStatus = TabStatus<CourseHomeMeta>;

export interface TabPageProps extends FrameContentProps {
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

const TabPage = ({
  courseId,
  courseStatus,
  aboveContent = null,
  showWhenDenied = false,
  children,
  ...frameContentProps
}: TabPageProps) => {
  const intl = useIntl();
  const { toastContent, isToastOpen, closeToast } = useToast();

  const {
    isPending, isError, isDenied, errorDetails,
  } = deriveView(courseStatus, (metadata) => !!metadata.courseAccess?.hasAccess);

  // The tab can see the course metadata before the page above it does, so a denied learner may reach the frame
  // before the page has redirected them: render nothing for them, as the redirect did here before.
  if (isDenied && !showWhenDenied) {
    return null;
  }

  // The page renders once metadata resolves without error, and for a denied learner (a failed tab-data query
  // notwithstanding) when the tab shows itself to them.
  const shouldRenderContent = !isPending && !isError;

  const renderToast = () => (
    <Toast
      action={toastContent?.action}
      closeLabel={intl.formatMessage(genericMessages.close)}
      onClose={closeToast}
      show={isToastOpen}
    >
      {toastContent?.message ?? ''}
    </Toast>
  );

  const renderLoading = () => (
    <PageLoading srMessage={intl.formatMessage(messages.loading)} />
  );

  const renderLoadedTabPage = () => {
    if (!courseId) {
      return null;
    }
    return (
      <LoadedTabPage courseId={courseId} {...frameContentProps}>
        {children}
      </LoadedTabPage>
    );
  };

  const renderError = () => {
    const errorMessages = errorDetails?.length ? errorDetails : [intl.formatMessage(messages.failure)];
    return (
      <div className="text-center py-5 mx-auto" style={{ maxWidth: '30em' }}>
        {errorMessages.map((errorMessage) => <p key={errorMessage}>{errorMessage}</p>)}
      </div>
    );
  };

  return (
    <>
      {shouldRenderContent && renderToast()}
      {shouldRenderContent && aboveContent}
      {isPending && renderLoading()}
      {shouldRenderContent && renderLoadedTabPage()}
      {isError && renderError()}
    </>
  );
};

export default TabPage;
