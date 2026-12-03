import { FormattedMessage } from '@openedx/frontend-base';
import { Container } from '@openedx/paragon';
import { Link } from 'react-router-dom';

import { useCoursePathways } from '../data/apiHooks';
import type { PathwayData } from '../data/types';
import { PATHWAY_TAB_SLUGS } from '../pathway-tabs/constants';
import { getPathwayTabUrl } from '../urls';
import { MorePathwaysPopover } from './MorePathwaysPopover';
import { useVisiblePathways } from './hooks';
import messages from './messages';

interface PathwayLabelProps {
  pathway: PathwayData;
  isMeasure?: boolean;
}

export interface CoursePathwaysStripProps {
  courseId?: string;
}

const PathwayLabel = ({ pathway, isMeasure = false }: PathwayLabelProps) => (
  <Link
    to={getPathwayTabUrl(pathway.pathway.id, PATHWAY_TAB_SLUGS.OUTLINE)}
    className="course-pathways-strip-label text-white"
    tabIndex={isMeasure ? -1 : undefined}
  >
    {pathway.pathway.content.displayName}
  </Link>
);

export const CoursePathwaysStrip = ({ courseId }: CoursePathwaysStripProps) => {
  const { data: pathways = [] } = useCoursePathways(courseId);
  const {
    containerRef,
    measureRef,
    visiblePathways,
    hiddenPathways,
  } = useVisiblePathways(pathways);

  if (!pathways.length) {
    return null;
  }

  return (
    <div className="course-pathways-strip bg-primary text-white small">
      <Container fluid size="xl" className="d-flex align-items-center py-2">
        <span className="text-gray-200 flex-shrink-0 mr-3">
          <FormattedMessage {...messages.includedIn} />
        </span>
        <div ref={containerRef} className="course-pathways-strip-container d-flex align-items-center">
          {visiblePathways.map((pathway) => (
            <PathwayLabel key={pathway.pathway.id} pathway={pathway} />
          ))}
          {hiddenPathways.length > 0 && <MorePathwaysPopover pathways={hiddenPathways} />}
          <div ref={measureRef} className="course-pathways-strip-measure d-flex align-items-center" aria-hidden>
            {pathways.map((pathway) => (
              <PathwayLabel key={pathway.pathway.id} pathway={pathway} isMeasure />
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
};
