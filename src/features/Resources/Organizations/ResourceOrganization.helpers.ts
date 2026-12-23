import type { IOrganization, OrganizationKind } from '@/domains/organization/organizationQueries';
import type { IResource } from '@/domains/resource/Resource.model';
import { isPublicResource } from '@/domains/resource/Resource.helpers';

export interface IOrganizationResourceGroup {
    /** null for the group of organizations the viewer cannot look up */
    organizationId: string | null;
    name: string;
    kind?: OrganizationKind;
    resources: IResource[];
}

/**
 * Private resources that belong to an organization, apart from all the others. Like the classic resources page,
 * organization resources leave the My, Administrated and Shared lists and get one list per organization.
 */
export function splitOrganizationResources(resources: IResource[] | undefined): {
    organizationResources: IResource[];
    otherResources: IResource[];
} {
    const organizationResources: IResource[] = [];
    const otherResources: IResource[] = [];
    for (const resource of resources ?? []) {
        if (resource.organization && !isPublicResource(resource)) organizationResources.push(resource);
        else otherResources.push(resource);
    }
    return { organizationResources, otherResources };
}

/**
 * One group per organization, by name. Auth names only the organizations the viewer holds a role in, so resources
 * of any other organization share one last group.
 */
export function groupResourcesByOrganization(
    resources: IResource[],
    organizations: Pick<IOrganization, '_id' | 'name' | 'kind'>[]
): IOrganizationResourceGroup[] {
    const organizationsById = new Map(organizations.map((organization) => [organization._id, organization]));
    const groupsById = new Map<string, IOrganizationResourceGroup>();
    const unnamedResources: IResource[] = [];
    for (const resource of resources) {
        const organization = resource.organization ? organizationsById.get(resource.organization) : undefined;
        if (!organization) {
            unnamedResources.push(resource);
            continue;
        }
        const group = groupsById.get(organization._id) ?? {
            organizationId: organization._id,
            name: organization.name,
            kind: organization.kind,
            resources: [],
        };
        group.resources.push(resource);
        groupsById.set(organization._id, group);
    }
    const groups = [...groupsById.values()].sort((left, right) =>
        left.name.localeCompare(right.name, undefined, { sensitivity: 'base' })
    );
    if (unnamedResources.length > 0) {
        groups.push({ organizationId: null, name: 'Other organization', resources: unnamedResources });
    }
    return groups;
}

/** Auth ids (not subs) of everyone holding a role in the organization, and its owner. */
export function organizationMemberIds(organization: Pick<IOrganization, 'roles' | 'owner'>): Set<string> {
    const roles = organization.roles;
    let memberIds: (string | number)[] = [];
    if (Array.isArray(roles)) memberIds = roles.flatMap((role) => role.members);
    else if (roles) memberIds = Object.values(roles).flatMap((members) => members ?? []);
    if (organization.owner != null) memberIds.push(organization.owner);
    return new Set(memberIds.map(String));
}

/** Organizations › organization › resource › tail when the organization is known, else Resources › resource › tail. */
export function resourceSettingsBreadcrumbs(
    resource: Pick<IResource, '_id' | 'name' | 'organization'>,
    organizationName: string | undefined,
    tail: string
): { name: string; path?: string }[] {
    const resourceCrumbs = [{ name: resource.name, path: `/resources/${resource._id}` }, { name: tail }];
    if (resource.organization && organizationName) {
        return [
            { name: 'Organizations', path: '/organizations' },
            { name: organizationName, path: `/organizations/${resource.organization}` },
            ...resourceCrumbs,
        ];
    }
    return [{ name: 'Resources', path: '/resources' }, ...resourceCrumbs];
}
