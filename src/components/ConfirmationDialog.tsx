import { Button, ThemeProvider } from '@mui/material';
import themeMui from '@/themeMui';
import BaseModal from './Layout/BaseModal';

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
    const description = typeof modalContent === 'string' && modalContent !== '' ? modalContent : undefined;
    const body = typeof modalContent === 'string' || modalContent == null ? undefined : modalContent;

    return (
        <ThemeProvider theme={themeMui}>
            <BaseModal
                open={isOpen}
                onClose={() => {
                    if (!isLoading) onClose(false);
                }}
                maxWidth="xs"
                title={title}
                description={description}
                body={body}
                actions={
                    <>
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
                    </>
                }
            />
        </ThemeProvider>
    );
}

export default ConfirmationDialog;
