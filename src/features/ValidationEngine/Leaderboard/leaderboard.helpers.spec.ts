import { describe, expect, it } from 'vitest';
import { Batch } from '@/domains/validation/validationEngine';
import { deriveLeaderboard, LeaderboardView } from './leaderboard.helpers';

const batch = (id: string, team: string, comparisonKey: string, dice = 0.5, extra: Partial<Batch> = {}): Batch => ({
    id,
    team,
    description: '',
    status: 'complete',
    fileCount: 1,
    createdAt: '2026-01-01T00:00:00Z',
    comparisonKey,
    summary: {
        raw: { dice: { mean: dice, std: 0, n: 1 } },
        target_informed_neighbor_corrected: {},
    },
    ...extra,
});

const view = (batches: Batch[], overrides: Partial<LeaderboardView> = {}): LeaderboardView => ({
    batches,
    isAdmin: false,
    showHidden: false,
    comparison: '',
    group: 'raw',
    sort: 'dice',
    search: '',
    ...overrides,
});

describe('deriveLeaderboard', () => {
    it('lists comparison sets alphabetically with unspecified conditions last and selects the first', () => {
        const result = deriveLeaderboard(
            view([batch('1', 'A', ''), batch('2', 'B', 'z'), batch('3', 'C', 'b')], { comparison: 'none' })
        );
        expect(result.sets).toEqual(['b', 'z', '']);
        expect(result.selectedSet).toBe('b');
        expect(result.sameSet.map((row) => row.id)).toEqual(['3']);
    });

    it('selects unspecified conditions when the empty comparison matches a legacy result', () => {
        expect(deriveLeaderboard(view([batch('1', 'A', ''), batch('2', 'B', 'b')])).selectedSet).toBe('');
    });

    it('keeps a chosen comparison set and falls back when it is unknown', () => {
        const batches = [batch('1', 'A', 'a'), batch('2', 'B', 'b')];
        expect(deriveLeaderboard(view(batches, { comparison: 'b' })).selectedSet).toBe('b');
        expect(deriveLeaderboard(view(batches, { comparison: 'missing' })).selectedSet).toBe('a');
    });

    it('ranks by the chosen metric and filters by team name', () => {
        const batches = [batch('1', 'Alpha', 'a', 0.5), batch('2', 'Beta', 'a', 0.9), batch('3', 'Alpine', 'a', 0.7)];
        expect(deriveLeaderboard(view(batches)).shown.map((row) => row.team)).toEqual(['Beta', 'Alpine', 'Alpha']);
        expect(deriveLeaderboard(view(batches, { search: ' alp ' })).shown.map((row) => row.team)).toEqual([
            'Alpine',
            'Alpha',
        ]);
    });

    it('hides hidden results unless an admin asks to show them', () => {
        const batches = [batch('1', 'A', 'a', 0.5), batch('2', 'B', 'a', 0.9, { leaderboardHidden: true })];
        expect(deriveLeaderboard(view(batches)).listed).toHaveLength(1);
        expect(deriveLeaderboard(view(batches, { showHidden: true })).listed).toHaveLength(1);
        expect(deriveLeaderboard(view(batches, { isAdmin: true, showHidden: true })).listed).toHaveLength(2);
    });

    it('puts the sort metric first among at most three columns', () => {
        expect(deriveLeaderboard(view([], { sort: 'precision' })).columns).toEqual(['precision', 'dice', 'accuracy']);
        expect(deriveLeaderboard(view([], { sort: 'iou' })).columns).toEqual(['iou', 'dice', 'accuracy']);
        expect(deriveLeaderboard(view([], { sort: 'dice' })).columns).toEqual(['dice', 'accuracy', 'precision']);
    });

    it('offers the known metrics as sort keys', () => {
        expect(deriveLeaderboard(view([])).keys).toEqual(expect.arrayContaining(['dice', 'accuracy', 'iou']));
    });

    it('shows only the selected comparison set and never mixes in other sets', () => {
        const batches = [batch('1', 'A', 'a', 0.9), batch('2', 'B', 'b', 0.95), batch('3', 'C', '', 0.99)];
        const result = deriveLeaderboard(view(batches, { comparison: 'a' }));
        expect(result.shown.map((row) => row.id)).toEqual(['1']);
        expect(result.sameSet.map((row) => row.id)).toEqual(['1']);
        expect(deriveLeaderboard(view(batches, { comparison: 'b' })).shown.map((row) => row.id)).toEqual(['2']);
        expect(deriveLeaderboard(view(batches, { comparison: '' })).shown.map((row) => row.id)).toEqual(['3']);
    });

    it.each([[['', 'b', 'a']], [['b', '', 'a']], [['b', 'a', '']], [['c', '', 'a', 'b']], [['', '', 'c', 'a']]])(
        'sorts unspecified conditions last whatever the order of %j',
        (keys) => {
            const batches = keys.map((key, index) => batch(String(index), `Team ${index}`, key));
            const { sets } = deriveLeaderboard(view(batches));
            const named = [...new Set(keys.filter(Boolean))].sort();
            expect(sets).toEqual([...named, '']);
        }
    );

    it('treats a legacy result without a comparison key as unspecified conditions', () => {
        const legacy = { ...batch('1', 'Legacy', ''), comparisonKey: undefined } as unknown as Batch;
        const result = deriveLeaderboard(view([legacy, batch('2', 'Other', 'a')], { comparison: '' }));
        expect(result.sets).toEqual(['a', '']);
        expect(result.selectedSet).toBe('');
        expect(result.sameSet.map((row) => row.id)).toEqual(['1']);
        expect(result.shown.map((row) => row.id)).toEqual(['1']);
    });

    it('matches the team search without regard to the case of the search text', () => {
        const batches = [batch('1', 'Alpha', 'a'), batch('2', 'Beta', 'a')];
        expect(deriveLeaderboard(view(batches, { search: 'ALP' })).shown.map((row) => row.team)).toEqual(['Alpha']);
        expect(deriveLeaderboard(view(batches, { search: ' BeTa ' })).shown.map((row) => row.team)).toEqual(['Beta']);
    });

    it('adds metric keys found in the summaries when they have a direction and drops the rest', () => {
        const withExtras = batch('1', 'A', 'a', 0.5, {
            summary: {
                raw: {
                    dice: { mean: 0.5, std: 0, n: 1 },
                    fpr: { mean: 0.1, std: 0, n: 1 },
                    mystery: { mean: 1, std: 0, n: 1 },
                },
                target_informed_neighbor_corrected: { fdr: { mean: 0.2, std: 0, n: 1 } },
            },
        });
        const raw = deriveLeaderboard(view([withExtras])).keys;
        expect(raw).toContain('fpr');
        expect(raw).not.toContain('mystery');
        expect(raw).not.toContain('fdr');
        const corrected = deriveLeaderboard(view([withExtras], { group: 'target_informed_neighbor_corrected' })).keys;
        expect(corrected).toContain('fdr');
        expect(corrected).not.toContain('fpr');
    });
});
