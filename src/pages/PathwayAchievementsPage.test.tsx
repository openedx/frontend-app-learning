import { screen } from '@testing-library/react';

import * as api from '@src/pathways/data/api';
import { dataEngineering, dataEngineeringAchievements } from '@src/pathways/data/__fixtures__/pathways';
import routes from '@src/routes';
import { renderRoutes } from '@src/tests/render';

const mockGetPathway = jest.spyOn(api, 'getPathway');
const mockGetPathwayAchievements = jest.spyOn(api, 'getPathwayAchievements');

const pathwayId = dataEngineering.pathway.id;
const path = `/learning/pathway/${pathwayId}/achievements`;

describe('PathwayAchievementsPage', () => {
  beforeEach(() => {
    mockGetPathway.mockResolvedValue(dataEngineering);
    mockGetPathwayAchievements.mockResolvedValue(dataEngineeringAchievements);
  });

  it('shows a card for each achievement of the pathway in the URL', async () => {
    renderRoutes(routes, path);

    expect(await screen.findAllByRole('button', { name: 'View certificate' }))
      .toHaveLength(dataEngineeringAchievements.length);
    dataEngineeringAchievements.forEach(({ displayName }) => {
      expect(screen.getByText(displayName)).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: 'Achievements' })).toHaveClass('active');
    expect(mockGetPathway).toHaveBeenCalledWith(pathwayId);
    expect(mockGetPathwayAchievements).toHaveBeenCalledWith(pathwayId);
  });

  it('tells the learner they have no achievements yet when the pathway has none', async () => {
    mockGetPathwayAchievements.mockResolvedValue([]);
    renderRoutes(routes, path);

    expect(await screen.findByText('No achievements earned yet.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'View certificate' })).not.toBeInTheDocument();
  });

  it('shows an error instead of the achievements when they cannot be loaded', async () => {
    mockGetPathwayAchievements.mockRejectedValue(new Error('network error'));
    renderRoutes(routes, path);

    expect(await screen.findByText('There was an error loading this pathway.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'View certificate' })).not.toBeInTheDocument();
  });
});
