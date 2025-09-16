import { ICollection } from '@/models/Collection.model';
import { Heading, Text } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function CollectionsTableNameCell({ getValue }: CellContext<ICollection, string | undefined>) {
    return <Text whiteSpace="wrap">{getValue()}</Text>;
}

export function CollectionsTableNameHeader() {
    return <Heading size="sm">Name</Heading>;
}
