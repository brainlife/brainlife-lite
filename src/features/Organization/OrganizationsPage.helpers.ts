import { IOrganization } from '@/domains/organization/organizationQueries';

export interface CenterWithLabs {
    center: IOrganization;
    labs: IOrganization[];
}

/** Each center with its labs under it, then the labs whose center is not in the list; all sorted by name. */
export function organizationTree(organizations: IOrganization[]): { centers: CenterWithLabs[]; labs: IOrganization[] } {
    const byName = (a: IOrganization, b: IOrganization) => a.name.localeCompare(b.name);
    const labs = organizations.filter((org) => org.kind === 'lab').sort(byName);
    const centers = organizations
        .filter((org) => org.kind === 'center')
        .sort(byName)
        .map((center) => ({ center, labs: labs.filter((lab) => lab.parent === center._id) }));
    const placed = new Set(centers.flatMap((c) => c.labs.map((lab) => lab._id)));
    return { centers, labs: labs.filter((lab) => !placed.has(lab._id)) };
}
