import { FormattedMessage } from '@openedx/frontend-base';
import {
  Card, CardGrid, Icon, Stack,
} from '@openedx/paragon';
import { CardMembership } from '@openedx/paragon/icons';

import type { PathwayAchievementData } from '../data/types';
import { CertificateCard } from './CertificateCard';
import messages from './messages';

export interface PathwayAchievementsProps {
  achievements: PathwayAchievementData[];
  categoryLabel: string;
}

const NoAchievements = () => (
  <Card variant="muted">
    <Card.Section className="py-5.5 text-center">
      <Stack gap={3} className="align-items-center">
        <Icon src={CardMembership} size="lg" className="text-info-800" />
        <h2 className="h3">
          <FormattedMessage {...messages.noAchievements} />
        </h2>
      </Stack>
    </Card.Section>
  </Card>
);

export const PathwayAchievements = ({ achievements, categoryLabel }: PathwayAchievementsProps) => (
  <>
    <h1 className="h2 mb-4">
      <FormattedMessage {...messages.heading} />
    </h1>
    {achievements.length ? (
      <CardGrid columnSizes={{
        xs: 12, sm: 6, lg: 4, xl: 3,
      }}
      >
        {achievements.map((achievement) => (
          <CertificateCard
            key={achievement.credentialId}
            categoryLabel={categoryLabel}
            {...achievement}
          />
        ))}
      </CardGrid>
    ) : <NoAchievements />}
  </>
);
