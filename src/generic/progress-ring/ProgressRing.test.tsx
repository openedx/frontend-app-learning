import { render } from '@testing-library/react';

import { ProgressRing } from './ProgressRing';

const getSegment = (container: HTMLElement) => container.querySelector('.progress-ring-segment');

describe('ProgressRing', () => {
  it('fills the given share of the ring', () => {
    const { container } = render(<ProgressRing percentage={25} />);

    expect(getSegment(container)).toHaveAttribute('stroke-dasharray', '25 75');
  });

  it('does not fill the ring when the percentage is zero', () => {
    const { container } = render(<ProgressRing percentage={0} />);

    expect(getSegment(container)).toBeNull();
  });

  it('does not fill more than the whole ring', () => {
    const { container } = render(<ProgressRing percentage={120} />);

    expect(getSegment(container)).toHaveAttribute('stroke-dasharray', '100 0');
  });

  it('draws the small ring when the size is sm', () => {
    const { container } = render(<ProgressRing percentage={50} size="sm" />);

    expect(container.querySelector('svg')).toHaveClass('progress-ring', 'progress-ring-sm');
  });

  it('passes the other props to the svg', () => {
    const { container } = render(
      <ProgressRing percentage={50} className="extra" aria-hidden />,
    );

    const svg = container.querySelector('svg');
    expect(svg).toHaveClass('progress-ring', 'extra');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });
});
