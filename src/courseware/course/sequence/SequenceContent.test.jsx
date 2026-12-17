import { useState } from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import SpecialExamsProvider from '@src/generic/special-exams/SpecialExamsProvider';
import { mockCourseRequests, renderInCourseware } from '@src/tests/courseware';
import SequenceContent from './SequenceContent';

describe('Sequence Content', () => {
  let mockData;
  let gatedContent;

  beforeAll(() => {
    global.scrollTo = jest.fn();
  });

  beforeEach(() => {
    const {
      courseId, sequenceId, unitId, sequenceMetadata,
    } = mockCourseRequests();
    [{ gated_content: gatedContent }] = sequenceMetadata;
    mockData = {
      gated: false,
      courseId,
      sequenceId,
      unitId,
      isOriginalUserStaff: false,
      unitLoadedHandler: () => { },
      renderUnitNavigation: () => { },
    };
  });

  // Sequence renders SequenceContent only once the sequence query has succeeded, under the special exams provider.
  const renderContent = (props = {}) => renderInCourseware(
    <SpecialExamsProvider><SequenceContent {...mockData} {...props} /></SpecialExamsProvider>,
    { courseId: mockData.courseId, sequenceId: mockData.sequenceId, states: { sequence: 'success' } },
  );

  it('displays loading message', async () => {
    renderContent();
    expect(await screen.findByText('Loading learning sequence...')).toBeInTheDocument();
  });

  it('displays messages for the locked content', async () => {
    const { container } = renderContent({ gated: true });

    await screen.findByText('Loading locked content messaging...');
    expect(await screen.findByText('Content Locked')).toBeInTheDocument();
    expect(screen.queryByText('Loading locked content messaging...')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveClass('fa-lock');
    expect(screen.getByText(
      `You must complete the prerequisite: '${gatedContent.prereq_section_name}' to access this content.`,
    )).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go To Prerequisite Section' })).toBeInTheDocument();
  });

  it('displays message for no content', async () => {
    renderContent({ unitId: '' });
    expect(await screen.findByText('There is no content here.')).toBeInTheDocument();
  });

  describe('focus after unit navigation', () => {
    // Renders the content on `fromUnitId` with a button that navigates it to `toUnitId`, as the unit
    // navigation buttons do. renderInCourseware cannot rerender the content under its providers.
    const renderNavigable = (fromUnitId, toUnitId) => {
      const Navigable = () => {
        const [unitId, setUnitId] = useState(fromUnitId);
        return (
          <>
            <button type="button" onClick={() => setUnitId(toUnitId)}>navigate</button>
            <SequenceContent {...mockData} unitId={unitId} />
          </>
        );
      };
      return renderInCourseware(
        <SpecialExamsProvider><Navigable /></SpecialExamsProvider>,
        { courseId: mockData.courseId, sequenceId: mockData.sequenceId, states: { sequence: 'success' } },
      );
    };

    afterEach(() => {
      document.querySelector('div.app-container')?.remove();
    });

    it('moves focus to div.app-container when the new unit has no heading', async () => {
      const appContainer = document.createElement('div');
      appContainer.className = 'app-container';
      document.body.appendChild(appContainer);
      renderNavigable(mockData.unitId, '');

      await userEvent.click(await screen.findByRole('button', { name: 'navigate' }));

      expect(appContainer).toHaveAttribute('tabindex', '-1');
      expect(appContainer).toHaveFocus();
    });

    it('falls back to document.body when there is neither a heading nor div.app-container', async () => {
      expect(document.getElementById('courseware-unit-title')).toBeNull();
      expect(document.querySelector('div.app-container')).toBeNull();
      // jsdom does not move focus to a body without tabindex, so assert the call instead.
      const bodyFocus = jest.spyOn(document.body, 'focus');
      renderNavigable(mockData.unitId, '');

      await userEvent.click(await screen.findByRole('button', { name: 'navigate' }));

      expect(bodyFocus).toHaveBeenCalled();
      bodyFocus.mockRestore();
    });

    it('leaves focus alone while the new unit is still loading', async () => {
      // A unit id missing from the sequence metadata never resolves its data.
      renderNavigable(mockData.unitId, 'block-v1:edX+DemoX+Demo_Course+type@vertical+block@not-loaded');
      const button = await screen.findByRole('button', { name: 'navigate' });

      await userEvent.click(button);

      expect(button).toHaveFocus();
    });
  });
});
