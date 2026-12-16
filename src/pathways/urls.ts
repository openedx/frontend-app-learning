import { getUrlByRouteRole } from '@openedx/frontend-base';
import { generatePath } from 'react-router-dom';

import { pathwayRole } from '@src/constants';

// The URL of one of a pathway's tabs, under the pathway route wherever the site mounts Learning.
export const getPathwayTabUrl = (pathwayId: string, tabSlug: string) => (
  generatePath(`${getUrlByRouteRole(pathwayRole)}/${tabSlug}`, { pathwayId })
);
