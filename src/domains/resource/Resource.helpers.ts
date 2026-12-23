import { IProject } from '@/domains/project/Project.model';
import { MS_PER_HOUR } from '@/lib/durations';
import { IResource } from './Resource.model';

export function isPublicResource(resource: IResource): boolean {
    return resource.gids?.includes(1) ?? false;
}

function sortResourcesByActiveThenName(resources: IResource[]): IResource[] {
    return [...resources].sort((left, right) => {
        if (left.active !== right.active) {
            return left.active ? -1 : 1;
        }
        return (left.name ?? '').localeCompare(right.name ?? '', undefined, { sensitivity: 'base' });
    });
}

export function isResourceOwner(resource: IResource, userId: string | undefined): boolean {
    if (!userId) return false;
    return resource.user_id === `${userId}`;
}

export function isResourceAdmin(resource: IResource, userId: string | undefined): boolean {
    if (!userId) return false;
    return resource.admins?.includes(`${userId}`) ?? false;
}

export function getPublicResources(resources: IResource[] | undefined): IResource[] {
    return sortResourcesByActiveThenName((resources ?? []).filter(isPublicResource));
}

export function getMyResources(resources: IResource[] | undefined, userId: string | undefined): IResource[] {
    if (!userId) return [];

    return sortResourcesByActiveThenName(
        (resources ?? []).filter((resource) => !isPublicResource(resource) && isResourceOwner(resource, userId))
    );
}

export function getAdministratedResources(resources: IResource[] | undefined, userId: string | undefined): IResource[] {
    if (!userId) return [];

    return sortResourcesByActiveThenName(
        (resources ?? []).filter(
            (resource) =>
                !isPublicResource(resource) && !isResourceOwner(resource, userId) && isResourceAdmin(resource, userId)
        )
    );
}

// Note: The backend already filters out resources so we only see resources that we have some access to (based on the logged in user's sub)
export function getSharedResources(resources: IResource[] | undefined, userId: string | undefined): IResource[] {
    if (!userId) return [];

    return sortResourcesByActiveThenName(
        (resources ?? []).filter(
            (resource) =>
                !isPublicResource(resource) && !isResourceOwner(resource, userId) && !isResourceAdmin(resource, userId)
        )
    );
}

export interface ResourceComputeTotal {
    resourceId: string;
    name: string;
    hours: number;
    runs: number;
}

/** Walltime hours and run counts per resource across projects (all time), most used first. */
export function summarizeComputeByResource(projects: IProject[]): ResourceComputeTotal[] {
    const byResource = new Map<string, ResourceComputeTotal>();
    for (const project of projects) {
        for (const resource of project.stats?.resources ?? []) {
            const resourceId = resource.resource_id ?? resource.name;
            if (!resourceId) continue;
            const total = byResource.get(resourceId) ?? {
                resourceId,
                name: resource.name ?? resourceId,
                hours: 0,
                runs: 0,
            };
            total.hours += (resource.total_walltime ?? 0) / MS_PER_HOUR;
            total.runs += resource.count ?? 0;
            byResource.set(resourceId, total);
        }
    }
    return [...byResource.values()].sort((a, b) => b.hours - a.hours);
}

/** Resources the user owns or administers, the most jobs run (all users, all time) first. */
export function ownedResources(resources: IResource[], userId: string | undefined): IResource[] {
    const jobs = (resource: IResource) => (resource.stats?.total?.finished ?? 0) + (resource.stats?.total?.failed ?? 0);
    return resources
        .filter((resource) => isResourceOwner(resource, userId) || isResourceAdmin(resource, userId))
        .sort((a, b) => jobs(b) - jobs(a));
}

export function projectResources(resources: IResource[], project: IProject): IResource[] {
    const runsById = new Map(summarizeComputeByResource([project]).map((total) => [total.resourceId, total.runs]));
    const runs = (resource: IResource) => (resource._id ? runsById.get(resource._id) ?? 0 : 0);
    return resources
        .filter(
            (resource) =>
                (resource.gids ?? []).includes(project.group_id) || (!!resource._id && runsById.has(resource._id))
        )
        .sort((a, b) => runs(b) - runs(a) || (a.name ?? '').localeCompare(b.name ?? ''));
}

/**
 * The organization's projects a resource can be enabled on: those the user administers (amaretti drops any other
 * new project on save), and those already enabled, which amaretti keeps.
 */
export function organizationProjectOptions(
    projects: IProject[],
    groupIds: number[],
    userSub: string | undefined
): IProject[] {
    const enabledGroupIds = new Set(groupIds);
    return projects.filter(
        (project) =>
            enabledGroupIds.has(project.group_id) ||
            (!!userSub && (project.user_id === userSub || (project.admins ?? []).includes(userSub)))
    );
}

/** Where the resource page's Edit button goes: under the organization for an organization's resource. */
export function resourceSettingsPath(resource: Pick<IResource, '_id' | 'organization'>): string {
    if (resource.organization) return `/organizations/${resource.organization}/resources/${resource._id}/settings`;
    return `/resources/${resource._id}/settings`;
}
