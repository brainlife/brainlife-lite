import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    buildVisualizationApiUrl,
    buildVisualizationDataUrl,
    buildVisualizationListUrl,
    getPublicationReleaseNameError,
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

describe('getPublicationReleaseNameError', () => {
    it('requires a name', () => {
        expect(getPublicationReleaseNameError([{ name: '  ' }], 0)).toBe('Release name is required');
    });

    it('rejects a name that matches another release', () => {
        expect(getPublicationReleaseNameError([{ name: 'Release 1' }, { name: ' release 1 ' }], 1)).toBe(
            'Release name already exists'
        );
    });

    it('rejects a duplicate that differs only by case', () => {
        expect(getPublicationReleaseNameError([{ name: 'Foo' }, { name: 'foo' }], 0)).toBe(
            'Release name already exists'
        );
    });

    it('trims the name of the other release before comparing', () => {
        expect(getPublicationReleaseNameError([{ name: '  foo  ' }, { name: 'foo' }], 1)).toBe(
            'Release name already exists'
        );
    });

    it('ignores another release that has no name', () => {
        expect(getPublicationReleaseNameError([{}, { name: 'foo' }], 1)).toBe('');
    });

    it('allows a unique name', () => {
        expect(getPublicationReleaseNameError([{ name: 'Release 1' }, { name: 'Release 2' }], 1)).toBe('');
    });
});
