import { render, screen } from '@testing-library/react';

import LoadedTabPage from './LoadedTabPage';

describe('LoadedTabPage', () => {
  it('renders the content in the <main> landmark', () => {
    render(
      <LoadedTabPage mainClassName="mt-3">
        <p>Content</p>
      </LoadedTabPage>,
    );

    const main = screen.getByRole('main');
    expect(main).toHaveTextContent('Content');
    expect(main).toHaveClass('mt-3');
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
