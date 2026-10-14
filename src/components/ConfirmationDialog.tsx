import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    ThemeProvider,
    Typography,
} from '@mui/material';
import themeMui from '@/themeMui';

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
    const hasContent = modalContent !== '' && modalContent != null;

    return (
        <ThemeProvider theme={themeMui}>
            <Dialog
                open={isOpen}
                onClose={() => {
                    if (!isLoading) onClose(false);
                }}
                maxWidth="xs"
                fullWidth
                slotProps={{
                    paper: {
                        elevation: 0,
                        sx: { borderRadius: 0.5 },
                    },
                }}
            >
                <DialogTitle sx={{ px: 2.5, pt: 2.5, pb: hasContent ? 1 : 2.5 }}>
                    <Typography variant="subtitle1" component="div" sx={{ fontWeight: 600, lineHeight: 1.35, pr: 1 }}>
                        {title}
                    </Typography>
                </DialogTitle>

                {hasContent && (
                    <DialogContent sx={{ px: 2.5, pt: 0, pb: 2.5 }}>
                        {typeof modalContent === 'string' ? (
                            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
                                {modalContent}
                            </Typography>
                        ) : (
                            modalContent
                        )}
                    </DialogContent>
                )}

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
                        onClick={() => onClose(false)}
                        disabled={isLoading}
                        color="inherit"
                        sx={{ color: 'text.secondary' }}
                    >
                        {cancelButtonText}
                    </Button>
                    <Button
                        size="small"
                        variant="contained"
                        color="error"
                        disableElevation
                        loading={isLoading}
                        onClick={() => onClose(true)}
                    >
                        {okButtonText}
                    </Button>
                </DialogActions>
            </Dialog>
        </ThemeProvider>
    );
}

export default ConfirmationDialog;
