import themeMui from '@/themeMui';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    FormHelperText,
    OutlinedInput,
    ThemeProvider,
    Typography,
} from '@mui/material';
import { FormEvent, useEffect, useState } from 'react';

function CreateProcessModal({
    open,
    isLoading,
    onClose,
    onSubmit,
}: {
    open: boolean;
    isLoading: boolean;
    onClose: () => void;
    onSubmit: (name: string) => void;
}) {
    const [name, setName] = useState('');
    const trimmedName = name.trim();
    const showError = name.length > 0 && trimmedName.length === 0;

    useEffect(() => {
        if (!open) setName('');
    }, [open]);

    const handleClose = () => {
        if (isLoading) return;
        onClose();
    };

    const handleSubmit = (event?: FormEvent) => {
        event?.preventDefault();
        if (!trimmedName || isLoading) return;
        onSubmit(trimmedName);
    };

    return (
        <ThemeProvider theme={themeMui}>
            <Dialog
                open={open}
                onClick={(event) => event.stopPropagation()}
                onClose={handleClose}
                maxWidth="xs"
                fullWidth
                slotProps={{ paper: { elevation: 0, sx: { borderRadius: 0.5 } } }}
            >
                <form
                    onSubmit={handleSubmit}
                    onClick={(event) => event.stopPropagation()}
                    onMouseDown={(event) => event.stopPropagation()}
                >
                    <DialogTitle sx={{ px: 2.5, pt: 2.5, pb: 1 }}>
                        <Typography
                            variant="subtitle1"
                            component="div"
                            sx={{ fontWeight: 600, lineHeight: 1.35, pr: 1 }}
                        >
                            Name this process
                        </Typography>
                    </DialogTitle>

                    <DialogContent sx={{ px: 2.5, pt: 0, pb: 2.5 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.55 }}>
                            Give this process a name so you can find it later. You can stage data and run apps on a
                            subject/session from the process editor.
                        </Typography>
                        <FormControl fullWidth error={showError}>
                            <OutlinedInput
                                autoFocus
                                size="small"
                                placeholder="Process name"
                                value={name}
                                disabled={isLoading}
                                onChange={(event) => setName(event.target.value)}
                            />
                            {showError && <FormHelperText>Name is required</FormHelperText>}
                        </FormControl>
                    </DialogContent>

                    <Divider />

                    <DialogActions
                        sx={{
                            px: 2.5,
                            py: 1.5,
                            gap: 1,
                            bgcolor: 'grey.50',
                        }}
                    >
                        <Button
                            size="small"
                            onClick={handleClose}
                            disabled={isLoading}
                            color="inherit"
                            sx={{ color: 'text.secondary' }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            size="small"
                            variant="contained"
                            color="primary"
                            disableElevation
                            disabled={!trimmedName}
                            loading={isLoading}
                        >
                            Create
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </ThemeProvider>
    );
}

export default CreateProcessModal;
