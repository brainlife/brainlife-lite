import { Box, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import useElementSize from '../hooks/useElementSize';

/** Card body width from which the controls sit in a column to the right of the plots. */
export const SIDE_PANEL_WIDTH = 900;
const CONTROLS_WIDTH = 260;

/**
 * Body of a full-width datatype card: the plots on the left (they take the rest of the width) and a column of
 * controls on the right, with a helper line under them. Below `SIDE_PANEL_WIDTH` the controls wrap in a row above
 * the plots. `controls` receives `side` so a toggle can turn vertical in the column.
 */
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
