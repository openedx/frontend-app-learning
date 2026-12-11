import { useLayoutEffect, useRef, useState } from 'react';

import type { InfoStripItem } from './types';

// Width kept free after the last visible label for the "+N" popover trigger, including the
// 0.75rem (12px) start margin and the 0.5rem (8px) start padding of its separator, and the
// focus ring of the button after it
const COUNTER_RESERVED_WIDTH = 96;

/**
 * Splits the items into the ones that fit in the strip and the ones that go to the "+N"
 * popover. Only the labels that fit entirely are shown, so a label that would be cut goes to
 * the popover, even if it is the first one. The split is recalculated whenever the strip resizes.
 */
export const useVisibleItems = (items: InfoStripItem[]) => {
  // Goes on the element whose width is available for the labels and the trigger
  const containerRef = useRef<HTMLDivElement>(null);
  // Goes on a hidden row that renders every label at its natural width
  const measureRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(items.length);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure || typeof ResizeObserver === 'undefined') {
      setVisibleCount(items.length);
      return undefined;
    }

    const calculate = () => {
      const available = container.clientWidth;
      if (measure.offsetWidth <= available) {
        setVisibleCount(items.length);
        return;
      }
      // A label is visible if it ends before the space kept for the "+N" trigger
      const limit = available - COUNTER_RESERVED_WIDTH;
      const labels = Array.from(measure.children) as HTMLElement[];
      // In RTL the labels start at the right edge, so their start is measured from there
      const isRtl = getComputedStyle(measure).direction === 'rtl';
      const endOf = (label: HTMLElement) => (
        isRtl ? measure.offsetWidth - label.offsetLeft : label.offsetLeft + label.offsetWidth
      );
      setVisibleCount(labels.filter((label) => endOf(label) <= limit).length);
    };

    calculate();
    const observer = new ResizeObserver(calculate);
    observer.observe(container);
    // The labels change width without resizing the container, e.g. when the web font loads
    observer.observe(measure);
    return () => observer.disconnect();
  }, [items]);

  return {
    containerRef,
    measureRef,
    visibleItems: items.slice(0, visibleCount),
    hiddenItems: items.slice(visibleCount),
  };
};
