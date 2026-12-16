import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    buildApaCitation,
    buildVisualizationApiUrl,
    buildVisualizationDataUrl,
    buildVisualizationListUrl,
    getContactLabel,
    publicationListsUser,
} from './Publication.helpers';

afterEach(() => vi.unstubAllEnvs());

describe('publication visualization URLs', () => {
    it('encodes nested visualization paths without losing separators', () => {
        expect(buildVisualizationDataUrl('pub id', 'group/id', 2, 'tracts/left bundle.tck')).toContain(
            'pub/pub%20id/viz-data/group%2Fid/2/tracts/left%20bundle.tck'
        );
    });

    it('builds the file list address for one visualization', () => {
        expect(buildVisualizationListUrl('pub id', 'group/id', 2)).toMatch(
            /pub\/pub%20id\/viz-data-list\/group%2Fid\/2$/
        );
    });
});

describe('buildVisualizationApiUrl', () => {
    it('joins the warehouse address and the path with exactly one slash', () => {
        vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://example.org/api/warehouse//');
        expect(buildVisualizationApiUrl('//pub/1')).toBe('https://example.org/api/warehouse/pub/1');
        vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://example.org/api/warehouse');
        expect(buildVisualizationApiUrl('pub/1')).toBe('https://example.org/api/warehouse/pub/1');
    });

    it('falls back to the same-origin warehouse path', () => {
        vi.stubEnv('VITE_WAREHOUSE_API_URL', '');
        expect(buildVisualizationApiUrl('pub/1')).toBe('/api/warehouse/pub/1');
    });

    it('drops empty segments from a file name', () => {
        vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://example.org/w/');
        expect(buildVisualizationDataUrl('p', 'g', 0, '/a//b.png')).toBe(
            'https://example.org/w/pub/p/viz-data/g/0/a/b.png'
        );
    });
});

describe('publicationListsUser', () => {
    it('is false without a user id', () => {
        expect(publicationListsUser(['u1'], undefined)).toBe(false);
    });

    it('matches string, number and object-with-sub entries by their string form', () => {
        expect(publicationListsUser(['u1'], 'u1')).toBe(true);
        expect(publicationListsUser([7], '7')).toBe(true);
        expect(publicationListsUser([{ sub: 'u1' }], 'u1')).toBe(true);
        expect(publicationListsUser([{ sub: 9 }], '9')).toBe(true);
    });

    it('ignores entries without a matching sub and missing lists', () => {
        expect(publicationListsUser([{ sub: 'other' }, { name: 'u1' }, null, { sub: {} }], 'u1')).toBe(false);
        expect(publicationListsUser(undefined, 'u1')).toBe(false);
    });
});

describe('getContactLabel', () => {
    it('prefers a string, then full name, then email, then Unknown', () => {
        expect(getContactLabel('Ada')).toBe('Ada');
        expect(getContactLabel({ fullname: 'Ada L', email: 'a@x.org' })).toBe('Ada L');
        expect(getContactLabel({ email: 'a@x.org' })).toBe('a@x.org');
        expect(getContactLabel({})).toBe('Unknown');
        expect(getContactLabel(null)).toBe('Unknown');
    });
});

describe('buildApaCitation', () => {
    const base = { createDate: '2024-06-01T00:00:00Z', title: 'A study', doi: '10.1/abc' };

    it('lists one author alone', () => {
        expect(buildApaCitation({ ...base, authorNames: ['Ada'] })).toBe(
            'Ada (2024). A study. https://doi.org/10.1/abc'
        );
    });

    it('joins several authors with an ampersand before the last', () => {
        expect(buildApaCitation({ ...base, authorNames: ['Ada', 'Bo', 'Cy'] })).toContain('Ada, Bo, & Cy (2024).');
    });

    it('skips the author and doi when missing and uses n.d. without a date', () => {
        expect(buildApaCitation({ authorNames: [], title: 'A study' })).toBe('(n.d.). A study.');
    });
});
