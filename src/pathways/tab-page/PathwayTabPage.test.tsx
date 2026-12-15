import { render, screen, waitFor } from '@testing-library/react';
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

const renderComponent = (metadataQuery: UseQueryResult<PathwayData>, activeTabSlug = 'progress') => render(
  <IntlProvider locale="en">
    <MemoryRouter>
      <PathwayTabPage
        activeTabSlug={activeTabSlug}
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

  it('renders the tab content in the <main> landmark once the pathway is loaded', () => {
    renderComponent(buildQuery({ data: dataEngineering }));

    expect(screen.getByRole('main')).toHaveTextContent('Tab content');
  });

  it('sets the document title from the tab, the pathway and the site names', async () => {
    renderComponent(buildQuery({ data: dataEngineering }));

    await waitFor(() => expect(document.title).toBe('Progress | Data Engineering Fundamentals | Learning Test Site'));
  });

  it('leaves the tab name out of the document title when the tab is unknown', async () => {
    renderComponent(buildQuery({ data: dataEngineering }), 'unknown');

    await waitFor(() => expect(document.title).toBe('Data Engineering Fundamentals | Learning Test Site'));
  });

  it('does not render the tabs, which the shell renders above the page', () => {
    renderComponent(buildQuery({ data: dataEngineering }));

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});
