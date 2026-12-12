import { useMemo } from 'react';
import { useIntl } from '@openedx/frontend-base';

import { InfoStrip } from '@src/generic/info-strip/InfoStrip';
import { useCoursePathways } from '../data/apiHooks';
import messages from './messages';

export interface CoursePathwaysStripProps {
  courseId?: string;
}

export const CoursePathwaysStrip = ({ courseId }: CoursePathwaysStripProps) => {
  const { formatMessage } = useIntl();
  const { data: pathways = [] } = useCoursePathways(courseId);
  const items = useMemo(() => pathways.map(({ pathway }) => ({
    id: pathway.id,
    // TODO Link to the pathway outline once its URL is known
    label: pathway.content.displayName,
  })), [pathways]);

  if (!pathways.length) {
    return null;
  }

  return (
    <InfoStrip
      label={formatMessage(messages.includedIn)}
      items={items}
      getMoreItemsLabel={(count) => formatMessage(messages.morePathways, { count })}
    />
  );
};
