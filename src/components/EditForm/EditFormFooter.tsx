import { Box, Button, CircularProgress } from '@mui/material';

function EditFormFooter({
    onCancel,
    onSubmit,
    isSubmitting,
    submitDisabled = false,
    submitLabel = 'Save Changes',
}: {
    onCancel: () => void;
    onSubmit: () => void;
    isSubmitting: boolean;
    submitDisabled?: boolean;
    submitLabel?: string;
}) {
    return (
        <Box
            sx={{
                position: 'sticky',
                bottom: 0,
                mt: 4,
                py: 2,
                px: 2,
                mx: -2,
                bgcolor: 'background.paper',
                borderTop: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 1.5,
                zIndex: 1,
            }}
        >
            <Button onClick={onCancel} disabled={isSubmitting}>
                Cancel
            </Button>
            <Button variant="contained" disableElevation onClick={onSubmit} disabled={isSubmitting || submitDisabled}>
                {isSubmitting ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CircularProgress size={16} color="inherit" />
                        Saving...
                    </Box>
                ) : (
                    submitLabel
                )}
            </Button>
        </Box>
    );
}

export default EditFormFooter;
