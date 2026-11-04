import { IResource } from '@/models/Resource.model';

export const RESOURCE_REGISTRATION_DOCS_URL = 'https://brainlife.io/docs/resources/register/';

function sortResourcesByActiveThenName(resources: IResource[]): IResource[] {
    return [...resources].sort((left, right) => {
        if (left.active !== right.active) {
            return left.active ? -1 : 1;
        }
        return (left.name ?? '').localeCompare(right.name ?? '', undefined, { sensitivity: 'base' });
    });
}
export function isPublicResource(resource: IResource): boolean {
    return resource.gids?.includes(1) ?? false;
}

export function isPrivateResource(resource: IResource): boolean {
    return (resource.gids?.length ?? 0) === 0;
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

export function canCreateResource(amarettiScopes: string[] | undefined): boolean {
    return amarettiScopes?.includes('resource.create') ?? false;
}

export function formatResourceLastChecked(lastokDate: string | undefined): string {
    if (!lastokDate) return 'Never';
    return new Date(lastokDate).toLocaleString();
}
