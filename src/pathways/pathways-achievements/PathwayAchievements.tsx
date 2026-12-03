import { CardGrid } from '@openedx/paragon';

import type { PathwayAchievementData } from '../data/types';
import { CertificateCard } from './CertificateCard';

export interface PathwayAchievementsProps {
  achievements: PathwayAchievementData[];
  categoryLabel: string;
}

export const PathwayAchievements = ({ achievements, categoryLabel }: PathwayAchievementsProps) => (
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
);
