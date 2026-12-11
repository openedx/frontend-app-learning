import { render, screen } from '@testing-library/react';
import { IntlProvider } from '@openedx/frontend-base';
import { MemoryRouter } from 'react-router-dom';
import type { UseQueryResult } from '@tanstack/react-query';

import { dataEngineering } from '../data/__fixtures__/pathways';
import type { PathwayData } from '../data/types';
import { PathwayTabPage } from './PathwayTabPage';

const buildQuery = (query: Partial<UseQueryResult<PathwayData>>) => ({
  isPending: false,
  isError: false,
  data: undefined,
  error: null,
  ...query,
}) as UseQueryResult<PathwayData>;

const renderComponent = (metadataQuery: UseQueryResult<PathwayData>) => render(
  <IntlProvider locale="en">
    <MemoryRouter>
      <PathwayTabPage
        activeTabSlug="progress"
        pathwayId="pathway-1"
        pathwayStatus={{ metadataQuery }}
      >
        Tab content
      </PathwayTabPage>
    </MemoryRouter>
  </IntlProvider>,
);

describe('PathwayTabPage', () => {
  it('shows the loading state while the pathway is loading', () => {
    renderComponent(buildQuery({ isPending: true }));
    expect(screen.getByText('Loading pathway page…')).toBeInTheDocument();
    expect(screen.queryByText('Tab content')).not.toBeInTheDocument();
  });

  it('shows an error when the pathway fails to load', () => {
    renderComponent(buildQuery({ isError: true, error: new Error('network error') }));
    expect(screen.getByText('There was an error loading this pathway.')).toBeInTheDocument();
    expect(screen.queryByText('Tab content')).not.toBeInTheDocument();
  });

  it('renders the tabs and the tab content once the pathway is loaded', () => {
    renderComponent(buildQuery({ data: dataEngineering }));

    const navigation = screen.getByRole('navigation', { name: 'Pathway Material' });
    expect(navigation).toContainElement(screen.getByRole('link', { name: 'Outline' }));
    expect(screen.getByRole('link', { name: 'Progress' })).toHaveClass('active');
    expect(screen.getByText('Tab content')).toBeInTheDocument();
  });
});
