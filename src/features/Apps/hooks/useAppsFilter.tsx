import { IApp } from '@/models/App.model';
import { useMemo, useState } from 'react';

export function filterAppsByName(apps: IApp[], searchTerm: string): IApp[] {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (!normalizedSearch) return apps;

    return apps.filter((app) => (app.name ?? '').toLowerCase().includes(normalizedSearch));
}

function useAppsFilter(apps: IApp[]) {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredApps = useMemo(() => filterAppsByName(apps, searchTerm), [apps, searchTerm]);

    return {
        searchTerm,
        setSearchTerm,
        filteredApps,
    };
}

export default useAppsFilter;
