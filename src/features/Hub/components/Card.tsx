import { Box, Divider, Icon, Paper, Typography } from '@mui/material';
import React, { PropsWithChildren, useId } from 'react';

function DashboardCard({
    children,
    title,
    titleIcon,
}: PropsWithChildren & {
    title: string;
    titleIcon: React.ReactNode;
}) {
    const titleId = useId();
    return (
        <Paper
            component="section"
            aria-labelledby={titleId}
            sx={{
                padding: '1rem',
                boxSizing: 'border-box',
                width: '100%',
                height: '100%',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center' }} mb={2}>
                <Icon
                    sx={[
                        {
                            marginRight: '8px',
                            bgcolor: 'secondary.light',
                            padding: '4px',
                            borderRadius: '4px',
                        },
                        (theme) => theme.applyStyles('dark', { color: 'secondary.contrastText' }),
                    ]}
                >
                    {titleIcon}
                </Icon>
                <Typography variant="h6" id={titleId}>
                    {title}
                </Typography>
            </Box>
            <Divider />
            {children}
        </Paper>
    );
}

export default DashboardCard;
