import { Box, Paper, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';

export type SectionAccent = 'projects' | 'apps' | 'resources' | 'datatypes';

function PageSection({
    title,
    description,
    action,
    children,
    accent = 'projects',
}: {
    title: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
    accent?: SectionAccent;
}) {
    return (
        <Paper
            elevation={0}
            sx={{
                p: { xs: 2.5, md: 3 },
                border: '1px solid',
                borderColor: 'divider',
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
                }}
            >
                {title && (
                    <Stack sx={{ minWidth: 0 }}>
                        <Typography
                            variant="h6"
                            sx={{ color: (theme) => theme.palette.section[accent], fontWeight: 300 }}
                        >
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
                    mt: 1.5,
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
