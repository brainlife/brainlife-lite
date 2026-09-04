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
                gap: { xs: 2, md: 3 },
                alignItems: 'flex-start',
                flexDirection: { xs: 'column', md: 'row' },
            }}
        >
            <Box
                sx={{
                    width: { xs: '100%', md: 204 },
                    minWidth: { md: 204 },
                    flexShrink: 0,
                    alignSelf: 'flex-start',
                    position: { md: 'sticky' },
                    top: { md: 12 },
                    height: 'fit-content',
                    p: 0.625,
                    border: '1px solid',
                    borderColor: '#dce4ee',
                    borderRadius: 2,
                    bgcolor: '#f7f9fc',
                }}
            >
                <List
                    disablePadding
                    sx={{
                        display: 'grid',
                        gap: 0.25,
                    }}
                >
                    {nav}
                </List>
            </Box>

            <Box sx={{ flex: 1, minWidth: 0, display: 'grid', gap: 2, pt: { md: 0.25 } }}>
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
