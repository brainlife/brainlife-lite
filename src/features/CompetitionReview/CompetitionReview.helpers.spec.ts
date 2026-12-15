import { describe, expect, it } from 'vitest';
import { hasCompetitionReview } from './CompetitionReview.helpers';

describe('hasCompetitionReview', () => {
    it('is true for a project with a configured review', () => {
        expect(hasCompetitionReview('6aaa0b9bd53b7ad2023b3d91')).toBe(true);
    });

    it('is false for other projects and a missing id', () => {
        expect(hasCompetitionReview('another-project')).toBe(false);
        expect(hasCompetitionReview(undefined)).toBe(false);
    });
});
