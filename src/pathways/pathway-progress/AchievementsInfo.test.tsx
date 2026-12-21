import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { IntlProvider } from '@openedx/frontend-base';

import { AchievementsInfo } from './AchievementsInfo';

const renderComponent = (hasAchievements: boolean) => render(
  <IntlProvider locale="en">
    <MemoryRouter>
      <AchievementsInfo pathwayId="pathway-1" categoryLabel="Bootcamp" hasAchievements={hasAchievements} />
    </MemoryRouter>
  </IntlProvider>,
);

describe('AchievementsInfo', () => {
  it('links to the pathway achievements when the learner has some', () => {
    renderComponent(true);

    expect(screen.getByRole('heading', { level: 2, name: 'Achievements available' })).toBeInTheDocument();
    expect(screen.getByText(
      "Showcase your certificates on LinkedIn, or your resume today. Access your Bootcamp's achievements below.",
    )).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View achievements' }))
      .toHaveAttribute('href', '/learning/pathway/pathway-1/achievements');
  });

  it('tells the learner there are no achievements yet, without a link', () => {
    renderComponent(false);

    expect(screen.getByRole('heading', { level: 2, name: 'No achievements earned' })).toBeInTheDocument();
    expect(screen.getByText('No certificates earned yet.')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
