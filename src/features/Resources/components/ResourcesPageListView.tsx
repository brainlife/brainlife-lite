import { IAvatarProfileUser } from '@/components/Avatar/AvatarProfile';
import PageSectionList from '@/components/Layout/PageSectionList';
import { IResource } from '@/domains/resource/Resource.model';
import Box from '@mui/material/Box';
import { ReactNode } from 'react';
import ResourcesPageListItem from './ResourcesPageListItem';

type ResourceListViewProps = {
    title?: string;
    icon?: ReactNode;
    resources: IResource[];
    filteredResources: IResource[];
    searchTerm: string;
    emptyMessage: string;
    description?: string;
    filtersActive?: boolean;
    usersById: Map<string, IAvatarProfileUser>;
    isLoadingUsers: boolean;
    isUsersError: boolean;
};

function ResourcesPageListView({
    title,
    resources,
    filteredResources,
    searchTerm,
    emptyMessage,
    description,
    filtersActive = false,
    usersById,
    isLoadingUsers,
    isUsersError,
}: ResourceListViewProps) {
    const isFiltering = filtersActive || searchTerm !== '';
    const visibleCount = isFiltering ? filteredResources.length : resources.length;
    const isEmpty = visibleCount === 0;
    const hasHeader = Boolean(title);
    const emptyLabel = isFiltering ? 'No resources found.' : emptyMessage;

    return (
        <Box component="section" sx={{ mb: hasHeader ? 4 : 0, width: '100%', minWidth: 0, maxWidth: '100%' }}>
            <PageSectionList
                title={title ? `${title} (${visibleCount})` : undefined}
                description={description}
                isEmpty={isEmpty}
                errorMessage={emptyLabel}
            >
                {filteredResources.map((resource) => (
                    <ResourcesPageListItem
                        key={resource._id}
                        resource={resource}
                        users={
                            resource.user_id ? [{ id: resource.user_id, user: usersById.get(resource.user_id) }] : []
                        }
                        isLoadingUsers={isLoadingUsers}
                        isUsersError={isUsersError}
                    />
                ))}
            </PageSectionList>
        </Box>
    );
}

export default ResourcesPageListView;
