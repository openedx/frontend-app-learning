import { useParams } from 'react-router-dom';

import { usePathway } from '@src/pathways/data/apiHooks';
import { PATHWAY_TAB_SLUGS } from '@src/pathways/pathway-tabs/constants';
import { PathwayTabPage } from '@src/pathways/tab-page/PathwayTabPage';

const PathwayOutlinePage = () => {
  const { pathwayId } = useParams();

  const metadataQuery = usePathway(pathwayId);

  return (
    <PathwayTabPage
      activeTabSlug={PATHWAY_TAB_SLUGS.OUTLINE}
      pathwayId={pathwayId}
      pathwayStatus={{ metadataQuery }}
    >
      Outline
    </PathwayTabPage>
  );
};

export default PathwayOutlinePage;
