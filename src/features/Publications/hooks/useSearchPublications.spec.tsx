import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { appQueries } from '@/domains/app/appQueries';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { projectQueries } from '@/domains/project/projectQueries';
import { PublicationsQuery, publicationQueries } from '@/domains/publication/publicationQueries';
import { IBrainlifeLiteProfile, userQueries } from '@/domains/user/userQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { IProject } from '@/domains/project/Project.model';
import { IPublication } from '@/domains/publication/Publication.model';
import { QueryClient, QueryClientProvider, QueryKey } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import useSearchPublications, { EMPTY_PUBLICATION_FILTERS } from './useSearchPublications';
import {
    extractPublicationAppIds,
    extractPublicationAuthorIds,
    extractPublicationProjectIds,
} from './useSearchPublications.helpers';

const axiosGetMock = vi.hoisted(() => vi.fn());

vi.mock('@/app/axios.config', () => ({
    default: {
        get: axiosGetMock,
        interceptors: {
            request: { use: vi.fn() },
            response: { use: vi.fn() },
        },
    },
}));

function buildAxiosGetResponse(url: string) {
    if (url.includes('pub')) {
        return { data: { count: 0, pubs: [] as IPublication[] } };
    }
    if (url.includes('profile')) {
        return { data: { count: 0, profiles: [] as IBrainlifeLiteProfile[] } };
    }
    if (url.includes('project')) {
        return { data: { count: 0, projects: [] as IProject[] } };
    }
    if (url.includes('datatype')) {
        return { data: { count: 0, datatypes: [] as IDataType[] } };
    }
    if (url.includes('app')) {
        return { data: { count: 0, apps: [] as IApp[] } };
    }

    return { data: {} };
}

beforeEach(() => {
    axiosGetMock.mockImplementation((url: string) => Promise.resolve(buildAxiosGetResponse(url)));
});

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

function buildPublicationFixture() {
    const publications = [
        buildPublication(),
        buildPublication({
            _id: 'pub-2',
            name: 'Beta Analysis',
            desc: 'Functional connectivity',
            authors: ['102'],
            project: 'project-2',
            tags: ['connectivity'],
            create_date: '2024-01-01',
            releases: [
                {
                    apps: [{ app: 'app-2' }],
                    sets: [{ datatype: { _id: 'datatype-fmri', name: 'fMRI' } }],
                },
            ],
        }),
        buildPublication({
            _id: 'pub-removed',
            name: 'Removed Study',
            removed: true,
            authors: ['101', '103'],
            tags: ['removed-only-tag'],
            create_date: '2025-01-01',
        }),
    ];

    const authorProfiles: IBrainlifeLiteProfile[] = [
        { sub: 101, fullname: 'Ada Author', email: 'ada@example.com' },
        { sub: 102, fullname: 'Bob Builder', username: 'bob' },
    ];

    const apps: IApp[] = [
        { _id: 'app-1', name: 'Alpha App', desc: '', inputs: [], outputs: [] },
        { _id: 'app-2', name: 'Beta App', desc: '', inputs: [], outputs: [] },
    ];

    const projects = [
        { _id: 'project-1', name: 'Project One' },
        { _id: 'project-2', name: 'Project Two' },
    ] as IProject[];

    return { publications, authorProfiles, apps, projects };
}

function seedPublicationQueries(queryClient: QueryClient, userId?: string) {
    const { publications, authorProfiles, apps, projects } = buildPublicationFixture();

    queryClient.setQueryData(publicationQueries.list().queryKey, {
        count: publications.length,
        pubs: publications,
    });
    if (userId) {
        const ownPublications = publications.filter((publication) => publication.authors?.includes(userId));
        queryClient.setQueryData(publicationQueries.byUserId(userId).queryKey, {
            count: ownPublications.length,
            pubs: ownPublications,
        });
    }
    queryClient.setQueryData(datatypeQueries.datatypeMap().queryKey, datatypesMap);

    const visiblePublications = publications.filter((publication) => !publication.removed);
    [publications, visiblePublications].forEach((publicationSet) => {
        const authorIds = extractPublicationAuthorIds(publicationSet);
        const appIds = extractPublicationAppIds(publicationSet);
        const projectIds = extractPublicationProjectIds(publicationSet);

        if (authorIds.length > 0) {
            queryClient.setQueryData(userQueries.byIds.ids(authorIds, false).queryKey, {
                count: authorProfiles.length,
                profiles: authorProfiles,
            });
        }

        if (appIds.length > 0) {
            queryClient.setQueryData(appQueries.byIds.ids(appIds, false).queryKey, {
                count: apps.length,
                apps,
            });
        }

        if (projectIds.length > 0) {
            queryClient.setQueryData(projectQueries.byIds.ids(projectIds).queryKey, projects);
        }
    });

    return { publications, authorProfiles, apps, projects };
}

