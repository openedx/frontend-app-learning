import { useMemo } from 'react';
import { useIntl } from '@openedx/frontend-base';

import { getPathwayTabUrl } from '../urls';
import { PATHWAY_TAB_SLUGS } from './constants';
import type { PathwayTabMetadata } from './types';
import messages from './messages';

const PATHWAY_TABS = [
  { tabId: PATHWAY_TAB_SLUGS.OUTLINE, message: messages.home },
  { tabId: PATHWAY_TAB_SLUGS.PROGRESS, message: messages.progress },
  { tabId: PATHWAY_TAB_SLUGS.ACHIEVEMENTS, message: messages.achievements },
];

export const usePathwayTabs = (pathwayId?: string, categoryLabel?: string): PathwayTabMetadata[] => {
  const intl = useIntl();
  return useMemo(() => {
    if (!pathwayId) {
      return [];
    }
    return PATHWAY_TABS.map(({ tabId, message }) => ({
      tabId,
      title: (tabId === PATHWAY_TAB_SLUGS.OUTLINE && categoryLabel) || intl.formatMessage(message),
      url: getPathwayTabUrl(pathwayId, tabId),
    }));
  }, [intl, pathwayId, categoryLabel]);
};
