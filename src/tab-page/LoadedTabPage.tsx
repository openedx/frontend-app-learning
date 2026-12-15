import { type ReactNode } from 'react';

import { Container } from '@openedx/paragon';

// The content of a loaded tabbed page, shared by the course and the pathway pages: a full-height column in the page's
// <main> landmark.
export interface LoadedTabPageProps {
  // The content renders its own <main> landmark, so the page wraps it in a <div> instead.
  ownsMainLandmark?: boolean;
  children?: ReactNode;
}

const LoadedTabPage = ({
  ownsMainLandmark = false,
  children,
}: LoadedTabPageProps) => {
  const ContentWrapper = ownsMainLandmark ? 'div' : 'main';

  return (
    <Container
      as={ContentWrapper}
      size="xl"
      className="d-flex flex-column flex-grow-1 mt-3"
    >
      {children}
    </Container>
  );
};

export default LoadedTabPage;
