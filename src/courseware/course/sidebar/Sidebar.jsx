import { useWidgets } from '@openedx/frontend-base';

import { useSidebar } from './useSidebar';

// The auxiliary sidebar slot's layout: the panel of the sidebar widget that is open, and nothing else. A panel only
// renders while its widget is available on the unit, as its trigger does. The provider can keep an unavailable widget
// open for a while (its check may still be waiting for data): until the check says yes, that shows nothing.
const Sidebar = () => {
  const widgets = useWidgets();
  const { currentSidebar, availableSidebarIds } = useSidebar();

  if (!currentSidebar || !availableSidebarIds.includes(currentSidebar)) {
    return null;
  }

  return widgets.byId(currentSidebar);
};

export default Sidebar;
