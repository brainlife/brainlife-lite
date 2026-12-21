import { describe, expect, it } from 'vitest';
import { Batch } from '@/domains/validation/validationEngine';
import { deriveEvaluationHistory, deriveHistoryRow } from './evaluationHistory.helpers';

const batch = (id: string, team: string, status: string, createdAt: string, description = ''): Batch => ({
    id,
    team,
    description,
    status,
    fileCount: 0,
    createdAt,
    comparisonKey: '',
});

const batches = [
    batch('1', 'Alpha', 'complete', '2026-01-01', 'unet'),
    batch('2', 'Beta', 'evaluating', '2026-01-03'),
    batch('3', 'Gamma', 'failed', '2026-01-02', 'transformer'),
];

describe('deriveEvaluationHistory', () => {
    it('orders newest first and counts every status', () => {
        const { rows, counts } = deriveEvaluationHistory(batches, {}, 'all', '', 10);
        expect(rows.map((row) => row.id)).toEqual(['2', '3', '1']);
        expect(counts).toEqual({ all: 3, active: 1, attention: 1, complete: 1 });
    });

    it('filters by status kind', () => {
        expect(deriveEvaluationHistory(batches, {}, 'complete', '', 10).matching.map((row) => row.id)).toEqual(['1']);
    });

    it('searches the team and the method description, ignoring case and outer spaces', () => {
        expect(deriveEvaluationHistory(batches, {}, 'all', ' TRANS ', 10).matching.map((row) => row.id)).toEqual(['3']);
        expect(deriveEvaluationHistory(batches, {}, 'all', 'alpha', 10).matching.map((row) => row.id)).toEqual(['1']);
    });

    it('limits the rows but keeps the full match count', () => {
        const result = deriveEvaluationHistory(batches, {}, 'all', '', 2);
        expect(result.rows).toHaveLength(2);
        expect(result.matching).toHaveLength(3);
    });

    it('counts a batch with an upload error as needing attention', () => {
        const uploading = {
            ...batch('4', 'Delta', 'evaluating', '2026-01-04'),
            files: [{ id: 'f1', status: 'queued' }],
        };
        const { counts } = deriveEvaluationHistory([uploading as unknown as Batch], { f1: 'bad' }, 'all', '', 10);
        expect(counts).toEqual({ all: 1, active: 0, attention: 1, complete: 0 });
    });

    it('filters by attention when a batch only has an upload error', () => {
        const uploading = {
            ...batch('4', 'Delta', 'evaluating', '2026-01-04'),
            files: [{ id: 'f1', status: 'queued' }],
        } as unknown as Batch;
        const result = deriveEvaluationHistory([uploading, ...batches], { f1: 'bad' }, 'attention', '', 10);
        expect(result.matching.map((row) => row.id)).toEqual(['4', '3']);
    });

    it('applies the row limit to the filtered list', () => {
        const many = [
            batch('1', 'Alpha', 'complete', '2026-01-01'),
            batch('2', 'Alphabet', 'complete', '2026-01-02'),
            batch('3', 'Alpine', 'complete', '2026-01-03'),
            batch('4', 'Beta', 'evaluating', '2026-01-04'),
        ];
        const filtered = deriveEvaluationHistory(many, {}, 'complete', '', 2);
        expect(filtered.rows.map((row) => row.id)).toEqual(['3', '2']);
        expect(filtered.matching).toHaveLength(3);
        const searched = deriveEvaluationHistory(many, {}, 'all', 'alp', 2);
        expect(searched.rows.map((row) => row.id)).toEqual(['3', '2']);
        expect(searched.matching).toHaveLength(3);
    });
});

describe('deriveHistoryRow', () => {
    const files = [
        { id: 'a', status: 'complete' },
        { id: 'b', status: 'archiving' },
        { id: 'c', status: 'evaluating', storageRecovery: { state: 'waiting' } },
        { id: 'd', status: 'queued' },
    ];
    it('counts finished files and reads the status', () => {
        const row = deriveHistoryRow({ ...batch('1', 'A', 'evaluating', '2026-01-01'), files } as unknown as Batch, {});
        expect(row.done).toBe(3);
        expect(row.status.kind).toBe('active');
        expect(row.score).toBeUndefined();
    });
    it('counts zero files when the batch has none listed', () => {
        expect(deriveHistoryRow(batch('1', 'A', 'evaluating', '2026-01-01'), {}).done).toBe(0);
    });
    it('shows the raw dice score only for a complete batch', () => {
        const summary = { raw: { dice: { mean: 0.7, std: 0.1, n: 3 } }, target_informed_neighbor_corrected: {} };
        const complete = deriveHistoryRow({ ...batch('1', 'A', 'complete', '2026-01-01'), summary }, {});
        expect(complete.score).toEqual({ mean: 0.7, std: 0.1, n: 3 });
        expect(complete.status.kind).toBe('complete');
        expect(deriveHistoryRow({ ...batch('2', 'B', 'evaluating', '2026-01-01'), summary }, {}).score).toBeUndefined();
    });
    it('marks upload errors as needing attention', () => {
        const row = deriveHistoryRow({ ...batch('1', 'A', 'evaluating', '2026-01-01'), files } as unknown as Batch, {
            d: 'bad',
        });
        expect(row.status.kind).toBe('attention');
    });
});
