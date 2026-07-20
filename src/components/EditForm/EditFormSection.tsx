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
                <Typography variant="h6" color="primary" gutterBottom>
                    {title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {description}
                </Typography>
            </Box>
            <Box sx={{ py: 2 }}>
                <Divider />
            </Box>
            {children}
        </Stack>
    );
}

export default EditFormSection;
