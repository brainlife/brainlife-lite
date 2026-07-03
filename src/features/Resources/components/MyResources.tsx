import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import { useAuth } from '@/contexts/AuthContext';
import { resourceQueries } from '@/hooks/resourceQueries';
import { Alert, Box, Button, InputAdornment, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Plus, Search, Shield, Users } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useCallback, useMemo } from 'react';
import { getMyResources, getSharedResources, RESOURCE_REGISTRATION_DOCS_URL } from '../ResourcesPage.helpers';
import { useMyResourcesFilter } from '../hooks/useResourcesFilter';
import ResourceSection from './ResourceSection';
import ResourcesPageSkeleton from './ResourcesPageSkeleton';

function MyResources() {
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const { data, isLoading, isError } = useQuery(resourceQueries.list());
    const userId = auth.payload.sub?.toString() ?? undefined;

    const handleNewResourceClick = useCallback(() => {
        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to register a resource' });
            return;
        }
        window.open(RESOURCE_REGISTRATION_DOCS_URL, '_blank', 'noopener,noreferrer');
    }, [auth.payload.sub, enqueueSnackbar]);

    const myResources = useMemo(() => getMyResources(data?.resources, userId), [data?.resources, userId]);
    const sharedResources = useMemo(() => getSharedResources(data?.resources, userId), [data?.resources, userId]);

    const { searchTerm, setSearchTerm, filteredResources } = useMyResourcesFilter({
        mine: myResources,
        shared: sharedResources,
    });

    const hasNoResources = myResources.length === 0 && sharedResources.length === 0;

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Box sx={{ mb: 4 }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                        mb: 1,
                    }}
                >
                    <Typography variant="h5" color="primary.main" fontWeight={700}>
                        My Resources
                    </Typography>
                    <Button
                        onClick={handleNewResourceClick}
                        variant="contained"
                        disableElevation
                        size="small"
                        startIcon={<Plus size={16} />}
                        sx={{ flexShrink: 0 }}
                    >
                        New Resource
                    </Button>
                </Box>
                <Stack spacing={1}>
                    <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                        Private computing resources you own, administer, or have been granted access to. These are
                        available to your projects and are not shared with all Brainlife members.
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        To register a new resource, see{' '}
                        <Link
                            href={RESOURCE_REGISTRATION_DOCS_URL}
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
            </Box>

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
                        value={searchTerm}
                        onDebouncedChange={setSearchTerm}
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
                                filteredResources={filteredResources.mine}
                                searchTerm={searchTerm}
                                emptyMessage="You have not registered any private resources yet."
                            />
                            <ResourceSection
                                title="Shared Resources"
                                icon={<Users size={18} />}
                                resources={sharedResources}
                                filteredResources={filteredResources.shared}
                                searchTerm={searchTerm}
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

export default MyResources;
