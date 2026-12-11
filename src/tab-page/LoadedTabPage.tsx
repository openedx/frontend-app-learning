import { type ReactNode } from 'react';
import classNames from 'classnames';

import { Container } from '@openedx/paragon';

// The layout of a loaded tabbed page, shared by the course and the pathway pages: a full-height column with a region
// above the content and the content in the page's <main> landmark.
export interface LoadedTabPageProps {
  // Rendered above the <main> landmark, such as the page alerts or the tabs.
  aboveMain?: ReactNode;
  // The content renders its own <main> landmark, so the page wraps it in a <div> instead.
  ownsMainLandmark?: boolean;
  mainClassName?: string;
  children?: ReactNode;
}

const LoadedTabPage = ({
  aboveMain = null,
  ownsMainLandmark = false,
  mainClassName,
  children = null,
}: LoadedTabPageProps) => {
  const ContentWrapper = ownsMainLandmark ? 'div' : 'main';

  return (
    <div className="d-flex flex-column flex-grow-1">
      {aboveMain}
      <Container
        as={ContentWrapper}
        size="xl"
        className={classNames('d-flex flex-column flex-grow-1', mainClassName)}
      >
        {children}
      </Container>
    </div>
  );
};

export default LoadedTabPage;
