import AppRoutesStyles from '@/AppRoutes.styles';
import { Box, Stack, Typography, type SxProps, type Theme } from '@mui/material';
import { ReactNode } from 'react';

function Page({
    title,
    description,
    action,
    children,
    fillViewport = false,
    sx,
}: {
    title?: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    children?: ReactNode;
    fillViewport?: boolean;
    sx?: SxProps<Theme>;
}) {
    const hasHeader = title != null || description != null || action != null;

    return (
        <Box
            margin={AppRoutesStyles.margin}
            padding={AppRoutesStyles.padding}
            sx={[
                fillViewport
                    ? { boxSizing: 'border-box', display: 'flex', flexDirection: 'column', minHeight: '100vh' }
                    : {},
                ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
            ]}
        >
            {hasHeader ? (
                <Stack spacing={0.5} useFlexGap sx={{ mb: 1 }}>
                    {title != null || action != null ? (
                        <Stack
                            direction="row"
                            spacing={1}
                            useFlexGap
                            alignItems="center"
                            justifyContent="space-between"
                        >
                            {typeof title === 'string' ? (
                                <Typography variant="h5" color="primary.main">
                                    {title}
                                </Typography>
                            ) : (
                                title
                            )}
                            {action ? (
                                // zero height, centered on the title line: header height never depends on the action,
                                // so content below starts at the same place on every page
                                <Box sx={{ flexShrink: 0, height: 0, display: 'flex', alignItems: 'center' }}>
                                    {action}
                                </Box>
                            ) : null}
                        </Stack>
                    ) : null}
                    {typeof description === 'string' ? (
                        <Typography
                            variant="body1"
                            color="text.secondary"
                            sx={{
                                maxWidth: {
                                    xs: '100%',
                                    md: '75%',
                                },
                            }}
                        >
                            {description}
                        </Typography>
                    ) : (
                        description
                    )}
                </Stack>
            ) : null}
            {children}
        </Box>
    );
}

export default Page;
