import { IAvatarProfileUser } from '@/domains/user/AvatarProfile';
import { LEVEL_WORD } from '@/domains/organization/organizationPath';
import { organizationQueries } from '@/domains/organization/organizationQueries';
import { IResource } from '@/domains/resource/Resource.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import ResourcesPageListView from '../components/ResourcesPageListView';
import { groupResourcesByOrganization } from './ResourceOrganization.helpers';

/** One list per organization that owns resources, as on the classic resources page. */
function OrganizationResourcesList({
    resources,
    filteredResources,
    searchTerm,
    filtersActive,
    usersById,
    isLoadingUsers,
    isUsersError,
}: {
    resources: IResource[];
    filteredResources: IResource[];
    searchTerm: string;
    filtersActive: boolean;
    usersById: Map<string, IAvatarProfileUser>;
    isLoadingUsers: boolean;
    isUsersError: boolean;
}) {
    const { data: organizations } = useQuery({ ...organizationQueries.list(), enabled: resources.length > 0 });
    const groups = useMemo(
        () => groupResourcesByOrganization(resources, organizations ?? []),
        [resources, organizations]
    );
    const filteredIds = useMemo(() => new Set(filteredResources.map((resource) => resource._id)), [filteredResources]);

    return groups.map((group) => {
        const kindWord = group.kind ? LEVEL_WORD[group.kind].toLowerCase() : 'organization';
        return (
            <ResourcesPageListView
                key={group.organizationId ?? 'other'}
                title={`${group.name} Resources`}
                description={
                    group.organizationId
                        ? `Resources that belong to this ${kindWord}`
                        : 'Resources that belong to organizations you are not a member of'
                }
                resources={group.resources}
                filteredResources={group.resources.filter((resource) => filteredIds.has(resource._id))}
                searchTerm={searchTerm}
                filtersActive={filtersActive}
                emptyMessage="This organization has no resources."
                usersById={usersById}
                isLoadingUsers={isLoadingUsers}
                isUsersError={isUsersError}
            />
        );
    });
}

export default OrganizationResourcesList;
