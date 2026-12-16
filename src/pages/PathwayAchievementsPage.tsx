import { useParams } from 'react-router-dom';

import { usePathway, usePathwayAchievements } from '@src/pathways/data/apiHooks';
import { PATHWAY_TAB_SLUGS } from '@src/pathways/pathway-tabs/constants';
import { PathwayAchievements } from '@src/pathways/pathways-achievements/PathwayAchievements';
import { PathwayTabPage } from '@src/pathways/tab-page/PathwayTabPage';

const PathwayAchievementsPage = () => {
  const { pathwayId } = useParams();

  const metadataQuery = usePathway(pathwayId);
  const tabDataQuery = usePathwayAchievements(pathwayId);

  return (
    <PathwayTabPage
      activeTabSlug={PATHWAY_TAB_SLUGS.ACHIEVEMENTS}
      pathwayId={pathwayId}
      pathwayStatus={{ metadataQuery, tabDataQuery }}
    >
      <PathwayAchievements
        achievements={tabDataQuery.data ?? []}
        categoryLabel={metadataQuery.data?.pathway.categoryLabel ?? ''}
      />
    </PathwayTabPage>
  );
};

export default PathwayAchievementsPage;
