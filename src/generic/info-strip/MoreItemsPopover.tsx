import { useState } from 'react';
import {
  Badge, Button, ModalPopup, useToggle,
} from '@openedx/paragon';
import { ArrowDropDown } from '@openedx/paragon/icons';

import type { InfoStripItem } from './types';

export interface MoreItemsPopoverProps {
  items: InfoStripItem[];
  // Accessible label of the trigger
  label: string;
}

export const MoreItemsPopover = ({ items, label }: MoreItemsPopoverProps) => {
  const [isOpen, open, close] = useToggle(false);
  const [target, setTarget] = useState<HTMLButtonElement | null>(null);

  return (
    <>
      <span className="info-strip-more">
        <Button
          ref={setTarget}
          variant="inverse-tertiary"
          size="sm"
          iconAfter={ArrowDropDown}
          className="info-strip-trigger"
          aria-label={label}
          onClick={open}
        >
          <Badge pill variant="light">{items.length}</Badge>
        </Button>
      </span>
      <ModalPopup
        positionRef={target}
        isOpen={isOpen}
        onClose={close}
        placement="bottom-end"
        withPortal
      >
        <div className="bg-white px-4 py-3 rounded shadow small">
          <ul className="mb-0 pl-3">
            {items.map((item) => (
              <li key={item.id}>{item.label}</li>
            ))}
          </ul>
        </div>
      </ModalPopup>
    </>
  );
};
