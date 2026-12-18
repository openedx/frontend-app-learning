import { IntlProvider } from '@openedx/frontend-base';
import { render, screen } from '@testing-library/react';

import { dataEngineeringAchievements } from '../data/__fixtures__/pathways';
import { CertificateCard } from './CertificateCard';
import { PathwayAchievements } from './PathwayAchievements';

jest.mock('./CertificateCard', () => ({
  CertificateCard: jest.fn(({ displayName }) => <div>{displayName}</div>),
}));

const renderComponent = (achievements = dataEngineeringAchievements) => render(
  <IntlProvider locale="en">
    <PathwayAchievements achievements={achievements} categoryLabel="Tutorial" />
  </IntlProvider>,
);

describe('PathwayAchievements', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders a card for each achievement, with the category label of the pathway', () => {
    renderComponent();

    dataEngineeringAchievements.forEach((achievement) => {
      expect(screen.getByText(achievement.displayName)).toBeInTheDocument();
      expect(CertificateCard).toHaveBeenCalledWith({ ...achievement, categoryLabel: 'Tutorial' }, expect.anything());
    });
    expect(screen.queryByText('No achievements earned yet.')).not.toBeInTheDocument();
  });

  it.each([
    ['with achievements', dataEngineeringAchievements],
    ['without achievements', []],
  ])('shows the tab heading %s', (_, achievements) => {
    renderComponent(achievements);

    expect(screen.getByRole('heading', { level: 1, name: 'Your achievements' })).toBeInTheDocument();
  });

  it('tells the learner they have no achievements yet, instead of the cards, without achievements', () => {
    renderComponent([]);

    expect(screen.getByRole('heading', { level: 2, name: 'No achievements earned yet.' })).toBeInTheDocument();
    expect(CertificateCard).not.toHaveBeenCalled();
  });
});
