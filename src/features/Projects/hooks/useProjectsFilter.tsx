import { IProject } from '@models/Project.model';
import { useMemo, useState } from 'react';

export function filterProjectsByName(projects: IProject[], searchTerm: string): IProject[] {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (!normalizedSearch) return projects;

    return projects.filter((project) => (project.name || '').toLowerCase().includes(normalizedSearch));
}

export function useProjectsFilter(projects: IProject[]) {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredProjects = useMemo(() => filterProjectsByName(projects, searchTerm), [projects, searchTerm]);

    return {
        searchTerm,
        setSearchTerm,
        filteredProjects,
    };
}

export default useProjectsFilter;

type MyProjectsSections = {
    owned: IProject[];
    memberOf: IProject[];
    guestOf: IProject[];
};

export function useMyProjectsFilter({ owned, memberOf, guestOf }: MyProjectsSections) {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredProjects = useMemo(
        () => ({
            owned: filterProjectsByName(owned, searchTerm),
            memberOf: filterProjectsByName(memberOf, searchTerm),
            guestOf: filterProjectsByName(guestOf, searchTerm),
        }),
        [guestOf, memberOf, owned, searchTerm]
    );

    return {
        searchTerm,
        setSearchTerm,
        filteredProjects,
    };
}
