import AppsTable from '@/features/Apps/components/AppsTable';
import useGetAppByIdImperative from '@/hooks/useGetAppByIdImperative';
import { IApp } from '@/models/App.model';
import { Box, Button, DialogActions, DialogContent } from '@mui/material';
import { useState } from 'react';

function AddRuleModalSelectAppMui({ onNext, onClose }: { onNext: (app: IApp) => void; onClose: () => void }) {
    const { mutateAsync, isPending } = useGetAppByIdImperative();
    const [selectedApp, setSelectedApp] = useState<IApp>();

    const handleSelectApp = async () => {
        const app = await mutateAsync(selectedApp?._id);
        if (!app) return;
        onNext(app);
    };

    return (
        <>
            <DialogContent
                sx={{
                    mx: '4rem',
                    padding: 0,
                    scrollbarColor: 'lightgray white',
                }}
            >
                <Box sx={{ width: '100%' }}>
                    <AppsTable stickyFooter={false} onSelectItem={setSelectedApp} />
                </Box>
            </DialogContent>
            <DialogActions
                sx={{
                    justifyContent: 'space-between',
                    display: 'flex',
                    my: 0,
                    padding: '0rem 1rem 1.5rem 1rem',
                    mx: '4rem',
                }}
            >
                <Button variant="outlined" color="error" onClick={onClose} sx={{ width: '120px' }}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSelectApp}
                    disabled={!selectedApp}
                    disableElevation
                    loading={isPending}
                    sx={{ width: '140px' }}
                >
                    Select App
                </Button>
            </DialogActions>
        </>
    );
}

export default AddRuleModalSelectAppMui;
