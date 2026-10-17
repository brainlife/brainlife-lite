import BaseModal from '@/components/Layout/BaseModal';
import themeMui from '@/themeMui';
import { Button, FormControl, FormHelperText, OutlinedInput, ThemeProvider, Typography } from '@mui/material';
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
            <BaseModal
                open={open}
                onClose={handleClose}
                onClick={(event) => event.stopPropagation()}
                onMouseDown={(event) => event.stopPropagation()}
                maxWidth="xs"
                title={title}
                component="form"
                onSubmit={handleSubmit}
                body={
                    <>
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
                    </>
                }
                actions={
                    <>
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
                    </>
                }
            />
        </ThemeProvider>
    );
}

export default CreateProcessModal;
