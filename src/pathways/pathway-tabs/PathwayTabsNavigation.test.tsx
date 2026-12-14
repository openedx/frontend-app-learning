import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { IntlProvider } from '@openedx/frontend-base';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';

import { dataEngineering } from '@src/pathways/data/__fixtures__/pathways';
import { pathwayQueryKeys } from '@src/pathways/data/apiHooks';
import type { PathwayData } from '@src/pathways/data/types';
import { createTestQueryClient, seedQueryData } from '@src/tests/queryClient';

import { PathwayTabsNavigation } from './PathwayTabsNavigation';

const pathwayId = dataEngineering.pathway.id;

// The widget renders in the shell's navigation bar: a layout route above the page, not inside it.
const renderInHeader = ({ pathway, tab = 'progress' }: { pathway?: PathwayData; tab?: string } = {}) => {
  const queryClient = createTestQueryClient();
  if (pathway) {
    seedQueryData(queryClient, pathwayQueryKeys.pathway(pathwayId), pathway);
  }
  const result = render(
    <IntlProvider locale="en">
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[`/learning/pathway/${pathwayId}/${tab}`]}>
          <Routes>
            <Route element={<><header><PathwayTabsNavigation /></header><Outlet /></>}>
              <Route path="/learning/pathway/:pathwayId/:tab" element={<main />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </IntlProvider>,
  );
  return { ...result, queryClient };
};

describe('PathwayTabsNavigation', () => {
  it('renders a link to each tab of the pathway in the page route, inside a labelled navigation', () => {
    renderInHeader({ pathway: dataEngineering });

    const navigation = screen.getByRole('navigation', { name: 'Pathway Material' });
    expect(navigation).toContainElement(screen.getByRole('link', { name: 'Outline' }));
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      `/learning/pathway/${pathwayId}/outline`,
      `/learning/pathway/${pathwayId}/progress`,
      `/learning/pathway/${pathwayId}/achievements`,
    ]);
  });

  it.each(['outline', 'progress', 'achievements'])('marks only the %s tab as active on its page', (tab) => {
    renderInHeader({ pathway: dataEngineering, tab });

    screen.getAllByRole('link').forEach((link) => {
      const isActive = link.getAttribute('href') === `/learning/pathway/${pathwayId}/${tab}`;
      expect(link.classList.contains('active')).toBe(isActive);
      expect(link.getAttribute('aria-current')).toBe(isActive ? 'page' : null);
    });
  });

  it('renders nothing and requests nothing while the page has not loaded the pathway', () => {
    const { container, queryClient } = renderInHeader();

    expect(container.querySelector('header')).toBeEmptyDOMElement();
    expect(queryClient.getQueryState(pathwayQueryKeys.pathway(pathwayId))?.fetchStatus).toBe('idle');
  });
});
