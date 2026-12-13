import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { getAppLabel } from '@/domains/app/AppSelector';
import { getUserLabel } from '@/domains/user/UsersSelector';
import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { IPublication } from '@/domains/publication/Publication.model';
import {
    buildPublicationAppFilterOptions,
    buildPublicationAuthorFilterOptions,
    buildPublicationDatatypeFilterOptions,
    buildPublicationFilterOptions,
    extractPublicationAppIds,
    extractPublicationAuthorIds,
    extractPublicationDatatypeIds,
    extractPublicationProjectIds,
    filterPublications,
    getPublicationAppIds,
} from './useSearchPublications.helpers';
import { EMPTY_PUBLICATION_FILTERS } from './useSearchPublications';

const t1Datatype: IDataType = { _id: 'datatype-t1', name: 'T1' };
const fmriDatatype: IDataType = { _id: 'datatype-fmri', name: 'fMRI' };

const datatypesMap: IDatatypesMap = new Map([
    ['datatype-t1', { datatype: t1Datatype, datatypeTags: [] }],
    ['datatype-fmri', { datatype: fmriDatatype, datatypeTags: ['bold'] }],
]);

function buildPublication(overrides: Partial<IPublication> = {}): IPublication {
    return {
        _id: 'pub-1',
        name: 'Alpha Study',
        desc: 'Structural imaging study',
        authors: ['101', '102'],
        project: 'project-1',
        tags: ['neuro', 'fmri'],
        create_date: '2024-06-01',
        releases: [
            {
                apps: [{ app: 'app-1' }, { app: 'app-2' }],
                sets: [{ datatype: { _id: 'datatype-t1', name: 'T1' } }],
            },
        ],
        ...overrides,
    };
}

function buildAuthorProfile(overrides: Partial<IBrainlifeLiteProfile> = {}): IBrainlifeLiteProfile {
    return {
        sub: 101,
        fullname: 'Ada Author',
        email: 'ada@example.com',
        ...overrides,
    };
}

function buildApp(overrides: Partial<IApp> = {}): IApp {
    return {
        _id: 'app-1',
        name: 'Preprocess App',
        desc: '',
        inputs: [],
        outputs: [],
        ...overrides,
    };
}

describe('getUserLabel', () => {
    it('formats fullname and email when both are present', () => {
        expect(getUserLabel(buildAuthorProfile())).toBe('Ada Author <ada@example.com>');
    });

    it('falls back through username, email, sub, then unknown', () => {
        expect(getUserLabel({ sub: 42, username: 'ada' })).toBe('ada');
        expect(getUserLabel({ sub: 42, email: 'ada@example.com' })).toBe('ada@example.com');
        expect(getUserLabel({ sub: 42 })).toBe('42');
        expect(getUserLabel({})).toBe('Unknown user');
    });
});

describe('getAppLabel', () => {
    it('prefers app name, then id, then unknown', () => {
        expect(getAppLabel(buildApp())).toBe('Preprocess App');
        expect(getAppLabel({ _id: 'app-2', name: '', desc: '', inputs: [], outputs: [] })).toBe('app-2');
        expect(getAppLabel(buildApp({ _id: '', name: '' }))).toBe('Unknown app');
    });
});

describe('extractPublicationProjectIds', () => {
    it('collects unique project ids from publications', () => {
        const publications = [
            buildPublication({ project: 'project-1' }),
            buildPublication({ _id: 'pub-2', project: 'project-2' }),
            buildPublication({ _id: 'pub-3', project: 'project-1' }),
        ];

        expect(extractPublicationProjectIds(publications).sort()).toEqual(['project-1', 'project-2']);
    });
});

describe('extractPublicationAuthorIds', () => {
    it('collects unique author ids across publications', () => {
        const publications = [
            buildPublication({ authors: ['101', '102'] }),
            buildPublication({ _id: 'pub-2', authors: ['102', '103'] }),
        ];

        expect(extractPublicationAuthorIds(publications).sort()).toEqual(['101', '102', '103']);
    });
});

