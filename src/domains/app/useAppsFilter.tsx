import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { getId } from '@/lib/mongoId';
import { useMemo, useState } from 'react';

export interface IMyAppsFilters {
    search: string;
    types: string[];
    tags: string[];
    datatypes: IDataType[];
    githubs: string[];
    showDeprecated: boolean;
}

export const EMPTY_MY_APPS_FILTERS: IMyAppsFilters = {
    search: '',
    types: [],
    tags: [],
    datatypes: [],
    githubs: [],
    showDeprecated: false,
};

export type AppFilterOptions = {
    types: string[];
    tags: string[];
    datatypes: IDataType[];
    githubs: string[];
};

export type AppsByType = {
    type: string;
    apps: IApp[];
};

const OTHER_APP_TYPE = 'Other';

export function getAppType(app: IApp): string {
    const tag = app.tags?.[0]?.trim();
    return tag || OTHER_APP_TYPE;
}

function uniqueSorted(values: string[]): string[] {
    return Array.from(new Set(values.filter(Boolean))).sort((left, right) =>
        left.localeCompare(right, undefined, { sensitivity: 'base' })
    );
}

function resolveDatatype(
    datatype: IDataType | string | undefined,
    datatypesById: Map<string, IDataType>
): IDataType | undefined {
    const datatypeId = getId(datatype);
    if (!datatypeId) return undefined;

    const fromCatalog = datatypesById.get(datatypeId);
    if (fromCatalog) return fromCatalog;
    if (typeof datatype === 'object' && datatype) return datatype;

    return { _id: datatypeId, name: datatypeId };
}

function collectDatatypeOptions(apps: IApp[], datatypesById: Map<string, IDataType>): IDataType[] {
    const optionsById = new Map<string, IDataType>();

    apps.forEach((app) => {
        [app.inputs, app.outputs].forEach((entries) => {
            entries.forEach((entry) => {
                const datatype = resolveDatatype(entry.datatype, datatypesById);
                const datatypeId = datatype?._id;
                if (!datatype || !datatypeId || optionsById.has(datatypeId)) return;
                optionsById.set(datatypeId, datatype);
            });
        });
    });

    return Array.from(optionsById.values()).sort((left, right) =>
        (left.name ?? '').localeCompare(right.name ?? '', undefined, { sensitivity: 'base' })
    );
}

export function buildAppFilterOptions(apps: IApp[], datatypes: IDataType[] = []): AppFilterOptions {
    const datatypesById = new Map<string, IDataType>();
    datatypes.forEach((datatype) => {
        if (datatype._id) datatypesById.set(datatype._id, datatype);
    });

    return {
        types: uniqueSorted(apps.map(getAppType)),
        tags: uniqueSorted(apps.flatMap((app) => (app.tags ?? []).map((tag) => tag.trim()))),
        datatypes: collectDatatypeOptions(apps, datatypesById),
        githubs: uniqueSorted(apps.map((app) => app.github ?? '')),
    };
}

function appHasDatatype(entries: IApp['inputs'], datatypeIds: Set<string>): boolean {
    return entries.some((entry) => {
        const datatypeId = getId(entry.datatype);
        return !!datatypeId && datatypeIds.has(datatypeId);
    });
}

export function filterMyApps(apps: IApp[], filters: IMyAppsFilters): IApp[] {
    const normalizedSearch = filters.search.trim().toLowerCase();
    const types = new Set(filters.types);
    const tags = new Set(filters.tags);
    const datatypeIds = new Set(filters.datatypes.map((datatype) => datatype._id ?? '').filter(Boolean));
    const githubs = new Set(filters.githubs);

    return apps.filter((app) => {
        if (!filters.showDeprecated && app.deprecated_by) return false;
        if (types.size > 0 && !types.has(getAppType(app))) return false;
        if (tags.size > 0) {
            const appTags = (app.tags ?? []).map((tag) => tag.trim());
            if (!appTags.some((tag) => tags.has(tag))) return false;
        }
        if (
            datatypeIds.size > 0 &&
            !appHasDatatype(app.inputs, datatypeIds) &&
            !appHasDatatype(app.outputs, datatypeIds)
        ) {
            return false;
        }
        if (githubs.size > 0 && !githubs.has(app.github ?? '')) return false;
        if (!normalizedSearch) return true;

        // The repository and DOI let someone who starts from the code or a citation find the App.
        const searchableText = [app.name, app.desc, app.desc_override, app.github, app.doi]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
        return searchableText.includes(normalizedSearch);
    });
}

export function groupAppsByType(apps: IApp[]): AppsByType[] {
    const groups = new Map<string, IApp[]>();

    apps.forEach((app) => {
        const type = getAppType(app);
        const group = groups.get(type);
        if (group) {
            group.push(app);
        } else {
            groups.set(type, [app]);
        }
    });

    return Array.from(groups.entries())
        .sort(([left], [right]) => left.localeCompare(right, undefined, { sensitivity: 'base' }))
        .map(([type, groupApps]) => ({ type, apps: groupApps }));
}

function useAppsFilter(apps: IApp[], datatypes: IDataType[] = []) {
    const [filters, setFilters] = useState<IMyAppsFilters>(EMPTY_MY_APPS_FILTERS);

    const filterOptions = useMemo(() => buildAppFilterOptions(apps, datatypes), [apps, datatypes]);
    const filteredApps = useMemo(() => filterMyApps(apps, filters), [apps, filters]);
    const appsByType = useMemo(() => groupAppsByType(filteredApps), [filteredApps]);

    const clearFilters = () => setFilters(EMPTY_MY_APPS_FILTERS);

    const filtersActive =
        filters.search.trim().length > 0 ||
        filters.types.length > 0 ||
        filters.tags.length > 0 ||
        filters.datatypes.length > 0 ||
        filters.githubs.length > 0 ||
        filters.showDeprecated;

    return {
        filters,
        setFilters,
        clearFilters,
        filterOptions,
        filteredApps,
        appsByType,
        filtersActive,
    };
}

export default useAppsFilter;