function createPublicationHookWrapper(queryClient: QueryClient) {
    return function PublicationHookWrapper({ children }: PropsWithChildren) {
        return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    };
}

function renderHookWithQuery<TQueryKey extends QueryKey>(
    publicationsQuery: PublicationsQuery<TQueryKey>,
    userId?: string
) {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
                gcTime: Infinity,
                staleTime: Infinity,
            },
        },
    });
    const fixture = seedPublicationQueries(queryClient, userId);

    const hook = renderHook(() => useSearchPublications(publicationsQuery), {
        wrapper: createPublicationHookWrapper(queryClient),
    });

    return { hook, fixture, queryClient };
}

function renderPublicationHook() {
    return renderHookWithQuery(publicationQueries.list());
}

function renderUserPublicationHook(userId: string) {
    return renderHookWithQuery(publicationQueries.byUserId(userId), userId);
}

async function waitForReadyHook(hook: ReturnType<typeof renderPublicationHook>['hook']) {
    await waitFor(() => {
        expect(hook.result.current.filteredPublications).toHaveLength(2);
    });
}

function setPublicationFilters(
    hook: ReturnType<typeof renderPublicationHook>['hook'],
    filters: Partial<typeof EMPTY_PUBLICATION_FILTERS>
) {
    act(() => {
        hook.result.current.setFilters({
            ...EMPTY_PUBLICATION_FILTERS,
            ...filters,
        });
    });
}