describe('buildPublicationAuthorFilterOptions', () => {
    it('sorts authors by label and stubs missing profiles', () => {
        const profiles: IBrainlifeLiteProfile[] = [
            { sub: 102, fullname: 'Zoe Zulu' },
            { sub: 101, fullname: 'Ada Author', email: 'ada@example.com' },
        ];

        const options = buildPublicationAuthorFilterOptions(['103', '101', '102'], profiles);

        expect(options.map((author) => getUserLabel(author))).toEqual([
            '103',
            'Ada Author <ada@example.com>',
            'Zoe Zulu',
        ]);
    });
});

describe('extractPublicationAppIds', () => {
    it('collects unique app ids from release apps', () => {
        const publications = [
            buildPublication({
                releases: [{ apps: [{ app: 'app-1' }, { app: 'app-2' }] }],
            }),
            buildPublication({
                _id: 'pub-2',
                releases: [{ apps: [{ app: 'app-2' }, { app: 'app-3' }] }],
            }),
        ];

        expect(extractPublicationAppIds(publications).sort()).toEqual(['app-1', 'app-2', 'app-3']);
    });
});

describe('buildPublicationAppFilterOptions', () => {
    it('excludes app ids that were not returned by the apps request', () => {
        const fetchedApps = [buildApp({ _id: 'app-1', name: 'Alpha App' })];
        const appIdsFromPublications = ['app-1', 'app-unfetched', 'app-also-missing'];

        const options = buildPublicationAppFilterOptions(appIdsFromPublications, fetchedApps);

        expect(options.map((app) => app._id)).toEqual(['app-1']);
        expect(options).not.toContainEqual(expect.objectContaining({ _id: 'app-unfetched' }));
        expect(options).not.toContainEqual(expect.objectContaining({ _id: 'app-also-missing' }));
    });

    it('returns an empty list when no fetched apps match publication app ids', () => {
        const options = buildPublicationAppFilterOptions(['app-1', 'app-2'], []);

        expect(options).toEqual([]);
    });

    it('returns only known apps sorted by label', () => {
        const apps = [buildApp({ _id: 'app-2', name: 'Zeta App' }), buildApp({ _id: 'app-1', name: 'Alpha App' })];

        const options = buildPublicationAppFilterOptions(['app-2', 'app-missing', 'app-1'], apps);

        expect(options.map((app) => app._id)).toEqual(['app-1', 'app-2']);
    });
});

describe('extractPublicationDatatypeIds', () => {
    it('collects unique datatype ids from release sets', () => {
        const publications = [
            buildPublication({
                releases: [{ sets: [{ datatype: { _id: 'datatype-t1' } }] }],
            }),
            buildPublication({
                _id: 'pub-2',
                releases: [
                    {
                        sets: [{ datatype: { _id: 'datatype-t1' } }, { datatype: { _id: 'datatype-fmri' } }],
                    },
                ],
            }),
        ];

        expect(extractPublicationDatatypeIds(publications).sort()).toEqual(['datatype-fmri', 'datatype-t1']);
    });
});

describe('buildPublicationDatatypeFilterOptions', () => {
    it('returns an empty list when the datatype map is undefined', () => {
        expect(buildPublicationDatatypeFilterOptions(['datatype-t1'], undefined)).toEqual([]);
    });

    it('returns sorted datatype options from the map', () => {
        const options = buildPublicationDatatypeFilterOptions(['datatype-fmri', 'datatype-t1'], datatypesMap);

        expect(options.map((option) => option._id)).toEqual(['datatype-fmri', 'datatype-t1']);
    });
});

describe('getPublicationAppIds', () => {
    it('returns app ids for a single publication', () => {
        const publication = buildPublication({
            releases: [{ apps: [{ app: 'app-1' }, { app: buildApp({ _id: 'app-2', name: 'Inline' }) }] }],
        });

        expect(getPublicationAppIds(publication).sort()).toEqual(['app-1', 'app-2']);
    });
});

