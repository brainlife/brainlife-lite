import AppsTable from '@/features/Apps/components/AppsTable';
import { appQueries } from '@/hooks/appQueries';
import { IApp, IAppWithInputOutputDatatypes } from '@/models/App.model';
import type { ProcessGraphDataNode } from '@/features/ProjectProcessEditor/processEditor.types';
import { Box, Button, DialogActions, DialogContent, Skeleton, Typography } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { getIncompatibleAppIds } from './ProcessEditorAddAppModal.utils';

function ProcessEditorAddAppModalSelectApp({
    dataNodes,
    onClose,
    onNext,
}: {
    dataNodes: ProcessGraphDataNode[];
    onClose: () => void;
    onNext: (app: IAppWithInputOutputDatatypes) => void;
}) {
    const [selectedApp, setSelectedApp] = useState<IApp>();
    const [isPending, setIsPending] = useState(false);
    const queryClient = useQueryClient();
    const { data: apps, isLoading: appsIsLoading } = useQuery(appQueries.list());

    const disabledAppIds = useMemo(() => getIncompatibleAppIds(apps ?? [], dataNodes), [apps, dataNodes]);

    const handleSelectApp = async () => {
        if (!selectedApp?._id) return;
        setIsPending(true);
        try {
            const app = await queryClient.fetchQuery(appQueries.detail(selectedApp._id));
            if (!app) return;
            onNext(app);
        } finally {
            setIsPending(false);
        }
    };

    return (
        <>
            <DialogContent sx={{ padding: '0 6rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ flex: 1, width: '100%' }}>
                    {appsIsLoading ? (
                        <Skeleton
                            sx={{ transformOrigin: '0 0', transform: 'none', mt: '4rem' }}
                            width="100%"
                            height="calc(100vh - 300px)"
                        />
                    ) : dataNodes.length === 0 ? (
                        <Box sx={{ fontSize: '12px', mt: 4 }}>
                            <Typography component="span" color="warning.main">
                                This process needs data in order to add apps. Exit this window and click the{' '}
                                <b>+ Data</b> button to get started.
                            </Typography>
                        </Box>
                    ) : (
                        <AppsTable
                            tableContainerProps={{
                                sx: { height: `calc(100vh - 300px)` },
                            }}
                            disabledIds={disabledAppIds}
                            onSelectItem={setSelectedApp}
                        />
                    )}
                </Box>
            </DialogContent>
            <DialogActions
                sx={{
                    padding: '1rem 6rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    backgroundColor: 'background.paper',
                }}
            >
                <Button variant="outlined" color="error" onClick={onClose} sx={{ width: '250px' }}>
                    Cancel
                </Button>
                <Box>
                    <Typography sx={{ color: 'text.secondary', fontSize: '12px', textAlign: 'center', px: 4 }}>
                        Use the table to select the app you want to add. You can group and filter by different fields.{' '}
                        <b>Only apps compatible with data in this process will be selectable.</b>
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSelectApp}
                    disabled={selectedApp === undefined}
                    disableElevation
                    loading={isPending}
                    sx={{ width: '250px' }}
                >
                    Select App
                </Button>
            </DialogActions>
        </>
    );
}

export default ProcessEditorAddAppModalSelectApp;
