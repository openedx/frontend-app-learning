import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { MoreItemsPopover } from './MoreItemsPopover';
import type { InfoStripItem } from './types';

const items: InfoStripItem[] = [
  { id: '1', label: 'First item' },
  { id: '2', label: 'Second item' },
];

const renderComponent = (popoverItems: InfoStripItem[] = items) => render(
  <MoreItemsPopover items={popoverItems} label={`Show ${popoverItems.length} more`} />,
);

describe('MoreItemsPopover', () => {
  it('renders the trigger with the number of items and the given accessible label', async () => {
    renderComponent();
    const trigger = await screen.findByRole('button', { name: 'Show 2 more' });
    expect(trigger).toHaveTextContent('2');
  });

  it('does not show the items until the trigger is clicked', async () => {
    renderComponent();
    await screen.findByRole('button', { name: 'Show 2 more' });
    expect(screen.queryByText('First item')).not.toBeInTheDocument();
  });

  it('shows the items when the trigger is clicked', async () => {
    const user = userEvent.setup();
    renderComponent();
    await user.click(screen.getByRole('button', { name: 'Show 2 more' }));
    expect(screen.getByText('First item')).toBeInTheDocument();
    expect(screen.getByText('Second item')).toBeInTheDocument();
  });

  it('closes the items list on Escape', async () => {
    const user = userEvent.setup();
    renderComponent();
    await user.click(screen.getByRole('button', { name: 'Show 2 more' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByText('First item')).not.toBeInTheDocument();
  });
});
