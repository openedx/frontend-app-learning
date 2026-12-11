import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { type ComponentType } from 'react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';

import { courseHomeMetaQuery } from '@src/course-home/data/apiHooks';
import { createTestQueryClient, seedQueryData } from '@src/tests/queryClient';

import { LazyCourseInfoStripWidget } from './app';
import CourseInfoStripWidget from './CourseInfoStripWidget';

jest.mock('@src/slots/CourseInfoStripSlot', () => ({ courseId }: { courseId?: string }) => (
  `Course info strip slot: ${courseId}`
));

const courseId = 'course-v1:edX+DemoX+Demo_Course';

// The widget renders in the shell's header: a layout route above the page, not inside it.
const renderInHeader = (
  { metadata, Widget = CourseInfoStripWidget }: { metadata?: Record<string, unknown>; Widget?: ComponentType } = {},
) => {
  const queryClient = createTestQueryClient();
  if (metadata) {
    seedQueryData(queryClient, courseHomeMetaQuery(courseId).queryKey, metadata);
  }
  const result = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/learning/course/${courseId}/home`]}>
        <Routes>
          <Route element={<><header><Widget /></header><Outlet /></>}>
            <Route path="/learning/course/:courseId/home" element={<main />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return { ...result, queryClient };
};

describe('CourseInfoStripWidget', () => {
  it('renders the course info strip slot for the course in the page route', () => {
    renderInHeader({ metadata: { courseAccess: { hasAccess: true } } });

    expect(screen.getByText(`Course info strip slot: ${courseId}`)).toBeInTheDocument();
  });

  it('renders nothing and requests nothing while the frame has not loaded the metadata', () => {
    const { container, queryClient } = renderInHeader();

    expect(container.querySelector('header')).toBeEmptyDOMElement();
    expect(queryClient.getQueryState(courseHomeMetaQuery(courseId).queryKey)?.fetchStatus).toBe('idle');
  });

  it('renders nothing for a learner without access to the course', () => {
    const { container } = renderInHeader({ metadata: { courseAccess: { hasAccess: false } } });

    expect(container.querySelector('header')).toBeEmptyDOMElement();
  });

  it('loads its code on first render', async () => {
    renderInHeader({ metadata: { courseAccess: { hasAccess: true } }, Widget: LazyCourseInfoStripWidget });

    expect(await screen.findByText(`Course info strip slot: ${courseId}`)).toBeInTheDocument();
  });
});