describe('useSearchPublications', () => {
    it('starts with empty filters and exposes publication data from the cache', async () => {
        const { hook, fixture } = renderPublicationHook();

        await waitFor(() => {
            expect(hook.result.current.publications).toHaveLength(2);
        });

        expect(hook.result.current.filters).toEqual(EMPTY_PUBLICATION_FILTERS);
        expect(hook.result.current.publications).toEqual(
            fixture.publications.filter((publication) => !publication.removed)
        );
        expect(hook.result.current.totalCount).toBe(2);
        expect(hook.result.current.isLoading).toBe(false);
        expect(hook.result.current.isError).toBe(false);
    });

    it('builds filter options, lookup maps, and filtered publications', async () => {
        const { hook } = renderPublicationHook();

        await waitFor(() => {
            expect(hook.result.current.filterOptions.authors).toHaveLength(2);
        });

        expect(hook.result.current.filterOptions.tags).toEqual(['connectivity', 'fmri', 'neuro']);
        expect(hook.result.current.filterOptions.datatypes.map((datatype) => datatype._id).sort()).toEqual([
            'datatype-fmri',
            'datatype-t1',
        ]);
        expect(hook.result.current.filterOptions.apps.map((app) => app._id).sort()).toEqual(['app-1', 'app-2']);
        expect(hook.result.current.filteredPublications.map((publication) => publication._id)).toEqual([
            'pub-1',
            'pub-2',
        ]);
        expect(hook.result.current.usersMap.get('101')).toMatchObject({ fullname: 'Ada Author' });
        expect(hook.result.current.appsMap.get('app-2')?.name).toBe('Beta App');
        expect(hook.result.current.projectsMap.get('project-2')?.name).toBe('Project Two');
    });

    it('does not offer filter options from removed publications', async () => {
        const { hook } = renderPublicationHook();

        await waitFor(() => {
            expect(hook.result.current.filterOptions.authors.length).toBeGreaterThan(0);
        });

        expect(hook.result.current.filterOptions.tags).not.toContain('removed-only-tag');
        expect(hook.result.current.filterOptions.authors.map((author) => author.sub).sort()).toEqual([101, 102]);
        expect(hook.result.current.authorIds.slice().sort()).toEqual(['101', '102']);
    });

    describe('with a user-scoped publications query', () => {
        it('uses only the publications from the query it is given', async () => {
            const { hook } = renderUserPublicationHook('101');

            await waitFor(() => {
                expect(hook.result.current.filteredPublications.map((publication) => publication._id)).toEqual([
                    'pub-1',
                ]);
            });

            expect(hook.result.current.totalCount).toBe(1);
            expect(hook.result.current.filterOptions.tags).toEqual(['fmri', 'neuro']);
        });
    });

    describe('filtering', () => {
        it('filters by title search across name and description', async () => {
            const { hook } = renderPublicationHook();
            await waitForReadyHook(hook);

            setPublicationFilters(hook, { titleSearch: 'connectivity' });

            expect(hook.result.current.filteredPublications.map((publication) => publication._id)).toEqual(['pub-2']);
        });

        it('filters by selected authors', async () => {
            const { hook } = renderPublicationHook();
            await waitForReadyHook(hook);

            setPublicationFilters(hook, {
                authors: [{ sub: 101, fullname: 'Ada Author' }],
            });

            expect(hook.result.current.filteredPublications.map((publication) => publication._id)).toEqual(['pub-1']);
        });

        it('filters by selected datatypes', async () => {
            const { hook } = renderPublicationHook();
            await waitForReadyHook(hook);

            setPublicationFilters(hook, {
                datatypes: [fmriDatatype],
            });

            expect(hook.result.current.filteredPublications.map((publication) => publication._id)).toEqual(['pub-2']);
        });

        it('filters by selected apps', async () => {
            const { hook, fixture } = renderPublicationHook();
            await waitForReadyHook(hook);

            setPublicationFilters(hook, {
                apps: [fixture.apps[0]],
            });

            expect(hook.result.current.filteredPublications.map((publication) => publication._id)).toEqual(['pub-1']);
        });

        it('filters by selected tags', async () => {
            const { hook } = renderPublicationHook();
            await waitForReadyHook(hook);

            setPublicationFilters(hook, { tags: ['neuro'] });

            expect(hook.result.current.filteredPublications.map((publication) => publication._id)).toEqual(['pub-1']);
        });

        it('sorts by create date descending by default', async () => {
            const { hook } = renderPublicationHook();
            await waitForReadyHook(hook);

            expect(hook.result.current.filters.sortBy).toBe('date');
            expect(hook.result.current.filteredPublications.map((publication) => publication._id)).toEqual([
                'pub-1',
                'pub-2',
            ]);
        });

        it('sorts alphabetically when sortBy is alphabetical', async () => {
            const { hook } = renderPublicationHook();
            await waitForReadyHook(hook);

            setPublicationFilters(hook, { sortBy: 'alphabetical' });

            expect(hook.result.current.filteredPublications.map((publication) => publication.name)).toEqual([
                'Alpha Study',
                'Beta Analysis',
            ]);
        });
    });

    it('clears filters back to the default state', async () => {
        const { hook } = renderPublicationHook();
        await waitForReadyHook(hook);

        setPublicationFilters(hook, {
            titleSearch: 'connectivity',
            tags: ['neuro'],
            sortBy: 'alphabetical',
        });

        expect(hook.result.current.filters.titleSearch).toBe('connectivity');

        act(() => {
            hook.result.current.clearFilters();
        });

        expect(hook.result.current.filters).toEqual(EMPTY_PUBLICATION_FILTERS);
        expect(hook.result.current.filteredPublications.map((publication) => publication._id)).toEqual([
            'pub-1',
            'pub-2',
        ]);
    });

    it('reflects loading state from the publications query', async () => {
        axiosGetMock.mockImplementation((url: string) => {
            if (url.includes('pub')) {
                return new Promise(() => {});
            }
            return Promise.resolve(buildAxiosGetResponse(url));
        });

        const queryClient = new QueryClient({
            defaultOptions: {
                queries: {
                    retry: false,
                },
            },
        });

        const hook = renderHook(() => useSearchPublications(publicationQueries.list()), {
            wrapper: createPublicationHookWrapper(queryClient),
        });

        expect(hook.result.current.isLoading).toBe(true);
        expect(hook.result.current.publications).toEqual([]);

        act(() => {
            seedPublicationQueries(queryClient);
        });

        await waitFor(() => {
            expect(hook.result.current.isLoading).toBe(false);
        });

        expect(hook.result.current.publications).toHaveLength(2);
    });
});
