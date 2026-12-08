import AppsPicker from '@/features/Apps/components/AppsPicker';
import useGetAppByIdImperative from '@/hooks/useGetAppByIdImperative';
import { IApp } from '@/models/App.model';
import { Button, DialogActions, DialogContent } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useState } from 'react';

function AddRuleModalSelectApp({ onNext, onClose }: { onNext: (app: IApp) => void; onClose: () => void }) {
    const { mutateAsync, isPending } = useGetAppByIdImperative();
    const { enqueueSnackbar } = useSnackbar();
    const [selectedApp, setSelectedApp] = useState<IApp>();

    const handleSelectApp = () => {
        mutateAsync(selectedApp?._id)
            .then((app) => {
                if (app) onNext(app);
            })
            .catch(() => enqueueSnackbar('Unable to load the selected app', { variant: 'error' }));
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
                <AppsPicker selectedAppId={selectedApp?._id} onSelectApp={setSelectedApp} />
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
                    onClick={handleSelectApp}
                    disabled={!selectedApp}
                    loading={isPending}
                    sx={{ maxWidth: '400px' }}
                    className="line-clamp-1"
                >
                    {selectedApp?.name ? `Continue with ${selectedApp?.name}` : 'Select App'}
                </Button>
            </DialogActions>
        </>
    );
}

export default AddRuleModalSelectApp;
