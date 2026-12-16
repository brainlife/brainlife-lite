import { describe, expect, it } from 'vitest';
import { Batch } from './validationEngine';
import { deriveEvaluationHistory } from './evaluationHistory.helpers';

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
});
