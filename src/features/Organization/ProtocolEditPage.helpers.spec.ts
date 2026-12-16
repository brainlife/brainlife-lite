import { expect, it } from 'vitest';
import {
    editBreadcrumbs,
    projectEditBreadcrumbs,
    projectsBreadcrumbs,
    protocolEditPath,
    protocolTrailTail,
} from './ProtocolEditPage.helpers';

const protocol = { name: 'Prisma', current_version: 2 };

it('runs center, lab, Protocols, protocol with its version', () => {
    const items = editBreadcrumbs({
        organization: { id: 'l1', name: 'Lab', kind: 'lab' },
        parent: { id: 'c1', name: 'Imaging center' },
        protocol,
    });
    expect(items).toEqual([
        { name: 'Imaging center', path: '/organizations/c1' },
        { name: 'Lab', path: '/organizations/l1' },
        { name: 'Protocols', path: '/organizations/l1' },
        { name: 'Prisma v2' },
    ]);
});

it('skips the center for a center page and names an unreadable center generically', () => {
    expect(
        editBreadcrumbs({ organization: { id: 'c1', name: 'C', kind: 'center' }, parent: null, protocol }).map(
            (i) => i.name
        )
    ).toEqual(['C', 'Protocols', 'Prisma v2']);
    expect(editBreadcrumbs({ parent: { id: 'c1' }, protocol })[0].name).toBe('Center');
});

it('sends each protocol to the edit page of its owner', () => {
    expect(protocolEditPath({ kind: 'organization', id: 'o1' }, 'p')).toBe('/organizations/o1/protocols/p');
    expect(protocolEditPath({ kind: 'project', id: 'j1' }, 'p')).toBe('/projects/j1/protocols/edit/p');
});

it('runs project, Settings, Protocols, protocol for a project-owned protocol', () => {
    expect(projectEditBreadcrumbs({ project: { id: 'j1', name: 'Proj' }, protocol })).toEqual([
        { name: 'Proj', path: '/projects/j1' },
        { name: 'Settings', path: '/projects/j1/settings?section=protocols' },
        { name: 'Protocols', path: '/projects/j1/settings?section=protocols' },
        { name: 'Prisma v2' },
    ]);
});

it('ends the projects page breadcrumbs with Projects', () => {
    expect(
        projectsBreadcrumbs({
            organization: { id: 'l1', name: 'Lab', kind: 'lab' },
            parent: { id: 'c1', name: 'Center' },
            protocol: { name: '3T', current_version: 2 },
        }).map((b) => b.name)
    ).toEqual(['Center', 'Lab', 'Protocols', '3T v2', 'Projects']);
});

it('follows the center › lab trail with Protocols and the protocol, then Projects', () => {
    const protocol = { _id: 'p1', name: 'Aging', current_version: 3 };
    expect(protocolTrailTail('l1', protocol)).toEqual([
        { name: 'Protocols', path: '/organizations/l1' },
        { name: 'Aging v3', path: '/organizations/l1/protocols/p1' },
    ]);
    expect(protocolTrailTail('l1', protocol, true).map((i) => i.name)).toEqual(['Protocols', 'Aging v3', 'Projects']);
});
