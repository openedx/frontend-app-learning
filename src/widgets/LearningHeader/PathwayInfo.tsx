import { useParams } from 'react-router-dom';

import { usePathway } from '@src/pathways/data/apiHooks';

// The pathway counterpart of CourseInfo: the shell header renders outside the matched route's element, but
// useParams() still returns the pathway ID of the page below it.
const PathwayInfo = () => {
  const { pathwayId } = useParams();
  // A reader of the pathway the pathway page loads: it never fetches.
  const { data } = usePathway(pathwayId, { enabled: false });

  if (!data) {
    return null;
  }

  return (
    <div style={{ minWidth: 0, lineHeight: 1 }}>
      {data.provider && <span className="d-block small m-0">{data.provider.name}</span>}
      <span className="d-block m-0 font-weight-bold course-title">{data.pathway.content.displayName}</span>
    </div>
  );
};

export default PathwayInfo;
