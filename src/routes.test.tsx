import { screen } from '@testing-library/react';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';

import routes from '@src/routes';
import { renderRoutes } from '@src/tests/render';

const courseId = 'course-v1:OpenedX+DemoX+DemoCourse';

jest.mock('./pages/PathwayOutlinePage', () => ({ __esModule: true, default: () => <div>PathwayOutlinePage</div> }));
jest.mock('./pages/PathwayProgressPage', () => ({ __esModule: true, default: () => <div>PathwayProgressPage</div> }));
jest.mock('./pages/PathwayAchievementsPage', () => ({
  __esModule: true,
  default: () => <div>PathwayAchievementsPage</div>,
}));

const RouteStatus = () => {
  const error = useRouteError();
  return <>{isRouteErrorResponse(error) ? `status=${error.status}` : 'not a route error response'}</>;
};

describe('routes', () => {
  it("throws a 404 response at Learning's root, which the shell renders as not found", async () => {
    renderRoutes([{ errorElement: <RouteStatus />, children: routes }], '/learning');
    expect(await screen.findByText('status=404')).toBeInTheDocument();
  });

  describe('pathway', () => {
    it('throws a 404 response at pathway/:pathwayId, which has no page of its own', async () => {
      renderRoutes([{ errorElement: <RouteStatus />, children: routes }], '/learning/pathway/pathway-1');
      expect(await screen.findByText('status=404')).toBeInTheDocument();
    });

    it.each([
      ['outline', 'PathwayOutlinePage'],
      ['progress', 'PathwayProgressPage'],
      ['achievements', 'PathwayAchievementsPage'],
    ])('renders the page of the %s tab', async (tab, page) => {
      renderRoutes([{ errorElement: <RouteStatus />, children: routes }], `/learning/pathway/pathway-1/${tab}`);
      expect(await screen.findByText(page)).toBeInTheDocument();
    });
  });

  describe('courseware', () => {
    it('throws a 404 response at preview/course/:courseId, which the shell renders as not found', async () => {
      renderRoutes([{ errorElement: <RouteStatus />, children: routes }], `/learning/preview/course/${courseId}`);
      expect(await screen.findByText('status=404')).toBeInTheDocument();
    });
  });
});
