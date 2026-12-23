import { IAvatarProfileUser } from '@/domains/user/AvatarProfile';
import InputDebounced from '@/ui/InputDebounced';
import CatalogLayout from '@/ui/Layout/CatalogLayout';
import { formatResultCount } from '@/ui/Layout/formatResultCount';
import { useAuth } from '@/app/AuthContext';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { userQueries } from '@/domains/user/userQueries';
import { Button, InputAdornment, Link, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Plus, Search } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { canCreateResource, RESOURCE_REGISTRATION_DOCS_URL } from '../ResourcesPage.helpers';
import { getAdministratedResources, getMyResources, getSharedResources } from '@/domains/resource/Resource.helpers';
import { useMyResourcesFilter } from '../hooks/useResourcesFilter';
import MyResourcesFilters from './MyResourcesFilters';
import NewResourceModal from '@/domains/resource/NewResourceModal';
import ResourcesPageListView from './ResourcesPageListView';
import ResourcesPageSkeleton from './ResourcesPageSkeleton';
import OrganizationResourcesList from '../Organizations/OrganizationResourcesList';
import { splitOrganizationResources } from '../Organizations/ResourceOrganization.helpers';

function MyResources() {
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const [searchParams, setSearchParams] = useSearchParams();
    const { data, isLoading, isError } = useQuery(resourceQueries.list());
    const userId = auth.payload.sub?.toString() ?? undefined;
    const [isNewResourceModalOpen, setIsNewResourceModalOpen] = useState(false);
    const canCreate = canCreateResource(auth.payload.scopes?.amaretti);

    const handleNewResourceClick = useCallback(() => {
        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to register a resource' });
            return;
        }
        if (!canCreate) {
            enqueueSnackbar({ variant: 'error', message: 'You do not have permission to register a resource' });
            return;
        }
        setIsNewResourceModalOpen(true);
    }, [auth.payload.sub, canCreate, enqueueSnackbar]);

    // handle new=true search param when users click the "New Resource" plus button in the sidenav
    useEffect(() => {
        if (searchParams.get('new') !== 'true') return;

        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to register a resource' });
        } else if (!canCreate) {
            enqueueSnackbar({ variant: 'error', message: 'You do not have permission to register a resource' });
        } else {
            setIsNewResourceModalOpen(true);
        }

        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.delete('new');
                return next;
            },
            { replace: true }
        );
    }, [auth.payload.sub, canCreate, enqueueSnackbar, searchParams, setSearchParams]);

    // an organization's private resources get their own lists, out of My, Administrated and Shared
    const { organizationResources, otherResources } = useMemo(
        () => splitOrganizationResources(data?.resources),
        [data?.resources]
    );
    const myResources = useMemo(() => getMyResources(otherResources, userId), [otherResources, userId]);
    const administratedResources = useMemo(
        () => getAdministratedResources(otherResources, userId),
        [otherResources, userId]
    );
    const sharedResources = useMemo(() => getSharedResources(otherResources, userId), [otherResources, userId]);
    const referencedUserIds = useMemo(() => {
        const userIds = new Set<string>();

        [...myResources, ...administratedResources, ...sharedResources, ...organizationResources].forEach(
            (resource) => {
                if (resource.user_id) userIds.add(resource.user_id);
                (resource.admins ?? []).forEach((adminId) => {
                    if (adminId) userIds.add(adminId);
                });
            }
        );

        return Array.from(userIds).sort();
    }, [myResources, administratedResources, sharedResources, organizationResources]);
    const {
        data: usersData,
        isLoading: isLoadingUsers,
        isError: isUsersError,
    } = useQuery(userQueries.byIds.ids(referencedUserIds));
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

    const { filters, setFilters, clearFilters, filteredResources, filtersActive } = useMyResourcesFilter({
        mine: myResources,
        administrated: administratedResources,
        shared: sharedResources,
        organization: organizationResources,
    });

    const hasNoResources =
        !isLoading &&
        !isError &&
        myResources.length === 0 &&
        administratedResources.length === 0 &&
        sharedResources.length === 0 &&
        organizationResources.length === 0;
    const totalCount =
        myResources.length + administratedResources.length + sharedResources.length + organizationResources.length;
    const filteredCount =
        filteredResources.mine.length +
        filteredResources.administrated.length +
        filteredResources.shared.length +
        filteredResources.organization.length;

    return (
        <>
            <CatalogLayout
                title="My Resources"
                description="Private computing resources you own, administer, or have been granted access to. These are available to your projects and are not shared with all brainlife.io members."
                action={
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Link
                            href={RESOURCE_REGISTRATION_DOCS_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            underline="hover"
                            variant="body2"
                            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
                        >
                            Registering resources
                            <ExternalLink size={14} />
                        </Link>
                        {canCreate ? (
                            <Button
                                onClick={handleNewResourceClick}
                                variant="contained"
                                size="small"
                                startIcon={<Plus size={16} />}
                            >
                                Resource
                            </Button>
                        ) : undefined}
                    </Stack>
                }
                error={
                    isError
                        ? 'There was an error loading resources. Please refresh the page or try again later.'
                        : undefined
                }
                empty={!isError && hasNoResources ? 'You do not have access to any private resources yet.' : undefined}
                filters={
                    <Stack spacing={1.25}>
                        <InputDebounced
                            fullWidth
                            size="small"
                            debounceMs={250}
                            value={filters.search}
                            onDebouncedChange={(search) => setFilters({ ...filters, search })}
                            placeholder="Search by name or description..."
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search size={16} />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />
                        <MyResourcesFilters
                            filters={filters}
                            userIds={referencedUserIds}
                            isLoadingUsers={isLoading || isLoadingUsers}
                            onFiltersChange={setFilters}
                            onClearFilters={clearFilters}
                        />
                    </Stack>
                }
                countLabel={formatResultCount(filteredCount, totalCount, 'resource')}
            >
                {isLoading && <ResourcesPageSkeleton />}
                {!isLoading && (
                    <>
                        <ResourcesPageListView
                            title="My Resources"
                            resources={myResources}
                            filteredResources={filteredResources.mine}
                            searchTerm={filters.search}
                            filtersActive={filtersActive}
                            emptyMessage="You have not registered any private resources yet."
                            usersById={usersById}
                            isLoadingUsers={isLoadingUsers}
                            isUsersError={isUsersError}
                        />
                        <ResourcesPageListView
                            title="Resources I Administrate"
                            resources={administratedResources}
                            filteredResources={filteredResources.administrated}
                            searchTerm={filters.search}
                            filtersActive={filtersActive}
                            emptyMessage="You do not administer any resources that you do not own."
                            description="Resources you do not own but have administrator access to"
                            usersById={usersById}
                            isLoadingUsers={isLoadingUsers}
                            isUsersError={isUsersError}
                        />
                        <ResourcesPageListView
                            title="Shared Resources"
                            resources={sharedResources}
                            filteredResources={filteredResources.shared}
                            searchTerm={filters.search}
                            filtersActive={filtersActive}
                            emptyMessage="You do not have access to any shared resources yet."
                            description="Resources that are enabled on projects that you are part of"
                            usersById={usersById}
                            isLoadingUsers={isLoadingUsers}
                            isUsersError={isUsersError}
                        />
                        <OrganizationResourcesList
                            resources={organizationResources}
                            filteredResources={filteredResources.organization}
                            searchTerm={filters.search}
                            filtersActive={filtersActive}
                            usersById={usersById}
                            isLoadingUsers={isLoadingUsers}
                            isUsersError={isUsersError}
                        />
                    </>
                )}
            </CatalogLayout>
            <NewResourceModal
                isOpen={isNewResourceModalOpen}
                onClose={() => setIsNewResourceModalOpen(false)}
                userSub={userId}
            />
        </>
    );
}

export default MyResources;
