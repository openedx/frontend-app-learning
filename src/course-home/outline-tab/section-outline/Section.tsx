import React, { useEffect, useState } from 'react';
import { Collapsible, Icon } from '@openedx/paragon';
import { Minus, Plus } from '@openedx/paragon/icons';

import { useOutlineTabData } from '../../data/apiHooks';
import SectionTitle from './SectionTitle';
import SequenceLink from './SequenceLink';
import { useCourseId } from '@src/generic/course-params';

interface Props {
  defaultOpen: boolean;
  expand: boolean;
  section: {
    complete: boolean;
    sequenceIds: string[];
    title: string;
    hideFromTOC: boolean | null;
  };
}

const Section: React.FC<Props> = ({
  defaultOpen,
  expand,
  section,
}) => {
  const courseId = useCourseId();
  const {
    complete,
    sequenceIds,
    title,
    hideFromTOC,
  } = section;
  const sequences = useOutlineTabData(courseId, { enabled: false }).data?.courseBlocks?.sequences;

  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    setOpen(expand);
  }, [expand]);

  useEffect(() => {
    setOpen(defaultOpen);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sequences) {
    throw new Error(`Section "${title}" rendered without outline data for ${courseId}`);
  }

  // Paragon's trigger reacts to Enter only, but a button must react to Space too (openedx/paragon#4471).
  const toggleOnSpace = (event: React.KeyboardEvent<HTMLElement>) => {
    const isOnTrigger = (event.target as HTMLElement).classList.contains('collapsible-trigger');
    // A Paragon version that handles Space itself prevents the default first.
    if (event.key !== ' ' || !isOnTrigger || event.defaultPrevented) {
      return;
    }
    event.preventDefault(); // Space would also scroll the page.
    if (!event.repeat) {
      setOpen(!open);
    }
  };

  return (
    <li>
      <Collapsible
        className="mb-2"
        styling="card-lg"
        title={<SectionTitle {...{ complete, hideFromTOC, title }} />}
        open={open}
        onToggle={() => {
          setOpen(!open);
        }}
        onKeyDown={toggleOnSpace}
        iconWhenClosed={<Icon src={Plus} size="sm" className="m-2 text-primary-500" />}
        iconWhenOpen={<Icon src={Minus} size="sm" className="m-2 text-primary-500" />}
      >
        <ol className="list-unstyled">
          {sequenceIds.map((sequenceId, index) => (
            <SequenceLink
              key={sequenceId}
              id={sequenceId}
              sequence={sequences[sequenceId]}
              first={index === 0}
            />
          ))}
        </ol>
      </Collapsible>
    </li>
  );
};

export default Section;
