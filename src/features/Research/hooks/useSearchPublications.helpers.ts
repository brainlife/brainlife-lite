import { IDatatypesMap } from '@/features/Apps/AppSettings.types';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import { IPublication } from '@models/Publication.model';
import { getId } from '@/utils/common';
import type { IResearchPublicationFilters } from './useSearchPublications';

export function getResearchAuthorLabel(author: IBrainlifeLiteProfile): string {
    if (author.fullname && author.email) {
        return `${author.fullname} <${author.email}>`;
    }

    return author.fullname || author.username || author.email || author.sub?.toString() || 'Unknown author';
}

export function getResearchAppLabel(app: IApp): string {
    return app.name || app._id || 'Unknown app';
}

export function extractResearchProjectIds(publications: IPublication[]): string[] {
    const projectIds = new Set<string>();

    publications.forEach((publication) => {
        const projectId = getId(publication.project);
        if (projectId) projectIds.add(projectId);
    });

    return Array.from(projectIds);
}

export function extractResearchAuthorIds(publications: IPublication[]): string[] {
    const authorIds = new Set<string>();

    publications.forEach((publication) => {
        (publication.authors || []).forEach((authorId) => {
            if (authorId) authorIds.add(authorId);
        });
    });

    return Array.from(authorIds);
}

export function buildResearchAuthorFilterOptions(
    authorIds: string[],
    profiles: IBrainlifeLiteProfile[]
): IBrainlifeLiteProfile[] {
    const profilesByAuthorId = new Map(profiles.map((profile) => [profile.sub?.toString() ?? '', profile]));

    return authorIds
        .map((authorId) => profilesByAuthorId.get(authorId) ?? { sub: Number(authorId) || undefined })
        .sort((left, right) =>
            getResearchAuthorLabel(left).localeCompare(getResearchAuthorLabel(right), undefined, {
                sensitivity: 'base',
            })
        );
}

export function extractResearchAppIds(publications: IPublication[]): string[] {
    const appIds = new Set<string>();

    publications.forEach((publication) => {
        (publication.releases || []).forEach((release) => {
            (release.apps || []).forEach((releaseApp) => {
                const appId = getId(releaseApp.app);
                if (appId) appIds.add(appId);
            });
        });
    });

    return Array.from(appIds);
}

export function buildResearchAppFilterOptions(appIds: string[], apps: IApp[]): IApp[] {
    const appsById = new Map(apps.map((app) => [app._id, app]));

    return appIds
        .filter((appId) => appsById.has(appId))
        .map((appId) => appsById.get(appId) ?? { _id: appId, name: appId, desc: '', inputs: [], outputs: [] })
        .sort((left, right) =>
            getResearchAppLabel(left).localeCompare(getResearchAppLabel(right), undefined, { sensitivity: 'base' })
        );
}

export function extractResearchDatatypeIds(publications: IPublication[]): string[] {
    const datatypeIds = new Set<string>();

    publications.forEach((publication) => {
        (publication.releases || []).forEach((release) => {
            (release.sets || []).forEach((set) => {
                if (set.datatype?._id) datatypeIds.add(set.datatype._id);
            });
        });
    });

    return Array.from(datatypeIds);
}

export function buildResearchDatatypeFilterOptions(
    datatypeIds: string[],
    datatypesMap: IDatatypesMap | undefined
): IDataType[] {
    if (!datatypesMap) return [];

    return datatypeIds
        .map((datatypeId) => datatypesMap.get(datatypeId)?.datatype)
        .filter((datatype): datatype is IDataType => !!datatype?._id)
        .sort((left, right) =>
            (left.name ?? '').localeCompare(right.name ?? '', undefined, {
                sensitivity: 'base',
            })
        );
}

function getPublicationDatatypeIds(publication: IPublication): string[] {
    const datatypeIds = new Set<string>();

    (publication.releases || []).forEach((release) => {
        (release.sets || []).forEach((set) => {
            if (set.datatype?._id) datatypeIds.add(set.datatype._id);
        });
    });

    return Array.from(datatypeIds);
}

export function getPublicationAppIds(publication: IPublication): string[] {
    const appIds = new Set<string>();

    (publication.releases || []).forEach((release) => {
        (release.apps || []).forEach((releaseApp) => {
            const appId = getId(releaseApp.app);
            if (appId) appIds.add(appId);
        });
    });

    return Array.from(appIds);
}

export function buildResearchFilterOptions(
    publications: IPublication[],
    authors: IBrainlifeLiteProfile[],
    datatypes: IDataType[],
    apps: IApp[]
) {
    const tags = new Set<string>();

    publications.forEach((publication) => {
        (publication.tags || []).forEach((tag) => tags.add(tag));
    });

    return {
        authors,
        datatypes,
        apps,
        tags: Array.from(tags).sort((a, b) => a.localeCompare(b)),
    };
}

export function filterResearchPublications(
    publications: IPublication[],
    filters: IResearchPublicationFilters
): IPublication[] {
    const titleQuery = filters.titleSearch.trim().toLowerCase();

    return publications
        .filter((publication) => !publication.removed)
        .filter((publication) => {
            if (titleQuery) {
                const searchableText = [publication.name, publication.desc].filter(Boolean).join(' ').toLowerCase();
                if (!searchableText.includes(titleQuery)) return false;
            }

            if (filters.authors.length > 0) {
                const publicationAuthors = publication.authors || [];
                const selectedAuthorIds = filters.authors.map((author) => author.sub?.toString() ?? '');
                if (!selectedAuthorIds.some((authorId) => publicationAuthors.includes(authorId))) {
                    return false;
                }
            }

            if (filters.datatypes.length > 0) {
                const publicationDatatypeIds = getPublicationDatatypeIds(publication);
                const selectedDatatypeIds = filters.datatypes.map((datatype) => datatype._id ?? '');
                if (!selectedDatatypeIds.some((datatypeId) => publicationDatatypeIds.includes(datatypeId))) {
                    return false;
                }
            }

            if (filters.apps.length > 0) {
                const publicationAppIds = getPublicationAppIds(publication);
                const selectedAppIds = filters.apps.map((app) => app._id);
                if (!selectedAppIds.some((appId) => publicationAppIds.includes(appId))) {
                    return false;
                }
            }

            if (filters.tags.length > 0) {
                const publicationTags = publication.tags || [];
                if (!filters.tags.some((tag) => publicationTags.includes(tag))) return false;
            }

            return true;
        })
        .sort((left, right) => {
            if (filters.sortBy === 'alphabetical') {
                return (left.name || '').localeCompare(right.name || '', undefined, { sensitivity: 'base' });
            }

            const rightDate = new Date(right.create_date || 0).getTime();
            const leftDate = new Date(left.create_date || 0).getTime();
            return rightDate - leftDate;
        });
}
