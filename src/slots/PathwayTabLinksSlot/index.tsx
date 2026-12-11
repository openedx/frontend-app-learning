import { Slot } from '@openedx/frontend-base';

import { PathwayTabLinksList } from '@src/pathways/pathway-tabs/PathwayTabLinksList';
import type { PathwayTabMetadata } from '@src/pathways/pathway-tabs/types';

export const pathwayTabLinksSlotId = 'org.openedx.frontend.slot.learning.pathwayTabLinks.v1';

export interface PathwayTabLinksSlotProps {
  tabs: PathwayTabMetadata[];
  activeTabSlug?: string;
}

const PathwayTabLinksSlot = ({ tabs, activeTabSlug }: PathwayTabLinksSlotProps) => (
  <Slot id={pathwayTabLinksSlotId} tabs={tabs} activeTabSlug={activeTabSlug}>
    <PathwayTabLinksList tabs={tabs} activeTabSlug={activeTabSlug} />
  </Slot>
);

export default PathwayTabLinksSlot;
