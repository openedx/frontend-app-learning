import { render, screen } from '@testing-library/react';

import LoadedTabPage from './LoadedTabPage';

describe('LoadedTabPage', () => {
  it('renders the content in the <main> landmark, below the region above it', () => {
    render(
      <LoadedTabPage aboveMain={<nav aria-label="Tabs" />} mainClassName="mt-3">
        <p>Content</p>
      </LoadedTabPage>,
    );

    const main = screen.getByRole('main');
    expect(main).toHaveTextContent('Content');
    expect(main).toHaveClass('mt-3');
    expect(main).not.toContainElement(screen.getByRole('navigation', { name: 'Tabs' }));
    expect(screen.getByRole('navigation', { name: 'Tabs' }).compareDocumentPosition(main))
      .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('does not render a <main> landmark when the content owns it', () => {
    render(
      <LoadedTabPage ownsMainLandmark>
        <p>Content</p>
      </LoadedTabPage>,
    );

    expect(screen.queryByRole('main')).not.toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});
