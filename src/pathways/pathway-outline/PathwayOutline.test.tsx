import { fireEvent, screen, waitFor } from '@testing-library/react';

import * as api from '@src/pathways/data/api';
import { dataEngineering } from '@src/pathways/data/__fixtures__/pathways';
import { dataEngineeringItems } from '@src/pathways/data/__fixtures__/pathwayItems';
import type { PathwayData } from '@src/pathways/data/types';
import { render } from '@src/tests/render';

import { PathwayOutline } from './PathwayOutline';

const mockMarkPathwayAchievementsSeen = jest.spyOn(api, 'markPathwayAchievementsSeen');

const pathwayId = dataEngineering.pathway.id;
const resumeUrl = 'http://localhost:18000/courses/course-v1:edX+DE101+2026/jump_to/block-v1:edX+DE101+2026+type@vertical+block@unit';

const renderComponent = (progress?: Partial<NonNullable<PathwayData['progress']>>) => render(
  <PathwayOutline
    pathwayId={pathwayId}
    pathway={dataEngineering.pathway}
    progress={progress && { completedItemCount: 3, ...progress }}
    items={dataEngineeringItems}
  />,
  { wrapWithRouter: true },
);

describe('PathwayOutline', () => {
  beforeEach(() => {
    mockMarkPathwayAchievementsSeen.mockReset();
    mockMarkPathwayAchievementsSeen.mockResolvedValue(undefined);
  });

  it('shows the pathway and a card for each of its items', () => {
    renderComponent();

    expect(screen.getByRole('heading', { level: 1, name: dataEngineering.pathway.content.displayName }))
      .toBeInTheDocument();
    dataEngineeringItems.forEach(({ displayName }) => {
      expect(screen.getByRole('heading', { level: 2, name: displayName })).toBeInTheDocument();
    });
  });

  it('shows no alerts when there is nothing to resume and no new achievements', () => {
    renderComponent();

    expect(screen.queryByText('Pick up where you left off')).not.toBeInTheDocument();
    expect(screen.queryByText('Congratulations! You have achievements available.')).not.toBeInTheDocument();
  });

  it('links to where the learner left off when there is something to resume', () => {
    renderComponent({ resumeUrl });

    expect(screen.getByRole('heading', { level: 2, name: 'Pick up where you left off' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Resume Bootcamp' })).toHaveAttribute('href', resumeUrl);
  });

  it('links to the new achievements, and marks them as seen when followed', async () => {
    renderComponent({ hasNewAchievements: true });

    expect(screen.getByRole('heading', { level: 2, name: 'Congratulations! You have achievements available.' }))
      .toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'View achievements' });
    expect(link).toHaveAttribute('href', `/learning/pathway/${pathwayId}/achievements`);

    fireEvent.click(link);

    await waitFor(() => expect(mockMarkPathwayAchievementsSeen).toHaveBeenCalledWith(pathwayId));
  });
});
