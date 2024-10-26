import { ICollection } from '@/models/Collection.model';
import { Heading, Text } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';

export function CollectionsTableNameCell({ getValue }: CellContext<ICollection, string | undefined>) {
    return <Text whiteSpace="wrap">{getValue()}</Text>;
}

export function CollectionsTableNameHeader(props: HeaderContext<ICollection, string>) {
    return <Heading size="sm">Name</Heading>;
}
