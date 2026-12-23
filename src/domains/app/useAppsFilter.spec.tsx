import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { act, renderHook } from '@testing-library/react';
import useAppsFilter, {
    buildAppFilterOptions,
    EMPTY_MY_APPS_FILTERS,
    filterMyApps,
    getAppType,
    groupAppsByType,
    IMyAppsFilters,
} from './useAppsFilter';

const t1: IDataType = { _id: 'datatype-t1', name: 'neuro/t1w' };
const bold: IDataType = { _id: 'datatype-bold', name: 'neuro/bold' };
const mask: IDataType = { _id: 'datatype-mask', name: 'neuro/mask' };

function buildApp(overrides: Partial<IApp> = {}): IApp {
    return {
        _id: 'app-1',
        name: 'Alpha App',
        desc: 'First app',
        inputs: [],
        outputs: [],
        ...overrides,
    };
}

const sampleApps: IApp[] = [
    buildApp({
        _id: '1',
        name: 'Zeta App',
        desc: 'GPU workflow',
        tags: ['Tractography'],
        github: 'brainlife/tractography',
        inputs: [{ datatype: 'datatype-t1' }],
        outputs: [{ datatype: bold }],
    }),
    buildApp({
        _id: '2',
        name: 'Alpha App',
        desc: 'CPU workflow',
        tags: ['MRI', 'QC'],
        github: 'brainlife/alpha',
        inputs: [{ datatype: t1 }],
        outputs: [{ datatype: 'datatype-mask' }],
    }),
    buildApp({
        _id: '3',
        name: 'Beta App',
        desc: 'Batch system',
        github: 'brainlife/beta',
        inputs: [{ datatype: bold }],
        outputs: [{ datatype: mask }],
    }),
];

function filters(overrides: Partial<IMyAppsFilters> = {}): IMyAppsFilters {
    return { ...EMPTY_MY_APPS_FILTERS, ...overrides };
}

describe('getAppType', () => {
    it('uses the first tag, or Other when the app has no tag', () => {
        expect(getAppType(buildApp({ tags: ['MRI', 'QC'] }))).toBe('MRI');
        expect(getAppType(buildApp({ tags: ['  '] }))).toBe('Other');
        expect(getAppType(buildApp())).toBe('Other');
    });
});

