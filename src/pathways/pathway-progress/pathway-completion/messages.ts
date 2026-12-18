import { defineMessages } from '@openedx/frontend-base';

const messages = defineMessages({
  completed: {
    id: 'learning.pathways.progress.donut.completed',
    defaultMessage: 'completed',
    description: 'Label shown below the completed/total count in the center of the pathway progress donut chart',
  },
  completedItems: {
    id: 'learning.pathways.progress.donut.completedItems',
    defaultMessage: '{completed} of {total} items completed',
    description: 'Accessible label of the pathway progress donut chart',
  },
  completionTitle: {
    id: 'learning.pathways.progress.completion.title',
    defaultMessage: '{categoryLabel} completion',
    description: 'Title of the section with how many items of the pathway the learner has completed. {categoryLabel} is the singular label of the pathway category, for example "Bootcamp"',
  },
  completionDescription: {
    id: 'learning.pathways.progress.completion.description',
    defaultMessage: 'This represents how many items you have completed in this {categoryLabel}.',
    description: 'Description of the section with how many items of the pathway the learner has completed. {categoryLabel} is the singular label of the pathway category, for example "Bootcamp"',
  },
});

export default messages;
