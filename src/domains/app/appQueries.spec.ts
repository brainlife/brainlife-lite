import { QueryClient } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import plainHttp from '@/lib/plainHttp';
import { IApp } from './App.model';
import { appQueries } from './appQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
});

it('lists the branches of BIDS Apps only, even when the warehouse ignores the kind filter', async () => {
    mocks.get.mockResolvedValue({
        data: {
            apps: [
                { github: 'brainlife/bids-mriqc', github_branch: 'v26.1.1', kind: 'bids-app' },
                { github: 'brainlife/app-dtiinit', kind: 'native' },
                { github: 'brainlife/app-freesurfer', github_branch: '7.4.1' },
            ],
        },
    });

    const branches = await new QueryClient().fetchQuery(appQueries.bidsAppBranches());

    expect(branches).toEqual(['brainlife/bids-mriqc#v26.1.1']);
});

describe('the app README', () => {
    const app = { _id: 'app-1', github: 'brainlife/app-example', github_branch: 'v1' } as IApp;
    const send = vi.fn<(request: Request) => Promise<Response>>();
    const originalDefaults = { adapter: plainHttp.defaults.adapter, env: plainHttp.defaults.env };
    const fetchReadme = (target = app) =>
        new QueryClient({ defaultOptions: { queries: { retry: false } } }).fetchQuery(appQueries.readme(target));

    beforeEach(() => {
        send.mockReset();
        plainHttp.defaults.adapter = 'fetch';
        plainHttp.defaults.env = { fetch: (input, init) => send(new Request(input, init)) };
    });
    afterEach(() => {
        Object.assign(plainHttp.defaults, originalDefaults);
    });

    it("reads the README of the app's branch from GitHub, or of master when it has none", async () => {
        send.mockImplementation(async () => new Response('# Example'));

        expect(await fetchReadme()).toBe('# Example');
        await fetchReadme({ ...app, github_branch: undefined } as unknown as IApp);

        expect(send.mock.calls.map(([request]) => request.url)).toEqual([
            'https://raw.githubusercontent.com/brainlife/app-example/v1/README.md',
            'https://raw.githubusercontent.com/brainlife/app-example/master/README.md',
        ]);
    });

    it('keeps a README that looks like JSON as text', async () => {
        send.mockResolvedValue(new Response('{"a": 1}', { headers: { 'Content-Type': 'application/json' } }));
        expect(await fetchReadme()).toBe('{"a": 1}');
    });

    it.each([203, 404, 500])('is null when GitHub answers %i', async (status) => {
        send.mockResolvedValue(new Response('nope', { status }));
        expect(await fetchReadme()).toBeNull();
    });

    it('fails when the network fails', async () => {
        send.mockRejectedValue(new TypeError('Failed to fetch'));
        await expect(fetchReadme()).rejects.toThrow();
    });
});

it('asks for only the given app ids, and waits until there are some', async () => {
    mocks.get.mockResolvedValue({ data: { count: 0, apps: [] } });

    await new QueryClient().fetchQuery(appQueries.byIds.ids(['app-1', 'app-2']));

    expect(mocks.get).toHaveBeenCalledWith(expect.stringMatching(/app\?$/), {
        params: { find: JSON.stringify({ _id: { $in: ['app-1', 'app-2'] } }) },
    });
    expect(appQueries.byIds.ids([]).enabled).toBe(false);
});
