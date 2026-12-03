import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';

import { dataEngineering } from '@src/pathways/data/__fixtures__/pathways';
import { pathwayQueryKeys } from '@src/pathways/data/apiHooks';
import type { PathwayData } from '@src/pathways/data/types';
import { createTestQueryClient, seedQueryData } from '@src/tests/queryClient';

import PathwayInfo from './PathwayInfo';

const pathwayId = dataEngineering.pathway.id;

// The widget renders in the shell's header: a layout route above the page, not inside it.
const renderInHeader = (pathway?: PathwayData) => {
  const queryClient = createTestQueryClient();
  if (pathway) {
    seedQueryData(queryClient, pathwayQueryKeys.pathway(pathwayId), pathway);
  }
  const result = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/learning/pathway/${pathwayId}/outline`]}>
        <Routes>
          <Route element={<><header><PathwayInfo /></header><Outlet /></>}>
            <Route path="/learning/pathway/:pathwayId/outline" element={<main />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return { ...result, queryClient };
};

describe('PathwayInfo', () => {
  it('shows the provider on one line and the pathway title beneath, from the pathway in the page route', () => {
    renderInHeader(dataEngineering);

    expect(screen.getByText(dataEngineering.provider!.name)).toHaveClass('d-block', 'small');
    expect(screen.getByText(dataEngineering.pathway.content.displayName)).toHaveClass('d-block', 'font-weight-bold');
  });

  it('shows only the title of a pathway without a provider', () => {
    const { container } = renderInHeader({ ...dataEngineering, provider: undefined });

    expect(container.querySelectorAll('header span')).toHaveLength(1);
    expect(screen.getByText(dataEngineering.pathway.content.displayName)).toBeInTheDocument();
  });

  it('renders nothing and requests nothing while the page has not loaded the pathway', () => {
    const { container, queryClient } = renderInHeader();

    expect(container.querySelector('header')).toBeEmptyDOMElement();
    expect(queryClient.getQueryState(pathwayQueryKeys.pathway(pathwayId))?.fetchStatus).toBe('idle');
  });
});
