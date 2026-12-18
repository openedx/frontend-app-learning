import { useParams } from 'react-router-dom';

import { usePathway, usePathwayAchievements, usePathwayProgress } from '@src/pathways/data/apiHooks';
import { PATHWAY_TAB_SLUGS } from '@src/pathways/pathway-tabs/constants';
import { PathwayProgress } from '@src/pathways/pathway-progress/PathwayProgress';
import { PathwayTabPage } from '@src/pathways/tab-page/PathwayTabPage';

const PathwayProgressPage = () => {
  const { pathwayId } = useParams() as { pathwayId: string };

  const metadataQuery = usePathway(pathwayId);
  const progressQuery = usePathwayProgress(pathwayId);
  const achievementsQuery = usePathwayAchievements(pathwayId);

  return (
    <PathwayTabPage
      activeTabSlug={PATHWAY_TAB_SLUGS.PROGRESS}
      pathwayId={pathwayId}
      pathwayStatus={{ metadataQuery, tabDataQueries: [progressQuery, achievementsQuery] }}
    >
      <PathwayProgress
        pathwayId={pathwayId}
        categoryLabel={metadataQuery.data?.pathway.categoryLabel ?? ''}
        itemCount={progressQuery.data?.itemCount ?? 0}
        completedItemCount={progressQuery.data?.completedItemCount ?? 0}
        grades={progressQuery.data?.grades ?? []}
        hasAchievements={!!achievementsQuery.data?.length}
      />
    </PathwayTabPage>
  );
};

export default PathwayProgressPage;
