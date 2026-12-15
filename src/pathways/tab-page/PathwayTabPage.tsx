import { type ReactNode } from 'react';
import { Helmet } from 'react-helmet';

import { getSiteConfig, useIntl } from '@openedx/frontend-base';

import LearningWidgetProviders from '@src/generic/LearningWidgetProviders';
import LoadedTabPage from '@src/tab-page/LoadedTabPage';
import TabPage from '@src/tab-page/TabPage';
import { type TabStatus } from '@src/tab-page/utils';

import messages from './messages';
import type { PathwayData } from '../data/types';
import { usePathwayTabs } from '../pathway-tabs/hooks';

export type PathwayStatus = TabStatus<PathwayData>;

export interface PathwayTabPageProps {
  activeTabSlug: string;
  pathwayId?: string;
  pathwayStatus: PathwayStatus;
  children?: ReactNode;
}

const PathwayTabPageContent = ({
  activeTabSlug,
  pathwayId,
  pathwayStatus,
  children,
}: PathwayTabPageProps) => {
  const intl = useIntl();
  const { pathway } = pathwayStatus.metadataQuery.data ?? {};
  const title = pathway?.content.displayName ?? '';
  const tabs = usePathwayTabs(pathwayId);
  const activeTabTitle = tabs.find((tab) => tab.tabId === activeTabSlug)?.title;
  const { siteName } = getSiteConfig();
  const documentTitle = activeTabTitle
    ? intl.formatMessage(messages.tabPageTitle, { tabTitle: activeTabTitle, pathwayTitle: title, siteName })
    : intl.formatMessage(messages.pageTitle, { pathwayTitle: title, siteName });

  // TODO: For now, the access is never denied, so no `hasAccess` is passed.
  // We need to wait for the backend to see how it is determined—whether
  // it's based on a response code or a field in the returned data.
  return (
    <TabPage
      status={pathwayStatus}
      loadingMessage={intl.formatMessage(messages.loading)}
      failureMessage={intl.formatMessage(messages.failure)}
    >
      <Helmet>
        <title>{documentTitle}</title>
      </Helmet>
      <LoadedTabPage mainClassName="mt-3">
        {children}
      </LoadedTabPage>
    </TabPage>
  );
};

// Each pathway page is a tab root, so it mounts the context every tab needs, as the course tabs do
export const PathwayTabPage = (props: PathwayTabPageProps) => (
  <LearningWidgetProviders>
    <PathwayTabPageContent {...props} />
  </LearningWidgetProviders>
);
