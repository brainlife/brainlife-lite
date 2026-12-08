import { IconButton, IconButtonProps, Tooltip } from '@mui/material';
import { CheckIcon, CopyIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';

function CopyButton({
    tooltip,
    textToCopy,
    ...props
}: IconButtonProps & {
    textToCopy: string;
    tooltip?: string;
}) {
    const [showIsCopied, setShowIsCopied] = useState(false);
    const { enqueueSnackbar } = useSnackbar();

    const handleCopy = () => {
        if (!window.isSecureContext) {
            enqueueSnackbar({
                message: 'Could not copy in insecure browser',
                variant: 'warning',
            });
            return;
        }

        navigator.clipboard
            .writeText(textToCopy)
            .then(() => {
                setShowIsCopied(true);
                enqueueSnackbar({
                    message: 'Copied',
                    variant: 'success',
                });

                setTimeout(() => {
                    setShowIsCopied(false);
                }, 2000);
            })
            .catch(() => {
                enqueueSnackbar({
                    message: 'Could not copy to clipboard',
                    variant: 'error',
                });
            });
    };

    return (
        <Tooltip title={tooltip} placement="top">
            <IconButton {...props} onClick={handleCopy} aria-label={tooltip || 'copy'}>
                {showIsCopied ? <CheckIcon color="green" size="16" /> : <CopyIcon size="16" />}
            </IconButton>
        </Tooltip>
    );
}

export default CopyButton;
