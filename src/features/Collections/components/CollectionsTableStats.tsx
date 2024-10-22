import { ICollection } from '@/models/Collection.model';
import { Text } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function CollectionsTableStatsCell({ row }: CellContext<ICollection, unknown>) {
    const stats = row.original.stats;
    const subjects = stats?.subjects || 0;
    const sessions = stats?.sessions || 0;
    return (
        <>
            <Text my="1">{subjects} subjects</Text>
            <Text my="1">{sessions} sessions</Text>
        </>
    );
}

export function CollectionsTableStatsHeader() {
    return <Text>Stats</Text>;
}
