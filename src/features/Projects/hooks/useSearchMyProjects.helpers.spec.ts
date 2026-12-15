import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { getUserLabel } from '@/domains/user/UsersSelector.helpers';
import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { IProject } from '@/domains/project/Project.model';
import { IResource } from '@/domains/resource/Resource.model';
import { describe, expect, it } from 'vitest';
import { EMPTY_MY_PROJECTS_FILTERS, IMyProjectsFilters } from './useSearchMyProjects';
import {
    buildProjectAppFilterOptions,
    buildProjectDatatypeFilterOptions,
    buildProjectUserFilterOptions,
    extractProjectAppIds,
    extractProjectDatatypeIds,
    extractProjectUserIds,
    filterMyProjects,
    getProjectAppIds,
    getProjectDatatypeIds,
    getProjectUserIds,
    projectCanUseResource,
} from './useSearchMyProjects.helpers';

const t1Datatype: IDataType = { _id: 'datatype-t1', name: 'T1' };
const fmriDatatype: IDataType = { _id: 'datatype-fmri', name: 'fMRI' };

const datatypesMap: IDatatypesMap = new Map([
    ['datatype-t1', { datatype: t1Datatype, datatypeTags: [] }],
    ['datatype-fmri', { datatype: fmriDatatype, datatypeTags: ['bold'] }],
    ['datatype-unnamed', { datatype: { _id: 'datatype-unnamed' }, datatypeTags: [] }],
    ['datatype-missing-id', { datatype: { name: 'No id' }, datatypeTags: [] }],
]);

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

function buildResource(overrides: Partial<IResource> & Pick<IResource, '_id' | 'name'>): IResource {
    return {
        avatar: '',
        active: true,
        ...overrides,
    };
}

function appStat(app: IApp | string | undefined): IProject['stats']['apps'][number] {
    return { app } as IProject['stats']['apps'][number];
}

function buildProject(overrides: Partial<IProject> = {}): IProject {
    return {
        _id: 'project-1',
        user_id: '101',
        admins: [],
        members: [],
        guests: [],
        access: 'private',
        name: 'Alpha Project',
        desc: 'Structural imaging',
        create_date: '2024-01-01T00:00:00.000Z',
        update_date: '2024-06-01T00:00:00.000Z',
        group_id: 42,
        listed: false,
        stats: {
            datasets: { datatypes: [] },
            apps: [],
        },
        ...overrides,
    };
}

function withFilters(overrides: Partial<IMyProjectsFilters>): IMyProjectsFilters {
    return { ...EMPTY_MY_PROJECTS_FILTERS, ...overrides };
}

describe('getProjectAppIds', () => {
    it('returns an empty list when the project has no app stats', () => {
        expect(getProjectAppIds({})).toEqual([]);
        expect(getProjectAppIds({ stats: {} })).toEqual([]);
        expect(getProjectAppIds({ stats: { apps: [] } })).toEqual([]);
    });

    it('collects unique ids from string and object app references', () => {
        const project = {
            stats: {
                apps: [
                    { app: 'app-1' },
                    { app: buildApp({ _id: 'app-2', name: 'Inline' }) },
                    { app: 'app-1' },
                    { app: '' },
                    {},
                    { app: buildApp({ _id: '' }) },
                ],
            },
        };

        expect(getProjectAppIds(project).sort()).toEqual(['app-1', 'app-2']);
    });
});

describe('getProjectDatatypeIds', () => {
    it('returns an empty list when the project has no dataset stats', () => {
        expect(getProjectDatatypeIds({})).toEqual([]);
        expect(getProjectDatatypeIds({ stats: { datasets: {} } })).toEqual([]);
    });

    it('unions datatype ids from the id list and datatype details', () => {
        const project = {
            stats: {
                datasets: {
                    datatypes: ['datatype-t1', '', 'datatype-t1'],
                    datatypes_detail: [
                        { type: 'datatype-fmri' },
                        { type: { _id: 'datatype-dwi' } },
                        { type: 'datatype-t1' },
                        { type: '' },
                        { type: { _id: '' } },
                        {},
                    ],
                },
            },
        };

        expect(getProjectDatatypeIds(project).sort()).toEqual(['datatype-dwi', 'datatype-fmri', 'datatype-t1']);
    });
});

