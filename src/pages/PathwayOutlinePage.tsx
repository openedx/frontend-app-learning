import { useParams } from 'react-router-dom';

import { usePathway, usePathwayItems } from '@src/pathways/data/apiHooks';
import { PATHWAY_TAB_SLUGS } from '@src/pathways/pathway-tabs/constants';
import { PathwayOutline } from '@src/pathways/pathway-outline/PathwayOutline';
import { TabPage } from '@src/pathways/tab-page/TabPage';

const PathwayOutlinePage = () => {
  const { pathwayId } = useParams() as { pathwayId: string };

  const metadataQuery = usePathway(pathwayId);
  const itemsQuery = usePathwayItems(pathwayId);

  return (
    <TabPage
      activeTabSlug={PATHWAY_TAB_SLUGS.OUTLINE}
      pathwayId={pathwayId}
      pathwayStatus={{ metadataQuery, tabDataQuery: itemsQuery }}
    >
      <PathwayOutline
        pathwayId={pathwayId}
        pathway={metadataQuery.data?.pathway}
        progress={metadataQuery.data?.progress}
        items={itemsQuery.data ?? []}
      />
    </TabPage>
  );
};

export default PathwayOutlinePage;
