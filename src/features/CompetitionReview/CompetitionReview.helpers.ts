import { reviewConfigs } from './review';

export function hasCompetitionReview(projectId: string | undefined): boolean {
    return !!reviewConfigs[projectId || ''];
}

export function getReviewErrorMessage(
    blindReview: boolean | undefined,
    reason: unknown,
    blindMessage: string,
    fallbackMessage: string
): string {
    if (blindReview) return blindMessage;
    return reason instanceof Error ? reason.message : fallbackMessage;
}
