import { WidgetOperationTypes } from '@openedx/frontend-base';
import { screen } from '@testing-library/react';

import { render } from '@src/tests/render';
import { addSlotOperations } from '@src/tests/slots';

import PathwayTabLinksSlot, { pathwayTabLinksSlotId } from '.';

describe('PathwayTabLinksSlot', () => {
  const tabs = [
    { tabId: 'outline', title: 'Outline', url: '/learning/pathway/pathway-1/outline' },
    { tabId: 'progress', title: 'Progress', url: '/learning/pathway/pathway-1/progress' },
  ];

  it('renders a link to each tab and highlights the active one by default', () => {
    render(<PathwayTabLinksSlot tabs={tabs} activeTabSlug="progress" />, { wrapWithRouter: true });

    expect(screen.getByRole('link', { name: 'Outline' })).toHaveAttribute('href', '/learning/pathway/pathway-1/outline');
    expect(screen.getByRole('link', { name: 'Outline' })).not.toHaveClass('active');
    expect(screen.getByRole('link', { name: 'Progress' })).toHaveClass('active');
  });

  it('passes its props to an appended widget', () => {
    const Widget = jest.fn<null, [object]>(() => null);
    addSlotOperations([{
      slotId: pathwayTabLinksSlotId,
      id: 'org.example.widget',
      op: WidgetOperationTypes.APPEND,
      component: Widget,
    }]);

    render(<PathwayTabLinksSlot tabs={tabs} activeTabSlug="progress" />, { wrapWithRouter: true });

    expect(screen.getByRole('link', { name: 'Outline' })).toBeInTheDocument();
    expect(Widget.mock.calls[0][0]).toEqual({ tabs, activeTabSlug: 'progress' });
  });
});
