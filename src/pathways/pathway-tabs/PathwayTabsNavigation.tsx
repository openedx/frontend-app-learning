import { useIntl } from '@openedx/frontend-base';
import { Container } from '@openedx/paragon';
import { matchPath, useLocation, useParams } from 'react-router-dom';

import { usePathway } from '../data/apiHooks';
import { usePathwayTabs } from './hooks';
import { PathwayTabLink } from './PathwayTabLink';
import messages from './messages';

/**
 * The tabs of a pathway page. It renders in the shell's navigation bar, below the header: the
 * shell header renders outside the matched route's element, but useParams() still returns the pathway ID of the page
 * below it, and the active tab is the one whose URL the page is at.
 */
export const PathwayTabsNavigation = () => {
  const intl = useIntl();
  const { pathwayId } = useParams();
  const { pathname } = useLocation();
  // A reader of the pathway the pathway page loads: it never fetches.
  const { data } = usePathway(pathwayId, { enabled: false });
  const tabs = usePathwayTabs(pathwayId);

  // The tabs show once the page has loaded the pathway, as they did when the page rendered them
  if (!data) {
    return null;
  }

  const activeTabId = tabs.find(({ url }) => matchPath({ path: url, end: false }, pathname))?.tabId;

  return (
    <nav
      className="border-bottom"
      aria-label={intl.formatMessage(messages.pathwayMaterial)}
    >
      <Container fluid size="xl">
        <div className="nav nav-tabs flex-nowrap border-bottom-0">
          {tabs.map(({ url, title, tabId }) => (
            <PathwayTabLink
              key={tabId}
              url={url}
              slug={tabId}
              title={title}
              activeTabSlug={activeTabId}
            />
          ))}
        </div>
      </Container>
    </nav>
  );
};

export default PathwayTabsNavigation;
