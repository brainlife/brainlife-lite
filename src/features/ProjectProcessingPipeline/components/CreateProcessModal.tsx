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
import { FormEvent, ReactNode, useEffect, useState } from 'react';

function CreateProcessModal({
    open,
    isLoading,
    onClose,
    onSubmit,
    title = 'Name this process',
    submitLabel = 'Create',
    initialName = '',
    description,
}: {
    open: boolean;
    isLoading: boolean;
    onClose: () => void;
    onSubmit: (name: string) => void;
    title?: string;
    submitLabel?: string;
    initialName?: string;
    description?: ReactNode;
}) {
    const [name, setName] = useState(initialName);
    const trimmedName = name.trim();
    const showError = name.length > 0 && trimmedName.length === 0;

    useEffect(() => {
        if (!open) {
            setName('');
            return;
        }
        setName(initialName);
    }, [open, initialName]);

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
                            {title}
                        </Typography>
                    </DialogTitle>

                    <DialogContent sx={{ px: 2.5, pt: 0, pb: 2.5 }}>
                        {description ?? (
                            <>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ lineHeight: 1.55 }}
                                    gutterBottom
                                >
                                    Give this process a name so you can find it later.
                                </Typography>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ lineHeight: 1.55 }}
                                    gutterBottom
                                >
                                    Use this custom process to manually stage and run apps. You can do this either via
                                    the quick actions, or the process editor.
                                </Typography>
                            </>
                        )}
                        <FormControl fullWidth error={showError}>
                            <OutlinedInput
                                autoFocus
                                size="small"
                                placeholder="Custom Process name"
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
                            bgcolor: 'surfaceMuted',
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
                            {submitLabel}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </ThemeProvider>
    );
}

export default CreateProcessModal;
