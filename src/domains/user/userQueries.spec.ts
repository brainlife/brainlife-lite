import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { buildUserSearchParams, userQueries } from './userQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));

describe('userQueries.byIds', () => {
    it('asks for only the given user ids, and waits until there are some', async () => {
        mocks.get.mockResolvedValue({ data: { count: 0, profiles: [] } });

        await new QueryClient().fetchQuery(userQueries.byIds.ids(['1', '2']));

        expect(mocks.get).toHaveBeenCalledWith(expect.stringMatching(/profile\/list$/), {
            params: { find: JSON.stringify({ sub: { $in: ['1', '2'] } }), limit: 2 },
        });
        expect(userQueries.byIds.ids([]).enabled).toBe(false);
    });
});

describe('userQueries.search', () => {
    it('waits for a non-empty query', () => {
        expect(userQueries.search('').enabled).toBe(false);
        expect(userQueries.search('   ').enabled).toBe(false);
        expect(userQueries.search('a').enabled).toBe(true);
    });
});

describe('buildUserSearchParams', () => {
    it('matches name, email, and username', () => {
        expect(JSON.parse(buildUserSearchParams('ada').find)).toEqual({
            $or: [
                { fullname: { $regex: 'ada', $options: 'i' } },
                { email: { $regex: 'ada', $options: 'i' } },
                { username: { $regex: 'ada', $options: 'i' } },
            ],
        });
        expect(buildUserSearchParams('ada').limit).toBe(200);
    });

    it('also matches sub when the query is all digits', () => {
        const findClauses = JSON.parse(buildUserSearchParams('42').find).$or as object[];
        expect(findClauses).toContainEqual({ sub: 42 });
    });

    it('treats punctuation as text instead of a regular expression', () => {
        const pattern = JSON.parse(buildUserSearchParams('a.b').find).$or[0].fullname.$regex;
        expect(pattern).toBe('a\\.b');
    });
});
