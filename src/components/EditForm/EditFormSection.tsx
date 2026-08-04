import { Box, Divider, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';

function EditFormSection({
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
                <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
                    {title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {description}
                </Typography>
            </Box>
            <Box sx={{ pb: 2 }}>
                <Divider />
            </Box>
            <Box sx={{ maxWidth: { xs: '100%', xl: 900 } }}>{children}</Box>
        </Stack>
    );
}

export default EditFormSection;
