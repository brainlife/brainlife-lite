import { IResource } from '@/domains/resource/Resource.model';
import maingearAvatar from '@/assets/resource-maingear-f131.png';
import bridgesAvatar from '@/assets/resource-bridges.jpg';
import ramAvatar from '@/assets/resource-ram.png';

export const RESOURCE_REGISTRATION_DOCS_URL = 'https://brainlife.io/docs/resources/register/';

// Original artwork recovered from web.archive.org captures: 20230101162501 (MAINGEAR),
// 20221225234344 (Bridges), and 20260728153118 (RAM). Match only these broken URLs;
// other custom avatars must continue to use the URL chosen by the resource owner.
const restoredResourceAvatars = new Map([
    [
        'https://d1k3jiaf8cocae.cloudfront.net/wp-content/uploads/maingear-png-f131-hero_transparency.png',
        maingearAvatar,
    ],
    ['https://insidehpc.com/wp-content/uploads/2016/01/bridges-300x227.jpg', bridgesAvatar],
    ['https://assets.escapefromduckov.net/items/item_1425.png', ramAvatar],
]);

export function resolveResourceAvatar(avatar: string | undefined): string | undefined {
    return restoredResourceAvatars.get(avatar ?? '') ?? avatar;
}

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
