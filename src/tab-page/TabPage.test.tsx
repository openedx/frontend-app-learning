import { render, screen } from '@testing-library/react';
import { IntlProvider } from '@openedx/frontend-base';
import type { UseQueryResult } from '@tanstack/react-query';

import { useToast } from '../generic/ToastContext';
import TabPage from './TabPage';
import type { TabStatus } from './utils';

interface Metadata {
  hasAccess: boolean;
}

const buildQuery = (query: Partial<UseQueryResult<Metadata>>) => ({
  isPending: false,
  isError: false,
  data: undefined,
  error: null,
  ...query,
}) as UseQueryResult<Metadata>;

const withAccess = buildQuery({ data: { hasAccess: true } });
const withoutAccess = buildQuery({ data: { hasAccess: false } });

jest.mock('../generic/ToastContext', () => ({
  useToast: jest.fn(),
}));

const mockUseToast = (overrides = {}) => (useToast as jest.Mock).mockReturnValue({
  toastContent: null,
  isToastOpen: false,
  closeToast: jest.fn(),
  ...overrides,
});

const renderComponent = (status: TabStatus<Metadata>, props = {}) => render(
  <IntlProvider locale="en">
    <TabPage
      status={status}
      loadingMessage="Loading page…"
      failureMessage="There was an error loading this page."
      aboveContent={<div>Above content</div>}
      {...props}
    >
      <div>Content</div>
    </TabPage>
  </IntlProvider>,
);

describe('TabPage', () => {
  beforeEach(() => {
    mockUseToast();
  });

  it('renders a toast from the toast context once loaded', () => {
    mockUseToast({
      toastContent: { message: 'Toast message', action: { label: 'Toast action', href: 'toast-link' } },
      isToastOpen: true,
    });
    renderComponent({ metadataQuery: withAccess });
    expect(screen.getByText('Toast message')).toBeInTheDocument();
    expect(screen.getByText('Toast action')).toBeInTheDocument();
  });

  it('does not render the toast while loading', () => {
    mockUseToast({ toastContent: { message: 'Toast message' }, isToastOpen: true });
    renderComponent({ metadataQuery: buildQuery({ isPending: true }) });
    expect(screen.queryByText('Toast message')).not.toBeInTheDocument();
  });

  it('renders the content passed for above the page before the content once loaded', () => {
    renderComponent({ metadataQuery: withAccess });
    expect(screen.getByText('Above content').compareDocumentPosition(screen.getByText('Content')))
      .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('shows the loading message it is given, and no content, while loading', () => {
    renderComponent({ metadataQuery: buildQuery({ isPending: true }) });
    expect(screen.getByText('Loading page…')).toBeInTheDocument();
    expect(screen.queryByText('Above content')).not.toBeInTheDocument();
    expect(screen.queryByText('Content')).not.toBeInTheDocument();
  });

  it('shows the failure message it is given, and no content, when a query fails', () => {
    renderComponent({ metadataQuery: withAccess, tabDataQuery: buildQuery({ isError: true }) });
    expect(screen.getByText('There was an error loading this page.')).toBeInTheDocument();
    expect(screen.queryByText('Content')).not.toBeInTheDocument();
  });

  it('never denies access when no access check is given', () => {
    renderComponent({ metadataQuery: withoutAccess });
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('renders nothing when the access check denies access', () => {
    const { container } = renderComponent(
      { metadataQuery: withoutAccess },
      { hasAccess: (metadata: Metadata) => metadata.hasAccess },
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the content for a denied learner when the page shows itself to them', () => {
    renderComponent(
      { metadataQuery: withoutAccess },
      { hasAccess: (metadata: Metadata) => metadata.hasAccess, showWhenDenied: true },
    );
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});
