import { Slot, useIntl } from '@openedx/frontend-base';
import { Container, Nav, Navbar } from '@openedx/paragon';
import {
  Link, matchPath, useLocation, useParams,
} from 'react-router-dom';

import { usePathway } from '../data/apiHooks';
import { usePathwayTabs } from './hooks';
import messages from './messages';

/**
 * The tabs of a pathway page. It renders in the shell's navigation bar, below the header, as the shell's course tabs
 * do, and follows their structure, extra content slot included: the shell header renders outside the matched route's
 * element, but useParams() still returns the pathway ID of the page below it, and the active tab is the one whose URL
 * the page is at.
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
    <Navbar
      expand="sm"
      className="pb-0 border-bottom border-light-400"
      aria-label={intl.formatMessage(messages.pathwayMaterial)}
    >
      <Container fluid size="xl">
        <Nav variant="tabs" className="border-bottom-0" activeKey={activeTabId}>
          <Navbar.Toggle aria-controls="pathway-nav" />
          <Navbar.Collapse id="pathway-nav">
            {tabs.map(({ url, title, tabId }) => {
              const isActive = tabId === activeTabId;
              return (
                <Nav.Item key={tabId}>
                  <Nav.Link as={Link} to={url} active={isActive} aria-current={isActive ? 'page' : undefined}>
                    {title}
                  </Nav.Link>
                </Nav.Item>
              );
            })}
          </Navbar.Collapse>
          <Slot id="org.openedx.frontend.slot.header.courseNavigationBar.extraContent.v1" />
        </Nav>
      </Container>
    </Navbar>
  );
};

export default PathwayTabsNavigation;
