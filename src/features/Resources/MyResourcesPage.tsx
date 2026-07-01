import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import { useAuth } from '@/contexts/AuthContext';
import { resourceQueries } from '@/hooks/resourceQueries';
import { IResource } from '@/models/Resource.model';
import { Alert, Box, InputAdornment, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Search, Shield, Users } from 'lucide-react';
import { ReactNode, useMemo, useState } from 'react';
import PublicResourceListItem from './components/PublicResourceListItem';
import ResourcesPageSkeleton from './components/ResourcesPageSkeleton';
import { getMyResources, getSharedResources } from './ResourcesPage.helpers';

const stickySectionHeaderSx = {
    position: 'sticky',
    top: 0,
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    py: 1.5,
    mb: 2,
    bgcolor: 'background.default',
    borderBottom: 1,
    borderColor: 'divider',
} as const;

type ResourceSectionProps = {
    title: string;
    icon: ReactNode;
    resources: IResource[];
    filteredResources: IResource[];
    searchTerm: string;
    emptyMessage: string;
    description?: string;
};

function ResourceSection({
    title,
    icon,
    resources,
    filteredResources,
    searchTerm,
    emptyMessage,
    description,
}: ResourceSectionProps) {
    const visibleCount = searchTerm === '' ? resources.length : filteredResources.length;
    const isEmpty = visibleCount === 0;

    return (
        <Box component="section" sx={{ mb: 4 }}>
            <Box sx={stickySectionHeaderSx}>
                <Box sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center' }}>{icon}</Box>
                <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{ flexGrow: 1, letterSpacing: 0.6, textTransform: 'uppercase' }}
                >
                    {title} ({visibleCount})
                </Typography>
                {description && (
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '12px' }}>
                        {description}
                    </Typography>
                )}
            </Box>
            {isEmpty && (
                <Typography color="warning" variant="body2" sx={{ py: 1 }}>
                    {searchTerm === '' ? emptyMessage : 'No resources found.'}
                </Typography>
            )}
            <Stack spacing={2}>
                {filteredResources.map((resource) => (
                    <PublicResourceListItem key={resource._id} resource={resource} />
                ))}
            </Stack>
        </Box>
    );
}

function filterResourcesBySearch(resources: IResource[], searchTerm: string): IResource[] {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (!normalizedSearch) return resources;

    return resources.filter((resource) => {
        const name = resource.name?.toLowerCase() ?? '';
        const description = resource.config?.desc?.toLowerCase() ?? '';
        return name.includes(normalizedSearch) || description.includes(normalizedSearch);
    });
}

function MyResourcesPage() {
    const { auth } = useAuth();
    const [nameSearch, setNameSearch] = useState('');
    const { data, isLoading, isError } = useQuery(resourceQueries.list());
    const userId = auth.payload.sub?.toString() ?? undefined;

    const myResources = useMemo(() => getMyResources(data?.resources, userId), [data?.resources, userId]);
    const sharedResources = useMemo(() => getSharedResources(data?.resources, userId), [data?.resources, userId]);

    const filteredMyResources = useMemo(
        () => filterResourcesBySearch(myResources, nameSearch),
        [myResources, nameSearch]
    );
    const filteredSharedResources = useMemo(
        () => filterResourcesBySearch(sharedResources, nameSearch),
        [nameSearch, sharedResources]
    );

    const hasNoResources = myResources.length === 0 && sharedResources.length === 0;

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Stack spacing={1} sx={{ mb: 4, maxWidth: 720 }}>
                <Typography variant="h5" color="primary.main" fontWeight={700}>
                    My Resources
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    Private computing resources you own, administer, or have been granted access to. These are available
                    to your projects and are not shared with all Brainlife members.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    To register a new resource, see{' '}
                    <Link
                        href="https://brainlife.io/docs/resources/register/"
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                        sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontWeight: 500 }}
                    >
                        Registering Resources
                        <ExternalLink size={14} />
                    </Link>
                    .
                </Typography>
            </Stack>

            {isError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    There was an error loading resources. Please refresh the page or try again later.
                </Alert>
            )}

            {!isError && (
                <Stack spacing={3}>
                    <InputDebounced
                        fullWidth
                        debounceMs={250}
                        value={nameSearch}
                        onDebouncedChange={setNameSearch}
                        placeholder="Search by name or description..."
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search size={18} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    {isLoading && <ResourcesPageSkeleton />}

                    {!isLoading && hasNoResources && (
                        <Alert severity="info">You do not have access to any private resources yet.</Alert>
                    )}

                    {!isLoading && !hasNoResources && (
                        <>
                            <ResourceSection
                                title="My Resources"
                                icon={<Shield size={18} />}
                                resources={myResources}
                                filteredResources={filteredMyResources}
                                searchTerm={nameSearch}
                                emptyMessage="You have not registered any private resources yet."
                            />
                            <ResourceSection
                                title="Shared Resources"
                                icon={<Users size={18} />}
                                resources={sharedResources}
                                filteredResources={filteredSharedResources}
                                searchTerm={nameSearch}
                                emptyMessage="You do not have access to any shared resources yet."
                                description="The following resources are enabled on projects that you are member of."
                            />
                        </>
                    )}
                </Stack>
            )}
        </Box>
    );
}

export default MyResourcesPage;
