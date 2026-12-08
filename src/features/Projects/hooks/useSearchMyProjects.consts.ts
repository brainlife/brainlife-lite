import type { IMyProjectsFilters } from './useSearchMyProjects';

export const EMPTY_MY_PROJECTS_FILTERS: IMyProjectsFilters = {
    search: '',
    apps: [],
    datatypes: [],
    users: [],
    resources: [],
    access: '',
    sortBy: 'update_date',
    sortDirection: 'desc',
};
