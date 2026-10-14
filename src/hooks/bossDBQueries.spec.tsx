import { QueryClient, QueryClientProvider, QueryObserver, useQuery } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bossDBQueries } from './bossDBQueries';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));

function List() {
    const { data } = useQuery(bossDBQueries.list());
    return <div>{data?.map((collection) => collection.name).join(', ')}</div>;
}
function Detail({ id }: { id: string }) {
    const { data, isError } = useQuery(bossDBQueries.detail(id));
    return <div>{isError ? 'Collection not found' : !Array.isArray(data) ? data?.name : ''}</div>;
}

describe('BossDB catalog cache', () => {
    beforeEach(() => {
        vi.mocked(axios.get).mockReset();
        vi.mocked(axios.get).mockResolvedValue({
            data: {
                first: { id: 'first', name: 'First collection' },
                second: { id: 'second', name: 'Second collection' },
            },
        });
    });
    it('keeps one in-flight download across an unmount/remount', async () => {
        const client = new QueryClient();
        let finish!: (response: unknown) => void;
        vi.mocked(axios.get).mockReturnValue(
            new Promise((resolve) => {
                finish = resolve;
            })
        );
        const observer = new QueryObserver(client, bossDBQueries.list());
        const unsubscribe = observer.subscribe(() => {});
        unsubscribe();
        const unsubscribeAgain = observer.subscribe(() => {});
        expect(axios.get).toHaveBeenCalledTimes(1);
        expect(vi.mocked(axios.get).mock.calls[0][1]?.signal).toBeUndefined();
        finish({ data: { first: { id: 'first', name: 'First collection' } } });
        await client.fetchQuery(bossDBQueries.list());
        unsubscribeAgain();
        client.clear();
    });
    it('shares one request across the list and different detail pages', async () => {
        const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        const wrap = (child: React.ReactNode) => <QueryClientProvider client={client}>{child}</QueryClientProvider>;
        const { rerender } = render(wrap(<List />));
        await screen.findByText('First collection, Second collection');
        rerender(wrap(<Detail id="first" />));
        expect(screen.getByText('First collection')).toBeInTheDocument();
        rerender(wrap(<Detail id="second" />));
        expect(screen.getByText('Second collection')).toBeInTheDocument();
        rerender(wrap(<List />));
        expect(screen.getByText('First collection, Second collection')).toBeInTheDocument();
        expect(axios.get).toHaveBeenCalledTimes(1);
    });
    it('reports a missing collection without breaking the cached list', async () => {
        const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        render(
            <QueryClientProvider client={client}>
                <Detail id="missing" />
                <List />
            </QueryClientProvider>
        );
        await screen.findByText('Collection not found');
        expect(screen.getByText('First collection, Second collection')).toBeInTheDocument();
        expect(axios.get).toHaveBeenCalledTimes(1);
    });
});
