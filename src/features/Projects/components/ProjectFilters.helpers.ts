import { ProjectSortBy, ProjectSortDirection } from '@/domains/project/projectQueries';
import { ArrowDown, ArrowDownAZ, ArrowDownZA, ArrowUp, Calendar, PersonStanding } from 'lucide-react';

export type ProjectSortSelection = `${ProjectSortBy}:${ProjectSortDirection}`;

export const PROJECT_SORT_OPTIONS: { value: ProjectSortSelection; label: string; Icon: typeof ArrowDown }[] = [
    { value: 'update_date:asc', label: 'Last Updated (Oldest first)', Icon: ArrowUp },
    { value: 'update_date:desc', label: 'Last Updated (Newest first)', Icon: ArrowDown },
    { value: 'size:desc', label: 'Size (Biggest to smallest)', Icon: ArrowDown },
    { value: 'size:asc', label: 'Size (Smallest to biggest)', Icon: ArrowUp },
    { value: 'name:asc', label: 'Name (A to Z)', Icon: ArrowDownAZ },
    { value: 'name:desc', label: 'Name (Z to A)', Icon: ArrowDownZA },
    { value: 'create_date:asc', label: 'Created (Oldest first)', Icon: Calendar },
    { value: 'create_date:desc', label: 'Created (Newest first)', Icon: Calendar },
    { value: 'subjects:desc', label: 'Subjects (Most to least)', Icon: PersonStanding },
    { value: 'subjects:asc', label: 'Subjects (Least to most)', Icon: PersonStanding },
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
