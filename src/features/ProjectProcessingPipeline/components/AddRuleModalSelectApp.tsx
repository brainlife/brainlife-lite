import { useAuth } from '@/app/AuthContext';
import AppsPicker from '@/composites/AppsPicker/AppsPicker';
import useGetAppByIdImperative from '@/domains/app/useGetAppByIdImperative';
import { IApp } from '@/domains/app/App.model';
import { Button, DialogActions, DialogContent } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { lineClampSx } from '@/ui/sx.helpers';

function AddRuleModalSelectApp({ onNext, onClose }: { onNext: (app: IApp) => void; onClose: () => void }) {
    const { auth } = useAuth();
    const { mutateAsync, isPending } = useGetAppByIdImperative();
    const { enqueueSnackbar } = useSnackbar();
    const [selectedApp, setSelectedApp] = useState<IApp>();

    const handleSelectApp = async () => {
        let app;
        try {
            app = await mutateAsync(selectedApp?._id);
        } catch (error) {
            console.error(error);
            enqueueSnackbar('Unable to load the selected app', { variant: 'error' });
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
            <DialogContent
                sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    boxSizing: 'border-box',
                    padding: 0,
                }}
            >
                <AppsPicker
                    userId={auth.payload.sub?.toString()}
                    selectedAppId={selectedApp?._id}
                    onSelectApp={setSelectedApp}
                />
            </DialogContent>
            <DialogActions
                sx={{
                    padding: '1rem 4rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    backgroundColor: 'surfaceMuted',
                }}
            >
                <Button color="error" onClick={onClose} sx={{ width: '120px' }}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={() => void handleSelectApp()}
                    disabled={!selectedApp}
                    loading={isPending}
                    sx={{ maxWidth: '400px', ...lineClampSx(1) }}
                >
                    {selectedApp?.name ? `Continue with ${selectedApp?.name}` : 'Select App'}
                </Button>
            </DialogActions>
        </>
    );
}

export default AddRuleModalSelectApp;
