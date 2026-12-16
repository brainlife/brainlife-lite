import Datatype from '@/domains/datatype/Datatype';
import { Box, Tooltip, Typography } from '@mui/material';
import { SUBJECT_SESSION_COLUMN_ID, directoryFromPath } from '../hooks/useEmberTableState.helpers';
import type { EmberTableCellContext } from '../hooks/useEmberTableState';
import { lineClampSx } from '@/ui/sx.helpers';

function EmberTableCell({ getValue, column, row }: EmberTableCellContext) {
    if (column.id === 'Datatype') {
        if (!row.original.path.toLowerCase().endsWith('.nwb')) {
            return (
                <Typography
                    variant="body2"
                    color="warning.dark"
                    sx={{ fontSize: '12px', minHeight: '24px', display: 'flex', alignItems: 'center' }}
                >
                    unknown
                </Typography>
            );
        }
        return <Datatype name={getValue<string>()} />;
    }

    if (column.id === SUBJECT_SESSION_COLUMN_ID) {
        return (
            <Box>
                <Typography variant="body2" sx={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.02em' }} noWrap>
                    {getValue<string>() || '—'}
                </Typography>
                <Typography variant="body2" sx={{ fontSize: '10px', wordBreak: 'break-all' }}>
                    {directoryFromPath(row.original.path)}
                </Typography>
            </Box>
        );
    }

    if (column.id === 'Asset') {
        return (
            <Tooltip
                title={getValue<string>()}
                placement="right"
                slotProps={{
                    popper: {
                        // Keep the tooltip on the viewport so it cannot stretch the page and show a scrollbar.
                        popperOptions: {
                            strategy: 'fixed',
                        },
                    },
                }}
            >
                <Typography variant="body2" sx={{ fontSize: '10px', ...lineClampSx(1) }}>
                    {getValue<string>()}
                </Typography>
            </Tooltip>
        );
    }

    return (
        <Typography variant="body2" sx={{ fontSize: '10px' }} noWrap>
            {getValue<string | undefined>() || '—'}
        </Typography>
    );
}

export default EmberTableCell;