describe('getProjectUserIds', () => {
    it('collects the owner and every role, skipping blanks and duplicates', () => {
        expect(
            getProjectUserIds({
                user_id: '101',
                admins: ['102', '101', ''],
                members: ['103'],
                guests: ['104', '103'],
            }).sort()
        ).toEqual(['101', '102', '103', '104']);
    });

    it('treats missing role lists and a blank owner as empty', () => {
        const ownerOnly = { user_id: '101' } as Pick<IProject, 'user_id' | 'admins' | 'members' | 'guests'>;
        const blankOwner = {
            user_id: '',
            admins: undefined,
            members: undefined,
            guests: undefined,
        } as unknown as Pick<IProject, 'user_id' | 'admins' | 'members' | 'guests'>;

        expect(getProjectUserIds(ownerOnly)).toEqual(['101']);
        expect(getProjectUserIds(blankOwner)).toEqual([]);
    });
});

describe('extractProjectAppIds', () => {
    it('collects unique app ids across projects', () => {
        const projects = [
            { stats: { apps: [{ app: 'app-1' }, { app: 'app-2' }] } },
            { stats: { apps: [{ app: 'app-2' }, { app: buildApp({ _id: 'app-3' }) }] } },
            {},
        ];

        expect(extractProjectAppIds(projects).sort()).toEqual(['app-1', 'app-2', 'app-3']);
        expect(extractProjectAppIds([])).toEqual([]);
    });
});

describe('extractProjectDatatypeIds', () => {
    it('collects unique datatype ids across projects', () => {
        const projects = [
            { stats: { datasets: { datatypes: ['datatype-t1'] } } },
            {
                stats: {
                    datasets: {
                        datatypes: ['datatype-t1'],
                        datatypes_detail: [{ type: { _id: 'datatype-fmri' } }],
                    },
                },
            },
        ];

        expect(extractProjectDatatypeIds(projects).sort()).toEqual(['datatype-fmri', 'datatype-t1']);
        expect(extractProjectDatatypeIds([])).toEqual([]);
    });
});

describe('extractProjectUserIds', () => {
    it('collects unique user ids across projects', () => {
        const projects = [
            { user_id: '101', admins: ['102'], members: [], guests: [] },
            { user_id: '102', admins: [], members: ['103'], guests: ['101'] },
        ];

        expect(extractProjectUserIds(projects).sort()).toEqual(['101', '102', '103']);
        expect(extractProjectUserIds([])).toEqual([]);
    });
});

describe('buildProjectUserFilterOptions', () => {
    it('sorts known profiles by label and stubs missing users', () => {
        const profiles: IBrainlifeLiteProfile[] = [
            { sub: 102, fullname: 'Zoe Zulu' },
            { sub: 101, fullname: 'Ada Author', email: 'ada@example.com' },
        ];

        const options = buildProjectUserFilterOptions(['not-a-number', '102', '101', '103'], profiles);

        expect(options.map((profile) => getUserLabel(profile))).toEqual([
            '103',
            'Ada Author <ada@example.com>',
            'Unknown user',
            'Zoe Zulu',
        ]);
        expect(options[0]).toEqual({ sub: 103 });
        expect(options[2]).toEqual({ sub: undefined });
    });

    it('stubs a zero id as an unknown user because numeric zero is treated as missing', () => {
        expect(buildProjectUserFilterOptions(['0'], [])).toEqual([{ sub: undefined }]);
    });
});

