import { IBreadcrumbItem } from '@/components/Breadcrumbs';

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
