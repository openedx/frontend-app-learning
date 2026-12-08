import type { ReactNode } from 'react';
import { Container } from '@openedx/paragon';

import { MoreItemsPopover } from './MoreItemsPopover';
import { useVisibleItems } from './hooks';
import type { InfoStripItem } from './types';

export interface InfoStripProps {
  // Text shown before the items
  label: ReactNode;
  items: InfoStripItem[];
  // Accessible label of the "+N" button, given the number of items that do not fit
  getMoreItemsLabel: (count: number) => string;
}

/**
 * A full width strip with a label followed by a row of items. The items that do not fit in one
 * line go to a "+N" popover.
 */
export const InfoStrip = ({ label, items, getMoreItemsLabel }: InfoStripProps) => {
  const {
    containerRef,
    measureRef,
    visibleItems,
    hiddenItems,
  } = useVisibleItems(items);

  return (
    <div className="info-strip bg-primary text-white small">
      <Container fluid size="xl" className="d-flex align-items-center py-2">
        <span className="text-gray-200 flex-shrink-0 mr-3">
          {label}
        </span>
        <div ref={containerRef} className="info-strip-container d-flex align-items-center">
          {visibleItems.map((item) => (
            <span key={item.id} className="info-strip-label">{item.label}</span>
          ))}
          {hiddenItems.length > 0 && (
            <MoreItemsPopover items={hiddenItems} label={getMoreItemsLabel(hiddenItems.length)} />
          )}
          <div ref={measureRef} className="info-strip-measure d-flex align-items-center" aria-hidden>
            {items.map((item) => (
              <span key={item.id} className="info-strip-label">{item.label}</span>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
};
