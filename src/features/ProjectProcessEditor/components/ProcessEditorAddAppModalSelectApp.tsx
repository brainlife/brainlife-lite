import AppsPicker from '@/features/Apps/components/AppsPicker';
import useAllApps from '@/features/Apps/hooks/useAllApps';
import { appQueries } from '@/domains/app/appQueries';
import { IApp, IAppWithInputOutputDatatypes } from '@/domains/app/App.model';
import type { ProcessGraphDataNode } from '@/features/ProjectProcessEditor/processEditor.types';
import { Box, Button, DialogActions, DialogContent, Typography } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';
import { getIncompatibleAppIds } from './ProcessEditorAddAppModal.utils';

function ProcessEditorAddAppModalSelectApp({
    userId,
    dataNodes,
    onClose,
    onNext,
}: {
    userId: string | undefined;
    dataNodes: ProcessGraphDataNode[];
    onClose: () => void;
    onNext: (app: IAppWithInputOutputDatatypes) => void;
}) {
    const [selectedApp, setSelectedApp] = useState<IApp>();
    const [isPending, setIsPending] = useState(false);
    const queryClient = useQueryClient();
    const { enqueueSnackbar } = useSnackbar();
    const { apps } = useAllApps(userId);

    const disabledAppIds = useMemo(() => getIncompatibleAppIds(apps, dataNodes), [apps, dataNodes]);

    const handleSelectApp = async () => {
        if (!selectedApp?._id) return;
        setIsPending(true);
        let app;
        try {
            app = await queryClient.fetchQuery(appQueries.detail(selectedApp._id));
        } catch (error) {
            console.error(error);
            enqueueSnackbar('Unable to load the selected app', { variant: 'error' });
        } finally {
            setIsPending(false);
        }
        if (!app) return;
        try {
            onNext(app);
        } catch (error) {
            console.error(error);
            enqueueSnackbar('Unable to continue with the selected app', { variant: 'error' });
        }
    };

    return (
        <>
            <DialogContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0 }}>
                {dataNodes.length === 0 ? (
                    <Box sx={{ fontSize: 'data.fontSize', mt: 4, px: 4 }}>
                        <Typography component="span" color="warning.main">
                            This process needs data in order to add apps. Exit this window and click the <b>+ Data</b>{' '}
                            button to get started.
                        </Typography>
                    </Box>
                ) : (
                    <AppsPicker
                        userId={userId}
                        selectedAppId={selectedApp?._id}
                        disabledAppIds={disabledAppIds}
                        onSelectApp={setSelectedApp}
                    />
                )}
            </DialogContent>
            <DialogActions
                sx={{
                    padding: '1rem 4rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    backgroundColor: 'surfaceMuted',
                }}
            >
                <Button color="error" onClick={onClose}>
                    Cancel
                </Button>
                <Box>
                    <Typography sx={{ color: 'text.secondary', fontSize: 'data.fontSize', textAlign: 'center', px: 4 }}>
                        Use the filters to find the app you want to add, then click it to select it.{' '}
                        <b>Only apps compatible with data in this process will be selectable.</b>
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={() => void handleSelectApp()}
                    disabled={!selectedApp}
                    loading={isPending}
                    sx={{ width: '400px' }}
                    className="line-clamp-1"
                >
                    {selectedApp ? `Continue with ${selectedApp.name}` : 'Select App'}
                </Button>
            </DialogActions>
        </>
    );
}

export default ProcessEditorAddAppModalSelectApp;