describe('buildPublicationFilterOptions', () => {
    it('aggregates authors, datatypes, apps, and sorted tags', () => {
        const publications = [
            buildPublication({ tags: ['beta', 'alpha'] }),
            buildPublication({ _id: 'pub-2', tags: ['gamma', 'alpha'] }),
        ];
        const authors = [buildAuthorProfile()];
        const datatypes = datatypesMap.get('datatype-t1') ? [datatypesMap.get('datatype-t1')!.datatype] : [];
        const apps = [buildApp()];

        expect(buildPublicationFilterOptions(publications, authors, datatypes, apps)).toEqual({
            authors,
            datatypes,
            apps,
            tags: ['alpha', 'beta', 'gamma'],
        });
    });
});

describe('filterPublications', () => {
    const publications = [
        buildPublication({
            _id: 'pub-1',
            name: 'Alpha Study',
            desc: 'Structural imaging',
            create_date: '2024-06-01',
            authors: ['101'],
            tags: ['neuro'],
            releases: [
                {
                    apps: [{ app: 'app-1' }],
                    sets: [{ datatype: { _id: 'datatype-t1' } }],
                },
            ],
        }),
        buildPublication({
            _id: 'pub-2',
            name: 'Beta Analysis',
            desc: 'Functional connectivity',
            create_date: '2024-01-01',
            authors: ['102'],
            tags: ['fmri'],
            releases: [
                {
                    apps: [{ app: 'app-2' }],
                    sets: [{ datatype: { _id: 'datatype-fmri' } }],
                },
            ],
        }),
        buildPublication({
            _id: 'pub-removed',
            name: 'Removed Study',
            removed: true,
            create_date: '2025-01-01',
        }),
    ];

    it('excludes removed publications', () => {
        const filtered = filterPublications(publications, EMPTY_PUBLICATION_FILTERS);

        expect(filtered.map((publication) => publication._id)).toEqual(['pub-1', 'pub-2']);
    });

    it('filters by title search across name and description', () => {
        const filtered = filterPublications(publications, {
            ...EMPTY_PUBLICATION_FILTERS,
            titleSearch: 'connectivity',
        });

        expect(filtered.map((publication) => publication._id)).toEqual(['pub-2']);
    });

    it('filters by selected authors', () => {
        const filtered = filterPublications(publications, {
            ...EMPTY_PUBLICATION_FILTERS,
            authors: [{ sub: 101 }],
        });

        expect(filtered.map((publication) => publication._id)).toEqual(['pub-1']);
    });

    it('filters by selected datatypes', () => {
        const filtered = filterPublications(publications, {
            ...EMPTY_PUBLICATION_FILTERS,
            datatypes: [fmriDatatype],
        });

        expect(filtered.map((publication) => publication._id)).toEqual(['pub-2']);
    });

    it('filters by selected apps', () => {
        const filtered = filterPublications(publications, {
            ...EMPTY_PUBLICATION_FILTERS,
            apps: [buildApp({ _id: 'app-1' })],
        });

        expect(filtered.map((publication) => publication._id)).toEqual(['pub-1']);
    });

    it('filters by selected tags', () => {
        const filtered = filterPublications(publications, {
            ...EMPTY_PUBLICATION_FILTERS,
            tags: ['fmri'],
        });

        expect(filtered.map((publication) => publication._id)).toEqual(['pub-2']);
    });

    it('sorts by create date descending by default', () => {
        const filtered = filterPublications(publications, EMPTY_PUBLICATION_FILTERS);

        expect(filtered.map((publication) => publication._id)).toEqual(['pub-1', 'pub-2']);
    });

    it('sorts alphabetically when requested', () => {
        const filtered = filterPublications(publications, {
            ...EMPTY_PUBLICATION_FILTERS,
            sortBy: 'alphabetical',
        });

        expect(filtered.map((publication) => publication.name)).toEqual(['Alpha Study', 'Beta Analysis']);
    });
});
