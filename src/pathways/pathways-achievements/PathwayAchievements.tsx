import { FormattedMessage } from '@openedx/frontend-base';
import { CardGrid, Icon } from '@openedx/paragon';
import { CardMembership } from '@openedx/paragon/icons';

import type { PathwayAchievementData } from '../data/types';
import { CertificateCard } from './CertificateCard';
import messages from './messages';

export interface PathwayAchievementsProps {
  achievements: PathwayAchievementData[];
  categoryLabel: string;
}

const NoAchievements = () => (
  <div className="d-flex flex-column align-items-center justify-content-center text-center bg-light-200 py-5 px-3">
    <Icon src={CardMembership} size="lg" className="text-info-800 mb-3" />
    <p className="h4 mb-0">
      <FormattedMessage {...messages.noAchievements} />
    </p>
  </div>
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
