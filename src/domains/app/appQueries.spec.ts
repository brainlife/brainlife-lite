import { QueryClient } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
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

it('asks for only the given app ids, and waits until there are some', async () => {
    mocks.get.mockResolvedValue({ data: { count: 0, apps: [] } });

    await new QueryClient().fetchQuery(appQueries.byIds.ids(['app-1', 'app-2']));

    expect(mocks.get).toHaveBeenCalledWith(expect.stringMatching(/app\?$/), {
        params: { find: JSON.stringify({ _id: { $in: ['app-1', 'app-2'] } }) },
    });
    expect(appQueries.byIds.ids([]).enabled).toBe(false);
});
