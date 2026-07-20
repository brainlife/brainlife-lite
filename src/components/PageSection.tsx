import { Box, Divider, Icon, Paper, Typography } from '@mui/material';
import { ReactNode } from 'react';

export type SectionAccent = 'projects' | 'apps' | 'resources' | 'datatypes';

function PageSection({
    title,
    icon,
    action,
    children,
    accent = 'projects',
}: {
    title: string;
    icon: ReactNode;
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
                <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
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
                    <Typography variant="h6" sx={{ color: (theme) => theme.palette.section[accent] }}>
                        {title}
                    </Typography>
                </Box>
                {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
            </Box>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ minWidth: 0 }}>{children}</Box>
        </Paper>
    );
}

export default PageSection;
