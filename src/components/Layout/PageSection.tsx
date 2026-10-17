import { Box, Paper, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';

function PageSection({
    title,
    description,
    action,
    children,
}: {
    title?: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <Paper
            elevation={0}
            sx={{
                px: 2.5,
                py: { xs: 2, md: 2 },
                minWidth: 0,
                overflow: 'hidden',
                height: '100%',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexShrink: 0,
                    flexWrap: 'wrap',
                }}
            >
                {title && (
                    <Stack sx={{ minWidth: 0 }}>
                        <Typography variant="h6" color="primary">
                            {title}
                        </Typography>
                        {description ? (
                            <Typography variant="body2" color="text.secondary">
                                {description}
                            </Typography>
                        ) : null}
                    </Stack>
                )}
                {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
            </Box>
            <Box
                sx={{
                    minWidth: 0,
                    mt: title || action ? 1 : 0,
                    flex: '1 1 auto',
                    minHeight: 0,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                {children}
            </Box>
        </Paper>
    );
}

export default PageSection;
