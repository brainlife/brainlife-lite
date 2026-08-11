import { Box, Divider, Icon, Paper, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';

export type SectionAccent = 'projects' | 'apps' | 'resources' | 'datatypes';

function PageSection({
    title,
    description,
    icon,
    action,
    children,
    accent = 'projects',
    showDivider = true,
}: {
    title: string;
    description?: string;
    icon: ReactNode;
    action?: ReactNode;
    children: ReactNode;
    accent?: SectionAccent;
    showDivider?: boolean;
}) {
    return (
        <Paper
            elevation={0}
            sx={{
                p: { xs: 2.5, md: 3 },
                border: '1px solid',
                borderColor: 'divider',
                borderTop: (theme) => `4px solid ${theme.palette.section[accent]}`,
                minWidth: 0,
                overflow: 'hidden',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                    mb: 1.5,
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', minWidth: 0 }}>
                    {icon && (
                        <Icon
                            sx={{
                                mr: 1,
                                bgcolor: 'secondary.light',
                                color: (theme) => theme.palette.section[accent],
                                p: 0.5,
                                borderRadius: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            {icon}
                        </Icon>
                    )}
                    {title && (
                        <Stack>
                            <Typography variant="h6" sx={{ color: (theme) => theme.palette.section[accent] }}>
                                {title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {description}
                            </Typography>
                        </Stack>
                    )}
                </Box>
                {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
            </Box>
            {showDivider && <Divider sx={{ mb: 2 }} />}
            <Box sx={{ minWidth: 0 }}>{children}</Box>
        </Paper>
    );
}

export default PageSection;
