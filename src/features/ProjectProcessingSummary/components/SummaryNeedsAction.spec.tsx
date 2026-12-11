import type { NeedsActionItem } from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import type { RuleWithApp } from '@/domains/rule/ruleQueries';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import SummaryNeedsAction from './SummaryNeedsAction';

vi.mock('@/axios.config', () => ({ default: { get: vi.fn().mockResolvedValue({ data: [] }) } }));
vi.mock('@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext', () => ({
    useProjectProcessingNavigation: () => ({ goToPipeline: vi.fn() }),
}));
vi.mock('@/features/ProjectProcessingSummary/components/ResolveAmbiguousCases', () => ({
    default: ({ open, inputId }: { open: boolean; inputId: string }) =>
        open ? <div role="dialog">{`Resolving ${inputId}`}</div> : null,
}));

const ambiguousItem: NeedsActionItem = {
    kind: 'ambiguous',
    rule: { _id: 'r1', app: { name: 'App A' } } as unknown as RuleWithApp,
    inputId: 't1',
    affectedGroupCount: 1,
};

function Providers({ children }: { children: ReactNode }) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return (
        <QueryClientProvider client={client}>
            <MemoryRouter>{children}</MemoryRouter>
        </QueryClientProvider>
    );
}

describe('SummaryNeedsAction', () => {
    it('keeps the Resolve dialog open when a refetch empties the list', () => {
        const { rerender } = render(<SummaryNeedsAction items={[ambiguousItem]} activeRuleCount={1} />, {
            wrapper: Providers,
        });
        fireEvent.click(screen.getByRole('button', { name: 'Resolve' }));
        expect(screen.getByRole('dialog')).toHaveTextContent('Resolving t1');

        rerender(<SummaryNeedsAction items={[]} activeRuleCount={1} />);

        expect(screen.getByRole('dialog')).toHaveTextContent('Resolving t1');
    });

    it('says there are no active automations when none are active', () => {
        render(<SummaryNeedsAction items={[]} activeRuleCount={0} />, { wrapper: Providers });
        expect(screen.getByText('No active automations.')).toBeInTheDocument();
    });

    it('says every active automation has its data when some are active and nothing is blocked', () => {
        render(<SummaryNeedsAction items={[]} activeRuleCount={2} />, { wrapper: Providers });
        expect(
            screen.getByText('Nothing needs attention. Every active automation has the data it needs.')
        ).toBeInTheDocument();
    });
});
