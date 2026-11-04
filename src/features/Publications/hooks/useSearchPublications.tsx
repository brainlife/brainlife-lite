import { appQueries } from '@/hooks/appQueries';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { publicationQueries } from '@/hooks/publicationQueries';
import { userQueries } from '@/hooks/userQueries';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
    buildResearchAppFilterOptions,
    buildResearchAuthorFilterOptions,
    buildResearchDatatypeFilterOptions,
    buildResearchFilterOptions,
    extractResearchAppIds,
    extractResearchAuthorIds,
    extractResearchDatatypeIds,
    extractResearchProjectIds,
    filterResearchPublications,
} from './useSearchPublications.helpers';

export type ResearchPublicationSortBy = 'date' | 'alphabetical';

export interface IResearchPublicationFilters {
    titleSearch: string;
    authors: IBrainlifeLiteProfile[];
    datatypes: IDataType[];
    apps: IApp[];
    tags: string[];
    sortBy: ResearchPublicationSortBy;
}

export const EMPTY_RESEARCH_PUBLICATION_FILTERS: IResearchPublicationFilters = {
    titleSearch: '',
    authors: [],
    datatypes: [],
    apps: [],
    tags: [],
    sortBy: 'date',
};

function useSearchPublications() {
    const { data, isLoading, isError } = useQuery(publicationQueries.list());
    const { data: datatypesMap, isLoading: isLoadingDatatypes } = useQuery(datatypeQueries.datatypeMap());
    const [filters, setFilters] = useState<IResearchPublicationFilters>(EMPTY_RESEARCH_PUBLICATION_FILTERS);

    const publications = useMemo(() => data?.pubs ?? [], [data?.pubs]);
    const authorIds = useMemo(() => extractResearchAuthorIds(publications), [publications]);
    const { data: authorProfilesData, isLoading: isLoadingAuthors } = useQuery(userQueries.byIds.ids(authorIds, false));
    const usersMap = useMemo(
        () =>
            new Map(
                (authorProfilesData?.profiles ?? [])
                    .filter((profile) => profile.sub != null)
                    .map((profile) => [profile.sub!.toString(), profile])
            ),
        [authorProfilesData?.profiles]
    );
    const authorFilterOptions = useMemo(
        () => buildResearchAuthorFilterOptions(authorIds, authorProfilesData?.profiles ?? []),
        [authorIds, authorProfilesData?.profiles]
    );
    const datatypeIds = useMemo(() => extractResearchDatatypeIds(publications), [publications]);
    const datatypeFilterOptions = useMemo(
        () => buildResearchDatatypeFilterOptions(datatypeIds, datatypesMap),
        [datatypeIds, datatypesMap]
    );
    const appIds = useMemo(() => extractResearchAppIds(publications), [publications]);
    const { data: appsData, isLoading: isLoadingApps } = useQuery(appQueries.byIds.ids(appIds, false));
    const appFilterOptions = useMemo(
        () => buildResearchAppFilterOptions(appIds, appsData?.apps ?? []),
        [appIds, appsData?.apps]
    );
    const appsMap = useMemo(
        () => new Map((appsData?.apps ?? []).filter((app) => app._id).map((app) => [app._id!, app])),
        [appsData?.apps]
    );

    const projectIds = useMemo(() => extractResearchProjectIds(publications), [publications]);
    const { data: projects = [], isLoading: isLoadingProjects } = useQuery(projectQueries.byIds.ids(projectIds));
    const projectsMap = useMemo(
        () => new Map(projects.filter((project) => project._id).map((project) => [project._id!, project])),
        [projects]
    );
    const filterOptions = useMemo(
        () => buildResearchFilterOptions(publications, authorFilterOptions, datatypeFilterOptions, appFilterOptions),
        [publications, authorFilterOptions, datatypeFilterOptions, appFilterOptions]
    );
    const filteredPublications = useMemo(
        () => filterResearchPublications(publications, filters),
        [publications, filters]
    );
    const totalCount = useMemo(() => publications.filter((publication) => !publication.removed).length, [publications]);

    return {
        filters,
        setFilters,
        clearFilters: () => setFilters(EMPTY_RESEARCH_PUBLICATION_FILTERS),
        filterOptions,
        filteredPublications,
        publications,
        totalCount,
        isLoading,
        isError,
        isLoadingAuthors,
        isLoadingDatatypes,
        isLoadingApps,
        authorIds,
        projectsMap,
        usersMap,
        appsMap,
        isLoadingProjects,
    };
}

export default useSearchPublications;
