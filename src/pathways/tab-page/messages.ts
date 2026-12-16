import { defineMessages } from '@openedx/frontend-base';

const messages = defineMessages({
  failure: {
    id: 'learning.pathways.loading.failure',
    defaultMessage: 'There was an error loading this pathway.',
    description: 'Can be because internet connection or any technical other reason',
  },
  loading: {
    id: 'learning.pathways.loading',
    defaultMessage: 'Loading pathway page…',
    description: 'When content of a pathway is still loading',
  },
  tabPageTitle: {
    id: 'learning.pathwayTab.page.title',
    defaultMessage: '{tabTitle} | {pathwayTitle} | {siteName}',
    description: 'Document title of a pathway tab: the name of the tab, of the pathway and of the site',
  },
  pageTitle: {
    id: 'learning.pathway.page.title',
    defaultMessage: '{pathwayTitle} | {siteName}',
    description: 'Document title of a pathway page with no tab name: the name of the pathway and of the site',
  },
});

export default messages;
