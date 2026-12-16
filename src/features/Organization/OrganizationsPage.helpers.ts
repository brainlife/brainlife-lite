import { IOrganization } from '@/domains/organization/organizationQueries';

/** Centers first, then labs, each sorted by name. */
export function groupOrganizations(organizations: IOrganization[]): {
    centers: IOrganization[];
    labs: IOrganization[];
} {
    const byName = (a: IOrganization, b: IOrganization) => a.name.localeCompare(b.name);
    return {
        centers: organizations.filter((org) => org.kind === 'center').sort(byName),
        labs: organizations.filter((org) => org.kind === 'lab').sort(byName),
    };
}
