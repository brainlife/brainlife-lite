import type { IResourceTestResponse } from '@/domains/resource/useTestResource';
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

export function isPrivateResource(resource: IResource): boolean {
    return (resource.gids?.length ?? 0) === 0;
}

export function canCreateResource(amarettiScopes: string[] | undefined): boolean {
    return amarettiScopes?.includes('resource.create') ?? false;
}

export function formatResourceLastChecked(lastokDate: string | undefined): string {
    if (!lastokDate) return 'Never';
    return new Date(lastokDate).toLocaleString();
}

export interface IResourceTestToast {
    message: string;
    variant: 'success' | 'warning' | 'error';
}

export function getResourceTestResultToast(result: IResourceTestResponse): IResourceTestToast {
    if (result.status === 'ok') return { message: 'Resource test passed', variant: 'success' };
    return { message: result.status_msg ?? 'Resource test failed', variant: 'warning' };
}

export function getResourceTestErrorToast(serverMessage: string | undefined): IResourceTestToast {
    return { message: serverMessage ?? 'Resource test failed', variant: 'error' };
}
