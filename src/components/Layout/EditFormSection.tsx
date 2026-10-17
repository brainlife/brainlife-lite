import { Box, Stack, Typography } from '@mui/material';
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
        <Box
            sx={{
                overflow: 'hidden',
                border: '1px solid',
                borderColor: '#e3e8ef',
                borderRadius: 2,
                bgcolor: 'background.paper',
                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
            }}
        >
            <Box
                sx={{
                    px: 4,
                    py: 1.5,
                    borderBottom: '1px solid',
                    borderColor: '#eef1f6',
                    bgcolor: '#fafbfd',
                }}
            >
                <Typography
                    variant="subtitle2"
                    sx={{
                        fontSize: '1.2rem',
                        fontWeight: 500,
                        letterSpacing: '0.02em',
                        textTransform: 'none',
                        color: '#1d2d42',
                        lineHeight: 1.25,
                    }}
                >
                    {title}
                </Typography>
                <Typography
                    variant="body2"
                    sx={{
                        mt: 0.25,
                        color: '#6b7a90',
                        fontSize: '0.8rem',
                        lineHeight: 1.45,
                        maxWidth: '78ch',
                    }}
                >
                    {description}
                </Typography>
            </Box>
            <Box sx={{ px: 4, py: 1.5 }}>
                <Stack spacing={spacing} sx={{ maxWidth: { xs: '100%', xl: 900 } }}>
                    {children}
                </Stack>
            </Box>
        </Box>
    );
}

export default EditFormSection;
