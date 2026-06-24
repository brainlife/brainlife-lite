import { Box, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';

function AppSettingsSection({
    title,
    description,
    spacing = 2,
    children,
}: {
    title: string;
    description: string;
    spacing?: number;
    children: ReactNode;
}) {
    return (
        <Stack spacing={spacing}>
            <Box>
                <Typography variant="h6" color="primary" gutterBottom>
                    {title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {description}
                </Typography>
            </Box>
            {children}
        </Stack>
    );
}

export default AppSettingsSection;
