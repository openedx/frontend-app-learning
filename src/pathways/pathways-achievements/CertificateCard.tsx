import classNames from 'classnames';
import {
  Button, Card, Icon, Stack,
} from '@openedx/paragon';
import { Article } from '@openedx/paragon/icons';
import { FormattedDate, FormattedMessage, getSiteConfig } from '@openedx/frontend-base';

import type { PathwayAchievementData } from '@src/pathways/data/types';

import messages from './messages';

export interface CertificateCardProps extends PathwayAchievementData {
  categoryLabel: string;
}

export const CertificateCard = ({
  credentialId,
  displayName,
  providerName,
  completedOn,
  certificateUrl,
  isOverarching,
  categoryLabel,
}: CertificateCardProps) => {
  const subtitle = isOverarching ? messages.pathwayCertificate : messages.itemCertificate;

  return (
    <Card
      variant="muted"
      className={classNames({ 'bg-primary-100 border border-primary-300': isOverarching })}
    >
      <Card.Header
        // TODO: Temporary use of `mt-n3` to take up the extra top margin of the header. Remove once the related
        // Paragon issue (https://github.com/openedx/paragon/issues/3963) is resolved.
        className="mt-n3"
        size="sm"
        title={(
          <>
            <Stack direction="horizontal" gap={1} className="x-small font-weight-normal">
              <Icon src={Article} size="sm" className="text-info-800" />
              <FormattedMessage {...subtitle} values={{ categoryLabel }} />
            </Stack>
            <h2 className="h5">{displayName}</h2>
          </>
        )}
      />
      <Card.Section className="micro pt-1">
        <Stack gap={3}>
          <div>
            <div>{providerName}</div>
            <div
              // TODO: Temporary use of inline styles for the theme's black. Remove once the related Paragon issue
              // (https://github.com/openedx/paragon/issues/4623) is resolved.
              style={{ color: 'var(--pgn-color-black)' }}
            >
              <FormattedMessage
                {...messages.completed}
                values={{
                  date: (
                    <FormattedDate
                      value={completedOn}
                      day="numeric"
                      month="numeric"
                      year="numeric"
                      // `completedOn` is a date without a time, which is read as midnight UTC. In the learner's
                      // own time zone it would show the day before anywhere west of UTC.
                      timeZone="UTC"
                    />
                  ),
                }}
              />
            </div>
          </div>
          <div>
            <Button size="sm" href={`${getSiteConfig().lmsBaseUrl}${certificateUrl}`}>
              <FormattedMessage {...messages.viewCertificateButton} />
            </Button>
          </div>
        </Stack>
      </Card.Section>
      <Card.Footer
        textElement={(
          <div className="micro">
            <div><FormattedMessage {...messages.credentialId} /></div>
            <div>{credentialId}</div>
          </div>
        )}
      />
    </Card>
  );
};
