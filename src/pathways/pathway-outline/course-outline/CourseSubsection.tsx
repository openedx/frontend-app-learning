import classNames from 'classnames';
import { Link } from 'react-router-dom';
import { useIntl } from '@openedx/frontend-base';
import { Stack } from '@openedx/paragon';

import { getSequenceUrl } from '@src/courseware/urls';
import type { CourseSubsectionData } from '@src/pathways/data/types';

import { CompletionIcon } from './CompletionIcon';
import messages from './messages';

export interface CourseSubsectionProps {
  courseId: string;
  subsection: CourseSubsectionData;
  showSeparator?: boolean;
}

export const CourseSubsection = ({ courseId, subsection, showSeparator = false }: CourseSubsectionProps) => {
  const intl = useIntl();

  return (
    <Stack
      as="li"
      direction="horizontal"
      gap={3}
      className={classNames('py-2', { 'border-top border-light-400': showSeparator })}
    >
      <CompletionIcon complete={subsection.complete} />
      <Link to={getSequenceUrl(courseId, subsection.id)}>
        {subsection.displayName}
        <span className="sr-only">
          {`, ${intl.formatMessage(subsection.complete ? messages.completedSubsection : messages.incompleteSubsection)}`}
        </span>
      </Link>
    </Stack>
  );
};
