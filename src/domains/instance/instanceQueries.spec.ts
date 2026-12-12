import { afterEach, assert, expect, it, vi } from 'vitest';
import api from '@/app/axios.config';
import { instanceQueries } from './instanceQueries';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
afterEach(() => vi.resetAllMocks());

it.each(['active', 'paginated', 'hasOne', 'descriptions'] as const)(
    '%s excludes new and legacy combined viewers in the server query',
    async (kind) => {
        vi.mocked(api.get).mockResolvedValue({ data: { instances: [] } });
        const query =
            kind === 'paginated'
                ? instanceQueries.project.paginated(10, { skip: 0, limit: 20, find: { desc: 'analysis' } })
                : instanceQueries.project[kind](10);
        await (query.queryFn as () => Promise<unknown>)();
        const params = vi.mocked(api.get).mock.calls[0][1]?.params;
        assert(params && typeof params === 'object' && 'find' in params && typeof params.find === 'string');
        const find = JSON.parse(params.find);
        expect(find).toMatchObject({
            group_id: 10,
            'config.brainlife': true,
            'config.viewer': { $nin: ['mrview', 'itksnap'] },
            name: {
                $nin: expect.arrayContaining([
                    'Combined MrView',
                    'Combined ITK-SNAP',
                    'brainlife.download',
                    'upload.10',
                ]),
            },
        });
        if (kind === 'paginated') expect(find.desc).toBe('analysis');
    }
);
