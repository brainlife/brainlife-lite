import { Box, Dialog, DialogTitle, IconButton } from '@mui/material';
import { XIcon } from 'lucide-react';
import type { PropsWithChildren, ReactNode } from 'react';

interface IBaseDatasetModalDialog {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    actions?: ReactNode;
    compact?: boolean;
}

function DatasetModalDialog({
    open,
    onClose,
    children,
    title,
    actions,
    compact = false,
}: PropsWithChildren<IBaseDatasetModalDialog>) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={compact ? 'xs' : 'md'}
            fullWidth
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: {
                        borderRadius: 0.5,
                        display: 'flex',
                        flexDirection: 'column',
                        ...(compact
                            ? {}
                            : {
                                  height: '90vh',
                                  maxHeight: '90vh',
                              }),
                    },
                },
            }}
        >
            {open && (
                <>
                    <DialogTitle
                        sx={{
                            px: 2.5,
                            pt: 2.5,
                            pb: 1,
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                            gap: 1,
                        }}
                    >
                        <Box sx={{ minWidth: 0, pr: 1, width: '100%' }}>{title}</Box>
                        <IconButton
                            size="small"
                            onClick={onClose}
                            aria-label="Close"
                            sx={{ color: 'text.secondary', mt: -0.5, mr: -0.5 }}
                        >
                            <XIcon size={18} />
                        </IconButton>
                    </DialogTitle>
                    {children}
                    {actions}
                </>
            )}
        </Dialog>
    );
}

export default DatasetModalDialog;
