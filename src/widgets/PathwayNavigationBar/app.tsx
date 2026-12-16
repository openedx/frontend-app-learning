import { App, WidgetOperationTypes } from '@openedx/frontend-base';

import { pathwayRole } from '@src/constants';
import PathwayTabsNavigation from '@src/pathways/pathway-tabs/PathwayTabsNavigation';

export const pathwayNavigationBarWidgetId = 'org.openedx.frontend.widget.learning.pathwayNavigationBar.v1';

const app: App = {
  appId: 'org.openedx.frontend.app.learning.pathwayNavigationBar',
  slots: [
    {
      // The shell's navigation bar below the header. Despite its name, nothing in the slot is course specific: the
      // shell fills it with the course tabs on course routes, and Learning with the pathway tabs on pathway routes.
      slotId: 'org.openedx.frontend.slot.header.courseNavigationBar.v1',
      id: pathwayNavigationBarWidgetId,
      op: WidgetOperationTypes.APPEND,
      component: PathwayTabsNavigation,
      condition: { active: [pathwayRole] },
    },
  ],
};

export default app;
