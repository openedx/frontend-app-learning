import { useIntl } from '@openedx/frontend-base';
import { Container } from '@openedx/paragon';

import PathwayTabLinksSlot from '@src/slots/PathwayTabLinksSlot';
import type { PathwayTabMetadata } from './types';
import messages from './messages';

export interface PathwayTabsNavigationProps {
  tabs: PathwayTabMetadata[];
  activeTabSlug?: string;
}

export const PathwayTabsNavigation = ({ tabs, activeTabSlug }: PathwayTabsNavigationProps) => {
  const intl = useIntl();

  return (
    <nav
      className="mb-3 border-bottom"
      aria-label={intl.formatMessage(messages.pathwayMaterial)}
    >
      <Container fluid size="xl">
        <div className="nav nav-tabs flex-nowrap border-bottom-0">
          <PathwayTabLinksSlot tabs={tabs} activeTabSlug={activeTabSlug} />
        </div>
      </Container>
    </nav>
  );
};
