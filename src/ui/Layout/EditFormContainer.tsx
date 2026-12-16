import { Box, List } from '@mui/material';
import { ReactNode } from 'react';
import EditFormFooter from './EditFormFooter';

function EditFormContainer({
    nav,
    tabs,
    children,
    onCancel,
    onSubmit,
    isSubmitting,
    submitDisabled = false,
    submitLabel = 'Save Changes',
    hideFooter = false,
}: {
    nav?: ReactNode;
    tabs?: ReactNode;
    children: ReactNode;
    onCancel: () => void;
    onSubmit: () => void;
    isSubmitting: boolean;
    submitDisabled?: boolean;
    submitLabel?: string;
    hideFooter?: boolean;
}) {
    return (
        <Box sx={{ display: 'flex', flex: 1, flexDirection: 'column', gap: 2 }}>
            {tabs}
            <Box
                sx={{
                    display: 'flex',
                    flex: 1,
                    gap: { xs: 2, md: 3 },
                    alignItems: 'flex-start',
                    flexDirection: nav ? { xs: 'column', md: 'row' } : 'column',
                }}
            >
                {nav ? (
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
                ) : null}

                <Box
                    sx={{
                        flex: 1,
                        minWidth: 0,
                        width: '100%',
                        display: 'grid',
                        alignContent: 'start',
                        gap: 2,
                        pt: nav ? { md: 0.25 } : 0,
                    }}
                >
                    {children}
                </Box>
            </Box>
            {!hideFooter && (
                <EditFormFooter
                    onCancel={onCancel}
                    onSubmit={onSubmit}
                    isSubmitting={isSubmitting}
                    submitDisabled={submitDisabled}
                    submitLabel={submitLabel}
                />
            )}
        </Box>
    );
}

export default EditFormContainer;
