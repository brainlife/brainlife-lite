import { Box, Divider, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';

function EditFormSection({
    title,
    description,
    spacing = 2,
    children,
    showDivider = true,
}: {
    title: string | ReactNode;
    description: string | ReactNode;
    spacing?: number;
    children: ReactNode;
    showDivider?: boolean;
}) {
    return (
        <Box>
            <Box>
                <Typography color="primary" lineHeight="normal" variant="body1">
                    {title}
                </Typography>
                <Typography lineHeight="normal" variant="caption" color="text.secondary">
                    {description}
                </Typography>
            </Box>
            {showDivider && <Divider sx={{ my: 1 }} />}
            <Box sx={{ mt: !showDivider ? 1 : 0 }}>
                <Stack spacing={spacing}>{children}</Stack>
            </Box>
        </Box>
    );
}

export default EditFormSection;
