import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';

function VersionField({ label, children }: { label: string; children: ReactNode }) {
    if (children == null || children === false || children === '') return null;

    return (
        <Box>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
            <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                {children}
            </Typography>
        </Box>
    );
}

export default VersionField;
