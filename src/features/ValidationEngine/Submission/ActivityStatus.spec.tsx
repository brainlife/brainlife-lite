import { createTheme } from '@mui/material';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Batch } from '@/domains/validation/validationEngine';
import type { EvaluationActivityView } from '@/features/ValidationEngine/evaluationProgress.helpers';
import ActivityStatus from './ActivityStatus';

vi.mock('lucide-react', async (importOriginal) => ({
    ...(await importOriginal<typeof import('lucide-react')>()),
    CircleAlert: () => <i data-testid="alert-icon" />,
    CheckCheck: () => <i data-testid="done-icon" />,
    Settings: () => <i data-testid="gear-icon" />,
}));

const { palette } = createTheme();
const renderStatus = (view: Partial<EvaluationActivityView>, batch?: Batch) =>
    render(
        <ActivityStatus
            batch={batch}
            busy={false}
            retry={{ retryingId: '', retryError: undefined, retryStorage: async () => undefined }}
            view={{ failed: false, complete: false, waiting: 0, phase: -1, ...view } as EvaluationActivityView}
        />
    );
const stageCircle = (label: string) => screen.getByText(label).previousElementSibling;

describe('ActivityStatus', () => {
    it.each([
        ['alert-icon', { failed: true, complete: true }, palette.error.main],
        ['done-icon', { complete: true }, palette.success.main],
        ['gear-icon', { complete: false, phase: -1 }, palette.action.hover],
    ])('shows the %s on its own background', (icon, view, backgroundColor) => {
        const { container } = renderStatus(view);
        const badge = container.firstElementChild?.firstElementChild;
        expect(badge?.querySelector(`[data-testid="${icon}"]`)).toBeTruthy();
        expect(badge?.querySelectorAll('i')).toHaveLength(1);
        expect(badge).toHaveStyle({ backgroundColor });
    });

    it.each([
        ['spins', { id: 'a' } as Batch, 0, true],
        ['stays still without a batch', undefined, 0, false],
        ['stays still while files are awaited', { id: 'a' } as Batch, 2, false],
    ])('the gear %s', (_, batch, waiting, spinning) => {
        const { container } = renderStatus({ waiting }, batch);
        const gear = container.querySelector('[data-testid="gear-icon"]')?.parentElement as HTMLElement;
        expect(getComputedStyle(gear).animation.includes('9s')).toBe(spinning);
    });

    it.each([
        [false, palette.primary.main],
        [true, palette.error.main],
    ])('colors past, current and later stages when failed is %s', (failed, currentColor) => {
        renderStatus({ failed, phase: 1 });
        expect(stageCircle('Upload')).toHaveStyle({ backgroundColor: palette.success.main });
        expect(stageCircle('Check')).toHaveStyle({ backgroundColor: currentColor });
        expect(stageCircle('Evaluate')).toHaveStyle({ backgroundColor: palette.action.hover });
    });
});
