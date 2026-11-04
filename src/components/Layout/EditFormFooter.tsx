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
                py: 2,
                gap: 1,
                zIndex: 999,
                px: {
                    '@': 4,
                    '@lg': 8,
                },
                bgcolor: 'surfaceMuted',
                display: 'flex',
                justifyContent: 'flex-end',
                mx: {
                    '@': '-2rem',
                    '@md': '-2rem',
                    '@lg': '-4rem',
                    '@xl': '-4rem',
                },
            }}
        >
            <Button onClick={onCancel} disabled={isSubmitting}>
                Cancel
            </Button>
            <Button variant="contained" onClick={onSubmit} disabled={isSubmitting || submitDisabled}>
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
