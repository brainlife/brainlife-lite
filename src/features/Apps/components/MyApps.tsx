import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import { useAuth } from '@/contexts/AuthContext';
import { sortAppsByName } from '@/features/Apps/AppsPage.helpers';
import useAppsFilter from '@/features/Apps/hooks/useAppsFilter';
import { appQueries } from '@/hooks/appQueries';
import { Alert, Box, Button, InputAdornment, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppsPageListView from './AppsPageListView';
import AppsPageSkeleton from './AppsPageSkeleton';
import NewAppModal from './NewAppModal';

function MyApps() {
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const [searchParams, setSearchParams] = useSearchParams();
    const userId = auth.payload.sub?.toString() ?? undefined;
    const { data, isLoading, isError } = useQuery(appQueries.byUserId(userId));
    const [isNewAppModalOpen, setIsNewAppModalOpen] = useState(false);

    const handleNewAppClick = useCallback(() => {
        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create an app' });
            return;
        }
        setIsNewAppModalOpen(true);
    }, [auth.payload.sub, enqueueSnackbar]);

    useEffect(() => {
        if (searchParams.get('new') !== 'true') return;

        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create an app' });
        } else {
            setIsNewAppModalOpen(true);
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

    const myApps = useMemo(() => sortAppsByName(data?.apps ?? []), [data?.apps]);
    const { searchTerm, setSearchTerm, filteredApps } = useAppsFilter(myApps);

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
                    <Typography variant="h5" color="section.apps" fontWeight={700}>
                        My Apps
                    </Typography>
                    <Button
                        onClick={handleNewAppClick}
                        variant="contained"
                        disableElevation
                        startIcon={<Plus size={16} />}
                        sx={{ flexShrink: 0 }}
                    >
                        New App
                    </Button>
                </Box>
                <Typography variant="body1" color="section.apps" sx={{ lineHeight: 1.7 }}>
                    Apps you maintain. Apps process data, taking in specific datatypes as input and producing resulting
                    datatypes.
                </Typography>
            </Box>

            {isError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    There was an error loading apps. Please refresh the page or try again later.
                </Alert>
            )}

            {!isError && (
                <Stack spacing={3}>
                    <InputDebounced
                        fullWidth
                        debounceMs={250}
                        value={searchTerm}
                        onDebouncedChange={setSearchTerm}
                        placeholder="Search by name..."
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

                    {isLoading && <AppsPageSkeleton />}

                    {!isLoading && myApps.length === 0 && (
                        <Alert severity="info">You do not maintain any apps yet.</Alert>
                    )}

                    {!isLoading && myApps.length > 0 && (
                        <AppsPageListView
                            apps={myApps}
                            filteredApps={filteredApps}
                            searchTerm={searchTerm}
                            emptyMessage="You do not maintain any apps yet."
                        />
                    )}
                </Stack>
            )}

            <NewAppModal isOpen={isNewAppModalOpen} onClose={() => setIsNewAppModalOpen(false)} />
        </Box>
    );
}

export default MyApps;
