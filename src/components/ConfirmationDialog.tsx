import { Box, Button, Dialog, Typography } from '@mui/material';
import LoadingButton from './LoadingButton';

function ConfirmationDialog({
    title,
    isOpen,
    onClose,
    modalContent,
    okButtonText = 'Continue',
    cancelButtonText = 'Cancel',
    isLoading = false,
}: {
    title: string;
    isOpen: boolean;
    onClose: (value: boolean) => void;
    modalContent: JSX.Element | string;
    cancelButtonText?: string;
    okButtonText?: string;
    isLoading?: boolean;
}) {
    return (
        <Dialog open={isOpen} onClose={() => onClose(false)}>
            <Box style={{ padding: '1.5rem' }}>
                <Typography variant="h6">{title}</Typography>
                <Box my={2}>
                    {typeof modalContent === 'string' ? <Typography>{modalContent}</Typography> : modalContent}
                </Box>
                <Box display="flex" justifyContent="space-between">
                    <Button sx={{ width: '40%' }} color="error" onClick={() => onClose(false)}>
                        {cancelButtonText}
                    </Button>
                    <LoadingButton
                        sx={{ width: '40%' }}
                        color="info"
                        isLoading={isLoading}
                        onClick={() => onClose(true)}
                    >
                        {okButtonText}
                    </LoadingButton>
                </Box>
            </Box>
        </Dialog>
    );
}

export default ConfirmationDialog;
