import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { getUserLabel } from '@/domains/user/UsersSelector.helpers';
import { isPublicResource } from '@/domains/resource/Resource.helpers';
import { ProjectAccessFilter } from '@/domains/project/projectQueries';
import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { IProject } from '@/domains/project/Project.model';
import { IResource } from '@/domains/resource/Resource.model';
import { getId } from '@/lib/mongoId';
import { IMyProjectsFilters } from './useSearchMyProjects';

type ProjectAppDatatypeStats = {
    stats?: {
        apps?: { app?: IApp | string }[];
        datasets?: {
            datatypes?: string[];
            datatypes_detail?: { type?: string | { _id?: string } }[];
        };
    };
};

export function getProjectAppIds(project: ProjectAppDatatypeStats): string[] {
    const appIds = new Set<string>();

    (project.stats?.apps || []).forEach((entry) => {
        const appId = getId(entry.app);
        if (appId) appIds.add(appId);
    });

    return Array.from(appIds);
}

export function getProjectDatatypeIds(project: ProjectAppDatatypeStats): string[] {
    const datatypeIds = new Set<string>();

    (project.stats?.datasets?.datatypes || []).forEach((datatypeId) => {
        if (datatypeId) datatypeIds.add(datatypeId);
    });

    (project.stats?.datasets?.datatypes_detail || []).forEach((detail) => {
        const datatypeId = getId(detail.type) ?? '';
        if (datatypeId) datatypeIds.add(datatypeId);
    });

    return Array.from(datatypeIds);
}

export function getProjectUserIds(project: Pick<IProject, 'user_id' | 'admins' | 'members' | 'guests'>): string[] {
    const userIds = new Set<string>();

    [project.user_id, ...(project.admins || []), ...(project.members || []), ...(project.guests || [])].forEach(
        (userId) => {
            if (userId) userIds.add(userId);
        }
    );

    return Array.from(userIds);
}

export function extractProjectAppIds(projects: ProjectAppDatatypeStats[]): string[] {
    const appIds = new Set<string>();
    projects.forEach((project) => getProjectAppIds(project).forEach((appId) => appIds.add(appId)));
    return Array.from(appIds);
}

export function extractProjectDatatypeIds(projects: ProjectAppDatatypeStats[]): string[] {
    const datatypeIds = new Set<string>();
    projects.forEach((project) => getProjectDatatypeIds(project).forEach((id) => datatypeIds.add(id)));
    return Array.from(datatypeIds);
}

export function extractProjectUserIds(
    projects: Pick<IProject, 'user_id' | 'admins' | 'members' | 'guests'>[]
): string[] {
    const userIds = new Set<string>();
    projects.forEach((project) => getProjectUserIds(project).forEach((userId) => userIds.add(userId)));
    return Array.from(userIds);
}

export function buildProjectUserFilterOptions(
    userIds: string[],
    profiles: IBrainlifeLiteProfile[]
): IBrainlifeLiteProfile[] {
    const profilesByUserId = new Map(profiles.map((profile) => [profile.sub?.toString() ?? '', profile]));

    return userIds
        .map((userId) => profilesByUserId.get(userId) ?? { sub: Number(userId) || undefined })
        .sort((left, right) =>
            getUserLabel(left).localeCompare(getUserLabel(right), undefined, {
                sensitivity: 'base',
            })
        );
}

export function buildProjectAppFilterOptions(appIds: string[], apps: IApp[]): IApp[] {
    const appsById = new Map(apps.map((app) => [app._id, app]));

    return appIds
        .filter((appId) => appsById.has(appId))
        .map((appId) => appsById.get(appId)!)
        .sort((left, right) =>
            (left.name || left._id || '').localeCompare(right.name || right._id || '', undefined, {
                sensitivity: 'base',
            })
        );
}

export function buildProjectDatatypeFilterOptions(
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

function matchesAccessFilter(filter: ProjectAccessFilter | '', project: IProject): boolean {
    if (!filter) return true;
    if (filter === 'public') return project.access === 'public';
    if (filter === 'private_listed') return project.access === 'private' && !!project.listed;
    return project.access === 'private' && !project.listed;
}

export function projectCanUseResource(project: IProject, resource: IResource): boolean {
    if (isPublicResource(resource)) return !project.noPublicResource;
    return (resource.gids ?? []).includes(project.group_id);
}

export function filterMyProjects(projects: IProject[], filters: IMyProjectsFilters): IProject[] {
    const searchQuery = filters.search.trim().toLowerCase();

    return projects
        .filter((project) => {
            if (searchQuery) {
                const searchableText = [project.name, project.desc].filter(Boolean).join(' ').toLowerCase();
                if (!searchableText.includes(searchQuery)) return false;
            }

            if (filters.apps.length > 0) {
                const projectAppIds = getProjectAppIds(project);
                const selectedAppIds = filters.apps.map((app) => app._id ?? '');
                if (!selectedAppIds.some((appId) => projectAppIds.includes(appId))) return false;
            }

            if (filters.datatypes.length > 0) {
                const projectDatatypeIds = getProjectDatatypeIds(project);
                const selectedDatatypeIds = filters.datatypes.map((datatype) => datatype._id ?? '');
                if (!selectedDatatypeIds.some((datatypeId) => projectDatatypeIds.includes(datatypeId))) return false;
            }

            if (filters.users.length > 0) {
                const projectUserIds = getProjectUserIds(project);
                const selectedUserIds = filters.users.map((user) => user.sub?.toString() ?? '');
                if (!selectedUserIds.some((userId) => projectUserIds.includes(userId))) return false;
            }

            if (filters.resources.length > 0) {
                if (!filters.resources.some((resource) => projectCanUseResource(project, resource))) return false;
            }

            if (!matchesAccessFilter(filters.access, project)) return false;

            return true;
        })
        .sort((left, right) => {
            let comparison = 0;

            if (filters.sortBy === 'name') {
                comparison = (left.name || '').localeCompare(right.name || '', undefined, { sensitivity: 'base' });
            } else if (filters.sortBy === 'update_date') {
                const leftDate = new Date(left.update_date || left.create_date || 0).getTime();
                const rightDate = new Date(right.update_date || right.create_date || 0).getTime();
                comparison = leftDate - rightDate;
            } else if (filters.sortBy === 'size') {
                comparison = (left.stats?.datasets?.size || 0) - (right.stats?.datasets?.size || 0);
            } else if (filters.sortBy === 'subjects') {
                comparison = (left.stats?.datasets?.subject_count || 0) - (right.stats?.datasets?.subject_count || 0);
            } else if (filters.sortBy === 'data_objects') {
                comparison = (left.stats?.datasets?.count || 0) - (right.stats?.datasets?.count || 0);
            } else {
                const leftDate = new Date(left.create_date || 0).getTime();
                const rightDate = new Date(right.create_date || 0).getTime();
                comparison = leftDate - rightDate;
            }

            return filters.sortDirection === 'asc' ? comparison : -comparison;
        });
}
