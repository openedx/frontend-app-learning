import { appId } from '@src/constants';
import { skipToken, useQuery } from '@tanstack/react-query';

import {
  getPathway, getPathwayAchievements, getPathwayProgress, getPathwaysByCourse,
} from './api';
import type { PathwayData } from './types';

export const coursePathwaysQueryKeys = {
  all: [appId, 'coursePathways'] as const,
  course: (courseId: string) => [...coursePathwaysQueryKeys.all, courseId] as const,
};

export const pathwayQueryKeys = {
  all: [appId, 'pathway'] as const,
  pathway: (pathwayId: string) => [...pathwayQueryKeys.all, pathwayId] as const,
  progress: (pathwayId: string) => [...pathwayQueryKeys.pathway(pathwayId), 'progress'] as const,
  achievements: (pathwayId: string) => [...pathwayQueryKeys.pathway(pathwayId), 'achievements'] as const,
};

// Pathways in which the learner is enrolled that include the given course.
export const useCoursePathways = (courseId?: string) => useQuery({
  queryKey: coursePathwaysQueryKeys.course(courseId!),
  queryFn: courseId ? () => getPathwaysByCourse([courseId]) : skipToken,
  select: (pathwaysByCourse): PathwayData[] => pathwaysByCourse[courseId!] ?? [],
});

// The given pathway, with the learner's progress in it. With `enabled: false` it only reads what the pathway page
// has already loaded.
export const usePathway = (pathwayId?: string, { enabled = true }: { enabled?: boolean } = {}) => useQuery({
  queryKey: pathwayQueryKeys.pathway(pathwayId!),
  queryFn: pathwayId ? () => getPathway(pathwayId) : skipToken,
  enabled,
});

// The learner's progress in the given pathway.
export const usePathwayProgress = (pathwayId?: string) => useQuery({
  queryKey: pathwayQueryKeys.progress(pathwayId!),
  queryFn: pathwayId ? () => getPathwayProgress(pathwayId) : skipToken,
});

// The achievements the learner has earned in the given pathway.
export const usePathwayAchievements = (pathwayId?: string) => useQuery({
  queryKey: pathwayQueryKeys.achievements(pathwayId!),
  queryFn: pathwayId ? () => getPathwayAchievements(pathwayId) : skipToken,
});