describe('buildProjectAppFilterOptions', () => {
    it('returns an empty list when no fetched apps match', () => {
        expect(buildProjectAppFilterOptions(['app-1'], [])).toEqual([]);
        expect(buildProjectAppFilterOptions([], [buildApp()])).toEqual([]);
    });

    it('keeps only known apps and sorts them by name, then id', () => {
        const apps = [
            buildApp({ _id: 'app-zeta', name: 'Zeta App' }),
            buildApp({ _id: 'app-alpha', name: 'alpha App' }),
            buildApp({ _id: 'app-id-only', name: '' }),
            buildApp({ _id: '', name: '' }),
        ];

        const options = buildProjectAppFilterOptions(['app-missing', 'app-zeta', 'app-id-only', 'app-alpha', ''], apps);

        expect(options.map((app) => app._id)).toEqual(['', 'app-alpha', 'app-id-only', 'app-zeta']);
    });
});

describe('buildProjectDatatypeFilterOptions', () => {
    it('returns an empty list when the datatype map is missing', () => {
        expect(buildProjectDatatypeFilterOptions(['datatype-t1'], undefined)).toEqual([]);
    });

    it('drops unknown and id-less datatypes and sorts the rest by name', () => {
        const options = buildProjectDatatypeFilterOptions(
            ['missing', 'datatype-fmri', 'datatype-missing-id', 'datatype-unnamed', 'datatype-t1'],
            datatypesMap
        );

        expect(options.map((datatype) => datatype._id)).toEqual(['datatype-unnamed', 'datatype-fmri', 'datatype-t1']);
    });
});

describe('projectCanUseResource', () => {
    const publicResource = buildResource({ _id: 'resource-public', name: 'Public', gids: [1, 99] });
    const groupResource = buildResource({ _id: 'resource-group', name: 'Group', gids: [42] });
    const otherGroupResource = buildResource({ _id: 'resource-other', name: 'Other', gids: [7] });
    const privateResource = buildResource({ _id: 'resource-private', name: 'Private' });

    it('allows a public resource unless the project opts out', () => {
        expect(projectCanUseResource(buildProject(), publicResource)).toBe(true);
        expect(projectCanUseResource(buildProject({ noPublicResource: false }), publicResource)).toBe(true);
        expect(projectCanUseResource(buildProject({ noPublicResource: true }), publicResource)).toBe(false);
    });

    it('allows a non-public resource only when its groups include the project group', () => {
        expect(projectCanUseResource(buildProject({ group_id: 42 }), groupResource)).toBe(true);
        expect(projectCanUseResource(buildProject({ group_id: 42 }), otherGroupResource)).toBe(false);
        expect(projectCanUseResource(buildProject({ group_id: 42 }), privateResource)).toBe(false);
    });
});

