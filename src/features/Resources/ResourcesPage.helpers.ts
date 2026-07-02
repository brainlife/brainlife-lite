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

export function getPublicResources(resources: IResource[] | undefined): IResource[] {
    return sortResourcesByActiveThenName(
        (resources ?? []).filter((resource) => !resource.organization && resource.gids?.includes(1))
    );
}

function isPrivateResource(resource: IResource): boolean {
    return !resource.organization && !resource.gids?.includes(1);
}

function isMyResource(resource: IResource, userId: string): boolean {
    const userIdString = `${userId}`;
    return resource.user_id === userIdString || (resource.admins?.includes(userIdString) ?? false);
}

export function getMyResources(resources: IResource[] | undefined, userId: string | undefined): IResource[] {
    if (!userId) return [];

    return sortResourcesByActiveThenName(
        (resources ?? []).filter((resource) => isPrivateResource(resource) && isMyResource(resource, userId))
    );
}

export function getSharedResources(resources: IResource[] | undefined, userId: string | undefined): IResource[] {
    if (!userId) return [];

    return sortResourcesByActiveThenName(
        (resources ?? []).filter((resource) => isPrivateResource(resource) && !isMyResource(resource, userId))
    );
}

export function formatResourceLastChecked(lastokDate: string | undefined): string {
    if (!lastokDate) return 'Never';
    return new Date(lastokDate).toLocaleString();
}
