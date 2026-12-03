import { fireEvent, screen, waitFor } from '@testing-library/react';

import * as api from '@src/pathways/data/api';
import { dataEngineering, dataEngineeringAchievements } from '@src/pathways/data/__fixtures__/pathways';
import { dataEngineeringItems } from '@src/pathways/data/__fixtures__/pathwayItems';
import routes from '@src/routes';
import { renderRoutes } from '@src/tests/render';

const mockGetPathway = jest.spyOn(api, 'getPathway');
const mockGetPathwayItems = jest.spyOn(api, 'getPathwayItems');
const mockGetPathwayAchievements = jest.spyOn(api, 'getPathwayAchievements');
const mockMarkPathwayAchievementsSeen = jest.spyOn(api, 'markPathwayAchievementsSeen');

const pathwayId = dataEngineering.pathway.id;
const path = `/learning/pathway/${pathwayId}/outline`;

describe('PathwayOutlinePage', () => {
  beforeEach(() => {
    mockGetPathway.mockResolvedValue(dataEngineering);
    mockGetPathwayItems.mockResolvedValue(dataEngineeringItems);
    mockGetPathwayAchievements.mockResolvedValue(dataEngineeringAchievements);
    mockMarkPathwayAchievementsSeen.mockResolvedValue(undefined);
  });

  it('shows the pathway in the URL and its items, under its outline tab', async () => {
    renderRoutes(routes, path);

    expect(await screen.findByRole('heading', { level: 1, name: dataEngineering.pathway.content.displayName }))
      .toBeInTheDocument();
    dataEngineeringItems.forEach(({ displayName }) => {
      expect(screen.getByText(displayName)).toBeInTheDocument();
    });
    // The outline tab is titled after the pathway's category
    expect(screen.getByRole('link', { name: dataEngineering.pathway.categoryLabel })).toHaveClass('active');
    expect(mockGetPathway).toHaveBeenCalledWith(pathwayId);
    expect(mockGetPathwayItems).toHaveBeenCalledWith(pathwayId);
  });

  it('goes to the achievements page from the new achievements alert, marking them as seen', async () => {
    mockGetPathway.mockResolvedValue({
      ...dataEngineering,
      progress: { completedItemCount: 3, hasNewAchievements: true },
    });
    renderRoutes(routes, path);

    fireEvent.click(await screen.findByRole('link', { name: 'View achievements' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Your achievements' })).toBeInTheDocument();
    await waitFor(() => expect(mockMarkPathwayAchievementsSeen).toHaveBeenCalledWith(pathwayId));
  });

  it('shows an error instead of the outline when the items cannot be loaded', async () => {
    mockGetPathwayItems.mockRejectedValue(new Error('network error'));
    renderRoutes(routes, path);

    expect(await screen.findByText('There was an error loading this pathway.')).toBeInTheDocument();
    expect(screen.queryByText(dataEngineeringItems[0].displayName)).not.toBeInTheDocument();
  });
});
