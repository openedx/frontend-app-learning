import { Link } from 'react-router-dom';

import { FormattedMessage } from '@openedx/frontend-base';
import { Button, Card } from '@openedx/paragon';

import { PATHWAY_TAB_SLUGS } from '../pathway-tabs/constants';
import { getPathwayTabUrl } from '../urls';
import messages from './messages';

export interface AchievementsInfoProps {
  pathwayId: string;
  categoryLabel: string;
  hasAchievements: boolean;
}

export const AchievementsInfo = ({ pathwayId, categoryLabel, hasAchievements }: AchievementsInfoProps) => {
  const title = hasAchievements ? messages.achievementsInfoTitle : messages.achievementsInfoEmptyTitle;
  const description = hasAchievements
    ? messages.achievementsInfoDescription
    : messages.achievementsInfoEmptyDescription;

  return (
    <Card variant="muted">
      <Card.Section className="p-4">
        <h2 className="h4">
          <FormattedMessage {...title} />
        </h2>
        <p className="small">
          <FormattedMessage {...description} values={{ categoryLabel }} />
        </p>
        {hasAchievements && (
          <Button
            as={Link}
            to={getPathwayTabUrl(pathwayId, PATHWAY_TAB_SLUGS.ACHIEVEMENTS)}
            variant="outline-primary"
            className="w-100"
          >
            <FormattedMessage {...messages.achievementsInfoButton} />
          </Button>
        )}
      </Card.Section>
    </Card>
  );
};
