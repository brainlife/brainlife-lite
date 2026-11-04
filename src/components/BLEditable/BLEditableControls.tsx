import { IconButton, Stack, Tooltip } from '@mui/material';
import { Check, Pencil, X } from 'lucide-react';

export interface IBLEditableControls {
    isEditing: boolean;
    onIsEditing: (value: boolean) => void;
    onSave: () => void;
    onCancel: () => void;
    isLoading: boolean;
}

function BLEditableControls({ isEditing, onIsEditing, onSave, onCancel, isLoading }: IBLEditableControls) {
    if (isLoading) return null;

    if (isEditing) {
        return (
            <Stack direction="row" spacing={0.5}>
                <IconButton aria-label="save" color="success" size="small" onClick={onSave}>
                    <Check size={18} />
                </IconButton>
                <IconButton aria-label="cancel" color="error" size="small" onClick={onCancel}>
                    <X size={18} />
                </IconButton>
            </Stack>
        );
    }

    return (
        <Tooltip title="Click to edit">
            <IconButton aria-label="edit" color="warning" size="small" onClick={() => onIsEditing(true)}>
                <Pencil size={18} />
            </IconButton>
        </Tooltip>
    );
}

export default BLEditableControls;
