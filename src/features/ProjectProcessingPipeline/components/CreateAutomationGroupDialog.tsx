import BaseModal from '@/components/Layout/BaseModal';
import { Button, TextField } from '@mui/material';
import { FormEvent, useEffect, useState } from 'react';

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

    const handleClose = () => {
        if (isSubmitting) return;
        onClose();
    };

    const handleSubmit = (event?: FormEvent) => {
        event?.preventDefault();
        const trimmedName = name.trim();
        if (!trimmedName || isSubmitting) return;
        onSubmit(trimmedName);
    };

    return (
        <BaseModal
            open={isOpen}
            onClose={handleClose}
            maxWidth="xs"
            title="Create automation group"
            component="form"
            onSubmit={handleSubmit}
            body={
                <TextField
                    autoFocus
                    fullWidth
                    label="Group name"
                    placeholder="My fMRI Preprocessing group"
                    margin="dense"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    disabled={isSubmitting}
                />
            }
            actions={
                <>
                    <Button
                        size="small"
                        onClick={handleClose}
                        disabled={isSubmitting}
                        color="inherit"
                        sx={{ color: 'text.secondary' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        size="small"
                        variant="contained"
                        disableElevation
                        disabled={!name.trim()}
                        loading={isSubmitting}
                    >
                        Create
                    </Button>
                </>
            }
        />
    );
}

export default CreateAutomationGroupDialog;
