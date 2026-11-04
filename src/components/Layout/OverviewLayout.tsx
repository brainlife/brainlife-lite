import { Box, Grid, Stack, type SxProps, type Theme } from '@mui/material';
import { ReactNode } from 'react';

function OverviewLayout({
    header,
    banner,
    main,
    sidebar,
    sx,
}: {
    header?: ReactNode;
    banner?: ReactNode;
    main: ReactNode;
    sidebar?: ReactNode;
    sx?: SxProps<Theme>;
}) {
    return (
        <Stack spacing={2} sx={sx}>
            {header}
            {banner}
            <Grid container spacing={2} alignItems="flex-start">
                <Grid size={{ xs: 12, md: sidebar ? 8 : 12 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={2}>{main}</Stack>
                </Grid>
                {sidebar ? (
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Box sx={{ position: { md: 'sticky' }, top: 16 }}>{sidebar}</Box>
                    </Grid>
                ) : null}
            </Grid>
        </Stack>
    );
}

export default OverviewLayout;