describe('filterMyApps', () => {
    it('returns all apps when no filters are set', () => {
        expect(filterMyApps(sampleApps, filters())).toEqual(sampleApps);
    });

    it('filters by name or description', () => {
        expect(filterMyApps(sampleApps, filters({ search: 'ALPHA' })).map((app) => app._id)).toEqual(['2']);
        expect(filterMyApps(sampleApps, filters({ search: 'gpu' })).map((app) => app._id)).toEqual(['1']);
        expect(
            filterMyApps(
                [buildApp({ _id: 'override', name: 'Plain', desc: 'hidden', desc_override: 'Shown summary' })],
                filters({ search: 'shown' })
            ).map((app) => app._id)
        ).toEqual(['override']);
    });

    it('search also matches the GitHub repository and the DOI', () => {
        const apps = [
            buildApp({
                _id: 'etzel',
                name: 'Task fMRI QC (fMRIPrep) - Etzel 2023',
                github: 'brainlife/app-qc-task-etzel',
            }),
            buildApp({
                _id: 'other',
                name: 'Other',
                github: 'brainlife/app-other',
                doi: '10.25663/brainlife.app.1001',
            }),
        ];
        expect(filterMyApps(apps, filters({ search: 'app-qc-task-etzel' })).map((app) => app._id)).toEqual(['etzel']);
        expect(filterMyApps(apps, filters({ search: 'Brainlife/App-QC-Task' })).map((app) => app._id)).toEqual([
            'etzel',
        ]);
        expect(filterMyApps(apps, filters({ search: 'brainlife.app.1001' })).map((app) => app._id)).toEqual(['other']);
    });

    it('filters by type', () => {
        expect(filterMyApps(sampleApps, filters({ types: ['MRI', 'Other'] })).map((app) => app._id)).toEqual([
            '2',
            '3',
        ]);
    });

    it('filters by any selected tag, including tags after the first', () => {
        expect(filterMyApps(sampleApps, filters({ tags: ['QC'] })).map((app) => app._id)).toEqual(['2']);
        expect(filterMyApps(sampleApps, filters({ tags: ['Tractography', 'QC'] })).map((app) => app._id)).toEqual([
            '1',
            '2',
        ]);
    });

    it('filters by datatype on either inputs or outputs', () => {
        expect(filterMyApps(sampleApps, filters({ datatypes: [t1] })).map((app) => app._id)).toEqual(['1', '2']);
        expect(filterMyApps(sampleApps, filters({ datatypes: [bold] })).map((app) => app._id)).toEqual(['1', '3']);
        expect(filterMyApps(sampleApps, filters({ datatypes: [mask] })).map((app) => app._id)).toEqual(['2', '3']);
    });

    it('filters by github repository', () => {
        expect(filterMyApps(sampleApps, filters({ githubs: ['brainlife/beta'] })).map((app) => app._id)).toEqual(['3']);
    });

    it('combines search, type, tags, datatypes, and github', () => {
        expect(
            filterMyApps(
                sampleApps,
                filters({
                    search: 'app',
                    types: ['Tractography'],
                    tags: ['Tractography'],
                    datatypes: [t1, bold],
                    githubs: ['brainlife/tractography'],
                })
            ).map((app) => app._id)
        ).toEqual(['1']);
    });

    it('returns an empty list when nothing matches', () => {
        expect(filterMyApps(sampleApps, filters({ search: 'nonexistent' }))).toEqual([]);
    });

    it('hides deprecated apps unless showDeprecated is set', () => {
        const apps = [
            ...sampleApps,
            buildApp({ _id: 'deprecated', name: 'Old App', deprecated_by: 'replacement-app' }),
        ];

        expect(filterMyApps(apps, filters()).map((app) => app._id)).toEqual(['1', '2', '3']);
        expect(filterMyApps(apps, filters({ showDeprecated: true })).map((app) => app._id)).toEqual([
            '1',
            '2',
            '3',
            'deprecated',
        ]);
    });
});

describe('buildAppFilterOptions', () => {
    it('collects types, github repos, and datatypes resolved from the catalog', () => {
        const options = buildAppFilterOptions(sampleApps, [t1, bold, mask]);

        expect(options.types).toEqual(['MRI', 'Other', 'Tractography']);
        expect(options.tags).toEqual(['MRI', 'QC', 'Tractography']);
        expect(options.githubs).toEqual(['brainlife/alpha', 'brainlife/beta', 'brainlife/tractography']);
        expect(options.datatypes.map((datatype) => datatype._id)).toEqual([
            'datatype-bold',
            'datatype-mask',
            'datatype-t1',
        ]);
    });
});

describe('groupAppsByType', () => {
    it('groups apps under their type, sorted by type name', () => {
        const groups = groupAppsByType(sampleApps);

        expect(groups.map((group) => group.type)).toEqual(['MRI', 'Other', 'Tractography']);
        expect(groups.find((group) => group.type === 'Other')?.apps.map((app) => app._id)).toEqual(['3']);
    });
});

describe('useAppsFilter', () => {
    it('returns every app grouped by type when no filters are set', () => {
        const { result } = renderHook(() => useAppsFilter(sampleApps, [t1, bold, mask]));

        expect(result.current.filteredApps.map((app) => app._id)).toEqual(['1', '2', '3']);
        expect(result.current.appsByType.map((group) => group.type)).toEqual(['MRI', 'Other', 'Tractography']);
        expect(result.current.filtersActive).toBe(false);
    });

    it('filters apps and clears back to the full list', () => {
        const { result } = renderHook(() => useAppsFilter(sampleApps));

        act(() => {
            result.current.setFilters(filters({ types: ['MRI'], search: 'alpha' }));
        });

        expect(result.current.filteredApps.map((app) => app._id)).toEqual(['2']);
        expect(result.current.filtersActive).toBe(true);

        act(() => {
            result.current.clearFilters();
        });

        expect(result.current.filteredApps.map((app) => app._id)).toEqual(['1', '2', '3']);
        expect(result.current.filters).toEqual(EMPTY_MY_APPS_FILTERS);
    });
});
