import AppsTable from '@/features/Apps/components/AppsTable';
import { appQueries } from '@/hooks/appQueries';
import useGetAppByIdImperative from '@/hooks/useGetAppByIdImperative';
import { IApp } from '@/models/App.model';
import { Box, Button, CircularProgress, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

function AddRuleModalSelectAppMui({ onNext, onClose }: { onNext: (app: IApp) => void; onClose: () => void }) {
    const { data: apps, isLoading: getAppsIsLoading, isError: getAppsIsError } = useQuery(appQueries.list());
    const { mutateAsync, isPending } = useGetAppByIdImperative();
    const [selectedApp, setSelectedApp] = useState<IApp>();

    const handleSelectApp = async () => {
        const app = await mutateAsync(selectedApp?._id);
        if (!app) return;
        onNext(app);
    };

    if (getAppsIsError) {
        return (
            <Typography color="error" variant="body1">
                There was an error getting apps. Please refresh the page and try again.
            </Typography>
        );
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Box sx={{ flex: 1, overflow: 'hidden' }}>
                {getAppsIsLoading ? (
                    <Skeleton variant="rectangular" width="100%" height="calc(100vh - 300px)" sx={{ mt: 3 }} />
                ) : (
                    <AppsTable
                        tableContainerProps={{
                            sx: {
                                width: '100%',
                                maxHeight: 'calc(100vh - 300px)',
                                overflowY: 'auto',
                            },
                        }}
                        stickyFooter={false}
                        numTotalItems={apps?.length || 0}
                        apps={apps || []}
                        onSelectItem={setSelectedApp}
                    />
                )}
            </Box>

            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    pt: 2,
                    borderTop: 1,
                    borderColor: 'divider',
                    mt: 2,
                }}
            >
                <Button variant="outlined" color="error" onClick={onClose} sx={{ minWidth: 120 }}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSelectApp}
                    disabled={selectedApp === undefined || isPending}
                    startIcon={isPending ? <CircularProgress size={16} /> : undefined}
                    sx={{ minWidth: 140 }}
                >
                    {isPending ? 'Loading...' : 'Select App'}
                </Button>
            </Box>
        </Box>
    );
}

export default AddRuleModalSelectAppMui;
