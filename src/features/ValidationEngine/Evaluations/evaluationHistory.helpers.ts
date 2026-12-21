import { Batch } from '@/domains/validation/validationEngine';
import { evaluationStatus } from '@/features/ValidationEngine/enginePresentation';
import { isFileDone } from '@/features/ValidationEngine/evaluationProgress.helpers';

export function deriveEvaluationHistory(
    batches: Batch[],
    uploadErrors: Record<string, string>,
    filter: string,
    search: string,
    limit: number
) {
    const ordered = [...batches].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const matching = ordered.filter(
        (batch) =>
            (filter === 'all' || evaluationStatus(batch, uploadErrors).kind === filter) &&
            `${batch.team} ${batch.description}`.toLowerCase().includes(search.trim().toLowerCase())
    );
    const counts = ordered.reduce(
        (result, batch) => {
            result[evaluationStatus(batch, uploadErrors).kind]++;
            return result;
        },
        { all: ordered.length, active: 0, attention: 0, complete: 0 }
    );
    return { matching, counts, rows: matching.slice(0, limit) };
}

export function deriveHistoryRow(batch: Batch, uploadErrors: Record<string, string>) {
    return {
        status: evaluationStatus(batch, uploadErrors),
        done: batch.files?.filter(isFileDone).length || 0,
        score: batch.status === 'complete' ? batch.summary?.raw?.dice : undefined,
    };
}
