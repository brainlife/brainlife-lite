import { Box, Divider, Icon, Paper, Typography } from '@mui/material';
import { ReactNode } from 'react';

function AppPageSection({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
    return (
        <Paper
            elevation={0}
            sx={{
                p: { xs: 2.5, md: 3 },
                border: '1px solid',
                borderColor: 'divider',
                borderTop: '2px solid',
                borderTopColor: 'primary.light',
                minWidth: 0,
                overflow: 'hidden',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                <Icon
                    sx={{
                        mr: 1,
                        bgcolor: 'secondary.light',
                        p: 0.5,
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    {icon}
                </Icon>
                <Typography variant="h6" color="primary.main">
                    {title}
                </Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ minWidth: 0 }}>{children}</Box>
        </Paper>
    );
}

export default AppPageSection;
