import { WidgetOperationTypes } from '@openedx/frontend-base';

import { pathwayRole } from '@src/constants';
import PathwayTabsNavigation from '@src/pathways/pathway-tabs/PathwayTabsNavigation';
import slots from '@src/slots';

import pathwayNavigationBarApp, { pathwayNavigationBarWidgetId } from './app';

describe('pathwayNavigationBarApp', () => {
  it("appends the pathway tabs to the shell's navigation bar on pathway routes", () => {
    expect(pathwayNavigationBarApp.slots).toEqual([{
      slotId: 'org.openedx.frontend.slot.header.courseNavigationBar.v1',
      id: pathwayNavigationBarWidgetId,
      op: WidgetOperationTypes.APPEND,
      component: PathwayTabsNavigation,
      condition: { active: [pathwayRole] },
    }]);
  });

  it("is part of Learning's slot operations", () => {
    expect(slots).toEqual(expect.arrayContaining(pathwayNavigationBarApp.slots ?? []));
  });
});
