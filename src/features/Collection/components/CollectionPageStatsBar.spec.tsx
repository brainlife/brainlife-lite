import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import { ICollection } from '@/models/Collection.model';
import { openNeuroSizesQuery } from '@/features/PublicDatasetsAggregate/openNeuroSizes.queries';
import CollectionPageStatsBar from './CollectionPageStatsBar';

vi.mock('axios', () => ({ default: { post: vi.fn() } }));
afterEach(() => {
    cleanup();
    vi.clearAllMocks();
});
const collection = { path: 'OpenNeuro/ds001420/00002', version: '00002' } as ICollection;
function show(client: QueryClient, value = collection) {
    return render(
        <QueryClientProvider client={client}>
            <CollectionPageStatsBar collection={value} />
        </QueryClientProvider>
    );
}
describe('OpenNeuro detail size', () => {
    it.each([695387419, 0])('reuses a cached size of %s bytes without fetching', (size) => {
        const client = new QueryClient();
        client.setQueryData(openNeuroSizesQuery([]).queryKey, { 'ds001420/00002': size });
        show(client);
        expect(screen.getByText(size === 0 ? 'Size: 0 B' : 'Size: 695 MB')).toBeInTheDocument();
        expect(axios.post).not.toHaveBeenCalled();
        client.clear();
    });
    it('fetches the exact version on direct navigation without replacing the catalog', async () => {
        const client = new QueryClient();
        vi.mocked(axios.post).mockResolvedValue({ data: { data: { s0: { summary: { size: 1000000 } } } } });
        show(client);
        expect(await screen.findByText('Size: 1 MB')).toBeInTheDocument();
        expect(axios.post).toHaveBeenCalledWith(
            expect.any(String),
            { query: expect.stringContaining('tag: "00002"') },
            expect.any(Object)
        );
        expect(client.getQueryData(openNeuroSizesQuery([]).queryKey)).toBeUndefined();
        client.clear();
    });
    it('does not request OpenNeuro metadata for other library datasets', () => {
        const client = new QueryClient();
        show(client, { path: 'HBN-POD2' } as ICollection);
        expect(axios.post).not.toHaveBeenCalled();
        expect(screen.queryByText(/^Size:/)).not.toBeInTheDocument();
        client.clear();
    });
});
