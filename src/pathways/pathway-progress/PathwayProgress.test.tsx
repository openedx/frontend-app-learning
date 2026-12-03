import { IntlProvider } from '@openedx/frontend-base';
import { render, screen } from '@testing-library/react';

import { dataEngineeringProgress } from '../data/__fixtures__/pathways';
import { AchievementsInfo } from './AchievementsInfo';
import { PathwayCompletion } from './pathway-completion/PathwayCompletion';
import { PathwayGrades } from './PathwayGrades';
import { PathwayProgress } from './PathwayProgress';

jest.mock('./AchievementsInfo', () => ({ AchievementsInfo: jest.fn(() => null) }));
jest.mock('./pathway-completion/PathwayCompletion', () => ({ PathwayCompletion: jest.fn(() => null) }));
jest.mock('./PathwayGrades', () => ({ PathwayGrades: jest.fn(() => null) }));

const props = {
  pathwayId: 'pathway-1',
  categoryLabel: 'Bootcamp',
  itemCount: dataEngineeringProgress.itemCount,
  completedItemCount: dataEngineeringProgress.completedItemCount,
  grades: dataEngineeringProgress.grades,
  hasAchievements: true,
};

describe('PathwayProgress', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows the progress heading as the main one, and the grades heading beneath it', () => {
    render(<IntlProvider locale="en"><PathwayProgress {...props} /></IntlProvider>);

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveClass('h1');
  });

  it('hands the completion, the grades and the achievements their part of the progress', () => {
    render(<IntlProvider locale="en"><PathwayProgress {...props} /></IntlProvider>);

    expect(PathwayCompletion).toHaveBeenCalledWith(
      { categoryLabel: 'Bootcamp', total: props.itemCount, completed: props.completedItemCount },
      expect.anything(),
    );
    expect(PathwayGrades).toHaveBeenCalledWith({ grades: props.grades }, expect.anything());
    expect(AchievementsInfo).toHaveBeenCalledWith(
      { pathwayId: 'pathway-1', categoryLabel: 'Bootcamp', hasAchievements: true },
      expect.anything(),
    );
  });
});
