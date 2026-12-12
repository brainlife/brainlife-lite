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
