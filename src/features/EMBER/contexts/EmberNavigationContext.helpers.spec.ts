import { describe, expect, it } from 'vitest';
import {
    buildDataPath,
    buildOverviewPath,
    EMBER_FILTER_PARAMS,
    emberFiltersStateToSearchParams,
    EMPTY_EMBER_TABLE_FILTERS,
    parseEmberViewFromPathname,
    searchParamsToEmberFiltersState,
} from './EmberNavigationContext.helpers';

describe('searchParamsToEmberFiltersState', () => {
    it('returns defaults when no table params are present', () => {
        expect(searchParamsToEmberFiltersState(new URLSearchParams())).toEqual(EMPTY_EMBER_TABLE_FILTERS);
    });

    it('reads prefixed params and converts 1-based page to pageIndex', () => {
        const params = new URLSearchParams(
            'ember_version=draft&ember_search=sub-01&ember_type=nwb&ember_page=3&ember_pageSize=50&foo=bar'
        );
        expect(searchParamsToEmberFiltersState(params)).toEqual({
            version: 'draft',
            searchTerm: 'sub-01',
            fileType: 'nwb',
            pageIndex: 2,
            pageSize: 50,
        });
    });

    it('ignores invalid page, pageSize, type, and unprefixed keys', () => {
        const params = new URLSearchParams('page=3&pageSize=50&type=nwb&ember_page=0&ember_pageSize=15&ember_type=exe');
        expect(searchParamsToEmberFiltersState(params)).toEqual(EMPTY_EMBER_TABLE_FILTERS);
    });
});

describe('emberFiltersStateToSearchParams', () => {
    it('omits defaults and preserves unrelated params', () => {
        const prev = new URLSearchParams('foo=bar&ember_version=old&ember_page=9');
        const next = emberFiltersStateToSearchParams(prev, {
            ...EMPTY_EMBER_TABLE_FILTERS,
            version: 'draft',
        });
        expect(next.get('foo')).toBe('bar');
        expect(next.get(EMBER_FILTER_PARAMS.version)).toBe('draft');
        expect(next.get(EMBER_FILTER_PARAMS.search)).toBeNull();
        expect(next.get(EMBER_FILTER_PARAMS.fileType)).toBeNull();
        expect(next.get(EMBER_FILTER_PARAMS.page)).toBeNull();
        expect(next.get(EMBER_FILTER_PARAMS.pageSize)).toBeNull();
    });

    it('writes non-default page as 1-based and includes pageSize', () => {
        const next = emberFiltersStateToSearchParams(new URLSearchParams(), {
            version: '0.230101.1200',
            searchTerm: 'ses-1',
            fileType: 'nii.gz',
            pageIndex: 4,
            pageSize: 100,
        });
        expect(next.toString()).toBe(
            'ember_version=0.230101.1200&ember_search=ses-1&ember_type=nii.gz&ember_page=5&ember_pageSize=100'
        );
    });
});

describe('build paths', () => {
    it('builds overview and data paths without search when filters are empty', () => {
        expect(buildOverviewPath('000003')).toBe('/public-datasets/ember/000003');
        expect(buildDataPath('000003')).toBe('/public-datasets/ember/000003/data');
    });

    it('appends prefixed filter query params', () => {
        expect(
            buildDataPath('000003', {
                version: 'draft',
                searchTerm: 'sub-01',
                fileType: 'nwb',
                pageIndex: 1,
                pageSize: 50,
            })
        ).toBe(
            '/public-datasets/ember/000003/data?ember_version=draft&ember_search=sub-01&ember_type=nwb&ember_page=2&ember_pageSize=50'
        );
    });
});

describe('parseEmberViewFromPathname', () => {
    it('returns data for the data route and overview otherwise', () => {
        expect(parseEmberViewFromPathname('/public-datasets/ember/000003/data')).toBe('data');
        expect(parseEmberViewFromPathname('/public-datasets/ember/000003')).toBe('overview');
    });
});
