import { Box, Divider, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';

function AppSettingsFieldRow({
    label,
    required = false,
    helperText,
    showDivider = true,
    isFirst = false,
    isLast = false,
    children,
}: {
    label: string;
    required?: boolean;
    helperText?: string;
    showDivider?: boolean;
    isFirst?: boolean;
    isLast?: boolean;
    children: ReactNode;
}) {
    return (
        <Box sx={{ pb: isLast ? 1 : 0 }}>
            <Stack
                spacing={1.25}
                sx={{
                    pt: isFirst ? 1.5 : 2.5,
                    pb: 2.5,
                }}
            >
                <Typography
                    variant="h6"
                    fontWeight={600}
                    sx={{ fontSize: '1.125rem', lineHeight: 1.3, color: 'text.primary' }}
                >
                    {label}
                    {required && (
                        <Box component="span" sx={{ color: 'error.main', ml: 0.25 }}>
                            *
                        </Box>
                    )}
                </Typography>
                {helperText && (
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5, maxWidth: 560 }}>
                        {helperText}
                    </Typography>
                )}
                <Box>{children}</Box>
            </Stack>
            {showDivider && <Divider />}
        </Box>
    );
}

export default AppSettingsFieldRow;
