import { Box, List } from '@mui/material';
import { ReactNode } from 'react';
import EditFormFooter from './EditFormFooter';

function EditFormContainer({
    nav,
    children,
    onCancel,
    onSubmit,
    isSubmitting,
    submitDisabled = false,
    submitLabel = 'Save Changes',
}: {
    nav: ReactNode;
    children: ReactNode;
    onCancel: () => void;
    onSubmit: () => void;
    isSubmitting: boolean;
    submitDisabled?: boolean;
    submitLabel?: string;
}) {
    return (
        <Box
            sx={{
                display: 'flex',
                gap: { xs: 3, md: 8 },
                alignItems: 'flex-start',
                flexDirection: { xs: 'column', md: 'row' },
            }}
        >
            <Box
                sx={{
                    width: { xs: '100%', md: 220 },
                    minWidth: { md: 220 },
                    flexShrink: 0,
                    position: { md: 'sticky' },
                    top: { md: 16 },
                }}
            >
                <List disablePadding>{nav}</List>
            </Box>

            <Box sx={{ flex: 1, minWidth: 0 }}>
                {children}

                <EditFormFooter
                    onCancel={onCancel}
                    onSubmit={onSubmit}
                    isSubmitting={isSubmitting}
                    submitDisabled={submitDisabled}
                    submitLabel={submitLabel}
                />
            </Box>
        </Box>
    );
}

export default EditFormContainer;
