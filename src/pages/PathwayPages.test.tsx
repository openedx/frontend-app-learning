import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { usePathway } from '@src/pathways/data/apiHooks';
import { TabPage } from '@src/pathways/tab-page/TabPage';
import PathwayAchievementsPage from './PathwayAchievementsPage';
import PathwayOutlinePage from './PathwayOutlinePage';
import PathwayProgressPage from './PathwayProgressPage';

jest.mock('@src/pathways/data/apiHooks', () => ({
  usePathway: jest.fn(),
}));

jest.mock('@src/pathways/tab-page/TabPage', () => ({
  TabPage: jest.fn(({ children }) => <div>{children}</div>),
}));

const metadataQuery = { data: undefined };

// The pathway pages render their content inside the pathway TabPage
describe.each([
  { Page: PathwayOutlinePage, activeTabSlug: 'outline', content: 'Outline' },
  { Page: PathwayProgressPage, activeTabSlug: 'progress', content: 'Progress' },
  { Page: PathwayAchievementsPage, activeTabSlug: 'achievements', content: 'Achievements' },
])('$Page.name', ({ Page, activeTabSlug, content }) => {
  beforeEach(() => {
    jest.clearAllMocks();
    (usePathway as jest.Mock).mockReturnValue(metadataQuery);
  });

  it('renders its tab of the pathway in the URL', () => {
    render(
      <MemoryRouter initialEntries={['/pathway/pathway-1']}>
        <Routes>
          <Route path="/pathway/:pathwayId" element={<Page />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(usePathway).toHaveBeenCalledWith('pathway-1');
    expect(TabPage).toHaveBeenCalledWith(
      expect.objectContaining({ activeTabSlug, pathwayId: 'pathway-1', pathwayStatus: { metadataQuery } }),
      expect.anything(),
    );
    expect(screen.getByText(content)).toBeInTheDocument();
  });
});
