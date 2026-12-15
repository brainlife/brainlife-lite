import { Paper, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';

export function MuiPreviewLabel({ children }: { children: ReactNode }) {
    return (
        <Typography variant="overline" color="text.secondary" display="block">
            {children}
        </Typography>
    );
}

export function MuiPreviewRow({ children }: { children: ReactNode }) {
    return (
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center">
            {children}
        </Stack>
    );
}

function MuiPreviewSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return (
        <Paper id={id} component="section" variant="outlined" sx={{ p: 3, scrollMarginTop: 96 }}>
            <Stack spacing={2}>
                <Typography variant="h5">{title}</Typography>
                {children}
            </Stack>
        </Paper>
    );
}

export default MuiPreviewSection;
