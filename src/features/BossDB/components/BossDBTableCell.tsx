import DatatypeNext from '@/components/DatatypeNext';
import { Typography } from '@mui/material';
import { bossDBDatatypeTag, SUBJECT_SESSION_COLUMN_ID } from '../BossDB.helpers';
import type { BossDBTableCellContext } from '../hooks/useBossDBTableState';

const IMAGE_DATATYPE_TAGS = ['image'];
const ANNOTATION_DATATYPE_TAGS = ['annotation'];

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
        return (
            <DatatypeNext
                name="neuro/bossdb"
                datatypeTags={
                    bossDBDatatypeTag(channel.type) === 'annotation' ? ANNOTATION_DATATYPE_TAGS : IMAGE_DATATYPE_TAGS
                }
            />
        );
    }

    if (column.id === SUBJECT_SESSION_COLUMN_ID) {
        return (
            <Typography variant="body2" sx={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.02em' }} noWrap>
                {getValue<string>()}
            </Typography>
        );
    }

    return (
        <Typography variant="body2" sx={{ fontSize: '10px' }} noWrap>
            {getValue<string | undefined>() || '—'}
        </Typography>
    );
}

export default BossDBTableCell;
