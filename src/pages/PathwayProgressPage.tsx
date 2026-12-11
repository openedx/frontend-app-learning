import { useParams } from 'react-router-dom';

import { usePathway } from '@src/pathways/data/apiHooks';
import { PATHWAY_TAB_SLUGS } from '@src/pathways/pathway-tabs/constants';
import { PathwayTabPage } from '@src/pathways/tab-page/PathwayTabPage';

const PathwayProgressPage = () => {
  const { pathwayId } = useParams();

  const metadataQuery = usePathway(pathwayId);

  return (
    <PathwayTabPage
      activeTabSlug={PATHWAY_TAB_SLUGS.PROGRESS}
      pathwayId={pathwayId}
      pathwayStatus={{ metadataQuery }}
    >
      Progress
    </PathwayTabPage>
  );
};

export default PathwayProgressPage;
