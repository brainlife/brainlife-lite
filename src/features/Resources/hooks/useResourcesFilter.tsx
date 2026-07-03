import { IResource } from '@/models/Resource.model';
import { useMemo, useState } from 'react';

export function filterResourcesBySearch(resources: IResource[], searchTerm: string): IResource[] {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (!normalizedSearch) return resources;

    return resources.filter((resource) => {
        const name = resource.name?.toLowerCase() ?? '';
        const description = resource.config?.desc?.toLowerCase() ?? '';
        return name.includes(normalizedSearch) || description.includes(normalizedSearch);
    });
}

export function useResourcesFilter(resources: IResource[]) {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredResources = useMemo(() => filterResourcesBySearch(resources, searchTerm), [resources, searchTerm]);

    return {
        searchTerm,
        setSearchTerm,
        filteredResources,
    };
}

type MyResourcesSections = {
    mine: IResource[];
    shared: IResource[];
};

export function useMyResourcesFilter({ mine, shared }: MyResourcesSections) {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredResources = useMemo(
        () => ({
            mine: filterResourcesBySearch(mine, searchTerm),
            shared: filterResourcesBySearch(shared, searchTerm),
        }),
        [mine, searchTerm, shared]
    );

    return {
        searchTerm,
        setSearchTerm,
        filteredResources,
    };
}

export default useResourcesFilter;
