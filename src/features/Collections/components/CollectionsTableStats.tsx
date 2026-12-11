import { ICollection } from '@/domains/collection/Collection.model';
import { Typography } from '@mui/material';
import { CellContext } from '@tanstack/react-table';

export function CollectionsTableStats({ row }: CellContext<ICollection, unknown>) {
    const stats = row.original.stats;
    const subjects = stats?.subjects || 0;
    const sessions = stats?.sessions || 0;
    return (
        <>
            <Typography variant="body2" my={1}>
                {subjects} subjects
            </Typography>
            <Typography variant="body2" my={1}>
                {sessions} sessions
            </Typography>
        </>
    );
}
