import React from 'react';
import userEvent from '@testing-library/user-event';
import { initializeMockApp, render, screen } from '../../setupTest';
import Tabs from './Tabs';
import useIndexOfLastVisibleChild from './useIndexOfLastVisibleChild';

jest.mock('./useIndexOfLastVisibleChild');

describe('Tabs', () => {
  const mockChildren = [...Array(4).keys()].map(i => (<a key={i} href={`/item-${i}`}>{`Item ${i}`}</a>));
  // Only half of the children will be visible. The rest of them will be in the dropdown.
  const indexOfLastVisibleChild = mockChildren.length / 2 - 1;
  const invisibleStyle = { visibility: 'hidden' };
  useIndexOfLastVisibleChild.mockReturnValue([
    indexOfLastVisibleChild, { current: null }, invisibleStyle, { current: null },
  ]);

  beforeAll(async () => {
    initializeMockApp();
  });

  it('renders without children', () => {
    render(<Tabs />);
    expect(screen.getByRole('button', { name: 'More...' })).toBeInTheDocument();
  });

  it('hides invisible children', async () => {
    render(<Tabs>{mockChildren}</Tabs>);

    [...Array(mockChildren.length).keys()].forEach(i => {
      const link = screen.getByRole('link', { name: `Item ${i}`, hidden: true });
      if (i <= indexOfLastVisibleChild) {
        expect(link.style.visibility).toBe('');
      } else {
        expect(link.style.visibility).toBe('hidden');
      }
    });
  });

  it('puts the invisible children in the overflow menu', async () => {
    const { container } = render(<Tabs>{mockChildren}</Tabs>);
    await userEvent.click(screen.getByRole('button', { name: 'More...' }));

    const menuItems = [...container.querySelectorAll('.dropdown-menu .dropdown-item')];
    expect(menuItems.map(item => item.textContent)).toEqual(['Item 2', 'Item 3']);
    expect(menuItems[0]).toHaveAttribute('href', '/item-2');
  });

  // A plugin slot is a single child that renders any number of tabs, which is
  // the shape that stopped collapsing.
  it('collapses the tabs rendered by a single child', async () => {
    const Slot = () => <>{mockChildren}</>;
    const { container } = render(<Tabs><Slot /></Tabs>);

    expect(screen.getByRole('link', { name: 'Item 1', hidden: true }).style.visibility).toBe('');
    expect(screen.getByRole('link', { name: 'Item 3', hidden: true }).style.visibility).toBe('hidden');

    await userEvent.click(screen.getByRole('button', { name: 'More...' }));

    const menuItems = [...container.querySelectorAll('.dropdown-menu .dropdown-item')];
    expect(menuItems.map(item => item.textContent)).toEqual(['Item 2', 'Item 3']);
  });

  it('marks the active tab in the overflow menu', async () => {
    const children = mockChildren.map((child, i) => React.cloneElement(child, {
      className: i === mockChildren.length - 1 ? 'active' : undefined,
    }));
    const { container } = render(<Tabs>{children}</Tabs>);
    await userEvent.click(screen.getByRole('button', { name: 'More...' }));

    const menuItems = [...container.querySelectorAll('.dropdown-menu .dropdown-item')];
    expect(menuItems[1]).toHaveAttribute('aria-current', 'page');
    expect(menuItems[0]).not.toHaveAttribute('aria-current');
  });

  it('clicks the original child when it is not a link', async () => {
    const onClick = jest.fn();
    const children = [...Array(4).keys()].map(i => (
      <button key={i} type="button" onClick={onClick}>{`Item ${i}`}</button>
    ));
    const { container } = render(<Tabs>{children}</Tabs>);

    await userEvent.click(screen.getByRole('button', { name: 'More...' }));
    const menuItems = [...container.querySelectorAll('.dropdown-menu .dropdown-item')];
    expect(menuItems.map(item => item.textContent)).toEqual(['Item 2', 'Item 3']);
    await userEvent.click(menuItems[1]);

    expect(onClick).toHaveBeenCalled();
  });
});
