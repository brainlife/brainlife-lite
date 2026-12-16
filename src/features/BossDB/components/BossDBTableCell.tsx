import Datatype from '@/domains/datatype/Datatype';
import { Box, Tooltip, Typography } from '@mui/material';
import { bossDBDatatypeTag, SUBJECT_SESSION_COLUMN_ID } from '../BossDB.helpers';
import type { BossDBTableCellContext } from '../hooks/useBossDBTableState';
import { lineClampSx } from '@/ui/sx.helpers';

function BossDBTableCell({ getValue, column, row }: BossDBTableCellContext) {
    if (column.id === 'Datatype') {
        const channel = row.original.channel;
        if (!channel) {
            return (
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '12px' }}>
                    —
                </Typography>
            );
        }
        return <Datatype useShortName name="neuro/bossdb" datatypeTags={[bossDBDatatypeTag(channel.type)]} />;
    }

    if (column.id === SUBJECT_SESSION_COLUMN_ID) {
        const { collection, experiment } = row.original;
        return (
            <Box>
                <Typography variant="body2" sx={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.02em' }} noWrap>
                    {experiment || '—'}
                </Typography>
                {collection && experiment ? (
                    <Typography variant="body2" sx={{ fontSize: '10px', wordBreak: 'break-all' }}>
                        bossdb://{collection}/{experiment}
                    </Typography>
                ) : null}
            </Box>
        );
    }

    if (column.id === 'Asset') {
        const name = getValue<string>();
        return (
            <Tooltip
                title={name}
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
                    {name || '—'}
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

export default BossDBTableCell;
