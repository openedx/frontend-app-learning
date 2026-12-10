import { breakpoints, useWindowSize } from '@openedx/paragon';
import {
  useState, useMemo, useCallback, useRef, type ReactNode,
} from 'react';
import { useSearchParams } from 'react-router-dom';

import { useCourseHomeMeta } from '@src/course-home/data/apiHooks';
import { useCoursewareMetadata, useMinimalCourseOutline } from '@src/courseware/data/apiHooks';

import { buildWidgetCourse, useAuxiliarySidebarWidgets, type SidebarWidget } from './auxiliarySidebarWidgets';
import {
  setSidebarId,
  setSidebarClosedByUser,
} from './utils/storage';
import {
  useInitialSidebar,
  useUnitShiftBehavior,
  useSidebarSync,
  useResponsiveBehavior,
} from './hooks';
import { SidebarContext, type SidebarContextValue } from './useSidebar';

export type {
  AuxiliarySidebarWidgetOptions, SidebarAvailabilityContext, SidebarWidget,
} from './auxiliarySidebarWidgets';
export { useSidebar, type SidebarContextValue } from './useSidebar';

interface Props {
  courseId: string;
  // No unit on a sequence URL that names none.
  unitId: string | null;
  children?: ReactNode;
}

// The sidebar's state, for one list of sidebar widgets: SidebarProvider mounts it anew for each list.
const SidebarStateProvider = ({
  widgets,
  courseId,
  unitId,
  children,
}: Props & { widgets: SidebarWidget[] }) => {
  const courseHomeMeta = useCourseHomeMeta(courseId, { enabled: false }).data;
  const coursewareMetadata = useCoursewareMetadata(courseId, { enabled: false }).data;
  const minimalCourseMetadata = useMinimalCourseOutline(courseId, { enabled: false }).data?.courses[courseId];
  const course = useMemo(
    () => buildWidgetCourse(coursewareMetadata, minimalCourseMetadata, courseHomeMeta),
    [coursewareMetadata, minimalCourseMetadata, courseHomeMeta],
  );
  const width = useWindowSize().width ?? window.innerWidth;
  const shouldDisplayFullScreen = width < breakpoints.extraLarge.minWidth!;
  const shouldDisplaySidebarOpen = width > breakpoints.extraLarge.minWidth!;
  const [searchParams] = useSearchParams();
  const isInitiallySidebarOpen = shouldDisplaySidebarOpen || searchParams.get('sidebar') === 'true';

  // Every widget's check, in the slot's order, on every render and never behind a condition: a check may call hooks.
  // A widget with no check is always available. The checks run here, outside the widgets' own providers.
  const available = widgets.map(({ isAvailable }) => (isAvailable ? isAvailable({ courseId, unitId, course }) : true));
  const availableKey = JSON.stringify(widgets.filter((_, index) => available[index]).map(({ id }) => id));
  // The same list until a widget becomes available or stops being so, so the behavior hooks only react to that.
  const availableSidebarIds = useMemo<string[]>(() => JSON.parse(availableKey), [availableKey]);

  // The first available panel, in the order of the auxiliary sidebar slot
  const getFirstAvailablePanel = useCallback(() => availableSidebarIds[0] ?? null, [availableSidebarIds]);

  // Calculate initial sidebar: the first available panel, else the stored one, else the course outline
  const initialSidebar = useInitialSidebar({
    courseId,
    unitId,
    shouldDisplayFullScreen,
    isInitiallySidebarOpen,
    getFirstAvailablePanel,
  });

  const [currentSidebar, setCurrentSidebar] = useState(initialSidebar);

  // Track if user has manually toggled sidebar within current unit
  const hasUserToggledRef = useRef(false);
  const previousUnitIdRef = useRef<string | null>(null); // Start null so first render triggers unit shift logic
  // Track which unit set COURSE_OUTLINE (to prevent immediate switching)
  const courseOutlineSetByUnitRef = useRef<string | null>(null);
  // Track if this is initial page load (to allow data loading switches)
  const isInitialLoadRef = useRef(true);

  // Apply unit navigation behavior
  useUnitShiftBehavior({
    unitId,
    currentSidebar,
    setCurrentSidebar,
    getFirstAvailablePanel,
    courseId,
    shouldDisplayFullScreen,
    shouldDisplaySidebarOpen,
    hasUserToggledRef,
    previousUnitIdRef,
    courseOutlineSetByUnitRef,
    isInitialLoadRef,
  });

  // Sync with async data loading
  useSidebarSync({
    initialSidebar,
    currentSidebar,
    setCurrentSidebar,
    courseId,
    unitId,
    shouldDisplayFullScreen,
    hasUserToggledRef,
    courseOutlineSetByUnitRef,
  });

  // Handle responsive behavior
  useResponsiveBehavior({
    shouldDisplaySidebarOpen,
    currentSidebar,
    setCurrentSidebar,
    courseId,
    hasUserToggledRef,
  });

  const toggleSidebar = useCallback((sidebarId: string | null) => {
    // Mark that user has manually interacted with sidebar
    hasUserToggledRef.current = true;

    // Switch to new sidebar or hide the current sidebar
    const newSidebar = sidebarId === currentSidebar ? null : sidebarId;
    setCurrentSidebar(newSidebar);
    setSidebarId(courseId, newSidebar);
    setSidebarClosedByUser(newSidebar === null);
  }, [currentSidebar, courseId]);

  const contextValue = useMemo<SidebarContextValue>(() => ({
    initialSidebar,
    toggleSidebar,
    currentSidebar,
    shouldDisplaySidebarOpen,
    shouldDisplayFullScreen,
    courseId,
    unitId,
    availableSidebarIds,
  }), [
    initialSidebar,
    toggleSidebar,
    currentSidebar,
    shouldDisplaySidebarOpen,
    shouldDisplayFullScreen,
    courseId,
    unitId,
    availableSidebarIds,
  ]);
  const renderWithWidgetProviders = useCallback((content: ReactNode) => widgets
    .reduceRight((acc, { Provider }) => (Provider ? <Provider>{acc}</Provider> : acc), content), [widgets]);

  return (
    <SidebarContext.Provider value={contextValue}>
      {renderWithWidgetProviders(children)}
    </SidebarContext.Provider>
  );
};

/*
 * The sidebar widgets come from the auxiliary sidebar slot: its panels, and the options set on them. The state is
 * mounted under the list's key, so a new list (a site's condition on a panel changed while the page was up) starts it
 * over, with the new list's availability checks: within one mount, their hooks are always called in the same order.
 */
export const SidebarProvider = ({ courseId, unitId, children }: Props) => {
  const { widgets, key } = useAuxiliarySidebarWidgets();
  return (
    <SidebarStateProvider key={key} widgets={widgets} courseId={courseId} unitId={unitId}>
      {children}
    </SidebarStateProvider>
  );
};
