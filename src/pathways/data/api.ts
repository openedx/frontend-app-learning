import type {
  CourseSectionData,
  PathwayAchievementData,
  PathwayData,
  PathwayItemData,
  PathwayProgressData,
  PathwaysByCourse,
} from './types';

// TODO The backend is missing.
// This endpoint should receive a list of course IDs and return a map
// containing the pathways in which the learner is enrolled for each course.
// The response must be mapped here to the `PathwayData` shape.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const getPathwaysByCourse = async (_courseIds: string[]): Promise<PathwaysByCourse> => ({});

// TODO The backend is missing.
// This endpoint should receive a pathway ID and return that pathway, with the learner's
// progress in it. A missing pathway or a learner without access must make the request fail.
// The response must be mapped here to the `PathwayData` shape. Its `detailsUrl` and `resumeUrl` must come complete
// from the backend (absolute, or with the path the destination app is mounted at): they lead to other apps, or to
// items that are not always courses, so the UI cannot build them.
// Until then, every request fails.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const getPathway = async (_pathwayId: string): Promise<PathwayData> => {
  throw new Error('The pathway backend is missing');
};

// TODO The backend is missing.
// This endpoint should receive a pathway ID and return the learner's progress in that pathway,
// with the grade of each of its items.
// The response must be mapped here to the `PathwayProgressData` shape. The `detailsUrl` of each grade must come
// complete from the backend (absolute, or with the path the destination app is mounted at): an item is not always a
// course, so the UI cannot build it.
// Until then, every request fails.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const getPathwayProgress = async (_pathwayId: string): Promise<PathwayProgressData> => {
  throw new Error('The pathway progress backend is missing');
};

// TODO The backend is missing.
// This endpoint should receive a pathway ID and return the achievements the learner
// has earned in that pathway: the certificate of the pathway itself and those of its items.
// The response must be mapped here to the `PathwayAchievementData` shape.
// Until then, every request fails.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const getPathwayAchievements = async (_pathwayId: string): Promise<PathwayAchievementData[]> => {
  throw new Error('The pathway achievements backend is missing');
};

// TODO The backend is missing.
// This endpoint should receive a pathway ID and record that the learner has seen their
// achievements in that pathway, so the pathway no longer reports `hasNewAchievements`
// until the learner earns a new one.
// Until then, it does nothing.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const markPathwayAchievementsSeen = async (_pathwayId: string): Promise<void> => {};

// TODO The backend is missing.
// This endpoint should receive a pathway ID and return the items of that pathway, in order,
// with the learner's status in each of them.
// The response must be mapped here to the `PathwayItemData` shape.
// Until then, every request fails.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const getPathwayItems = async (_pathwayId: string): Promise<PathwayItemData[]> => {
  throw new Error('The pathway items backend is missing');
};

// TODO The backend is missing.
// This endpoint should receive a course ID and return the sections of that course, in order,
// each one with its subsections and whether the learner has completed them.
// The response must be mapped here to the `CourseSectionData` shape.
// Until then, every request fails.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const getCourseOutline = async (_courseId: string): Promise<CourseSectionData[]> => {
  throw new Error('The course outline backend is missing');
};
