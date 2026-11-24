import { Typography } from '@mui/material';
import { ReactNode } from 'react';

function SectionLabel({ children, color = 'text.secondary' }: { children: ReactNode; color?: string }) {
    return (
        <Typography component="div" variant="overline" lineHeight="normal" color={color} sx={{ mb: 0.5 }}>
            {children}
        </Typography>
    );
}

export default SectionLabel;
