import { defineMessages } from '@openedx/frontend-base';

const messages = defineMessages({
  pathwayCertificate: {
    id: 'learning.pathways.certificate-card.pathway-certificate',
    defaultMessage: '{categoryLabel} certificate',
    description: 'Subtitle of the Pathway certificate',
  },
  itemCertificate: {
    id: 'learning.pathways.certificate-card.item-certificate',
    defaultMessage: 'Certificate',
    description: 'Subtitle of the Item certificate',
  },
  completed: {
    id: 'learning.pathways.certificate-card.completed',
    defaultMessage: 'Completed on {date}',
    description: 'Completion date for the course',
  },
  viewCertificateButton: {
    id: 'learning.pathways.certificate-card.view-certificate',
    defaultMessage: 'View certificate',
    description: 'Label for the View certificate button',
  },
  heading: {
    id: 'learning.pathways.achievements.heading',
    defaultMessage: 'Your achievements',
    description: 'Heading of the achievements tab of a pathway',
  },
  noAchievements: {
    id: 'learning.pathways.achievements.no-achievements',
    defaultMessage: 'No achievements earned yet.',
    description: 'Shown on the achievements tab of a pathway when the learner has not earned any certificate in it yet',
  },
  credentialId: {
    id: 'learning.pathways.certificate-card.credential-id',
    defaultMessage: 'Credential ID',
    description: 'Credential ID label of a pathway/item certificate',
  },
});

export default messages;
