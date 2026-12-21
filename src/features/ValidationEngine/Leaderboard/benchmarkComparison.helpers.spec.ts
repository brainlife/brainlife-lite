import {
    MAX_PINNED_TEAMS,
    bestScoreSummary,
    imageCountLabel,
    isEligibleForComparison,
    togglePinnedTeam,
} from './benchmarkComparison.helpers';
import { Batch } from '@/domains/validation/validationEngine';

const batch = (overrides: Partial<Batch>) => ({ id: 'b', team: 'b', status: 'complete', ...overrides }) as Batch;
const scored = (id: string, mean: number) =>
    batch({ id, team: id, summary: { raw: { dice: { mean, std: 0, n: 3 } }, target_informed_neighbor_corrected: {} } });

describe('isEligibleForComparison', () => {
    it('needs a comparison key, a complete status and a visible result', () => {
        expect(isEligibleForComparison(batch({ comparisonKey: 'k' }))).toBe(true);
        expect(isEligibleForComparison(batch({}))).toBe(false);
        expect(isEligibleForComparison(batch({ comparisonKey: 'k', leaderboardHidden: true }))).toBe(false);
        expect(isEligibleForComparison(batch({ comparisonKey: 'k', status: 'running' }))).toBe(false);
    });
});

describe('imageCountLabel', () => {
    it('shows a dash when no team has images', () => {
        expect(imageCountLabel([])).toBe('—');
        expect(imageCountLabel([batch({ fileCount: 0 })])).toBe('—');
    });

    it('shows one number when every team has the same count, ignoring empty teams', () => {
        expect(imageCountLabel([batch({ fileCount: 8 }), batch({ fileCount: 8 }), batch({ fileCount: 0 })])).toBe('8');
    });

    it('shows a range when counts differ', () => {
        expect(imageCountLabel([batch({ fileCount: 9 }), batch({ fileCount: 4 }), batch({ fileCount: 6 })])).toBe(
            '4–9'
        );
    });
});

describe('bestScoreSummary', () => {
    it('returns the top team, its score and how many teams share it', () => {
        const { best, value, ties } = bestScoreSummary(
            [scored('a', 0.5), scored('b', 0.9), scored('c', 0.9)],
            'raw',
            'dice'
        );
        expect(['b', 'c']).toContain(best.id);
        expect(value).toBe(0.9);
        expect(ties).toBe(2);
    });

    it('reports no value and no ties without scores', () => {
        const { value, ties } = bestScoreSummary([batch({})], 'raw', 'dice');
        expect(value).toBeUndefined();
        expect(ties).toBe(0);
    });
});

describe('togglePinnedTeam', () => {
    it('unpins a pinned team', () => {
        expect(togglePinnedTeam(['a', 'b'], ['a', 'b'], 'a')).toEqual(['b']);
    });

    it('pins a team after the teams that are still visible', () => {
        expect(togglePinnedTeam(['a', 'gone'], ['a'], 'c')).toEqual(['a', 'c']);
    });

    it('stops at five pinned teams', () => {
        const five = ['a', 'b', 'c', 'd', 'e'];
        expect(MAX_PINNED_TEAMS).toBe(5);
        expect(togglePinnedTeam(five, five, 'f')).toEqual(five);
        expect(togglePinnedTeam(five.slice(0, 4), five.slice(0, 4), 'f')).toEqual(['a', 'b', 'c', 'd', 'f']);
    });
});
