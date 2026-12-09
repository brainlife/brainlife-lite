import { Box, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import useElementSize from '../hooks/useElementSize';

export const SIDE_PANEL_WIDTH = 900;
const CONTROLS_WIDTH = 260;

export default function DashboardCardBody({
    controls,
    helper,
    children,
}: {
    controls: (side: boolean) => ReactNode;
    helper?: ReactNode;
    children: ReactNode;
}) {
    const [ref, { width }] = useElementSize<HTMLDivElement>();
    const side = width >= SIDE_PANEL_WIDTH;

    return (
        <Box
            ref={ref}
            sx={{
                display: 'flex',
                flexDirection: side ? 'row-reverse' : 'column',
                gap: side ? 2 : 1,
                flex: '1 1 auto',
                minWidth: 0,
                mt: 1,
            }}
        >
            <Stack
                direction={side ? 'column' : 'row'}
                spacing={1}
                useFlexGap
                sx={side ? { width: CONTROLS_WIDTH, flexShrink: 0 } : { flexWrap: 'wrap', alignItems: 'center' }}
            >
                {controls(side)}
                {helper && (
                    <Typography variant="body2" color="text.secondary">
                        {helper}
                    </Typography>
                )}
            </Stack>
            <Box sx={{ flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column' }}>{children}</Box>
        </Box>
    );
}
