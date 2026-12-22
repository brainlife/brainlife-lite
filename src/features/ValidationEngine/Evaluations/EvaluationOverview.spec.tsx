import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Batch } from '@/domains/validation/validationEngine';
import EvaluationOverview from './EvaluationOverview';

vi.mock('@mui/x-charts/BarChart', () => ({ BarChart: () => <div>Chart</div> }));

const batch = { id: 'a', team: 'A', status: 'complete', fileCount: 1, createdAt: '2026-01-01T00:00:00Z' } as Batch;
const messages = ['Loading activity…', 'Activity is unavailable.', 'No submissions in this period.', 'Chart'];

describe('EvaluationOverview chart area', () => {
    it.each([
        ['loading over existing rows', { loading: true, batches: [batch] }, 'Loading activity…'],
        ['an error without rows', { error: 'Offline' }, 'Activity is unavailable.'],
        ['no rows', {}, 'No submissions in this period.'],
        ['rows, even after an error', { batches: [batch], error: 'Offline' }, 'Chart'],
    ])('shows one state for %s', (_, props, expected) => {
        render(
            <EvaluationOverview
                batches={[]}
                loading={false}
                scope={{ period: 'all', team: '', day: '' }}
                onScope={() => undefined}
                onExplore={() => undefined}
                uploadErrors={{}}
                onRetry={() => undefined}
                {...props}
            />
        );
        expect(messages.filter((message) => screen.queryByText(message))).toEqual([expected]);
    });
});
