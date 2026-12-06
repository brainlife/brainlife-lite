import { Box, Grid, Stack, type SxProps, type Theme } from '@mui/material';
import { ReactNode } from 'react';

function OverviewLayout({
    header,
    banner,
    beforeColumns,
    main,
    sidebar,
    sx,
}: {
    header?: ReactNode;
    banner?: ReactNode;
    /** full-width content between the header/banner and the main/sidebar columns */
    beforeColumns?: ReactNode;
    main: ReactNode;
    sidebar?: ReactNode;
    sx?: SxProps<Theme>;
}) {
    return (
        <Stack spacing={1} sx={sx}>
            {header}
            {banner}
            {beforeColumns}
            <Grid container spacing={1} alignItems="flex-start">
                <Grid size={{ xs: 12, md: sidebar ? 8 : 12 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={1}>{main}</Stack>
                </Grid>
                {sidebar ? (
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Box sx={{ position: { md: 'sticky' }, top: 8 }}>{sidebar}</Box>
                    </Grid>
                ) : null}
            </Grid>
        </Stack>
    );
}

export default OverviewLayout;
