import { renderHook } from '@testing-library/react';
import { IntlProvider } from '@openedx/frontend-base';

import { usePathwayTabs } from './hooks';

const wrapper = ({ children }) => <IntlProvider locale="en">{children}</IntlProvider>;

describe('usePathwayTabs', () => {
  it('returns the pathway tabs with their URLs', () => {
    const { result } = renderHook(() => usePathwayTabs('pathway-1'), { wrapper });

    expect(result.current).toEqual([
      { tabId: 'outline', title: 'Outline', url: '/learning/pathway/pathway-1/outline' },
      { tabId: 'progress', title: 'Progress', url: '/learning/pathway/pathway-1/progress' },
      { tabId: 'achievements', title: 'Achievements', url: '/learning/pathway/pathway-1/achievements' },
    ]);
  });

  it('uses the category label as the outline tab title', () => {
    const { result } = renderHook(() => usePathwayTabs('pathway-1', 'Bootcamp'), { wrapper });

    expect(result.current[0]).toEqual(
      { tabId: 'outline', title: 'Bootcamp', url: '/learning/pathway/pathway-1/outline' },
    );
  });

  it('returns no tabs without a pathway', () => {
    const { result } = renderHook(() => usePathwayTabs(undefined), { wrapper });

    expect(result.current).toEqual([]);
  });
});
