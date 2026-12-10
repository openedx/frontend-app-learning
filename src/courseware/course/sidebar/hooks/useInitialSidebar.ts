import { useMemo } from 'react';
import { WIDGETS } from '@src/constants';
import {
  getSidebarId,
  isSidebarClosedByUser,
} from '../utils/storage';

interface Params {
  courseId: string;
  unitId: string | null;
  shouldDisplayFullScreen: boolean;
  isInitiallySidebarOpen: boolean;
  getFirstAvailablePanel: () => string | null;
}

/**
 * Calculate initial sidebar based on screen size and available widgets
 *
 * Manages ALL panels: the course outline, and the panels of the sidebar widgets
 * DESKTOP (>1200px): Auto-opens the first available panel, in the order of the auxiliary sidebar slot
 * MOBILE (<1200px): Respects localStorage, no auto-open
 */
export function useInitialSidebar({
  courseId,
  unitId,
  shouldDisplayFullScreen,
  isInitiallySidebarOpen,
  getFirstAvailablePanel,
}: Params) {
  return useMemo<string | null>(() => {
    // MOBILE: Use stored value or null (no auto-open)
    if (shouldDisplayFullScreen) {
      return isSidebarClosedByUser() ? null : getSidebarId(courseId);
    }

    // DESKTOP: Auto-open if screen size allows
    if (!isInitiallySidebarOpen) {
      return null;
    }

    // User explicitly closed the sidebar this session — respect that
    if (isSidebarClosedByUser()) {
      return null;
    }

    const storedSidebar = getSidebarId(courseId);

    // Honor a stored RIGHT panel preference even before widget data has loaded.
    // Keeps initialSidebar stable across the async load window so downstream
    // effects don't briefly see COURSE_OUTLINE and overwrite storage.
    if (storedSidebar && storedSidebar !== WIDGETS.COURSE_OUTLINE) {
      // The first available panel, in the slot's order, opens whatever was stored: an earlier one takes over from
      // a later one, and from one that is gone. With none available yet, the stored choice stands.
      return getFirstAvailablePanel() ?? storedSidebar;
    }

    // Stored COURSE_OUTLINE or no stored preference: open the navigation sidebar.
    return WIDGETS.COURSE_OUTLINE;
    // `unitId` is not read here, but storage is, and the learner's toggles change it between units: the choice is made
    // again on every unit, from what is stored then. Without it, the choice made when the page loaded would stand, and
    // useSidebarSync would pull the sidebar back to it on the next unit, over the panel the learner opened since.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    shouldDisplayFullScreen,
    isInitiallySidebarOpen,
    courseId,
    unitId,
    getFirstAvailablePanel,
  ]);
}
