import { CircularProgress, Tooltip, Typography } from '@mui/material';
import { IBLEditablePreview } from './BLEditable.models';

function BlEditableTextPreview({
    isLoading,
    isEditing,
    CustomPreview,
    valueToPreview,
    onIsEditing,
    placeholder = '',
    preserveWhitespace = false,
}: IBLEditablePreview<string>) {
    if (isLoading) return <CircularProgress size={18} />;
    if (CustomPreview) return isEditing ? null : CustomPreview;

    return (
        <Tooltip title="click to edit" placement="top-end">
            <Typography
                variant="body2"
                onClick={onIsEditing}
                sx={{
                    minHeight: 32,
                    px: 1,
                    py: 0.5,
                    mr: 1,
                    cursor: 'pointer',
                    whiteSpace: preserveWhitespace ? 'pre-wrap' : 'normal',
                    color: valueToPreview ? 'text.primary' : 'text.secondary',
                    borderRadius: 1,
                    '&:hover': { bgcolor: 'action.hover' },
                }}
            >
                {valueToPreview || placeholder}
            </Typography>
        </Tooltip>
    );
}

export default BlEditableTextPreview;
