import { IBreadcrumbItem } from '@/components/Breadcrumbs';
import type { TrailItem } from '@/domains/organization/organizationPath';

/** center › lab › Protocols › <protocol> v<n>; a center's own page has no center before it. */
export function editBreadcrumbs(args: {
    organization?: { id: string; name: string; kind: 'lab' | 'center' };
    parent: { id: string; name?: string } | null;
    protocol: { name: string; current_version: number };
}): IBreadcrumbItem[] {
    const { organization, parent, protocol } = args;
    const items: IBreadcrumbItem[] = [];
    if (parent) items.push({ name: parent.name ?? 'Center', path: `/organizations/${parent.id}` });
    if (organization) {
        items.push({ name: organization.name, path: `/organizations/${organization.id}` });
        items.push({ name: 'Protocols', path: `/organizations/${organization.id}` });
    }
    items.push({ name: `${protocol.name} v${protocol.current_version}` });
    return items;
}

/** Where a protocol is edited: in the organization or project that owns it. */
export function protocolEditPath(owner: { kind: 'organization' | 'project'; id: string }, protocolId: string): string {
    return owner.kind === 'project'
        ? `/projects/${owner.id}/protocols/edit/${protocolId}`
        : `/organizations/${owner.id}/protocols/${protocolId}`;
}

/** project › Settings › Protocols › <protocol> v<n> */
export function projectEditBreadcrumbs(args: {
    project: { id: string; name: string };
    protocol: { name: string; current_version: number };
}): IBreadcrumbItem[] {
    const { project, protocol } = args;
    const settings = `/projects/${project.id}/settings?section=protocols`;
    return [
        { name: project.name, path: `/projects/${project.id}` },
        { name: 'Settings', path: settings },
        { name: 'Protocols', path: settings },
        { name: `${protocol.name} v${protocol.current_version}` },
    ];
}

/** center › lab › Protocols › <protocol> v<n> › Projects */
export function projectsBreadcrumbs(args: Parameters<typeof editBreadcrumbs>[0]): IBreadcrumbItem[] {
    return [...editBreadcrumbs(args), { name: 'Projects' }];
}

/** What follows the center › lab trail on a protocol's pages: Protocols › <protocol> v<n> (› Projects). */
export function protocolTrailTail(
    organizationId: string,
    protocol: { _id: string; name: string; current_version: number },
    projects = false
): TrailItem[] {
    const tail: TrailItem[] = [
        { name: 'Protocols', path: `/organizations/${organizationId}` },
        {
            name: `${protocol.name} v${protocol.current_version}`,
            path: `/organizations/${organizationId}/protocols/${protocol._id}`,
        },
    ];
    return projects ? [...tail, { name: 'Projects' }] : tail;
}
