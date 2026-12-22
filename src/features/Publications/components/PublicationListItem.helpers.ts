import { getAppLabel } from '@/domains/app/AppSelector.helpers';
import { IApp } from '@/domains/app/App.model';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { IPublication } from '@/domains/publication/Publication.model';
import { getPublicationAppIds } from '../hooks/useSearchPublications.helpers';

export const MAX_VISIBLE_DATATYPES = 8;
export const MAX_VISIBLE_APPS = 3;

export function getPublicationDatatypes(
    publication: IPublication,
    datatypesMap: IDatatypesMap | undefined
): IDataType[] {
    const embeddedDatatypesById = new Map<string, IDataType>();

    (publication.releases || []).forEach((release) => {
        (release.sets || []).forEach((set) => {
            if (!set.datatype?._id || embeddedDatatypesById.has(set.datatype._id)) return;
            embeddedDatatypesById.set(set.datatype._id, set.datatype);
        });
    });

    return Array.from(embeddedDatatypesById.entries())
        .map(([datatypeId, embeddedDatatype]) => datatypesMap?.get(datatypeId)?.datatype ?? embeddedDatatype)
        .filter((datatype): datatype is IDataType => !!datatype?._id)
        .sort((left, right) => (left.name ?? '').localeCompare(right.name ?? '', undefined, { sensitivity: 'base' }));
}

export function resolvePublicationApps(publication: IPublication, appsMap: Map<string, IApp>) {
    const publicationAppIds = getPublicationAppIds(publication);
    const resolvedApps = publicationAppIds
        .filter((appId) => appsMap.has(appId))
        .map((appId) => appsMap.get(appId)!)
        .sort((left, right) => getAppLabel(left).localeCompare(getAppLabel(right), undefined, { sensitivity: 'base' }));

    return {
        resolvedApps,
        privateAppCount: publicationAppIds.filter((appId) => !appsMap.has(appId)).length,
    };
}

export function formatPublicationCreateDate(createDate: string | undefined): string {
    const date = createDate ? new Date(createDate) : undefined;
    return date && !Number.isNaN(date.getTime())
        ? date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
        : 'Date unavailable';
}
