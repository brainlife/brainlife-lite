import AppsTable from '@/features/Apps/components/AppsTable';
import useGetAppByIdImperative from '@/hooks/useGetAppByIdImperative';
import { IApp } from '@/models/App.model';
import { Box, Button, DialogActions, DialogContent } from '@mui/material';
import { useState } from 'react';

function AddRuleModalSelectApp({ onNext, onClose }: { onNext: (app: IApp) => void; onClose: () => void }) {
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
                    padding: '0 6rem',
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    boxSizing: 'border-box',
                }}
            >
                <Box sx={{ width: '100%' }}>
                    <AppsTable
                        onSelectItem={setSelectedApp}
                        tableContainerProps={{
                            sx: { height: `calc(100vh - 300px)` },
                        }}
                    />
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

export default AddRuleModalSelectApp;
