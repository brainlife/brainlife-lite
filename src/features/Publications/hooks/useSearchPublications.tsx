import { appQueries } from '@/domains/app/appQueries';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { projectQueries } from '@/domains/project/projectQueries';
import { PublicationsQuery } from '@/domains/publication/publicationQueries';
import { userQueries } from '@/domains/user/userQueries';
import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { QueryKey, useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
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
} from './useSearchPublications.helpers';

export type PublicationSortBy = 'date' | 'alphabetical';

export interface IPublicationFilters {
    titleSearch: string;
    authors: IBrainlifeLiteProfile[];
    datatypes: IDataType[];
    apps: IApp[];
    tags: string[];
    sortBy: PublicationSortBy;
}

export const EMPTY_PUBLICATION_FILTERS: IPublicationFilters = {
    titleSearch: '',
    authors: [],
    datatypes: [],
    apps: [],
    tags: [],
    sortBy: 'date',
};

function useSearchPublications<TQueryKey extends QueryKey>(publicationsQuery: PublicationsQuery<TQueryKey>) {
    const { data, isLoading, isError } = useQuery(publicationsQuery);
    const { data: datatypesMap, isLoading: isLoadingDatatypes } = useQuery(datatypeQueries.datatypeMap());
    const [filters, setFilters] = useState<IPublicationFilters>(EMPTY_PUBLICATION_FILTERS);

    const publications = useMemo(() => (data?.pubs ?? []).filter((publication) => !publication.removed), [data?.pubs]);
    const authorIds = useMemo(() => extractPublicationAuthorIds(publications), [publications]);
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
        () => buildPublicationAuthorFilterOptions(authorIds, authorProfilesData?.profiles ?? []),
        [authorIds, authorProfilesData?.profiles]
    );
    const datatypeIds = useMemo(() => extractPublicationDatatypeIds(publications), [publications]);
    const datatypeFilterOptions = useMemo(
        () => buildPublicationDatatypeFilterOptions(datatypeIds, datatypesMap),
        [datatypeIds, datatypesMap]
    );
    const appIds = useMemo(() => extractPublicationAppIds(publications), [publications]);
    const { data: appsData, isLoading: isLoadingApps } = useQuery(appQueries.byIds.ids(appIds, false));
    const appFilterOptions = useMemo(
        () => buildPublicationAppFilterOptions(appIds, appsData?.apps ?? []),
        [appIds, appsData?.apps]
    );
    const appsMap = useMemo(
        () => new Map((appsData?.apps ?? []).filter((app) => app._id).map((app) => [app._id!, app])),
        [appsData?.apps]
    );

    const projectIds = useMemo(() => extractPublicationProjectIds(publications), [publications]);
    const { data: projects = [], isLoading: isLoadingProjects } = useQuery(projectQueries.byIds.ids(projectIds));
    const projectsMap = useMemo(
        () => new Map(projects.filter((project) => project._id).map((project) => [project._id!, project])),
        [projects]
    );
    const filterOptions = useMemo(
        () => buildPublicationFilterOptions(publications, authorFilterOptions, datatypeFilterOptions, appFilterOptions),
        [publications, authorFilterOptions, datatypeFilterOptions, appFilterOptions]
    );
    const filteredPublications = useMemo(() => filterPublications(publications, filters), [publications, filters]);
    const totalCount = publications.length;

    return {
        filters,
        setFilters,
        clearFilters: () => setFilters(EMPTY_PUBLICATION_FILTERS),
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
