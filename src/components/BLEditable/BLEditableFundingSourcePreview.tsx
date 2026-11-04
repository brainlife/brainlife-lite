import { IFunding } from '@models/Publication.model';
import { CircularProgress, Stack, Tooltip, Typography } from '@mui/material';
import { IBLEditablePreview } from './BLEditable.models';

function BlEditableFundingSourcePreview({ isLoading, valueToPreview, onIsEditing }: IBLEditablePreview<IFunding>) {
    if (isLoading) return <CircularProgress size={18} />;

    return (
        <Tooltip title="Click to edit" placement="top-end">
            <Stack
                direction="row"
                spacing={1}
                onClick={onIsEditing}
                sx={{
                    minHeight: 32,
                    alignItems: 'center',
                    cursor: 'pointer',
                    borderRadius: 1,
                    px: 1,
                    '&:hover': { bgcolor: 'action.hover' },
                }}
            >
                <Typography variant="caption" color="text.secondary">
                    Funder
                </Typography>
                <Typography variant="body2">{valueToPreview.funder}</Typography>
                <Typography variant="caption" color="text.secondary">
                    Identifier
                </Typography>
                <Typography variant="body2">{valueToPreview.id}</Typography>
            </Stack>
        </Tooltip>
    );
}

export default BlEditableFundingSourcePreview;
