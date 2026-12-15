import { reviewConfigs } from './review';

export function hasCompetitionReview(projectId: string | undefined): boolean {
    return !!reviewConfigs[projectId || ''];
}
