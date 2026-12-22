import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { Batch } from '@/domains/validation/validationEngine';
import EvaluationActivity from './EvaluationActivity';

vi.mock('@/features/ValidationEngine/Submission/useRetryBatchStorage', () => ({
    useRetryBatchStorage: () => undefined,
}));
vi.mock('@/features/ValidationEngine/MetricResults', () => ({ default: () => null }));
vi.mock('./ActivityFilesDrawer', () => ({ default: () => null }));
vi.mock('./ActivityStatus', () => ({
    default: ({ batch }: { batch?: Batch }) => <div data-testid="shown-batch">{batch?.team}</div>,
}));

const buildBatch = (id: string, team: string) =>
    ({ id, team, status: 'complete', fileCount: 0, files: [], createdAt: '2026-01-01T00:00:00Z' }) as unknown as Batch;
const batches = [buildBatch('a', 'Team A'), buildBatch('b', 'Team B'), buildBatch('c', 'Team C')];

const renderActivity = (preferredId?: string) => (
    <MemoryRouter>
        <EvaluationActivity
            batches={batches}
            preferredId={preferredId}
            loading={false}
            busy={false}
            progress={{}}
            uploadErrors={{}}
            renderResume={() => null}
        />
    </MemoryRouter>
);

const shownTeam = () => screen.getByTestId('shown-batch').textContent;

describe('EvaluationActivity submission choice', () => {
    it('shows the preferred submission from the first render', () => {
        render(renderActivity('b'));
        expect(shownTeam()).toBe('Team B');
    });

    it('keeps the submission the user picked until a new preferred submission arrives', () => {
        const { rerender } = render(renderActivity('b'));
        fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Submission' }));
        fireEvent.click(within(screen.getByRole('listbox')).getByText(/Team A/));
        expect(shownTeam()).toBe('Team A');

        rerender(renderActivity('b'));
        expect(shownTeam()).toBe('Team A');

        rerender(renderActivity('c'));
        expect(shownTeam()).toBe('Team C');
    });
});

describe('EvaluationActivity update label', () => {
    it.each([
        ['Updates paused', { error: 'Offline', loading: true }],
        ['Loading', { loading: true }],
        ['Saved', {}],
        ['Auto-updating', { batches: [{ ...batches[0], status: 'evaluating' }] }],
    ])('shows %s', (label, props) => {
        render(
            <MemoryRouter>
                <EvaluationActivity
                    batches={batches}
                    loading={false}
                    busy={false}
                    progress={{}}
                    uploadErrors={{}}
                    renderResume={() => null}
                    {...props}
                />
            </MemoryRouter>
        );
        expect(screen.getByText(label)).toBeTruthy();
    });
});
