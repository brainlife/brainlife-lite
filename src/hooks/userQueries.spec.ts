import { describe, expect, it } from 'vitest';
import { buildUserSearchParams, userQueries } from './userQueries';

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
