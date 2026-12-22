import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ResolveAmbiguousCases from './ResolveAmbiguousCases';

const ambiguousCases = vi.hoisted(() => ({ current: {} }));

vi.mock('react-router-dom', () => ({ useParams: () => ({ projectId: 'project-1' }) }));
vi.mock('@/features/ProjectProcessingSummary/hooks/useResolveAmbiguousCases', () => ({
    default: () => ambiguousCases.current,
}));
vi.mock('./ResolveAmbiguousCasesInput', () => ({
    default: ({ projectId }: { projectId: string }) => <div>candidates in {projectId}</div>,
}));

const renderDialog = (state: object) => {
    ambiguousCases.current = { app: { name: 'Tracking' }, affectedGroupCount: 1, datasets: [], ...state };
    render(<ResolveAmbiguousCases open ruleId="rule-1" inputId="t1" onClose={vi.fn()} />);
};

describe('ResolveAmbiguousCases', () => {
    it('shows a spinner while loading', () => {
        renderDialog({ isLoading: true, ruleInputSetting: undefined });
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
        expect(screen.queryByText(/was not found on this automation/)).not.toBeInTheDocument();
    });

    it('says when the automation has no such input', () => {
        renderDialog({ isLoading: false, ruleInputSetting: undefined });
        expect(screen.getByText(/was not found on this automation/)).toBeInTheDocument();
    });

    it('shows the candidates for the input', () => {
        renderDialog({ isLoading: false, ruleInputSetting: { input: {}, value: {} } });
        expect(screen.getByText('candidates in project-1')).toBeInTheDocument();
        expect(screen.getByText(/in the Tracking automation/)).toBeInTheDocument();
    });
});
