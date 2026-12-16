import { describe, expect, it } from 'vitest';
import { getReviewErrorMessage, hasCompetitionReview } from './CompetitionReview.helpers';

describe('hasCompetitionReview', () => {
    it('is true for a project with a configured review', () => {
        expect(hasCompetitionReview('6aaa0b9bd53b7ad2023b3d91')).toBe(true);
    });

    it('is false for other projects and a missing id', () => {
        expect(hasCompetitionReview('another-project')).toBe(false);
        expect(hasCompetitionReview(undefined)).toBe(false);
    });
});

describe('getReviewErrorMessage', () => {
    it('hides the real error in blind reviews', () => {
        expect(getReviewErrorMessage(true, new Error('Team_Secret failed'), 'blind', 'fallback')).toBe('blind');
    });

    it('uses the error message when not blind', () => {
        expect(getReviewErrorMessage(false, new Error('Bucket unavailable'), 'blind', 'fallback')).toBe(
            'Bucket unavailable'
        );
        expect(getReviewErrorMessage(undefined, new Error('Boom'), 'blind', 'fallback')).toBe('Boom');
    });

    it('uses the fallback when the reason is not an Error', () => {
        expect(getReviewErrorMessage(false, 'string reason', 'blind', 'fallback')).toBe('fallback');
    });
});
