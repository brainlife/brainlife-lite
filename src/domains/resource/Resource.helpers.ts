import { IResource } from './Resource.model';

export function isPublicResource(resource: IResource): boolean {
    return resource.gids?.includes(1) ?? false;
}
