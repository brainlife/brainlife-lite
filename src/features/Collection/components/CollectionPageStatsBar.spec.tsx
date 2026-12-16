import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { AxiosError } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ICollection } from '@/domains/collection/Collection.model';
import { openNeuroSizesQuery } from '@/domains/openNeuro/openNeuroQueries';
import CollectionPageStatsBar from './CollectionPageStatsBar';

const post = vi.hoisted(() => vi.fn());
vi.mock('axios', async (importOriginal) => {
    const actual = await importOriginal<typeof import('axios')>();
    return { ...actual, default: { ...actual.default, post } };
});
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
        expect(post).not.toHaveBeenCalled();
        client.clear();
    });
    it('fetches the exact version on direct navigation without replacing the catalog', async () => {
        const client = new QueryClient();
        post.mockResolvedValue({ data: { data: { s0: { summary: { size: 1000000 } } } } });
        show(client);
        expect(await screen.findByText('Size: 1 MB')).toBeInTheDocument();
        expect(post).toHaveBeenCalledWith(
            expect.any(String),
            { query: expect.stringContaining('tag: "00002"') },
            expect.any(Object)
        );
        expect(client.getQueryData(openNeuroSizesQuery([]).queryKey)).toBeUndefined();
        client.clear();
    });
    it('still shows the other chips when the size request fails', async () => {
        const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        post.mockRejectedValue(new AxiosError('Network Error', 'ERR_NETWORK'));
        show(client);
        expect(await screen.findByText('Version 00002')).toBeInTheDocument();
        await waitFor(() => expect(post).toHaveBeenCalled());
        expect(screen.queryByText(/^Size:/)).not.toBeInTheDocument();
        client.clear();
    });
    it('does not request OpenNeuro metadata for other library datasets', () => {
        const client = new QueryClient();
        show(client, { path: 'HBN-POD2' } as ICollection);
        expect(post).not.toHaveBeenCalled();
        expect(screen.queryByText(/^Size:/)).not.toBeInTheDocument();
        client.clear();
    });
});
