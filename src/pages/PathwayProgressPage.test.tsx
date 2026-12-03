import { screen } from '@testing-library/react';

import * as api from '@src/pathways/data/api';
import {
  dataEngineering, dataEngineeringAchievements, dataEngineeringProgress,
} from '@src/pathways/data/__fixtures__/pathways';
import routes from '@src/routes';
import { renderRoutes } from '@src/tests/render';

const mockGetPathway = jest.spyOn(api, 'getPathway');
const mockGetPathwayAchievements = jest.spyOn(api, 'getPathwayAchievements');
const mockGetPathwayProgress = jest.spyOn(api, 'getPathwayProgress');

const pathwayId = dataEngineering.pathway.id;
const path = `/learning/pathway/${pathwayId}/progress`;

describe('PathwayProgressPage', () => {
  beforeEach(() => {
    mockGetPathway.mockResolvedValue(dataEngineering);
    mockGetPathwayProgress.mockResolvedValue(dataEngineeringProgress);
    mockGetPathwayAchievements.mockResolvedValue([]);
  });

  it('shows the completion, grades and achievements of the pathway in the URL', async () => {
    renderRoutes(routes, path);

    expect(await screen.findByRole('heading', { name: 'Bootcamp completion' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '3 of 6 items completed' })).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Data Pipelines/ })).toBeInTheDocument();
    expect(screen.getByText('No achievements earned')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Progress' })).toHaveClass('active');

    expect(mockGetPathway).toHaveBeenCalledWith(pathwayId);
    expect(mockGetPathwayProgress).toHaveBeenCalledWith(pathwayId);
    expect(mockGetPathwayAchievements).toHaveBeenCalledWith(pathwayId);
  });

  it('links to the achievements when the learner has earned some', async () => {
    mockGetPathwayAchievements.mockResolvedValue(dataEngineeringAchievements);
    renderRoutes(routes, path);

    expect(await screen.findByRole('link', { name: 'View achievements' }))
      .toHaveAttribute('href', `/learning/pathway/${pathwayId}/achievements`);
  });

  it('shows an error instead of the progress when it cannot be loaded', async () => {
    mockGetPathwayProgress.mockRejectedValue(new Error('network error'));
    renderRoutes(routes, path);

    expect(await screen.findByText('There was an error loading this pathway.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Bootcamp completion' })).not.toBeInTheDocument();
  });
});
