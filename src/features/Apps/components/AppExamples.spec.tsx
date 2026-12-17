import { appQueries, IAppExampleProv } from '@/domains/app/appQueries';
import { IApp } from '@/domains/app/App.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import AppExamples from './AppExamples';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: { payload: { scopes: { warehouse: ['admin'] } } } }),
}));
vi.mock('@/composites/DatasetProvenanceGraph/ProvenanceGraphView', () => ({
    default: ({ prov, showFullGraph }: { prov: IAppExampleProv; showFullGraph: boolean }) => (
        <div>
            showing {prov.nodes.length} nodes, {showFullGraph ? 'full' : 'simplified'}
        </div>
    ),
}));

const prov = (nodeCount: number) => ({ nodes: Array.from({ length: nodeCount }, () => ({})), _prob: 0.5 });

function renderExamples(examplesByAppId: Record<string, unknown[]>) {
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
    Object.entries(examplesByAppId).forEach(([appId, provs]) =>
        client.setQueryData(appQueries.examples(appId).queryKey, provs as IAppExampleProv[])
    );
    const view = (appId: string) => (
        <QueryClientProvider client={client}>
            <AppExamples app={{ _id: appId } as IApp} />
        </QueryClientProvider>
    );
    const result = render(view('app-1'));
    return { client, rerenderWithApp: (appId: string) => result.rerender(view(appId)) };
}

describe('AppExamples', () => {
    it('goes back to the first example and the simplified graph when the app changes', () => {
        const { rerenderWithApp } = renderExamples({ 'app-1': [prov(1), prov(2)], 'app-2': [prov(3), prov(4)] });

        fireEvent.click(screen.getByRole('tab', { name: /2 nodes/ }));
        fireEvent.click(screen.getByRole('button', { name: /Show Full Provenance/ }));
        expect(screen.getByText('showing 2 nodes, full')).toBeInTheDocument();

        rerenderWithApp('app-2');

        expect(screen.getByText('showing 3 nodes, simplified')).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: /3 nodes/ })).toHaveAttribute('aria-selected', 'true');
    });

    it('shows the first example when the selected one no longer exists', async () => {
        const { client } = renderExamples({ 'app-1': [prov(1), prov(2)] });

        fireEvent.click(screen.getByRole('tab', { name: /2 nodes/ }));
        act(() => {
            client.setQueryData(appQueries.examples('app-1').queryKey, [prov(5)] as IAppExampleProv[]);
        });

        expect(await screen.findByText('showing 5 nodes, simplified')).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: /5 nodes/ })).toHaveAttribute('aria-selected', 'true');
    });
});
