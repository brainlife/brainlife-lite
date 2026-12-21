import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Batch } from '@/domains/validation/validationEngine';
import EvaluationHistoryRow from './EvaluationHistoryRow';

vi.mock('@/features/ValidationEngine/components/ImageInspectButton', () => ({ default: () => null }));
vi.mock('lucide-react', async (importOriginal) => ({
    ...(await importOriginal<typeof import('lucide-react')>()),
    CheckCheck: () => <i data-testid="status-icon">done</i>,
    CircleAlert: () => <i data-testid="status-icon">alert</i>,
    Clock3: () => <i data-testid="status-icon">clock</i>,
}));

describe('EvaluationHistoryRow status icon', () => {
    it.each([
        ['complete', 'done'],
        ['failed', 'alert'],
        ['evaluating', 'clock'],
    ])('marks a %s batch with the %s icon', (status, icon) => {
        const batch = { id: 'a', team: 'A', status, fileCount: 1, createdAt: '2026-01-01T00:00:00Z' } as Batch;
        const { getAllByTestId } = render(
            <table>
                <tbody>
                    <EvaluationHistoryRow batch={batch} uploadErrors={{}} onOpen={() => undefined} />
                </tbody>
            </table>
        );
        expect(getAllByTestId('status-icon').map((element) => element.textContent)).toEqual([icon, icon]);
    });
});
