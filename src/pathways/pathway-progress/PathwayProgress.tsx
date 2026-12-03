import { FormattedMessage } from '@openedx/frontend-base';
import { Col, Row, Stack } from '@openedx/paragon';

import type { GradeData } from '../data/types';
import messages from './messages';
import { AchievementsInfo } from './AchievementsInfo';
import { PathwayCompletion } from './pathway-completion/PathwayCompletion';
import { PathwayGrades } from './PathwayGrades';

export interface PathwayProgressProps {
  pathwayId: string;
  categoryLabel: string;
  itemCount: number;
  completedItemCount: number;
  grades: GradeData[];
  hasAchievements: boolean;
}

export const PathwayProgress = ({
  pathwayId,
  categoryLabel,
  itemCount,
  completedItemCount,
  grades,
  hasAchievements,
}: PathwayProgressProps) => (
  <Stack gap={2}>
    <h1>
      <FormattedMessage {...messages.progressTitle} />
    </h1>
    <Row className="w-100 m-0">
      <Col xs={12} md={8} className="p-0">
        <Stack gap={2}>
          <PathwayCompletion
            categoryLabel={categoryLabel}
            total={itemCount}
            completed={completedItemCount}
          />
          <h2 className="h1">
            <FormattedMessage {...messages.gradesTitle} />
          </h2>
          <PathwayGrades grades={grades} />
        </Stack>
      </Col>

      <Col xs={12} md={4} className="p-0 pl-md-4">
        <AchievementsInfo
          pathwayId={pathwayId}
          categoryLabel={categoryLabel}
          hasAchievements={hasAchievements}
        />
      </Col>
    </Row>
  </Stack>
);
