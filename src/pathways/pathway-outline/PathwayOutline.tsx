import { Link } from 'react-router-dom';
import {
  Alert,
  Button,
  Col, Icon, Row, Stack,
} from '@openedx/paragon';

import { CheckCircle, Shuffle } from '@openedx/paragon/icons';
import { FormattedMessage } from '@openedx/frontend-base';
import { useMarkPathwayAchievementsSeen } from '../data/apiHooks';
import type { PathwayData, PathwayItemData } from '../data/types';
import { CategoryBadge } from '../category-badge/CategoryBadge';
import { PATHWAY_TAB_SLUGS } from '../pathway-tabs/constants';
import { getPathwayTabUrl } from '../urls';
import { messages } from './messages';
import { ItemCard } from './ItemCard';
import { PathwayOverview } from './PathwayOverview';

const AchievementsAlert = ({ pathwayId }: { pathwayId: string }) => {
  const { mutate: markAchievementsSeen } = useMarkPathwayAchievementsSeen();

  return (
    <Alert
      variant="success"
      icon={CheckCircle}
      actions={[
        <Button
          key="view-achievements"
          as={Link}
          to={getPathwayTabUrl(pathwayId, PATHWAY_TAB_SLUGS.ACHIEVEMENTS)}
          onClick={() => markAchievementsSeen(pathwayId)}
        >
          <FormattedMessage {...messages.achievementsAlertBtn} />
        </Button>,
      ]}
    >
      <Alert.Heading>
        <h2 className="h4 mb-0">
          <FormattedMessage {...messages.achievementsAlertTitle} />
        </h2>
      </Alert.Heading>
    </Alert>
  );
};

interface ResumePathwayAlertProps {
  categoryLabel: string;
  resumeUrl: string;
}

const ResumePathwayAlert = ({ categoryLabel, resumeUrl }: ResumePathwayAlertProps) => (
  <Alert
    actions={[
      <Button key="resume" href={resumeUrl}>
        <FormattedMessage
          {...messages.resumeAlertBtn}
          values={{ categoryLabel }}
        />
      </Button>,
    ]}
  >
    <Alert.Heading>
      <h2 className="h3 mb-0">
        <FormattedMessage {...messages.resumeAlertTitle} />
      </h2>
    </Alert.Heading>
  </Alert>
);

export interface PathwayOutlineProps {
  pathwayId: string;
  pathway?: PathwayData['pathway'];
  progress?: PathwayData['progress'];
  items: PathwayItemData[];
}

export const PathwayOutline = ({
  pathwayId, pathway, progress, items,
}: PathwayOutlineProps) => (
  <Row className="w-100 m-0">
    <Col xs={12} md={8} lg={9} className="p-0">
      <Stack gap={2} className="align-items-start mb-5">
        <h1 className="mb-0">
          {pathway?.content.displayName}
        </h1>
        {pathway && (
          <CategoryBadge
            categoryLabel={pathway.categoryLabel}
            categoryBackgroundColor={pathway.categoryBackgroundColor}
            categoryTextColor={pathway.categoryTextColor}
          />
        )}
      </Stack>
      {progress?.hasNewAchievements && (
        <AchievementsAlert pathwayId={pathwayId} />
      )}
      {progress?.resumeUrl && (
        <ResumePathwayAlert
          categoryLabel={pathway?.categoryLabel ?? ''}
          resumeUrl={progress.resumeUrl}
        />
      )}
      <Stack className="mt-5" gap={2} direction="horizontal">
        <Icon className="text-info-900 bg-info-200" src={Shuffle} />
        <FormattedMessage
          {...messages.completeMessage}
          values={{
            count: items.length,
          }}
        />
      </Stack>
      <Stack className="my-3" gap={3}>
        {items.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </Stack>
    </Col>
    <Col xs={12} md={4} lg={3} className="p-0 pl-md-4 mb-4">
      <PathwayOverview
        categoryLabel={pathway?.categoryLabel ?? ''}
        completed={progress?.completedItemCount ?? 0}
        total={pathway?.itemCount ?? 0}
        detailsUrl={pathway?.detailsUrl}
      />
    </Col>
  </Row>
);