describe('filterMyProjects', () => {
    const projects = [
        buildProject({
            _id: 'project-alpha',
            name: 'Alpha Project',
            desc: 'Structural imaging',
            user_id: '101',
            admins: ['102'],
            access: 'public',
            listed: true,
            create_date: '2024-03-01T00:00:00.000Z',
            update_date: '2024-06-01T00:00:00.000Z',
            group_id: 42,
            stats: {
                apps: [appStat('app-1')],
                datasets: { datatypes: ['datatype-t1'] },
            },
        }),
        buildProject({
            _id: 'project-beta',
            name: 'beta Analysis',
            desc: 'Functional connectivity',
            user_id: '201',
            members: ['202'],
            guests: ['203'],
            access: 'private',
            listed: true,
            noPublicResource: true,
            create_date: '2024-01-01T00:00:00.000Z',
            update_date: '2024-08-01T00:00:00.000Z',
            group_id: 7,
            stats: {
                apps: [appStat(buildApp({ _id: 'app-2' }))],
                datasets: {
                    datatypes: [],
                    datatypes_detail: [
                        {
                            _id: 'detail-fmri',
                            type: { _id: 'datatype-fmri', name: 'fMRI', desc: '' },
                            count: 1,
                            size: 1,
                            subject_count: 1,
                        },
                    ],
                },
            },
        }),
        buildProject({
            _id: 'project-gamma',
            name: 'Gamma',
            desc: '',
            user_id: '301',
            access: 'private',
            listed: false,
            create_date: '2024-12-01T00:00:00.000Z',
            update_date: '',
            group_id: 42,
            stats: {
                apps: [],
                datasets: { datatypes: [] },
            },
        }),
    ];

    it('returns every project, newest update first, when filters are empty', () => {
        const filtered = filterMyProjects(projects, EMPTY_MY_PROJECTS_FILTERS);

        expect(filtered.map((project) => project._id)).toEqual(['project-gamma', 'project-beta', 'project-alpha']);
    });

    it('matches a trimmed, case-insensitive query against name or description', () => {
        expect(filterMyProjects(projects, withFilters({ search: '  ALPHA  ' })).map((project) => project._id)).toEqual([
            'project-alpha',
        ]);
        expect(
            filterMyProjects(projects, withFilters({ search: 'connectivity' })).map((project) => project._id)
        ).toEqual(['project-beta']);
        expect(filterMyProjects(projects, withFilters({ search: '   ' })).map((project) => project._id)).toEqual([
            'project-gamma',
            'project-beta',
            'project-alpha',
        ]);
        expect(filterMyProjects(projects, withFilters({ search: 'missing' }))).toEqual([]);
    });

    it('keeps projects that use any selected app', () => {
        expect(
            filterMyProjects(projects, withFilters({ apps: [buildApp({ _id: 'app-2' })] })).map(
                (project) => project._id
            )
        ).toEqual(['project-beta']);
        expect(
            filterMyProjects(
                projects,
                withFilters({ apps: [buildApp({ _id: 'app-1' }), buildApp({ _id: 'app-2' })] })
            ).map((project) => project._id)
        ).toEqual(['project-beta', 'project-alpha']);
        expect(filterMyProjects(projects, withFilters({ apps: [buildApp({ _id: '' })] }))).toEqual([]);
    });

    it('keeps projects that contain any selected datatype', () => {
        expect(
            filterMyProjects(projects, withFilters({ datatypes: [fmriDatatype] })).map((project) => project._id)
        ).toEqual(['project-beta']);
        expect(filterMyProjects(projects, withFilters({ datatypes: [{ name: 'No id' }] }))).toEqual([]);
    });

    it('keeps projects that include any selected user as owner or collaborator', () => {
        expect(
            filterMyProjects(projects, withFilters({ users: [{ sub: 102 }, { sub: 203 }] })).map(
                (project) => project._id
            )
        ).toEqual(['project-beta', 'project-alpha']);
        expect(filterMyProjects(projects, withFilters({ users: [{}] }))).toEqual([]);
    });

    it('keeps projects that can use any selected resource', () => {
        const publicResource = buildResource({ _id: 'resource-public', name: 'Public', gids: [1] });
        const betaGroupResource = buildResource({ _id: 'resource-beta', name: 'Beta group', gids: [7] });

        expect(
            filterMyProjects(projects, withFilters({ resources: [publicResource] })).map((project) => project._id)
        ).toEqual(['project-gamma', 'project-alpha']);
        expect(
            filterMyProjects(projects, withFilters({ resources: [publicResource, betaGroupResource] })).map(
                (project) => project._id
            )
        ).toEqual(['project-gamma', 'project-beta', 'project-alpha']);
        expect(
            filterMyProjects(projects, withFilters({ resources: [buildResource({ _id: 'none', name: 'None' })] }))
        ).toEqual([]);
    });

    it('filters by public, listed private, and unlisted private access', () => {
        expect(filterMyProjects(projects, withFilters({ access: 'public' })).map((project) => project._id)).toEqual([
            'project-alpha',
        ]);
        expect(
            filterMyProjects(projects, withFilters({ access: 'private_listed' })).map((project) => project._id)
        ).toEqual(['project-beta']);
        expect(filterMyProjects(projects, withFilters({ access: 'private' })).map((project) => project._id)).toEqual([
            'project-gamma',
        ]);
    });

    it('applies every active filter together', () => {
        const filtered = filterMyProjects(
            projects,
            withFilters({
                search: 'alpha',
                apps: [buildApp({ _id: 'app-1' })],
                datatypes: [t1Datatype],
                users: [{ sub: 101 }],
                resources: [buildResource({ _id: 'resource-public', name: 'Public', gids: [1] })],
                access: 'public',
            })
        );

        expect(filtered.map((project) => project._id)).toEqual(['project-alpha']);
    });

    it('sorts by name, update date, and create date in either direction', () => {
        expect(
            filterMyProjects(projects, withFilters({ sortBy: 'name', sortDirection: 'asc' })).map(
                (project) => project.name
            )
        ).toEqual(['Alpha Project', 'beta Analysis', 'Gamma']);
        expect(
            filterMyProjects(projects, withFilters({ sortBy: 'name', sortDirection: 'desc' })).map(
                (project) => project.name
            )
        ).toEqual(['Gamma', 'beta Analysis', 'Alpha Project']);

        expect(
            filterMyProjects(projects, withFilters({ sortBy: 'update_date', sortDirection: 'asc' })).map(
                (project) => project._id
            )
        ).toEqual(['project-alpha', 'project-beta', 'project-gamma']);

        expect(
            filterMyProjects(projects, withFilters({ sortBy: 'create_date', sortDirection: 'asc' })).map(
                (project) => project._id
            )
        ).toEqual(['project-beta', 'project-alpha', 'project-gamma']);
        expect(
            filterMyProjects(projects, withFilters({ sortBy: 'create_date', sortDirection: 'desc' })).map(
                (project) => project._id
            )
        ).toEqual(['project-gamma', 'project-alpha', 'project-beta']);
    });

    it('falls back to create date, then epoch, when update or create dates are missing', () => {
        const undated = [
            buildProject({
                _id: 'has-update',
                name: 'Has update',
                create_date: '2020-01-01T00:00:00.000Z',
                update_date: '2021-01-01T00:00:00.000Z',
            }),
            buildProject({
                _id: 'create-only',
                name: 'Create only',
                create_date: '2022-01-01T00:00:00.000Z',
                update_date: undefined,
            }),
            buildProject({
                _id: 'no-dates',
                name: '',
                create_date: '',
                update_date: undefined,
            }),
        ];

        expect(
            filterMyProjects(undated, withFilters({ sortBy: 'update_date', sortDirection: 'asc' })).map(
                (project) => project._id
            )
        ).toEqual(['no-dates', 'has-update', 'create-only']);
        expect(
            filterMyProjects(undated, withFilters({ sortBy: 'create_date', sortDirection: 'asc' })).map(
                (project) => project._id
            )
        ).toEqual(['no-dates', 'has-update', 'create-only']);
        expect(
            filterMyProjects(undated, withFilters({ sortBy: 'name', sortDirection: 'asc' })).map(
                (project) => project._id
            )
        ).toEqual(['no-dates', 'create-only', 'has-update']);
    });

    it('sorts by dataset size, subject count, and data object count', () => {
        const sized = [
            buildProject({
                _id: 'small',
                name: 'Small',
                stats: { datasets: { size: 10, subject_count: 5, count: 2, datatypes: [] }, apps: [] },
            }),
            buildProject({
                _id: 'large',
                name: 'Large',
                stats: { datasets: { size: 100, subject_count: 1, count: 8, datatypes: [] }, apps: [] },
            }),
            buildProject({
                _id: 'mid',
                name: 'Mid',
                stats: { datasets: { size: 50, subject_count: 9, count: 4, datatypes: [] }, apps: [] },
            }),
        ];

        expect(
            filterMyProjects(sized, withFilters({ sortBy: 'size', sortDirection: 'desc' })).map(
                (project) => project._id
            )
        ).toEqual(['large', 'mid', 'small']);
        expect(
            filterMyProjects(sized, withFilters({ sortBy: 'size', sortDirection: 'asc' })).map((project) => project._id)
        ).toEqual(['small', 'mid', 'large']);
        expect(
            filterMyProjects(sized, withFilters({ sortBy: 'subjects', sortDirection: 'desc' })).map(
                (project) => project._id
            )
        ).toEqual(['mid', 'small', 'large']);
        expect(
            filterMyProjects(sized, withFilters({ sortBy: 'data_objects', sortDirection: 'asc' })).map(
                (project) => project._id
            )
        ).toEqual(['small', 'mid', 'large']);
    });
});
