import { useParams } from 'react-router-dom';

import { usePathway } from '@src/pathways/data/apiHooks';
import { PATHWAY_TAB_SLUGS } from '@src/pathways/pathway-tabs/constants';
import { TabPage } from '@src/pathways/tab-page/TabPage';

const PathwayAchievementsPage = () => {
  const { pathwayId } = useParams();

  const metadataQuery = usePathway(pathwayId);

  return (
    <TabPage
      activeTabSlug={PATHWAY_TAB_SLUGS.ACHIEVEMENTS}
      pathwayId={pathwayId}
      pathwayStatus={{ metadataQuery }}
    >
      Achievements
    </TabPage>
  );
};

export default PathwayAchievementsPage;
