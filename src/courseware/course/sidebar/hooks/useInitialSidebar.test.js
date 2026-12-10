import { renderHook } from '@testing-library/react';
import { WIDGETS } from '@src/constants';
import { useInitialSidebar } from './useInitialSidebar';

import {
  getSidebarId,
  isSidebarClosedByUser,
} from '../utils/storage';

jest.mock('../utils/storage', () => ({
  getSidebarId: jest.fn(),
  isSidebarClosedByUser: jest.fn(),
}));

const courseId = 'course-123';

function buildParams(overrides = {}) {
  return {
    courseId,
    unitId: 'unit-1',
    shouldDisplayFullScreen: false,
    isInitiallySidebarOpen: true,
    getFirstAvailablePanel: jest.fn(() => 'DISCUSSIONS'),
    ...overrides,
  };
}

describe('useInitialSidebar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getSidebarId.mockReturnValue(null);
    isSidebarClosedByUser.mockReturnValue(false);
  });

  describe('mobile (shouldDisplayFullScreen=true)', () => {
    it('returns stored sidebar ID when present', () => {
      getSidebarId.mockReturnValue('DISCUSSIONS');
      const { result } = renderHook(() => useInitialSidebar(buildParams({ shouldDisplayFullScreen: true })));

      expect(result.current).toBe('DISCUSSIONS');
    });

    it('returns null when no sidebar is stored', () => {
      const { result } = renderHook(() => useInitialSidebar(buildParams({ shouldDisplayFullScreen: true })));

      expect(result.current).toBeNull();
    });

    it('returns null when sidebar was closed by user', () => {
      getSidebarId.mockReturnValue('DISCUSSIONS');
      isSidebarClosedByUser.mockReturnValue(true);
      const { result } = renderHook(() => useInitialSidebar(buildParams({ shouldDisplayFullScreen: true })));

      expect(result.current).toBeNull();
    });
  });

  describe('desktop (shouldDisplayFullScreen=false)', () => {
    it('returns null when isInitiallySidebarOpen is false', () => {
      const { result } = renderHook(() => useInitialSidebar(buildParams({ isInitiallySidebarOpen: false })));

      expect(result.current).toBeNull();
    });

    it('returns null when sidebar was closed by user', () => {
      getSidebarId.mockReturnValue('DISCUSSIONS');
      isSidebarClosedByUser.mockReturnValue(true);
      const { result } = renderHook(() => useInitialSidebar(buildParams()));

      expect(result.current).toBeNull();
    });

    describe('when isInitiallySidebarOpen is true and the sidebar has not been closed by the user', () => {
      describe('with no stored preference', () => {
        it('returns COURSE_OUTLINE', () => {
          const { result } = renderHook(() => useInitialSidebar(buildParams()));

          expect(result.current).toBe(WIDGETS.COURSE_OUTLINE);
        });
      });

      describe('with stored RIGHT panel', () => {
        it('returns stored RIGHT panel when still available and not outranked', () => {
          getSidebarId.mockReturnValue('DISCUSSIONS');
          const { result } = renderHook(() => useInitialSidebar(buildParams({
            getFirstAvailablePanel: jest.fn(() => 'DISCUSSIONS'),
          })));

          expect(result.current).toBe('DISCUSSIONS');
        });

        it('returns stored RIGHT panel even before widget data has loaded', () => {
          getSidebarId.mockReturnValue('DISCUSSIONS');
          const { result } = renderHook(() => useInitialSidebar(buildParams({
            getFirstAvailablePanel: jest.fn(() => null),
          })));

          expect(result.current).toBe('DISCUSSIONS');
        });

        it('returns the first available panel instead of a stored one that comes later, or is gone', () => {
          getSidebarId.mockReturnValue('NOTES');
          const { result } = renderHook(() => useInitialSidebar(buildParams({
            getFirstAvailablePanel: jest.fn(() => 'DISCUSSIONS'),
          })));

          expect(result.current).toBe('DISCUSSIONS');
        });
      });

      describe('with stored COURSE_OUTLINE', () => {
        it('returns COURSE_OUTLINE', () => {
          getSidebarId.mockReturnValue(WIDGETS.COURSE_OUTLINE);
          const { result } = renderHook(() => useInitialSidebar(buildParams()));

          expect(result.current).toBe(WIDGETS.COURSE_OUTLINE);
        });
      });
    });

    it('reads storage again on a new unit, though nothing else changed', () => {
      // The same function on both units, as the provider hands it on while the available widgets stay the same.
      const getFirstAvailablePanel = jest.fn(() => 'NOTES');
      const { result, rerender } = renderHook(
        ({ unitId }) => useInitialSidebar(buildParams({ unitId, getFirstAvailablePanel })),
        { initialProps: { unitId: 'unit-1' } },
      );
      expect(result.current).toBe(WIDGETS.COURSE_OUTLINE);

      // The learner opens the widget on the first unit, which stores it.
      getSidebarId.mockReturnValue('NOTES');
      rerender({ unitId: 'unit-1' });
      expect(result.current).toBe(WIDGETS.COURSE_OUTLINE);

      rerender({ unitId: 'unit-2' });
      expect(result.current).toBe('NOTES');
    });
  });
});
