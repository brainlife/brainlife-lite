import { SortByOption } from '@/components/SortBy';
import { ProjectSortBy, ProjectSortDirection } from '@/domains/project/projectQueries';
import { ArrowDown, ArrowDownAZ, ArrowDownZA, ArrowUp, Calendar, PersonStanding } from 'lucide-react';
import { createElement } from 'react';

export type ProjectSortSelection = `${ProjectSortBy}:${ProjectSortDirection}`;

function sortIcon(Icon: typeof ArrowDown) {
    return createElement(Icon, { size: 14 });
}

export const PROJECT_SORT_OPTIONS: SortByOption<ProjectSortSelection>[] = [
    { value: 'update_date:asc', label: 'Last Updated (Oldest first)', icon: sortIcon(ArrowUp) },
    { value: 'update_date:desc', label: 'Last Updated (Newest first)', icon: sortIcon(ArrowDown) },
    { value: 'size:desc', label: 'Size (Biggest to smallest)', icon: sortIcon(ArrowDown) },
    { value: 'size:asc', label: 'Size (Smallest to biggest)', icon: sortIcon(ArrowUp) },
    { value: 'name:asc', label: 'Name (A to Z)', icon: sortIcon(ArrowDownAZ) },
    { value: 'name:desc', label: 'Name (Z to A)', icon: sortIcon(ArrowDownZA) },
    { value: 'create_date:asc', label: 'Created (Oldest first)', icon: sortIcon(Calendar) },
    { value: 'create_date:desc', label: 'Created (Newest first)', icon: sortIcon(Calendar) },
    { value: 'subjects:desc', label: 'Subjects (Most to least)', icon: sortIcon(PersonStanding) },
    { value: 'subjects:asc', label: 'Subjects (Least to most)', icon: sortIcon(PersonStanding) },
];

export function projectSortSelection(sortBy: ProjectSortBy, sortDirection: ProjectSortDirection): ProjectSortSelection {
    return `${sortBy}:${sortDirection}`;
}

export function splitProjectSortSelection(selection: ProjectSortSelection): {
    sortBy: ProjectSortBy;
    sortDirection: ProjectSortDirection;
} {
    const separatorIndex = selection.indexOf(':');
    return {
        sortBy: selection.slice(0, separatorIndex) as ProjectSortBy,
        sortDirection: selection.slice(separatorIndex + 1) as ProjectSortDirection,
    };
}
