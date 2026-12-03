import { useParams } from 'react-router-dom';

import { usePathway } from '@src/pathways/data/apiHooks';
import { PATHWAY_TAB_SLUGS } from '@src/pathways/pathway-tabs/constants';
import { TabPage } from '@src/pathways/tab-page/TabPage';

const PathwayProgressPage = () => {
  const { pathwayId } = useParams();

  const metadataQuery = usePathway(pathwayId);

  return (
    <TabPage
      activeTabSlug={PATHWAY_TAB_SLUGS.PROGRESS}
      pathwayId={pathwayId}
      pathwayStatus={{ metadataQuery }}
    >
      Progress
    </TabPage>
  );
};

export default PathwayProgressPage;
