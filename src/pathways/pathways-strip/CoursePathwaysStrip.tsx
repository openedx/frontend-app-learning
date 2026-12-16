import { useMemo } from 'react';
import { useIntl } from '@openedx/frontend-base';
import { Link } from 'react-router-dom';

import { InfoStrip } from '@src/generic/info-strip/InfoStrip';
import { useCoursePathways } from '../data/apiHooks';
import { PATHWAY_TAB_SLUGS } from '../pathway-tabs/constants';
import { getPathwayTabUrl } from '../urls';
import messages from './messages';

export interface CoursePathwaysStripProps {
  courseId?: string;
}

export const CoursePathwaysStrip = ({ courseId }: CoursePathwaysStripProps) => {
  const { formatMessage } = useIntl();
  const { data: pathways = [] } = useCoursePathways(courseId);
  const items = useMemo(() => pathways.map(({ pathway }) => ({
    id: pathway.id,
    label: (
      <Link to={getPathwayTabUrl(pathway.id, PATHWAY_TAB_SLUGS.OUTLINE)}>
        {pathway.content.displayName}
      </Link>
    ),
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
