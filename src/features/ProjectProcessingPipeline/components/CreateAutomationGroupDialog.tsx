import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, TextField } from '@mui/material';
import { useEffect, useState } from 'react';

function CreateAutomationGroupDialog({
    isOpen,
    isSubmitting,
    onClose,
    onSubmit,
}: {
    isOpen: boolean;
    isSubmitting: boolean;
    onClose: () => void;
    onSubmit: (name: string) => void;
}) {
    const [name, setName] = useState('');

    useEffect(() => {
        if (isOpen) setName('');
    }, [isOpen]);

    const handleSubmit = () => {
        const trimmedName = name.trim();
        if (!trimmedName) return;
        onSubmit(name.trim());
    };

    return (
        <Dialog
            open={isOpen}
            onClose={isSubmitting ? undefined : onClose}
            fullWidth
            maxWidth="xs"
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: { borderRadius: 0.5 },
                },
            }}
        >
            <DialogTitle sx={{ px: 2.5, pt: 2.5, pb: 1 }}>Create automation group</DialogTitle>
            <DialogContent sx={{ px: 2.5, pt: 0, pb: 2.5 }}>
                <TextField
                    autoFocus
                    fullWidth
                    label="Group name"
                    placeholder="My fMRI Preprocessing group"
                    margin="dense"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault();
                            handleSubmit();
                        }
                    }}
                    disabled={isSubmitting}
                />
            </DialogContent>

            <Divider />

            <DialogActions
                sx={{
                    px: 2.5,
                    py: 1.5,
                    gap: 1,
                    bgcolor: 'surfaceMuted',
                }}
            >
                <Button
                    size="small"
                    onClick={onClose}
                    disabled={isSubmitting}
                    color="inherit"
                    sx={{ color: 'text.secondary' }}
                >
                    Cancel
                </Button>
                <Button
                    size="small"
                    variant="contained"
                    disableElevation
                    disabled={!name.trim()}
                    loading={isSubmitting}
                    onClick={handleSubmit}
                >
                    Create
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default CreateAutomationGroupDialog;
