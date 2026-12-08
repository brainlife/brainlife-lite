import { isPublicResource, isResourceAdmin, isResourceOwner } from '@/features/Resources/ResourcesPage.helpers';
import { IResource } from '@/models/Resource.model';

export function getResourceLabel(resource: IResource): string {
    return resource.name || resource._id || 'Unknown resource';
}

export function getResourceGroupLabel(resource: IResource, userId: string | undefined): string {
    if (isPublicResource(resource)) return 'Public';
    if (isResourceOwner(resource, userId)) return 'Owned';
    if (isResourceAdmin(resource, userId)) return 'Administrated';
    return 'Shared';
}
