import { QueryClient, QueryClientProvider, QueryObserver, useQuery } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import plainHttp from '@/lib/plainHttp';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bossDBQueries } from './bossDBQueries';

vi.mock('@/lib/plainHttp', () => ({ default: { get: vi.fn(), post: vi.fn() } }));

function List() {
    const { data } = useQuery(bossDBQueries.list());
    return <div>{data?.map((collection) => collection.name).join(', ')}</div>;
}
function Detail({ id }: { id: string }) {
    const { data, isError } = useQuery(bossDBQueries.detail(id));
    return <div>{isError ? 'Collection not found' : data?.name || ''}</div>;
}

describe('BossDB catalog cache', () => {
    beforeEach(() => {
        vi.mocked(plainHttp.get).mockReset();
        vi.mocked(plainHttp.get).mockResolvedValue({
            data: {
                first: { id: 'first', name: 'First collection' },
                second: { id: 'second', name: 'Second collection' },
            },
        });
    });
    it('keeps one in-flight download across an unmount/remount', async () => {
        const client = new QueryClient();
        let finish!: (response: unknown) => void;
        vi.mocked(plainHttp.get).mockReturnValue(
            new Promise((resolve) => {
                finish = resolve;
            })
        );
        const observer = new QueryObserver(client, bossDBQueries.list());
        const unsubscribe = observer.subscribe(() => {});
        unsubscribe();
        const unsubscribeAgain = observer.subscribe(() => {});
        expect(plainHttp.get).toHaveBeenCalledTimes(1);
        expect(vi.mocked(plainHttp.get).mock.calls[0][1]?.signal).toBeUndefined();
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
        expect(plainHttp.get).toHaveBeenCalledTimes(1);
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
        expect(plainHttp.get).toHaveBeenCalledTimes(1);
    });
});

describe('BossDB metadata queries', () => {
    beforeEach(() => {
        vi.mocked(plainHttp.post).mockReset();
    });

    it('loads project metadata for license and contributors', async () => {
        vi.mocked(plainHttp.post).mockResolvedValue({
            data: {
                count: 1,
                data: [
                    {
                        type: 'projects',
                        id: 'flywire2020',
                        attributes: {
                            ID: 'flywire2020',
                            License: { Rights: 'CC-BY 4.0', Rights_URI: '' },
                            Contributors: [{ Name: 'Sven Dorkenwald' }],
                        },
                    },
                ],
            },
        });

        const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        const project = await client.fetchQuery(bossDBQueries.projectMetadata('flywire2020'));

        expect(plainHttp.post).toHaveBeenCalledWith(
            'https://api.metadata.bossdb.org/api/latest/projects/query',
            { ID: 'flywire2020' },
            expect.any(Object)
        );
        expect(project?.attributes.License?.Rights).toBe('CC-BY 4.0');
        expect(project?.attributes.Contributors?.[0]?.Name).toBe('Sven Dorkenwald');
    });

    it('loads experiments for one collection', async () => {
        vi.mocked(plainHttp.post).mockResolvedValue({
            data: {
                count: 1,
                data: [
                    {
                        type: 'experiments',
                        id: 'bossdb://flywire',
                        attributes: { ID: 'bossdb://flywire/exp', Name: 'exp', Collection: 'bossdb://flywire' },
                    },
                ],
            },
        });

        const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        const experiments = await client.fetchQuery(bossDBQueries.experiments('bossdb://flywire'));

        expect(plainHttp.post).toHaveBeenCalledTimes(1);
        expect(plainHttp.post).toHaveBeenCalledWith(
            'https://api.metadata.bossdb.org/api/latest/experiments/query',
            { Collection: 'bossdb://flywire' },
            expect.any(Object)
        );
        expect(experiments.map((experiment) => experiment.attributes.Collection)).toEqual(['bossdb://flywire']);
    });

    it('loads channels for a list of experiments without exceeding eight requests at once', async () => {
        let inFlight = 0;
        let maxInFlight = 0;
        const pending: Array<() => void> = [];
        vi.mocked(plainHttp.post).mockImplementation((async (
            _url: string,
            body: { Experiment?: string } | undefined
        ) => {
            inFlight += 1;
            maxInFlight = Math.max(maxInFlight, inFlight);
            await new Promise<void>((resolve) => {
                pending.push(() => {
                    inFlight -= 1;
                    resolve();
                });
            });
            const experimentId = body?.Experiment;
            return {
                data: {
                    count: 1,
                    data: [
                        {
                            type: 'channels',
                            id: `${experimentId}/em`,
                            attributes: {
                                ID: `${experimentId}/em`,
                                Name: 'em',
                                Experiment: experimentId,
                                ChannelType: 'Image',
                            },
                        },
                    ],
                },
            };
        }) as typeof plainHttp.post);

        const experiments = Array.from({ length: 12 }, (_, index) => ({
            type: 'experiments',
            id: `exp-${index}`,
            attributes: { ID: `exp-${index}`, Name: `exp-${index}` },
        }));
        const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        const resultPromise = client.fetchQuery(bossDBQueries.experimentChannels(experiments));

        await vi.waitFor(() => expect(pending).toHaveLength(8));
        expect(maxInFlight).toBe(8);
        expect(plainHttp.post).toHaveBeenCalledTimes(8);

        for (let released = 0; released < experiments.length; released += 1) {
            await vi.waitFor(() => expect(pending.length).toBeGreaterThan(0));
            pending.shift()?.();
        }

        const result = await resultPromise;
        expect(maxInFlight).toBe(8);
        expect(plainHttp.post).toHaveBeenCalledTimes(experiments.length);
        expect(
            result.map(({ experiment, channels }) => [experiment.attributes.ID, channels[0]?.attributes.Name])
        ).toEqual(experiments.map((experiment) => [experiment.attributes.ID, 'em']));
    });
});

describe('BossDB channel totals', () => {
    it('counts unique channels across experiments and reuses the compact index', async () => {
        const client = new QueryClient();
        vi.mocked(plainHttp.post).mockReset();
        const channel = (id: string, experiment: string) => ({ id, attributes: { ID: id, Experiment: experiment } });
        vi.mocked(plainHttp.post).mockResolvedValue({
            data: {
                count: 4,
                data: [
                    channel('a', 'bossdb://bloss18/image'),
                    channel('b', 'bossdb://bloss18/image'),
                    channel('b', 'bossdb://bloss18/image'),
                    channel('c', 'bossdb://bloss18/another'),
                ],
            },
        });
        expect(await client.fetchQuery(bossDBQueries.channelCounts())).toEqual({ bloss18: 3 });
        await client.fetchQuery(bossDBQueries.channelCounts());
        expect(plainHttp.post).toHaveBeenCalledTimes(1);
        client.clear();
    });
    it('rejects a truncated index instead of publishing partial totals', async () => {
        const client = new QueryClient();
        vi.mocked(plainHttp.post).mockResolvedValue({ data: { count: 5, data: [] } });
        await expect(client.fetchQuery({ ...bossDBQueries.channelCounts(), retry: false })).rejects.toThrow(
            'incomplete'
        );
        client.clear();
    });
});
