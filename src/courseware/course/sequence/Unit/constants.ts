export const views = {
  student: 'student_view',
  public: 'public_view',
} as const;

export const loadingState = 'loading';

// The element ID of the unit's content iframe.
export const unitIFrameId = 'unit-iframe';

export const messageTypes = {
  modal: 'plugin.modal',
  resize: 'plugin.resize',
  videoFullScreen: 'plugin.videoFullScreen',
  autoAdvance: 'plugin.autoAdvance',
  visibilityRequest: 'unit.visibilityStatusRequest',
} as const;

export const eventTypes = {
  POST_EVENT: 'post_event',
} as const;

export default {
  views,
  loadingState,
  messageTypes,
  eventTypes,
};
