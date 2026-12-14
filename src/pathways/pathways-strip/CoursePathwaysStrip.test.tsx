import { render, screen } from '@testing-library/react';
import { IntlProvider } from '@openedx/frontend-base';
import { MemoryRouter } from 'react-router-dom';

import { InfoStrip } from '@src/generic/info-strip/InfoStrip';
import { useCoursePathways } from '../data/apiHooks';
import type { PathwayData } from '../data/types';
import {
  courseIdWithPathways, dataEngineering, loremIpsum, machineLearning,
} from '../data/__fixtures__/pathways';
import { CoursePathwaysStrip } from './CoursePathwaysStrip';

jest.mock('../data/apiHooks', () => ({
  useCoursePathways: jest.fn(),
}));

jest.mock('@src/generic/info-strip/InfoStrip', () => ({
  InfoStrip: jest.fn(() => <div>InfoStrip</div>),
}));

const mockUseCoursePathways = useCoursePathways as jest.Mock;
const mockInfoStrip = InfoStrip as jest.MockedFunction<typeof InfoStrip>;

const pathways = [dataEngineering, machineLearning, loremIpsum];

const mockPathways = (data?: PathwayData[]) => {
  mockUseCoursePathways.mockReturnValue({ data });
};

const renderComponent = () => render(
  <IntlProvider locale="en">
    <CoursePathwaysStrip courseId={courseIdWithPathways} />
  </IntlProvider>,
);

describe('CoursePathwaysStrip', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPathways(pathways);
  });

  it('renders nothing when the course has no pathways', () => {
    mockPathways([]);
    const { container } = renderComponent();
    expect(container).toBeEmptyDOMElement();
    expect(mockInfoStrip).not.toHaveBeenCalled();
  });

  it('renders nothing while the pathways are loading', () => {
    mockPathways(undefined);
    const { container } = renderComponent();
    expect(container).toBeEmptyDOMElement();
    expect(mockInfoStrip).not.toHaveBeenCalled();
  });

  it('gets the pathways of the course', () => {
    renderComponent();
    expect(mockUseCoursePathways).toHaveBeenCalledWith(courseIdWithPathways);
  });

  it('renders an info strip with the "Course included in" label and a label for each pathway', () => {
    renderComponent();
    expect(screen.getByText('InfoStrip')).toBeInTheDocument();
    const { label, items } = mockInfoStrip.mock.calls[0][0];
    expect(label).toBe('Course included in');
    expect(items.map(({ id }) => id)).toEqual(pathways.map(({ pathway }) => pathway.id));
  });

  it('links every pathway label to the outline of the pathway', () => {
    renderComponent();
    const { items } = mockInfoStrip.mock.calls[0][0];
    render(<MemoryRouter>{items.map(({ id, label }) => <div key={id}>{label}</div>)}</MemoryRouter>);
    pathways.forEach(({ pathway }) => {
      expect(screen.getByRole('link', { name: pathway.content.displayName }))
        .toHaveAttribute('href', `/learning/pathway/${pathway.id}/outline`);
    });
  });

  it('gives the "+N" button a pathways specific accessible label', () => {
    renderComponent();
    const { getMoreItemsLabel } = mockInfoStrip.mock.calls[0][0];
    expect(getMoreItemsLabel(1)).toBe('Show 1 more pathway');
    expect(getMoreItemsLabel(2)).toBe('Show 2 more pathways');
  });
});
