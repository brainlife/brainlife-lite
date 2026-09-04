import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import { useAuth } from '@/contexts/AuthContext';
import { resourceQueries } from '@/hooks/resourceQueries';
import { Alert, Box, Button, InputAdornment, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Plus, Search, Shield, ShieldCheck, Users } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    getAdministratedResources,
    getMyResources,
    getSharedResources,
    RESOURCE_REGISTRATION_DOCS_URL,
} from '../ResourcesPage.helpers';
import { useMyResourcesFilter } from '../hooks/useResourcesFilter';
import NewResourceModal from './NewResourceModal';
import ResourcesPageListView from './ResourcesPageListView';
import ResourcesPageSkeleton from './ResourcesPageSkeleton';

function MyResources() {
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const [searchParams, setSearchParams] = useSearchParams();
    const { data, isLoading, isError } = useQuery(resourceQueries.list());
    const userId = auth.payload.sub?.toString() ?? undefined;
    const [isNewResourceModalOpen, setIsNewResourceModalOpen] = useState(false);

    const handleNewResourceClick = useCallback(() => {
        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to register a resource' });
            return;
        }
        setIsNewResourceModalOpen(true);
    }, [auth.payload.sub, enqueueSnackbar]);

    // handle new=true search param when users click the "New Resource" plus button in the sidenav
    useEffect(() => {
        if (searchParams.get('new') !== 'true') return;

        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to register a resource' });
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
    }, [auth.payload.sub, enqueueSnackbar, searchParams, setSearchParams]);

    const myResources = useMemo(() => getMyResources(data?.resources, userId), [data?.resources, userId]);
    const administratedResources = useMemo(
        () => getAdministratedResources(data?.resources, userId),
        [data?.resources, userId]
    );
    const sharedResources = useMemo(() => getSharedResources(data?.resources, userId), [data?.resources, userId]);

    console.log({
        myResources,
        administratedResources,
        sharedResources,
    });

    const { searchTerm, setSearchTerm, filteredResources } = useMyResourcesFilter({
        mine: myResources,
        administrated: administratedResources,
        shared: sharedResources,
    });

    const hasNoResources =
        myResources.length === 0 && administratedResources.length === 0 && sharedResources.length === 0;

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
                    <Typography variant="h5" color="section.resources" fontWeight={700}>
                        My Resources
                    </Typography>
                    <Button
                        onClick={handleNewResourceClick}
                        variant="contained"
                        disableElevation
                        startIcon={<Plus size={16} />}
                        sx={{ flexShrink: 0 }}
                    >
                        New Resource
                    </Button>
                </Box>
                <Stack spacing={1}>
                    <Typography variant="body1" color="section.resources" sx={{ lineHeight: 1.7 }}>
                        Private computing resources you own, administer, or have been granted access to. These are
                        available to your projects and are not shared with all Brainlife members.
                    </Typography>
                    <Typography variant="body2" color="section.resources">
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
                            <ResourcesPageListView
                                title="My Resources"
                                icon={<Shield size={18} />}
                                resources={myResources}
                                filteredResources={filteredResources.mine}
                                searchTerm={searchTerm}
                                emptyMessage="You have not registered any private resources yet."
                            />
                            <ResourcesPageListView
                                title="Resources I Administrate"
                                icon={<ShieldCheck size={18} />}
                                resources={administratedResources}
                                filteredResources={filteredResources.administrated}
                                searchTerm={searchTerm}
                                emptyMessage="You do not administer any resources that you do not own."
                                description="Resources you do not own but have administrator access to."
                            />
                            <ResourcesPageListView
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

            <NewResourceModal isOpen={isNewResourceModalOpen} onClose={() => setIsNewResourceModalOpen(false)} />
        </Box>
    );
}

export default MyResources;
