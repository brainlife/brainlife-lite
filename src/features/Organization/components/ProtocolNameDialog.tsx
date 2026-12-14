import { FormEvent, useState } from 'react';
import { Alert, Button, Stack, TextField } from '@mui/material';
import BaseModal from '@/components/Layout/BaseModal';

export const MAX_NAME = 200;
export const MAX_DESC = 5000;

interface Props {
    title: string;
    description?: string;
    submitLabel: string;
    initialName?: string;
    /** undefined hides the description field */
    initialDesc?: string;
    pending: boolean;
    error?: string | null;
    onSubmit: (values: { name: string; desc: string }) => void;
    onClose: () => void;
}

/** Name (and optionally description) form shared by New protocol, Rename and Copy to lab. */
function ProtocolNameDialog({
    title,
    description,
    submitLabel,
    initialName = '',
    initialDesc,
    pending,
    error,
    onSubmit,
    onClose,
}: Props) {
    const [name, setName] = useState(initialName);
    const [desc, setDesc] = useState(initialDesc ?? '');
    const trimmed = name.trim();

    const handleFormSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (trimmed && !pending) onSubmit({ name: trimmed, desc: desc.trim() });
    };

    return (
        <BaseModal
            open
            onClose={onClose}
            title={title}
            description={description}
            component="form"
            onSubmit={handleFormSubmit}
            body={
                <Stack spacing={2}>
                    <TextField
                        label="Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        slotProps={{ htmlInput: { maxLength: MAX_NAME } }}
                        required
                        autoFocus
                        size="small"
                    />
                    {initialDesc !== undefined ? (
                        <TextField
                            label="Description"
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            slotProps={{ htmlInput: { maxLength: MAX_DESC } }}
                            multiline
                            minRows={2}
                            size="small"
                        />
                    ) : null}
                    {error ? <Alert severity="error">{error}</Alert> : null}
                </Stack>
            }
            actions={
                <>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="contained" disabled={!trimmed || pending}>
                        {submitLabel}
                    </Button>
                </>
            }
        />
    );
}

export default ProtocolNameDialog;
