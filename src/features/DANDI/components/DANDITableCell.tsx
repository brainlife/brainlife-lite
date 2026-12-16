import { Box, Tooltip, Typography } from '@mui/material';
import type { DANDITableCellContext } from '../hooks/useDANDITableState';
import { SUBJECT_SESSION_COLUMN_ID, directoryFromPath } from '@/domains/dandi/useDANDITableState.helpers';
import { lineClampSx } from '@/ui/sx.helpers';

function DANDITableCell({ row, getValue, column }: DANDITableCellContext) {
    if (column.id === SUBJECT_SESSION_COLUMN_ID) {
        const path = row.original.path;
        return (
            <Box>
                <Typography variant="body2" sx={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.02em' }}>
                    {getValue<string>() || '—'}
                </Typography>
                <Typography variant="body2" sx={{ fontSize: '10px', wordBreak: 'break-all' }}>
                    {directoryFromPath(path)}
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

export default DANDITableCell;
