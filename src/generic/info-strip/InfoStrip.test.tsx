import { render, screen } from '@testing-library/react';

import { useVisibleItems } from './hooks';
import { MoreItemsPopover } from './MoreItemsPopover';
import { InfoStrip } from './InfoStrip';
import type { InfoStripItem } from './types';

jest.mock('./hooks', () => ({
  useVisibleItems: jest.fn(),
}));

jest.mock('./MoreItemsPopover', () => ({
  MoreItemsPopover: jest.fn(() => <div>MoreItemsPopover</div>),
}));

const mockUseVisibleItems = useVisibleItems as jest.MockedFunction<typeof useVisibleItems>;

const items: InfoStripItem[] = [
  { id: '1', label: 'First item' },
  { id: '2', label: 'Second item' },
  { id: '3', label: 'Third item' },
];

const getMoreItemsLabel = jest.fn((count: number) => `Show ${count} more`);

const mockSplit = (visibleItems: InfoStripItem[], hiddenItems: InfoStripItem[]) => {
  mockUseVisibleItems.mockReturnValue({
    containerRef: { current: null },
    measureRef: { current: null },
    visibleItems,
    hiddenItems,
  });
};

const renderComponent = () => render(
  <InfoStrip label="Included in" items={items} getMoreItemsLabel={getMoreItemsLabel} />,
);

// The labels shown in the strip, leaving out the hidden copies used for measuring
const getVisibleLabels = (container: HTMLElement) => Array.from(
  container.querySelectorAll('.info-strip-container > .info-strip-label'),
).map((label) => label.textContent);

describe('InfoStrip', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSplit(items, []);
  });

  it('splits the given items', () => {
    renderComponent();
    expect(mockUseVisibleItems).toHaveBeenCalledWith(items);
  });

  it('renders the label and every visible item', () => {
    const { container } = renderComponent();
    expect(screen.getByText('Included in')).toBeInTheDocument();
    expect(getVisibleLabels(container)).toEqual(['First item', 'Second item', 'Third item']);
  });

  it('does not render the popover when every item fits', () => {
    renderComponent();
    expect(MoreItemsPopover).not.toHaveBeenCalled();
    expect(getMoreItemsLabel).not.toHaveBeenCalled();
  });

  it('renders only the visible items and passes the hidden ones to the popover', () => {
    mockSplit(items.slice(0, 2), items.slice(2));
    const { container } = renderComponent();

    expect(getVisibleLabels(container)).toEqual(['First item', 'Second item']);
    expect(screen.getByText('MoreItemsPopover')).toBeInTheDocument();
    expect(getMoreItemsLabel).toHaveBeenCalledWith(1);
    expect(MoreItemsPopover).toHaveBeenCalledWith(
      { items: items.slice(2), label: 'Show 1 more' },
      expect.anything(),
    );
  });

  it('renders every item in the hidden row used for measuring', () => {
    mockSplit(items.slice(0, 1), items.slice(1));
    const { container } = renderComponent();
    const measureRow = container.querySelector('.info-strip-measure');
    expect(measureRow).toHaveAttribute('aria-hidden');
    expect(measureRow?.children).toHaveLength(items.length);
  });
});
