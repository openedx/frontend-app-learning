// The shape the UI needs. The API layer is in charge of mapping the backend response to it.
export interface PathwayData {
  pathway: {
    id: string;
    content: {
      displayName: string;
    };
    itemCount: number;
    category: string;
    categoryLabel: string;
    categoryBackgroundColor: string;
    categoryTextColor: string;
  };
  progress?: {
    completedItemCount: number;
  };
  provider?: {
    name: string;
  };
}

export interface PathwayAchievementData {
  credentialId: string;
  displayName: string;
  providerName: string;
  // The day the learner completed it, as an ISO date without a time (YYYY-MM-DD)
  completedOn: string;
  certificateUrl: string;
  isOverarching: boolean;
}

export type PathwaysByCourse = Record<string, PathwayData[]>;
