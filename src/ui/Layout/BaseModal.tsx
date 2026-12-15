import {
    Box,
    BoxProps,
    Dialog,
    DialogActions,
    DialogContent,
    DialogProps,
    DialogTitle,
    Typography,
} from '@mui/material';
import { ElementType, FormEventHandler, ReactNode } from 'react';

type BaseModalProps = {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    description?: string;
    body?: ReactNode;
    actions?: ReactNode;
    maxWidth?: DialogProps['maxWidth'];
    component?: ElementType;
    onSubmit?: FormEventHandler<HTMLFormElement>;
} & Omit<BoxProps, 'title' | 'children' | 'component' | 'onSubmit' | 'onClose'>;

function BaseModal({
    open,
    onClose,
    title,
    description,
    body,
    actions,
    maxWidth = 'sm',
    component = 'div',
    onSubmit,
    onClick,
    onMouseDown,
    ...containerProps
}: BaseModalProps) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            onClick={onClick}
            onMouseDown={onMouseDown}
            maxWidth={maxWidth}
            fullWidth
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: {
                        borderRadius: 1,
                    },
                },
            }}
        >
            <Box component={component} onSubmit={onSubmit} {...containerProps}>
                <DialogTitle variant="h6" color="primary.main">
                    {title}
                    {description ? (
                        <Typography component="span" variant="body2" color="text.secondary" sx={{ display: 'block' }}>
                            {description}
                        </Typography>
                    ) : null}
                </DialogTitle>
                {body != null && body !== false ? (
                    <DialogContent sx={{ px: 3, pt: 2, pb: 1 }}>{body}</DialogContent>
                ) : null}
                {actions ? (
                    <DialogActions sx={{ px: 3, py: 1.5, mt: 1, gap: 1, bgcolor: 'surfaceMuted' }}>
                        {actions}
                    </DialogActions>
                ) : null}
            </Box>
        </Dialog>
    );
}

export default BaseModal;
