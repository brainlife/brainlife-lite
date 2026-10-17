import { IAvatarProfileUser } from '@/components/Avatar/AvatarProfile';
import Page from '@/components/Layout/Page';
import PageSection from '@/components/Layout/PageSection';
import { resourceQueries } from '@/hooks/resourceQueries';
import { userQueries } from '@/hooks/userQueries';
import { Alert, Box, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import { useMemo } from 'react';
import { getPublicResources, RESOURCE_REGISTRATION_DOCS_URL } from '../ResourcesPage.helpers';
import useResourcesFilter from '../hooks/useResourcesFilter';
import ResourcesFilters from './ResourcesFilters';
import ResourcesPageListView from './ResourcesPageListView';
import ResourcesPageSkeleton from './ResourcesPageSkeleton';

function PublicResources() {
    const { data, isLoading, isError } = useQuery(resourceQueries.list());
    const publicResources = useMemo(() => getPublicResources(data?.resources), [data?.resources]);
    const userIds = useMemo(
        () =>
            [
                ...new Set(
                    publicResources
                        .map((resource) => resource.user_id)
                        .filter((userId): userId is string => Boolean(userId))
                ),
            ].sort(),
        [publicResources]
    );
    const {
        data: usersData,
        isLoading: isLoadingUsers,
        isError: isUsersError,
    } = useQuery(userQueries.byIds.ids(userIds, false));
    const usersById = useMemo(() => {
        const usersById = new Map<string, IAvatarProfileUser>();

        for (const profile of usersData?.profiles ?? []) {
            const user = {
                fullname: profile.fullname,
                username: profile.username,
                email: profile.email,
                avatar: profile.avatar,
                bio: profile.profile?.public?.bio,
                institution: profile.profile?.public?.institution,
            };
            if (profile.sub != null) usersById.set(String(profile.sub), user);
            if (profile._id) usersById.set(profile._id, user);
        }

        return usersById;
    }, [usersData?.profiles]);
    const { searchTerm, setSearchTerm, status, setStatus, filteredResources, filtersActive } =
        useResourcesFilter(publicResources);
    const filteredCount = filteredResources.length;
    const totalCount = publicResources.length;
    const resourceCountLabel =
        filteredCount === totalCount
            ? `${filteredCount} resource${filteredCount === 1 ? '' : 's'}`
            : `Showing ${filteredCount} of ${totalCount} resources`;

    return (
        <Page
            title="Public Resources"
            description={
                <>
                    <Typography variant="body1" color="text.secondary">
                        Computing resources available to all Brainlife members. Apps run on these clusters and servers
                        when you submit processing jobs.
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        To register your own resources, see{' '}
                        <Link
                            href={RESOURCE_REGISTRATION_DOCS_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            underline="hover"
                            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
                        >
                            Registering Resources
                            <ExternalLink size={14} />
                        </Link>
                        .
                    </Typography>
                </>
            }
        >
            {isError && (
                <Alert severity="error">
                    There was an error loading resources. Please refresh the page or try again later.
                </Alert>
            )}

            {!isError && (
                <Stack spacing={2}>
                    <PageSection>
                        <ResourcesFilters
                            searchTerm={searchTerm}
                            setSearchTerm={setSearchTerm}
                            status={status}
                            setStatus={setStatus}
                        />
                    </PageSection>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                            {resourceCountLabel}
                        </Typography>
                    </Box>

                    {isLoading && <ResourcesPageSkeleton />}

                    {!isLoading && (
                        <ResourcesPageListView
                            resources={publicResources}
                            filteredResources={filteredResources}
                            searchTerm={searchTerm}
                            filtersActive={filtersActive}
                            emptyMessage="No public resources are available yet."
                            usersById={usersById}
                            isLoadingUsers={isLoadingUsers}
                            isUsersError={isUsersError}
                        />
                    )}
                </Stack>
            )}
        </Page>
    );
}

export default PublicResources;
